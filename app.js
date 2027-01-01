(function () {
  'use strict';

  const DATA = window.APP_DATA;
  const GEO = window.ITALY_GEO;
  const HIST = window.ITALY_HISTORY || { years: [2025], natYearly: [], byId: {}, rec: {} };
  const EXTRAS = window.ITALY_EXTRAS || { meta: { spendLabels: [], revLabels: [] }, pcc: {}, spend: {}, rev: {}, monthly: {}, dec: {}, peerNat: {}, peerReg: {}, shocks: {}, ipa: {} };
  const RADAR = window.ANAC_RADAR || { meta: {}, byComune: {}, entities: [], splits: [], suppliers: [], cases: [] };
  const PUBFIN = window.PUBLIC_FINANCE || { meta: {}, oslByComune: {}, pccByCf: {}, macro: [] };
  const SECTORS_DATA = window.ANAC_SECTORS || { meta: {}, sectors: [] };
  const ECON_DATA = window.ANAC_ECONOMETRICS || { meta: {}, bunching: {}, overruns: {} };
  const PEERS_EL = window.PEERS_ELECTIONS || { meta: {}, elections: {}, cycle: [], clusters: [], peers: {}, topOutliers: [], commissariati: [] };
  const PNRR_SUB = window.ANAC_PNRR_SUB || { meta: {}, subappalti: {}, pnrr: {} };
  const BID_RIG = window.ANAC_BID_RIGGING || { meta: {}, regions: [], cover: [], rotation: [], winrate: [], entities: [] };
  const PART_DATA = window.MEF_PARTECIPATE || { meta: {}, regions: [], topPAs: [], losses: [], shells: [], anacLinked: [], compDict: [], byComune: {} };
  const FOR_CUP = window.ANAC_FORENSICS_CUP || { meta: {}, regions: [], benfordEnts: [], surgicalEnts: [], fragCups: [] };
  const IPA_PEC = window.IPA_PEC || { meta: {}, byCf: {}, byIpa: {} };
  const EU_COH = window.EU_COHESION || { meta: {}, regions: [], themes: [], attuatori: [], stalled: [], doubleFlow: [] };
  const FISCAL_BENCH = window.FISCAL_BENCH || { meta: {}, regions: [], topQuad: [], scatter: [], byId: {} };
  const SRV_OUT = window.SERVICES_OUTCOME || { meta: {}, regions: [], topIneff: [], byId: {} };
  const SAN_LEA = window.SANITA_LEA || { meta: {}, yearly: [], regions: [], entities: [] };
  const CONC_DATA = window.CONCESSIONI_DATA || { meta: {}, yearly: [], domains: [], kinds: [], regions: [], entities: [], winners: [], cases: [] };
  let currentFoiaCtx = null;
  const SPEND_LABELS = EXTRAS.meta.spendLabels || [];
  const SPEND_KEYS = ['persPc', 'rifPc', 'uteManPc', 'contLegPc', 'nacPc', 'servAltroPc', 'trasfPc', 'debPc', 'invPc'];
  const REV_LABELS = EXTRAS.meta.revLabels || [];
  const REV_KEYS = ['tribPc', 'pereqPc', 'tariffePc', 'multePc', 'capTrasfPc', 'capAltroPc', 'mutuiPc'];
  const YEARS = HIST.years;
  const COMUNI = DATA.comuni;
  const PEER_MEDIANS = DATA.meta.peer_medians;

  // Attach 2017-2025 history, recidivism, MEF-RGS PCC, spend, revenues, monthly curve & shocks
  for (const m of COMUNI) {
    m.h = HIST.byId[m.id] || null;
    const rc = HIST.rec[m.id] || [0, 0, 0, 0, 0, 0];
    m.recAny = rc[0];
    m.recL1 = rc[1];
    m.recOp = rc[2];
    m.recCont = rc[3];
    m.recL3 = rc[4];
    m.recL4 = rc[5];

    const pcc = EXTRAS.pcc[m.id] || null;
    m.pcc = pcc;
    m.tmp25 = pcc ? pcc[0] : null;
    m.tmr25 = pcc ? pcc[1] : null;
    m.pagPct25 = pcc ? pcc[2] : null;
    m.deb25 = pcc ? pcc[3] : null;
    m.tmp24 = pcc ? pcc[4] : null;
    m.tmr24 = pcc ? pcc[5] : null;
    m.deb24 = pcc ? pcc[6] : null;
    m.debNote = pcc ? pcc[7] : 0;
    m.pccF = pcc ? pcc[8] : 0;
    m.dov25 = pcc ? pcc[9] : 0;
    m.tmp26 = (pcc && pcc.length > 10) ? pcc[10] : null;
    m.tmr26 = (pcc && pcc.length > 11) ? pcc[11] : null;
    m.deb26 = (pcc && pcc.length > 12) ? pcc[12] : null;
    m.tmrByYr = {
      2026: m.tmr26, 2025: m.tmr25, 2024: m.tmr24,
      2023: (pcc && pcc.length > 13) ? pcc[13] : null,
      2022: (pcc && pcc.length > 14) ? pcc[14] : null,
      2021: (pcc && pcc.length > 15) ? pcc[15] : null,
      2020: (pcc && pcc.length > 16) ? pcc[16] : null,
      2019: (pcc && pcc.length > 17) ? pcc[17] : null
    };
    m.pccLateYrs = Object.values(m.tmrByYr).filter(v => v != null && v >= 15).length;

    const pop = Math.max(m.pop, 1);
    m.spend = EXTRAS.spend[m.id] || null;
    m.rev = EXTRAS.rev[m.id] || null;
    m.monthly = EXTRAS.monthly[m.id] || null;
    const dc = EXTRAS.dec[m.id] || [0, 0, 0, 0];
    m.decPct = dc[0];
    m.negCnt = dc[1];
    m.negAmt = dc[2];
    m.decF = dc[3];

    m.u1Pc = +(m.u1 / pop).toFixed(1);
    m.persPc = m.spend ? +(m.spend[0] / pop).toFixed(1) : 0;
    m.invPc = m.spend ? +(m.spend[8] / pop).toFixed(1) : 0;
    m.contLegPc = m.spend ? +(m.spend[3] / pop).toFixed(1) : 0;
    m.pccDebPc = m.deb25 != null ? +(m.deb25 / pop).toFixed(1) : 0;
    m.tribPc = m.rev ? +(m.rev[0] / pop).toFixed(1) : 0;
    m.pereqPc = m.rev ? +(m.rev[1] / pop).toFixed(1) : 0;
    m.multePc = m.rev ? +(m.rev[3] / pop).toFixed(1) : 0;
    const currRev = m.rev ? (m.rev[0] + m.rev[1] + m.rev[2] + m.rev[3]) : 0;
    m.autonPct = currRev > 0 ? +(100 * (m.rev[0] + m.rev[2] + m.rev[3]) / currRev).toFixed(1) : 0;

    const sh = EXTRAS.shocks[m.id] || null;
    m.shockScore = sh ? sh[0] : 0;
    m.shockTags = sh ? sh[1] : 0;
    m.shockText = sh ? sh[2] : '';
    m.ipa = EXTRAS.ipa[m.id] || '';
    const arf = RADAR.byComune[m.id] || null;
    // [cnt, eur, dirPct, sbCnt, sbPct, spCnt, spEur, urgEur, varCnt, topSupName, topSupPct, mask, score]
    m.anacRf = arf;
    m.anacRfMask = arf ? arf[11] : 0;
    m.anacRfScore = arf ? arf[12] : 0;
    m.osl = PUBFIN.oslByComune[m.id] || null; // [oslName, oslTotE25, oslTotU25]
  }

  const MAP_METRICS = {
    u1Pc: { label: 'Spesa corrente U1 (€/ab.)', short: 'Spesa U1 €/ab.', cap: 1800, unit: '€', fmt: v => `€ ${Math.round(v).toLocaleString('it-IT')}/ab.`, get: m => m.u1Pc },
    persPc: { label: 'Spesa Personale (€/ab.)', short: 'Personale €/ab.', cap: 550, unit: '€', fmt: v => `€ ${Math.round(v).toLocaleString('it-IT')}/ab.`, get: m => m.persPc },
    rifPc: { label: 'Rifiuti & smaltimento (€/ab.)', short: 'Rifiuti €/ab.', cap: 400, unit: '€', fmt: v => `€ ${Math.round(v).toLocaleString('it-IT')}/ab.`, get: m => m.rifPc },
    invPc: { label: 'Investimenti e opere (€/ab.)', short: 'Opere €/ab.', cap: 1200, unit: '€', fmt: v => `€ ${Math.round(v).toLocaleString('it-IT')}/ab.`, get: m => m.invPc },
    contLegPc: { label: 'Contenziosi & legali (€/ab.)', short: 'Contenz./Leg. €/ab.', cap: 80, unit: '€', fmt: v => `€ ${v.toFixed(1)}/ab.`, get: m => m.contLegPc },
    pccDebPc: { label: 'Debito fornitori PCC (€/ab.)', short: 'Debito PCC €/ab.', cap: 400, unit: '€', fmt: v => `€ ${Math.round(v).toLocaleString('it-IT')}/ab.`, get: m => m.pccDebPc },
    tribPc: { label: 'Tributi propri IMU/TARI (€/ab.)', short: 'Tributi €/ab.', cap: 900, unit: '€', fmt: v => `€ ${Math.round(v).toLocaleString('it-IT')}/ab.`, get: m => m.tribPc },
    pereqPc: { label: 'Trasferimenti correnti (€/ab.)', short: 'Trasferimenti €/ab.', cap: 600, unit: '€', fmt: v => `€ ${Math.round(v).toLocaleString('it-IT')}/ab.`, get: m => m.pereqPc },
    multePc: { label: 'Multe & sanzioni (€/ab.)', short: 'Multe €/ab.', cap: 100, unit: '€', fmt: v => `€ ${v.toFixed(1)}/ab.`, get: m => m.multePc },
    autonPct: { label: 'Autonomia finanziaria (%)', short: 'Autonomia fin. %', cap: 100, unit: '%', fmt: v => `${v.toFixed(1)}%`, get: m => m.autonPct },
    decPct: { label: 'Spesa concentrata a dicembre (%)', short: 'Spesa Dicembre %', cap: 35, unit: '%', fmt: v => `${v.toFixed(1)}%`, get: m => m.decPct }
  };

  // Extract year-specific view of a municipality (compact array format from history.js):
  // [totE, totU, eCorr, u1, u4, l1, intPct, pgPct, pgDiff, nacPct, cont, pat, mask, missCnt]
  function getYrView(m, year) {
    if (year === 2025 || !m.h) {
      return {
        year: 2025, hasData: true,
        totE: m.totE, totU: m.totU, saldo: m.saldo,
        eCorr: m.eCorr, u1: m.u1, u4: m.u4,
        l1: m.l1, intPct: m.intPct, l4: m.l4,
        pgPct: m.pgPct, pgDiff: m.pgDiff, l2: m.l2,
        l3Def: m.l3Def, l3: m.l3,
        nacPct: m.nacPct, op: m.op, missCnt: m.miss.length,
        cont: m.cont25, contPc: m.contPc, contF: m.contF,
        pat: m.pat25, patPc: m.patPc, patF: m.patF,
        anacF: m.anacF, anacAnomImp: m.anacAnomImp
      };
    }
    const yi = YEARS.indexOf(year);
    const row = (yi >= 0 && m.h) ? m.h[yi] : null;
    if (!row) {
      return {
        year, hasData: false,
        totE: 0, totU: 0, saldo: 0, eCorr: 0, u1: 0, u4: 0,
        l1: 0, intPct: 0, l4: 0, pgPct: 0, pgDiff: 0, l2: 0,
        l3Def: 0, l3: 0, nacPct: 0, op: 0, missCnt: 0,
        cont: 0, contPc: 0, contF: 0, pat: 0, patPc: 0, patF: 0,
        anacF: 0, anacAnomImp: 0
      };
    }
    const [totE, totU, eCorr, u1, u4, l1, intPct, pgPct, pgDiff, nacPct, cont, pat, mask, missCnt] = row;
    const pop = Math.max(m.pop, 1);
    const l3Def = Math.max(0, (u1 + u4) - eCorr);
    return {
      year, hasData: true,
      totE, totU, saldo: totE - totU, eCorr, u1, u4,
      l1, intPct, l4: (mask & 2) ? 1 : 0,
      pgPct, pgDiff, l2: (mask & 16) ? 1 : 0,
      l3Def, l3: (mask & 32) ? 1 : 0,
      nacPct, op: (mask & 4) ? 1 : 0, missCnt,
      cont, contPc: +(cont / pop).toFixed(2), contF: (mask & 8) ? 1 : 0,
      pat, patPc: +(pat / pop).toFixed(2), patF: (mask & 64) ? 1 : 0,
      anacF: 0, anacAnomImp: 0
    };
  }

  // =========================================================================
  // 1. Proxy Definitions (9 selectable proxies, including Multi-Year Recidiva)
  // =========================================================================
  const PROXIES = [
    {
      id: 'l1',
      label: 'Anticipazioni non restituite (art. 222)',
      short: 'Anticipazioni art. 222',
      color: '#dc2626',
      weight: 3,
      help: 'Il Comune ha chiuso l\'anno senza restituire tutto lo scoperto di conto corrente ("fido" di tesoreria) alla banca. È uno degli 8 indicatori ufficiali di deficitarietà strutturale.',
      isFlagged: (m, yv) => yv.l1 > 0,
      intensity: (m, yv) => yv.l1 <= 0 ? 0 : Math.min(1, 0.25 + 0.75 * (Math.log10(Math.max(yv.l1, 1000) / 1000) / 4)),
      metricText: (m, yv) => yv.l1 > 0 ? fmtEur(yv.l1) : 'Regolare',
      legendLabels: ['€ 0', '€ 200k', '€ 3M+']
    },
    {
      id: 'rec',
      label: 'Recidiva pluriennale (≥ 4/9 anni)',
      short: 'Recidiva 2017–25',
      color: '#9333ea',
      weight: 3,
      help: 'Comuni che tra il 2017 e il 2025 hanno registrato anomalie gravi (art. 222, art. 204, opacità o contenziosi) in almeno 4 anni su 9. Separa subito i problemi strutturali dai casi isolati.',
      isFlagged: (m) => m.recAny >= 4,
      intensity: (m) => m.recAny < 4 ? 0 : Math.min(1, 0.35 + 0.65 * ((m.recAny - 4) / 5)),
      metricText: (m) => `${m.recAny}/9 anni (L1:${m.recL1}, Op:${m.recOp})`,
      legendLabels: ['< 4 anni', '6/9 anni', '9/9 anni']
    },
    {
      id: 'l4',
      label: 'Interessi > 10% entrate (art. 204)',
      short: 'Interessi >10% art. 204',
      color: '#b91c1c',
      weight: 3,
      help: 'Proxy di cassa dell\'art. 204 TUEL: gli interessi pagati sui mutui superano il 10% delle entrate correnti (tasse + trasferimenti + tariffe). Segnale di sovraindebitamento.',
      isFlagged: (m, yv) => yv.l4 === 1,
      intensity: (m, yv) => !yv.l4 ? 0 : Math.min(1, 0.45 + 0.55 * ((yv.intPct - 10) / 6)),
      metricText: (m, yv) => yv.intPct.toFixed(2) + '%',
      legendLabels: ['< 10%', '12%', '16%+']
    },
    {
      id: 'op',
      label: 'Opacità contabile (n.a.c. / buchi €0)',
      short: 'Opacità SIOPE',
      color: '#7c3aed',
      weight: 2,
      help: 'Oltre il 20% della spesa corrente finisce nei codici generici "n.a.c." (non altrimenti classificabili) oppure mancano voci essenziali come Rifiuti, Utenze o Manutenzioni (a € 0).',
      isFlagged: (m, yv) => yv.op === 1,
      intensity: (m, yv) => {
        if (!yv.op) return 0;
        const base = Math.min(0.85, 0.25 + 0.6 * ((yv.nacPct - 15) / 40));
        return yv.missCnt === 3 ? 1.0 : Math.min(1, base + 0.08 * yv.missCnt);
      },
      metricText: (m, yv) => `${yv.nacPct.toFixed(1)}%` + (yv.missCnt ? ` (${yv.missCnt} core €0)` : ''),
      legendLabels: ['< 20%', '35%', '50%+ / 3×€0']
    },
    {
      id: 'cont',
      label: 'Contenziosi & risarcimenti alti',
      short: 'Contenziosi alti',
      color: '#ea580c',
      weight: 2,
      help: 'Spese per cause perse, liti e risarcimenti danni ≥ 3% della spesa corrente (nel 2025 ulteriormente filtrate per cronicità 2026 ≥ € 50k).',
      isFlagged: (m, yv) => yv.contF === 1,
      intensity: (m, yv) => !yv.contF ? 0 : Math.min(1, 0.3 + 0.7 * Math.min(1, yv.contPc / 200)),
      metricText: (m, yv) => `${fmtEur(yv.cont)} (€ ${yv.contPc.toFixed(0)}/ab.)`,
      legendLabels: ['Regolare', '€ 80/ab.', '€ 200+/ab.']
    },
    {
      id: 'l2',
      label: 'Partite di giro squilibrate',
      short: 'Partite di giro E9/U7',
      color: '#d97706',
      weight: 1,
      help: 'Soldi "di passaggio" (ritenute, IVA split payment, cauzioni) che per legge dovrebbero pareggiare: scarto superiore sia a € 50.000 sia al 5%.',
      isFlagged: (m, yv) => yv.l2 === 1,
      intensity: (m, yv) => !yv.l2 ? 0 : Math.min(1, 0.25 + 0.75 * Math.min(1, (yv.pgPct - 5) / 45)),
      metricText: (m, yv) => `${yv.pgPct.toFixed(1)}% (${fmtEur(Math.abs(yv.pgDiff))})`,
      legendLabels: ['≤ 5%', '20%', '50%+']
    },
    {
      id: 'l3',
      label: 'Squilibrio cassa corrente',
      short: 'Deficit cassa corr.',
      color: '#f59e0b',
      weight: 1,
      help: 'Le entrate correnti incassate nell\'anno (tasse, trasferimenti, tariffe) non hanno coperto le spese correnti + rimborso prestiti.',
      isFlagged: (m, yv) => yv.l3 === 1,
      intensity: (m, yv) => !yv.l3 ? 0 : Math.min(1, 0.2 + 0.8 * Math.min(1, (yv.l3Def / Math.max(yv.u1, 1)) / 0.25)),
      metricText: (m, yv) => yv.l3Def > 0 ? '-' + fmtEur(yv.l3Def) : 'In equilibrio',
      legendLabels: ['Attivo', '-10% U1', '-25%+ U1']
    },
    {
      id: 'pat',
      label: 'Avvocati esterni elevati',
      short: 'Patrocinio legale',
      color: '#be185d',
      weight: 1,
      help: 'Spesa per patrocinio legale esterno ≥ € 10/abitante e ≥ € 50.000 nell\'anno selezionato.',
      isFlagged: (m, yv) => yv.patF === 1,
      intensity: (m, yv) => !yv.patF ? 0 : Math.min(1, 0.35 + 0.65 * Math.min(1, (yv.patPc - 10) / 25)),
      metricText: (m, yv) => `${fmtEur(yv.pat)} (€ ${yv.patPc.toFixed(1)}/ab.)`,
      legendLabels: ['< €10/ab.', '€ 20/ab.', '€ 35+/ab.']
    },
    {
      id: 'pcc',
      label: 'Ritardi & debiti fornitori (PCC)',
      short: 'Debiti PCC MEF',
      color: '#e11d48',
      weight: 2,
      help: 'Dati ufficiali MEF-RGS Piattaforma Crediti Commerciali (8 anni: 2019–2026 S1): Tempo Medio di Ritardo ≥ +15 gg oltre la scadenza di legge, oppure debito commerciale scaduto ≥ € 100k e ≥ 10% U1 (o ≥ € 50/ab.).',
      isFlagged: (m, yv) => {
        if (yv.year === 2026) return (m.tmr26 != null && m.tmr26 >= 15) || (m.deb26 != null && m.deb26 >= 100000 && m.deb26 / Math.max(m.pop, 1) >= 50);
        if (yv.year === 2025) return m.pccF === 1;
        if (yv.year === 2024) return (m.tmr24 != null && m.tmr24 >= 15) || (m.deb24 != null && m.deb24 >= 100000 && m.deb24 / Math.max(m.pop, 1) >= 50);
        if (yv.year >= 2019 && yv.year <= 2023) {
          const t = m.tmrByYr ? m.tmrByYr[yv.year] : null;
          return t != null && t >= 15;
        }
        return false;
      },
      intensity: (m, yv) => {
        const tmr = m.tmrByYr ? m.tmrByYr[yv.year] : null;
        const deb = yv.year === 2026 ? m.deb26 : (yv.year === 2024 ? m.deb24 : (yv.year === 2025 ? m.deb25 : null));
        if (yv.year < 2019) return 0;
        const tScore = tmr != null && tmr > 0 ? Math.min(1, tmr / 75) : 0;
        const dScore = deb != null && deb > 0 ? Math.min(1, (deb / Math.max(m.pop, 1)) / 300) : 0;
        return Math.max(0.3, Math.max(tScore, dScore));
      },
      metricText: (m, yv) => {
        if (yv.year < 2019) return 'PCC dal 2019';
        const tmr = m.tmrByYr ? m.tmrByYr[yv.year] : null;
        const deb = yv.year === 2026 ? m.deb26 : (yv.year === 2024 ? m.deb24 : (yv.year === 2025 ? m.deb25 : null));
        const t = tmr != null ? `TMR ${tmr >= 0 ? '+' : ''}${tmr.toFixed(0)}gg` : 'TMR n/d';
        return deb != null ? `${t} · Deb. ${fmtEur(deb)}` : `${t} (serie 2019–26)`;
      },
      legendLabels: ['In tempo', '+25 gg', '+75 gg / Deb. alto']
    },
    {
      id: 'shock',
      label: 'Salti improvvisi (2024–25)',
      short: 'Shock 2024–25',
      color: '#0284c7',
      weight: 2,
      help: 'Rilevatore automatico di peggioramenti bruschi nel 2024–2025 rispetto alla baseline 2017–2023: nuova anticipazione art. 222 dopo 7 anni puliti, contenziosi ×4, opacità +15 pp, avvocati ×3,5 o peggioramento brusco PCC.',
      isFlagged: (m) => m.shockScore > 0,
      intensity: (m) => m.shockScore <= 0 ? 0 : Math.min(1, 0.35 + 0.65 * (m.shockScore / 6)),
      metricText: (m) => m.shockScore > 0 ? m.shockText.split(' · ')[0] : 'Stabile',
      legendLabels: ['Stabile', '1 shock', 'Multi-shock']
    },
    {
      id: 'dec',
      label: 'Picco dicembre & storni (2025)',
      short: 'Effetto Dicembre',
      color: '#f97316',
      weight: 1,
      help: 'Segnala i comuni che nel 2025 hanno concentrato ≥ 28% della spesa reale annua nel solo mese di dicembre (con spesa ≥ € 200k), oppure hanno registrato almeno 3 storni contabili negativi rilevanti (≥ € 100k totali).',
      isFlagged: (m, yv) => yv.year === 2025 && m.decF === 1,
      intensity: (m, yv) => (yv.year !== 2025 || !m.decF) ? 0 : Math.min(1, 0.35 + 0.65 * Math.min(1, Math.max((m.decPct - 20) / 30, m.negCnt / 8))),
      metricText: (m, yv) => yv.year === 2025 ? `Dic: ${m.decPct.toFixed(1)}%${m.negCnt ? ` · ${m.negCnt} storni` : ''}` : 'Solo 2025',
      legendLabels: ['Normale', '28% Dic.', '45%+ / storni']
    },
    {
      id: 'anac_rf',
      label: 'Red flag Appalti ANAC (RF1–RF6)',
      short: 'Appalti RF1–RF6',
      color: '#0d9488',
      weight: 3,
      help: 'Livello 3 (ANAC BDNCP 2025–2026, CIG per CIG): affidamenti diretti ripetuti allo stesso fornitore (RF1), gare a offerente unico (RF2), concentrazione 1° fornitore ≥45% (RF3), somma urgenza (RF4), varianti ripetute (RF5) o bandi lampo/senza gara cronico (RF6).',
      isFlagged: (m, yv) => yv.year === 2025 && m.anacRfScore > 0,
      intensity: (m, yv) => (yv.year !== 2025 || m.anacRfScore <= 0) ? 0 : Math.min(1, 0.35 + 0.65 * (m.anacRfScore / 8)),
      metricText: (m, yv) => {
        if (yv.year !== 2025 || !m.anacRf) return 'Solo 2025–26';
        const r = m.anacRf;
        const tags = [];
        if (r[11] & 1) tags.push(`Fraz:${r[5]}`);
        if (r[11] & 2) tags.push(`1-Off:${r[3]}`);
        if (r[11] & 4) tags.push(`Top1:${r[10]}%`);
        if (r[11] & 8) tags.push(`Urg:${fmtEur(r[7])}`);
        if (r[11] & 16) tags.push(`Var:${r[8]}`);
        if (r[11] & 32) tags.push(`Dir:${r[2]}%`);
        return tags.join(' · ') || 'Regolare';
      },
      legendLabels: ['Regolare', '1–2 RF', 'Multi-RF']
    },
    {
      id: 'osl',
      label: 'Gestione Commissariale / OSL',
      short: 'OSL / Dissesto',
      color: '#991b1b',
      weight: 2,
      help: 'Comuni che nell\'anagrafica ufficiale SIOPE (Banca d\'Italia) risultano affiancati da una Gestione Commissariale / Organo Straordinario di Liquidazione (OSL) attiva per gestire debiti pregressi da dissesto finanziario.',
      isFlagged: (m) => m.osl != null,
      intensity: (m) => !m.osl ? 0 : Math.min(1, 0.55 + 0.45 * Math.min(1, Math.log10(Math.max(m.osl[2], 10000) / 10000) / 3)),
      metricText: (m) => m.osl ? `OSL attiva (pag. ${fmtEur(m.osl[2])})` : 'Nessuna OSL',
      legendLabels: ['No OSL', 'OSL attiva', 'OSL >€ 5M']
    },
    {
      id: 'anac',
      label: 'Anomalie ANAC (contratto > bilancio)',
      short: 'Errori ANAC BDNCP',
      color: '#0f766e',
      weight: 2,
      help: 'Incrocio Livello 2A (finestra 2025–2026) con ANAC BDNCP: almeno un contratto pubblico registrato con importo superiore all\'intera spesa annua SIOPE del Comune.',
      isFlagged: (m, yv) => yv.anacF === 1,
      intensity: (m, yv) => !yv.anacF ? 0 : Math.min(1, 0.45 + 0.55 * Math.min(1, Math.log10(Math.max(yv.anacAnomImp / Math.max(yv.totU, 1), 1)) / 2)),
      metricText: (m, yv) => yv.anacF ? `${fmtEur(yv.anacAnomImp)} (${(yv.anacAnomImp / Math.max(yv.totU, 1)).toFixed(1)}×)` : 'Solo finestra 2025',
      legendLabels: ['Coerente', '5× SIOPE', '50×+ SIOPE']
    }
  ];

  const PROXY_MAP = Object.fromEntries(PROXIES.map(p => [p.id, p]));

  // =========================================================================
  // 2. App State + Persistent Watchlist / Comparison (localStorage)
  // =========================================================================
  function loadLocalJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function saveLocalJson(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }

  const state = {
    year: 2025,
    timelapseTimer: null,
    activeTab: 'home',
    selectedProxies: new Set(['l1', 'l4', 'op', 'cont', 'anac']),
    mapMode: 'comuni',
    mapMetric: 'proxy', // 'proxy' or key of MAP_METRICS
    onlyFlaggedHighlight: true,
    geoRegion: '',
    geoProvince: '',
    expSearch: '',
    expManualSort: false,
    expFascia: '',
    expVerdict: '',
    expMinPop: 0,
    expSortCol: 'sev',
    expSortDir: 'desc',
    expPage: 1,
    expPageSize: 50,
    expSubView: 'table', // 'table' | 'peers' | 'elections' | 'fiscal'
    expFiscalTbl: 'tax', // 'tax' | 'srv'
    expFiscalC2Mode: 'tax', // 'tax' | 'srv'
    anacMacroGrp: 'core', // 'core' | 'forensic' | 'eu' | 'pa' | 'all'
    dossierCat: 'all',
    currentDrawerMuni: null,
    currentDrawerAnac: null,
    currentDrawerSan: null,
    anacConcTbl: 'conc_cases', // 'conc_cases' | 'conc_ents' | 'conc_wins' | 'conc_regs'
    anacConcDom: 'ALL',
    activeTutorial: 'sanita',
    drawerHistMetric: 'l1',
    drawerFinTab: 'spend', // 'spend' | 'rev' | 'monthly'
    drawerSpendMode: 'pc', // 'pc' (€/ab vs peers) or 'eur' (totale €)
    cmpHistMetric: 'l1',
    anacSubView: 'entities', // 'entities' | 'splits' | 'suppliers' | 'cases'
    anacSearch: '',
    anacSubtypes: new Set(),
    anacSelectedCfs: new Set(),
    anacTaxExpanded: new Set(['LOCALI', 'SANITA']),
    anacTaxEntSearch: '',
    anacReg: '',
    anacRfFilter: '',
    anacSplitTier: 'clean',
    anacYrFrom: 2017,
    anacYrTo: 2026,
    anacSort: {}, // viewKey -> { col, dir: 'asc'|'desc' }
    anacSectorId: 'PSICOLOGIA',
    anacSectorSub: 'cigs',
    anacEconRegime: 'sf140',
    anacEconOverMode: 'delay',
    anacEconTbl: 'bunch',
    netFocusType: 'ent',
    netFocusCf: '',
    netHistory: [],
    netTbl: 'mono',
    netExcludeTypos: true,
    anacPnrrTbl: 'pnrr_ents',
    anacPnrrMode: 'reg',
    anacSubMode: 'reg',
    anacRigTbl: 'rig_cover',
    anacRigChart1Mode: 'reg',
    anacRigChart2Mode: 'scatter',
    anacPartTbl: 'part_pa',
    anacPartC1Mode: 'reg',
    anacPartC2Mode: 'ateco',
    anacForTbl: 'for_cup',
    anacForC1Mode: 'benf',
    anacForC2Mode: 'both',
    anacEuTbl: 'eu_double',
    anacEuC1Mode: 'reg',
    anacEuC2Mode: 'themes',
    anacSanTbl: 'san_reg',
    anacSanC1Mode: 'lea_mob',
    anacSanC2Mode: 'trend',
    anacPage: 1,
    compareIds: loadLocalJson('obc_compare_v1', []),
    watchlist: loadLocalJson('obc_watchlist_v1', {}), // { id: { note: '', addedAt: ts } }
    zoom: 1,
    panX: 0,
    panY: 0,
  };

  function isStarred(id) { return Boolean(state.watchlist[id]); }
  function isCompared(id) { return state.compareIds.includes(id); }
  function updateWorkspaceBadge() {
    const el = document.getElementById('ws-tab-badge');
    if (!el) return;
    const w = Object.keys(state.watchlist).length;
    const c = state.compareIds.length;
    el.textContent = (w + c) > 0 ? `★${w} · ⇄${c}` : '0';
  }
  function toggleWatchlist(id, silent = false) {
    const m = COMUNI.find(x => x.id === id);
    if (!m) return;
    if (state.watchlist[id]) {
      delete state.watchlist[id];
      if (!silent) showToast(`${m.ente} rimosso dalla Watchlist`);
    } else {
      state.watchlist[id] = { note: '', addedAt: Date.now() };
      if (!silent) showToast(`★ ${m.ente} salvato nella Watchlist`);
    }
    saveLocalJson('obc_watchlist_v1', state.watchlist);
    updateWorkspaceBadge();
    syncDrawerButtons();
    if (state.activeTab === 'explorer') renderExplorerTable();
    if (state.activeTab === 'workspace') renderWorkspace();
  }
  function setWatchlistNote(id, note) {
    if (!state.watchlist[id]) {
      state.watchlist[id] = { note: note || '', addedAt: Date.now() };
    } else {
      state.watchlist[id].note = note || '';
    }
    saveLocalJson('obc_watchlist_v1', state.watchlist);
    updateWorkspaceBadge();
    syncDrawerButtons();
  }
  function toggleCompare(id) {
    const m = COMUNI.find(x => x.id === id);
    if (!m) return;
    const idx = state.compareIds.indexOf(id);
    if (idx >= 0) {
      state.compareIds.splice(idx, 1);
      showToast(`${m.ente} rimosso dal confronto`);
    } else {
      if (state.compareIds.length >= 4) {
        showToast('Massimo 4 comuni nel confronto: rimuovine uno prima.');
        return;
      }
      state.compareIds.push(id);
      showToast(`⇄ ${m.ente} aggiunto al confronto (${state.compareIds.length}/4)`);
    }
    saveLocalJson('obc_compare_v1', state.compareIds);
    updateWorkspaceBadge();
    syncDrawerButtons();
    if (state.activeTab === 'explorer') renderExplorerTable();
    if (state.activeTab === 'workspace') renderWorkspace();
  }
  function syncDrawerButtons() {
    const m = state.currentDrawerMuni;
    if (!m) return;
    const bs = document.getElementById('dr-btn-star');
    const bc = document.getElementById('dr-btn-cmp');
    if (bs) {
      const on = isStarred(m.id);
      bs.classList.toggle('active', on);
      bs.innerHTML = on ? '&#9733; In Watchlist' : '&#9734; Watchlist';
    }
    if (bc) {
      const on = isCompared(m.id);
      bc.classList.toggle('active', on);
      bc.innerHTML = on ? '&#8644; Nel Confronto' : '&#8644; Confronta';
    }
  }

  // =========================================================================
  // 3. Formatting & Color Helpers
  // =========================================================================
  function fmtEur(n) {
    if (n == null || isNaN(n)) return '—';
    const abs = Math.abs(n);
    const sign = n < 0 ? '-' : '';
    if (abs >= 1e9) return sign + '€ ' + (abs / 1e9).toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' Mld';
    if (abs >= 1e6) return sign + '€ ' + (abs / 1e6).toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' M';
    return sign + '€ ' + Math.round(abs).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }
  function fmtEurExact(n) {
    if (n == null || isNaN(n)) return '—';
    const sign = n < 0 ? '-' : '';
    const [ip, dp] = Math.abs(Number(n)).toFixed(2).split('.');
    return sign + '€ ' + ip.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ',' + dp;
  }
  function fmtInt(n) {
    if (n == null || isNaN(n)) return '—';
    return Math.round(Number(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }
  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function severityColor(t) {
    if (t <= 0) return '#e2e8f0';
    const stops = [
      [0.01, [254, 240, 138]],
      [0.30, [251, 191, 36]],
      [0.58, [249, 115, 22]],
      [0.82, [220, 38, 38]],
      [1.00, [126, 34, 206]],
    ];
    for (let i = 0; i < stops.length - 1; i++) {
      const [t0, c0] = stops[i];
      const [t1, c1] = stops[i + 1];
      if (t <= t1) {
        const f = Math.max(0, Math.min(1, (t - t0) / (t1 - t0)));
        const r = Math.round(c0[0] + (c1[0] - c0[0]) * f);
        const g = Math.round(c0[1] + (c1[1] - c0[1]) * f);
        const b = Math.round(c0[2] + (c1[2] - c0[2]) * f);
        return `rgb(${r},${g},${b})`;
      }
    }
    return 'rgb(126,34,206)';
  }

  function computeSev(m, year = state.year) {
    const yv = getYrView(m, year);
    const active = [...state.selectedProxies].map(id => PROXY_MAP[id]).filter(Boolean);
    if (!active.length || !yv.hasData) return { score: 0, norm: 0, matched: [], yv };
    if (active.length === 1) {
      const p = active[0];
      const flagged = p.isFlagged(m, yv);
      return {
        score: flagged ? Math.max(1, Math.round(p.intensity(m, yv) * 10)) : 0,
        norm: flagged ? p.intensity(m, yv) : 0,
        matched: flagged ? [p] : [],
        yv
      };
    }
    let score = 0;
    let maxPossible = 0;
    const matched = [];
    for (const p of active) {
      maxPossible += p.weight;
      if (p.isFlagged(m, yv)) {
        score += p.weight;
        matched.push(p);
      }
    }
    const cap = Math.min(maxPossible, 9);
    const norm = score === 0 ? 0 : Math.min(1, 0.15 + 0.85 * (score / Math.max(cap, 1)));
    return { score, norm, matched, yv };
  }

  function getGeoFilteredComuni() {
    return COMUNI.filter(m => {
      if (state.geoRegion && m.reg !== state.geoRegion) return false;
      if (state.geoProvince && m.prov !== state.geoProvince) return false;
      return true;
    });
  }

  function normTxt(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’'`]/g, "'");
  }

  function comuneMatchRank(m, q) {
    if (!q) return 0;
    const ente = normTxt(m.ente);
    const prov = normTxt(m.prov);
    const sigla = normTxt(m.sigla);
    const reg = normTxt(m.reg);
    if (ente === q || ente.startsWith(q + ' ') || ente.startsWith(q + "'")) return 0;
    if (ente.startsWith(q)) return 1;
    if (ente.includes(' ' + q) || ente.includes('-' + q) || ente.includes("'" + q)) return 2;
    if (ente.includes(q)) return 3;
    if ((m.cf && normTxt(m.cf).includes(q)) || (m.ist && normTxt(m.ist).includes(q))) return 3;
    if (prov === q || sigla === q) return 4;
    if (prov.includes(q) || reg.includes(q)) return 5;
    return 99;
  }

  function textMatchRank(primary, q, secondary) {
    if (!q) return 0;
    const p = normTxt(primary);
    if (p === q || p.startsWith(q + ' ') || p.startsWith('comune di ' + q)) return 0;
    if (p.startsWith(q)) return 1;
    if (p.includes(' ' + q) || p.includes('-' + q) || p.includes("'" + q)) return 2;
    if (p.includes(q)) return 3;
    if (secondary && normTxt(secondary).includes(q)) return 4;
    return 99;
  }

  function getExplorerFilteredComuni() {
    const q = normTxt(state.expSearch.trim());
    return COMUNI.filter(m => {
      if (state.geoRegion && m.reg !== state.geoRegion) return false;
      if (state.geoProvince && m.prov !== state.geoProvince) return false;
      if (state.expFascia && m.fa !== state.expFascia) return false;
      if (state.expMinPop > 0 && m.pop < state.expMinPop) return false;
      if (q && comuneMatchRank(m, q) >= 99) return false;
      if (state.expVerdict) {
        const s = computeSev(m);
        if (state.expVerdict === 'flagged' && s.score === 0) return false;
        if (state.expVerdict === 'lean' && (!m.lean || !m.lean.length)) return false;
        if (state.expVerdict === 'confermato' && (!m.l2b || m.l2b.cat !== 'confermato')) return false;
        if (state.expVerdict === 'sommerso' && (!m.l2b || m.l2b.cat !== 'sommerso')) return false;
        if (state.expVerdict === 'spiegato' && (!m.l2b || m.l2b.cat !== 'spiegato')) return false;
        if (state.expVerdict === 'all3zero' && !(s.yv.missCnt === 3 && s.yv.op === 1)) return false;
      }
      return true;
    });
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 2600);
  }

  // =========================================================================
  // 4. Year Selector Bar & Proxy Selector Rendering
  // =========================================================================
  function renderYearPills() {
    const wrap = document.getElementById('year-pills');
    wrap.innerHTML = YEARS.map(y =>
      `<button class="year-pill ${y === state.year ? 'active' : ''}" data-year="${y}" title="${y === 2026 ? 'Esercizio 2026 in corso (parziale non chiuso al 31/12)' : 'Esercizio chiuso ' + y}">${y === 2026 ? '2026*' : y}</button>`
    ).join('');
    wrap.querySelectorAll('.year-pill').forEach(btn => {
      btn.onclick = () => {
        stopTimelapse();
        state.year = Number(btn.dataset.year);
        refreshAll();
      };
    });
    const note = document.getElementById('year-context-note');
    note.innerHTML = state.year === 2026
      ? `Anno selezionato: <strong style="color:var(--warn);">2026* (in corso, non ancora chiuso al 31/12)</strong> — SIOPE parziale + PCC MEF 1° sem. 2026 (al 30/06) + Appalti ANAC 2025–2026`
      : (state.year === 2025
        ? `Anno selezionato: <strong>2025</strong> (ultimo esercizio chiuso + cronicità 2026, ANAC BDNCP &amp; Lean 4)`
        : `Anno storico: <strong>${state.year}</strong> (SIOPE armonizzato D.Lgs. 118/2011 · ANAC &amp; Lean 4 si riferiscono al 2025)`);
  }

  function stopTimelapse() {
    if (state.timelapseTimer) {
      clearInterval(state.timelapseTimer);
      state.timelapseTimer = null;
      const btn = document.getElementById('btn-timelapse');
      btn.classList.remove('playing');
      btn.innerHTML = '&#9654; Play 2017&rarr;2025';
    }
  }

  function toggleTimelapse() {
    if (state.timelapseTimer) {
      stopTimelapse();
      return;
    }
    const btn = document.getElementById('btn-timelapse');
    btn.classList.add('playing');
    btn.innerHTML = '&#10074;&#10074; Pausa';
    if (state.year === YEARS[YEARS.length - 1]) state.year = YEARS[0];
    refreshAll();
    state.timelapseTimer = setInterval(() => {
      const idx = YEARS.indexOf(state.year);
      if (idx >= YEARS.length - 1) {
        stopTimelapse();
        return;
      }
      state.year = YEARS[idx + 1];
      refreshAll();
    }, 1150);
  }

  // Extra structured plain-Italian explanations (why it matters + false-positive caution) for every proxy
  const PROXY_DETAILS = {
    l1: {
      why: 'Un Comune in salute chiude l\'anno in positivo o a zero con la banca tesoriera. Restare "in rosso" sul fido al 31 dicembre è uno degli 8 parametri ufficiali di deficitarietà strutturale del Ministero dell\'Interno.',
      caution: 'Verificare se il Comune è già in piano di riequilibrio/dissesto o se ha incassato trasferimenti statali nei primi giorni di gennaio. La recidiva su più anni (es. 5–8 anni su 9) esclude quasi sempre un caso isolato.'
    },
    rec: {
      why: 'Un singolo anno storto può capitare (una causa eccezionale, un rimborso tardivo). Avere violazioni gravi in almeno 4 anni su 9 (2017–2025) separa i problemi cronici dagli incidenti isolati.',
      caution: 'Controllare nella striscia 2017–2025 della Scheda Comune se il trend sta migliorando (es. anomalie solo nel 2017–2020) o peggiorando negli ultimi anni.'
    },
    l4: {
      why: 'Se più di 1 euro su 10 delle entrate correnti se ne va solo per pagare interessi sui mutui, il Comune ha pochissimo margine per i servizi ai cittadini (art. 204 TUEL).',
      caution: 'È una proxy di cassa SIOPE: un pagamento cumulativo o un\'estinzione anticipata di un mutuo può far salire il rapporto in un singolo anno. Controllare la recidiva pluriennale.'
    },
    op: {
      why: 'I codici "n.a.c." ("non altrimenti classificabili") sono un calderone generico: se ci finisce oltre il 20% della spesa corrente, o se voci obbligatorie come Rifiuti/Utenze risultano a € 0, diventa impossibile per cittadini e revisori capire dove vanno i soldi.',
      caution: 'A volte deriva da software contabili vecchi o errori di codifica del tesoriere, ma resta una grave carenza di trasparenza contabile da segnalare e verificare sui mandati.'
    },
    cont: {
      why: 'Cause perse, transazioni e risarcimenti danni alti e ripetuti sono spesso il segnale a valle di gare gestite male, espropri irregolari, debiti fuori bilancio o negligenze amministrative.',
      caution: 'Un singolo grande esproprio storico o una sentenza decennale può creare un picco una tantum: verificare la cronicità 2026 e il grafico 2017–2025 nella Scheda Comune.'
    },
    l2: {
      why: 'Le partite di giro sono soldi "di passaggio" per conto di terzi (IVA split payment, ritenute IRPEF/INPS, cauzioni). Scarti enormi (20–50%+) indicano ritardi nei versamenti allo Stato o uso improprio come "parcheggio" fuori bilancio.',
      caution: 'Scarti lievi (5–10%) in un solo anno sono spesso innocui: l\'IVA e le ritenute trattenute a dicembre si versano allo Stato entro il 16 gennaio dell\'anno successivo.'
    },
    l3: {
      why: 'Indica che nell\'anno il Comune ha pagato più spese ordinarie + rimborso prestiti di quante entrate correnti (tasse, trasferimenti, tariffe) abbia effettivamente incassato.',
      caution: 'Un Comune con un buon fondo cassa accumulato negli anni precedenti può avere un deficit di cassa corrente temporaneo senza essere in crisi. Incrociarlo con fido scoperto (L1) e debiti fornitori (PCC).'
    },
    pat: {
      why: 'Una spesa pro-capite alta per avvocati esterni (≥ € 10/ab. e ≥ € 50k) può segnalare contenzioso cronico, assenza di avvocatura interna o affidamenti legali concentrati sempre sugli stessi studi.',
      caution: 'Comuni molto piccoli o turistici possono superare € 10/ab. con poche cause urbanistiche complesse. Controllare anche la sezione Radar Appalti (ANAC) per vedere a chi vanno gli incarichi.'
    },
    pcc: {
      why: 'I dati ufficiali MEF-RGS (Piattaforma Crediti Commerciali) mostrano ciò che la sola cassa nasconde: i debiti verso imprese e fornitori lasciati non pagati e i giorni di ritardo oltre la scadenza di legge (30 gg).',
      caution: 'La nota "calcolato PCC" (invece di "comunicato ente") indica che il Comune non ha trasmesso la comunicazione annuale dello stock debito: il dato può includere vecchie fatture pre-2019 non chiuse in piattaforma.'
    },
    shock: {
      why: 'Confronta il 2024–2025 con i 7 anni precedenti (2017–2023) per intercettare subito i comuni "sani" che sono peggiorati di colpo (es. nuovo fido scoperto, contenziosi ×4, opacità +15 pp o ritardi fornitori esplosi).',
      caution: 'Un salto improvviso è un campanello da investigare subito sulle delibere dell\'ultimo anno (cambio giunta, sentenza improvvisa, crisi di una municipalizzata).'
    },
    dec: {
      why: 'Concentrare oltre il 28% della spesa annua nel solo mese di dicembre (o avere molti storni negativi) è un classico segnale di corsa ai pagamenti di fine anno o aggiustamenti contabili frettolosi.',
      caution: 'Nei comuni piccoli un singolo stato avanzamento lavori (SAL) di un\'opera PNRR pagato a dicembre può spiegare il picco. Verificare la curva mensile nella Scheda Comune.'
    },
    anac_rf: {
      why: 'Incrocia 3 milioni di singoli appalti ANAC (2025–2026) per calcolare 6 indicatori statistici europei di concorrenza e concentrazione (Opentender): affidamenti diretti ripetuti sotto soglia, offerente unico, concentrazione 1° fornitore, somma urgenza, varianti ripetute e bandi lampo.',
      caution: 'I red flag sono indicatori statistici di rischio, mai prove automatiche di reato. Apri il tab "Radar Appalti" e i link diretti ai CIG ANAC per controllare le determine ufficiali.'
    },
    osl: {
      why: 'Un Organo Straordinario di Liquidazione (OSL) o Gestione Commissariale esiste nei comuni che hanno dichiarato dissesto finanziario (art. 244 TUEL) o hanno una gestione separata del debito storico (es. Roma). Incrociarlo con i nostri proxy mostra subito chi è già commissariato e chi invece è un "caso sommerso".',
      caution: 'L\'OSL può restare aperta per molti anni anche dopo che il Comune ordinario ha riequilibrato i conti correnti, finché non chiude tutti i vecchi crediti/debiti della massa passiva.'
    },
    anac: {
      why: 'Segnala i 77 comuni dove in ANAC BDNCP risulta registrato un singolo contratto di importo superiore all\'intera spesa annua del Comune: spesso sono errori di digitazione con zeri in più, ma talvolta concessioni pluriennali opache.',
      caution: 'Verificare sempre se si tratta di una concessione pluriennale (es. 15–30 anni di servizi) o di un errore di inserimento del RUP sulla piattaforma ANAC.'
    }
  };

  function showProxyExplainer(pid) {
    const box = document.getElementById('proxy-explainer');
    const p = PROXY_MAP[pid];
    const det = PROXY_DETAILS[pid];
    if (!box || !p) return;
    if (box.dataset.openPid === pid && box.classList.contains('open')) {
      box.classList.remove('open');
      box.dataset.openPid = '';
      return;
    }
    box.dataset.openPid = pid;
    box.style.borderLeftColor = p.color;
    box.innerHTML = `
      <div class="proxy-explainer-head">
        <div>
          <span style="display:inline-block; width:10px; height:10px; border-radius:50%; background:${p.color}; margin-right:6px;"></span>
          <strong style="font-size:13.5px; color:var(--navy-900);">${escHtml(p.label)}</strong>
        </div>
        <button class="btn btn-outline btn-sm" id="btn-close-pexp" style="padding:2px 8px;">Chiudi &times;</button>
      </div>
      <div class="proxy-explainer-cols">
        <div><strong>Cos'è (in parole semplici)</strong>${escHtml(p.help)}</div>
        <div><strong>Perché è un campanello d'allarme</strong>${escHtml(det ? det.why : '')}</div>
        <div><strong>Come verificarlo (evitare falsi positivi)</strong>${escHtml(det ? det.caution : '')}</div>
      </div>
    `;
    box.classList.add('open');
    document.getElementById('btn-close-pexp').onclick = () => {
      box.classList.remove('open');
      box.dataset.openPid = '';
    };
  }

  const PROXY_GROUPS = [
    { title: '1. Liquidità, Debiti & Crisi', ids: ['l1', 'l4', 'l3', 'pcc', 'osl'] },
    { title: '2. Contabilità & Contenziosi', ids: ['op', 'cont', 'l2', 'pat', 'dec'] },
    { title: '3. Appalti, Trend & Recidiva', ids: ['anac_rf', 'anac', 'shock', 'rec'] }
  ];

  function toggleProxyPopover(forceOpen) {
    const pop = document.getElementById('proxy-popover');
    const btn = document.getElementById('btn-proxy-popover');
    if (!pop || !btn) return;
    const willOpen = forceOpen !== undefined ? Boolean(forceOpen) : pop.hidden;
    pop.hidden = !willOpen;
    btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
  }

  function renderProxyPills() {
    const wrap = document.getElementById('proxy-pills');
    const chipsWrap = document.getElementById('proxy-active-chips');
    const cntBadge = document.getElementById('proxy-count-badge');
    const pool = getGeoFilteredComuni();

    const cntMap = {};
    for (const p of PROXIES) {
      let cnt = 0;
      for (const m of pool) {
        const yv = getYrView(m, state.year);
        if (yv.hasData && p.isFlagged(m, yv)) cnt++;
      }
      cntMap[p.id] = cnt;
    }

    if (cntBadge) cntBadge.textContent = `${state.selectedProxies.size}/${PROXIES.length}`;

    // Single-row compact active chips summary
    if (chipsWrap) {
      const actList = PROXIES.filter(p => state.selectedProxies.has(p.id));
      if (actList.length === PROXIES.length) {
        chipsWrap.innerHTML = `<span class="proxy-mini-summary" id="proxy-open-summary" title="Clicca per modificare la selezione">Tutti i ${PROXIES.length} indicatori attivi</span>`;
        const sumEl = document.getElementById('proxy-open-summary');
        if (sumEl) sumEl.onclick = () => toggleProxyPopover(true);
      } else {
        const maxShow = 6;
        const shown = actList.slice(0, maxShow).map(p => `
          <span class="proxy-mini-chip" data-open-help="${p.id}" title="${escHtml(p.label)} (${fmtInt(cntMap[p.id])} comuni) — clicca per spiegazione">
            <span class="dot" style="background:${p.color};"></span>
            <span>${escHtml(p.short || p.label)}</span>
            <button type="button" class="rm" data-rm-pid="${p.id}" title="Disattiva ${escHtml(p.short || p.label)}">&times;</button>
          </span>`).join('');
        const extra = actList.length > maxShow ? `<span class="proxy-mini-summary" id="proxy-open-more">+${actList.length - maxShow} altri</span>` : '';
        chipsWrap.innerHTML = shown + extra;
        chipsWrap.querySelectorAll('[data-rm-pid]').forEach(rb => {
          rb.onclick = (e) => {
            e.stopPropagation();
            if (state.selectedProxies.size > 1) {
              state.selectedProxies.delete(rb.dataset.rmPid);
              refreshAll();
            } else {
              showToast('Mantieni almeno un indicatore attivo.');
            }
          };
        });
        chipsWrap.querySelectorAll('.proxy-mini-chip[data-open-help]').forEach(ch => {
          ch.onclick = () => {
            toggleProxyPopover(true);
            showProxyExplainer(ch.dataset.openHelp);
          };
        });
        const moreEl = document.getElementById('proxy-open-more');
        if (moreEl) moreEl.onclick = () => toggleProxyPopover(true);
      }
    }

    // 3-column categorized selector inside popover
    wrap.innerHTML = PROXY_GROUPS.map(grp => {
      const items = grp.ids.map(id => PROXY_MAP[id]).filter(Boolean);
      return `<div class="proxy-grp-col">
        <div class="proxy-grp-title">${escHtml(grp.title)}</div>
        ${items.map(p => {
          const active = state.selectedProxies.has(p.id);
          return `<button type="button" class="proxy-pill ${active ? 'active' : ''}" data-pid="${p.id}" title="${escHtml(p.label)} — Shift+clic per isolarlo">
            <span class="proxy-pill-left">
              <span class="dot" style="background:${p.color};"></span>
              <span class="proxy-pill-lbl">${escHtml(p.label)}</span>
            </span>
            <span class="proxy-pill-right">
              <span class="cnt">${fmtInt(cntMap[p.id] || 0)}</span>
              <span class="proxy-help" data-help="${p.id}" title="Spiegazione di questo indicatore">?</span>
            </span>
          </button>`;
        }).join('')}
      </div>`;
    }).join('');

    wrap.querySelectorAll('.proxy-help[data-help]').forEach(h => {
      h.addEventListener('click', (e) => {
        e.stopPropagation();
        showProxyExplainer(h.dataset.help);
      });
    });

    wrap.querySelectorAll('.proxy-pill').forEach(btn => {
      btn.addEventListener('click', (e) => {
        if (e.target.closest('.proxy-help')) return;
        const pid = btn.dataset.pid;
        if (e.shiftKey || e.altKey) {
          state.selectedProxies = new Set([pid]);
        } else {
          if (state.selectedProxies.has(pid)) {
            if (state.selectedProxies.size > 1) state.selectedProxies.delete(pid);
            else showToast('Mantieni almeno un campanello d\'allarme attivo.');
          } else {
            state.selectedProxies.add(pid);
          }
        }
        refreshAll();
      });
    });

    const slot = document.getElementById('geo-filter-slot');
    if (state.geoProvince) {
      slot.innerHTML = `<span class="active-geo-chip">Provincia: ${escHtml(state.geoProvince)} <button id="clear-geo" title="Torna a Tutta Italia">&times;</button></span>`;
    } else if (state.geoRegion) {
      slot.innerHTML = `<span class="active-geo-chip">Regione: ${escHtml(state.geoRegion)} <button id="clear-geo" title="Torna a Tutta Italia">&times;</button></span>`;
    } else {
      slot.innerHTML = '';
    }
    const clr = document.getElementById('clear-geo');
    if (clr) clr.onclick = clearGeoFilter;

    // Floating banner directly inside the map so it's always visible even when scrolled down
    const mapBanner = document.getElementById('map-geo-banner');
    if (mapBanner) {
      if (state.geoProvince) {
        mapBanner.style.display = 'inline-flex';
        mapBanner.innerHTML =
          `<span>Prov. ${escHtml(state.geoProvince)}</span>` +
          (state.geoRegion ? `<button type="button" class="mgb-step" id="mgb-to-reg" title="Allarga a tutta la regione ${escHtml(state.geoRegion)}">&larr; ${escHtml(state.geoRegion)}</button>` : '') +
          `<button type="button" class="mgb-back" id="mgb-to-italy" title="Torna alla visualizzazione su Tutta Italia">&larr; Tutta Italia &times;</button>`;
        const toReg = document.getElementById('mgb-to-reg');
        if (toReg) toReg.onclick = () => {
          state.geoProvince = '';
          syncGeoDropdowns();
          zoomToGeoFeature('region', state.geoRegion);
          refreshAll();
        };
        document.getElementById('mgb-to-italy').onclick = clearGeoFilter;
      } else if (state.geoRegion) {
        mapBanner.style.display = 'inline-flex';
        mapBanner.innerHTML =
          `<span>Filtro: ${escHtml(state.geoRegion)}</span>` +
          `<button type="button" class="mgb-back" id="mgb-to-italy" title="Torna alla visualizzazione su Tutta Italia">&larr; Tutta Italia &times;</button>`;
        document.getElementById('mgb-to-italy').onclick = clearGeoFilter;
      } else {
        mapBanner.style.display = 'none';
        mapBanner.innerHTML = '';
      }
    }

    // Inline reset chip in Regional Incidence chart header
    const regSlot = document.getElementById('reg-chart-reset-slot');
    const regHint = document.getElementById('reg-chart-hint');
    if (regSlot) {
      if (state.geoRegion || state.geoProvince) {
        const lbl = state.geoProvince ? `Prov. ${state.geoProvince}` : state.geoRegion;
        regSlot.innerHTML = `<button type="button" class="reg-reset-btn" id="btn-clear-reg-chart" title="Rimuovi filtro territoriale e mostra Tutta Italia">${escHtml(lbl)} &middot; Tutta Italia &times;</button>`;
        document.getElementById('btn-clear-reg-chart').onclick = clearGeoFilter;
        if (regHint) regHint.style.display = 'none';
      } else {
        regSlot.innerHTML = '';
        if (regHint) regHint.style.display = '';
      }
    }
  }

  function clearGeoFilter() {
    state.geoRegion = '';
    state.geoProvince = '';
    syncGeoDropdowns();
    resetMapView();
    refreshAll();
  }

  // =========================================================================
  // 5. KPI Strip & Right-Column Top List + Regional Chart
  // =========================================================================
  let regionChart = null;
  let peerChart = null;
  let histChart = null;
  let spendChart = null;
  let cmpSpendChart = null;
  let cmpHistChart = null;
  let ovTrendChart = null;
  let ovPccChart = null;
  let anacYrChart = null;
  let anacBubbleChart = null;
  let anacTopChart = null;
  let expDistChart = null;
  let expTopChart = null;
  let econBunchChart = null;
  let econBunchRegChart = null;
  let econOverChart = null;
  let peerDistChart = null;
  let elecCycleChart = null;
  let pnrrMainChart = null;
  let subMainChart = null;
  let rigRegChart = null;
  let rigScatterChart = null;
  let partRegChart = null;
  let partAtecoChart = null;
  let forBenfChart = null;
  let forSurgChart = null;
  let euRegChart = null;
  let euThemeChart = null;
  let fiscalScatterChart = null;
  let fiscalRegChart = null;
  let sanC1Chart = null;
  let sanC2Chart = null;

  // =========================================================================
  // Editorial 2x Retina PNG Exporter (charts + Italy map with header/footer)
  // =========================================================================
  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function buildEditorialCanvas(srcCanvas, opts) {
    if (!srcCanvas || !srcCanvas.width || !srcCanvas.height) return null;
    const W = opts.width || 1600;
    const H = opts.height || 1040;
    const out = document.createElement('canvas');
    out.width = W;
    out.height = H;
    const ctx = out.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    // Clean ivory/white editorial card background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);

    // Top accent bar gradient (navy -> royal -> teal)
    const barGrad = ctx.createLinearGradient(0, 0, W, 0);
    barGrad.addColorStop(0, '#0b1f3a');
    barGrad.addColorStop(0.55, '#1d4ed8');
    barGrad.addColorStop(1, '#0d9488');
    ctx.fillStyle = barGrad;
    ctx.fillRect(0, 0, W, 12);

    // Brand monogram badge "OS"
    const padX = 56;
    roundRectPath(ctx, padX, 34, 48, 48, 10);
    ctx.fillStyle = '#0b1f3a';
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 22px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('OS', padX + 24, 59);

    // Kicker + Title + Subtitle
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#1d4ed8';
    ctx.font = '800 14px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
    ctx.fillText((opts.kicker || 'OSSERVATORIO SPESA PUBBLICA ITALIA').toUpperCase(), padX + 64, 49);

    ctx.fillStyle = '#0f172a';
    ctx.font = '800 28px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
    const titleStr = String(opts.title || 'Visualizzazione Dati');
    ctx.fillText(titleStr.length > 74 ? titleStr.slice(0, 73) + '…' : titleStr, padX + 64, 80);

    ctx.fillStyle = '#475569';
    ctx.font = '500 17px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
    const subStr = String(opts.subtitle || '');
    ctx.fillText(subStr.length > 110 ? subStr.slice(0, 109) + '…' : subStr, padX, 114);

    // Divider line
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padX, 134);
    ctx.lineTo(W - padX, 134);
    ctx.stroke();

    // Inner chart frame
    const boxX = padX;
    const boxY = 152;
    const boxW = W - padX * 2;
    const boxH = H - boxY - 82;
    roundRectPath(ctx, boxX, boxY, boxW, boxH, 14);
    ctx.fillStyle = opts.bgFill || '#fcfdff';
    ctx.fill();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Draw source canvas preserving aspect ratio cleanly
    const innerPad = 24;
    const availW = boxW - innerPad * 2;
    const availH = boxH - innerPad * 2;
    const ratio = Math.min(availW / srcCanvas.width, availH / srcCanvas.height);
    const dw = srcCanvas.width * ratio;
    const dh = srcCanvas.height * ratio;
    const dx = boxX + (boxW - dw) / 2;
    const dy = boxY + (boxH - dh) / 2;
    ctx.drawImage(srcCanvas, dx, dy, dw, dh);

    // Optional vector legend overlay for Italy Map export
    if (opts.mapLegend) {
      const lx = boxX + boxW - 310;
      const ly = boxY + boxH - 102;
      roundRectPath(ctx, lx, ly, 286, 82, 10);
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.fill();
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.font = '700 13px system-ui, -apple-system, sans-serif';
      ctx.fillText(opts.mapLegend.title || 'Legenda', lx + 14, ly + 22);

      const lg = ctx.createLinearGradient(lx + 14, 0, lx + 272, 0);
      if (opts.mapLegend.isPerCapita) {
        lg.addColorStop(0, '#e0f2fe'); lg.addColorStop(0.5, '#0284c7'); lg.addColorStop(1, '#1e1b4b');
      } else {
        lg.addColorStop(0, '#e2e8f0'); lg.addColorStop(0.35, '#fbbf24'); lg.addColorStop(0.7, '#ea580c'); lg.addColorStop(1, '#991b1b');
      }
      roundRectPath(ctx, lx + 14, ly + 32, 258, 14, 4);
      ctx.fillStyle = lg;
      ctx.fill();

      ctx.fillStyle = '#475569';
      ctx.font = '600 12px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'left'; ctx.fillText(opts.mapLegend.min || '', lx + 14, ly + 64);
      ctx.textAlign = 'center'; ctx.fillText(opts.mapLegend.mid || '', lx + 143, ly + 64);
      ctx.textAlign = 'right'; ctx.fillText(opts.mapLegend.max || '', lx + 272, ly + 64);
      ctx.textAlign = 'left';
    }

    // Editorial footer
    const fy = H - 30;
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(padX, H - 58); ctx.lineTo(W - padX, H - 58); ctx.stroke();

    ctx.fillStyle = '#64748b';
    ctx.font = '600 13px system-ui, -apple-system, sans-serif';
    ctx.fillText(opts.source || 'Fonte: Banca d\'Italia SIOPE · MEF-RGS PCC · ANAC BDNCP (Open Data)', padX, fy);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#0f294a';
    ctx.font = '700 13px system-ui, -apple-system, sans-serif';
    const dt = new Date().toLocaleDateString('it-IT');
    ctx.fillText(`jacoposchenetti.github.io/osservatorio-spesa-pubblica  ·  ${dt}`, W - padX, fy);
    return out;
  }

  function downloadEditorialPng(srcCanvas, opts) {
    const out = buildEditorialCanvas(srcCanvas, opts);
    if (!out) { showToast('Grafico non ancora disponibile.'); return; }
    const a = document.createElement('a');
    a.href = out.toDataURL('image/png', 1.0);
    a.download = (opts.filename || 'Osservatorio_Visual') + '.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast('Infografica PNG (HD) scaricata!');
  }

  function captureEditorialImage(srcCanvas, opts) {
    const out = buildEditorialCanvas(srcCanvas, opts);
    if (!out) return null;
    // Scale to crisp 1200px max width JPEG (0.9) so dozens of visuals fit cleanly in localStorage, DOCX & PDF
    const maxW = 1200;
    const scale = out.width > maxW ? (maxW / out.width) : 1;
    const tmp = document.createElement('canvas');
    tmp.width = Math.round(out.width * scale);
    tmp.height = Math.round(out.height * scale);
    const tctx = tmp.getContext('2d');
    tctx.fillStyle = '#ffffff';
    tctx.fillRect(0, 0, tmp.width, tmp.height);
    tctx.imageSmoothingEnabled = true;
    tctx.imageSmoothingQuality = 'high';
    tctx.drawImage(out, 0, 0, tmp.width, tmp.height);
    return {
      dataUrl: tmp.toDataURL('image/jpeg', 0.9),
      aspect: tmp.width / tmp.height
    };
  }

  function getMapPngOpts() {
    const scope = state.geoProvince ? `Provincia di ${state.geoProvince}` : (state.geoRegion || 'Tutta Italia');
    const title = document.getElementById('map-title')?.textContent || 'Mappa d\'Italia — Osservatorio Spesa Pubblica';
    const legTitle = document.getElementById('legend-title')?.textContent || 'Scala cromatica';
    const legMin = document.getElementById('legend-min')?.textContent || '';
    const legMid = document.getElementById('legend-mid')?.textContent || '';
    const legMax = document.getElementById('legend-max')?.textContent || '';
    return {
      width: 1500, height: 1320, bgFill: '#f4f7fb',
      kicker: `OSSERVATORIO SPESA PUBBLICA ITALIA · ANNO ${state.year === 2026 ? '2026*' : state.year}`,
      title,
      subtitle: `${scope} · Vista: ${state.mapMode} · ${state.selectedProxies.size} proxy attivi`,
      source: 'Fonti: Banca d\'Italia SIOPE (2017–2026*) · MEF-RGS PCC · ANAC BDNCP · ISTAT confini',
      filename: `Osservatorio_Mappa_${scope.replace(/\s+/g, '_')}_${state.year}`,
      mapLegend: { title: legTitle, min: legMin, mid: legMid, max: legMax, isPerCapita: state.mapMetric !== 'proxy' }
    };
  }

  function downloadMapPng() {
    downloadEditorialPng(document.getElementById('map-canvas'), getMapPngOpts());
  }

  // Editorial Bubble direct-label plugin with smart anti-overlap placement & white halo
  const BUBBLE_LABEL_OFFSETS = {
    SANITA:     [0, -1, 'center', 'bottom'],
    PSICOLOGIA: [0.9, -0.85, 'left', 'bottom'],
    SOCIALE:    [-0.1, -1.05, 'center', 'bottom'],
    DIGITALE:   [-1, 0, 'right', 'middle'],
    SCUOLA:     [-1, 0.35, 'right', 'top'],
    RIFIUTI:    [0, 1, 'center', 'top'],
    TRASPORTI:  [0, 1, 'center', 'top'],
    CULTURA:    [0, -1, 'center', 'bottom'],
    PULIZIE:    [1, 0, 'left', 'middle'],
    CONSULENZE: [1, 0, 'left', 'middle'],
    EDILIZIA:   [1, 0.15, 'left', 'middle'],
    ENERGIA:    [1, 0, 'left', 'middle'],
  };
  const BUBBLE_LABEL_PLUGIN = {
    id: 'bubbleLabels',
    afterDatasetsDraw(chart) {
      const { ctx, chartArea } = chart;
      chart.data.datasets.forEach((ds, di) => {
        const meta = chart.getDatasetMeta(di);
        if (meta.hidden) return;
        meta.data.forEach((pt, idx) => {
          const raw = ds.data[idx];
          if (!raw || !raw.short) return;
          const pos = pt.tooltipPosition();
          const [dx, dy, align, base] = BUBBLE_LABEL_OFFSETS[raw.id] || [1, 0, 'left', 'middle'];
          const gap = (raw.r || 8) + 5;
          let tx = pos.x + dx * gap;
          let ty = pos.y + dy * gap;
          // Keep inside chart area bounds
          tx = Math.max(chartArea.left + 4, Math.min(chartArea.right - 4, tx));
          ty = Math.max(chartArea.top + 10, Math.min(chartArea.bottom - 8, ty));
          ctx.save();
          ctx.font = raw.highlight ? '800 11px system-ui, -apple-system, sans-serif' : '700 10px system-ui, -apple-system, sans-serif';
          ctx.textAlign = align;
          ctx.textBaseline = base;
          ctx.lineJoin = 'round';
          ctx.lineWidth = 3.5;
          ctx.strokeStyle = 'rgba(255,255,255,0.94)';
          ctx.strokeText(raw.short, tx, ty);
          ctx.fillStyle = raw.highlight ? '#991b1b' : '#0f172a';
          ctx.fillText(raw.short, tx, ty);
          ctx.restore();
        });
      });
    }
  };

  function renderOverviewVisuals() {
    const pool = getGeoFilteredComuni();
    const scope = state.geoProvince ? `Prov. ${state.geoProvince}` : (state.geoRegion || 'Tutta Italia');

    // 1. Multi-year trend 2017-2026* (Anticipazioni art. 222 € M + Comuni con Opacità >= 20%)
    const l1EurByY = YEARS.map(() => 0);
    const opCntByY = YEARS.map(() => 0);
    for (const m of pool) {
      if (!m.h) continue;
      for (let i = 0; i < YEARS.length; i++) {
        const row = m.h[i];
        if (!row) continue;
        if (row[5] > 0) l1EurByY[i] += row[5];
        if (row[12] & 4) opCntByY[i] += 1;
      }
    }
    const tSub = document.getElementById('ov-trend-sub');
    if (tSub) tSub.textContent = `${scope} (${fmtInt(pool.length)} comuni) · Barre = anticipazioni art. 222 (€ M), linea = comuni con opacità SIOPE ≥ 20%.`;
    const tCanvas = document.getElementById('ov-trend-chart');
    if (tCanvas) {
      if (ovTrendChart) ovTrendChart.destroy();
      const ctx = tCanvas.getContext('2d');
      const gBar = ctx.createLinearGradient(0, 0, 0, 260);
      gBar.addColorStop(0, 'rgba(37, 99, 235, 0.88)');
      gBar.addColorStop(1, 'rgba(30, 58, 138, 0.45)');
      ovTrendChart = new Chart(ctx, {
        data: {
          labels: YEARS.map(y => y === 2026 ? '2026*' : String(y)),
          datasets: [
            {
              type: 'bar', label: 'Anticipazioni art. 222 (€ M)',
              data: l1EurByY.map(v => +(v / 1e6).toFixed(2)),
              backgroundColor: YEARS.map(y => y === 2026 ? 'rgba(217, 119, 6, 0.72)' : gBar),
              borderRadius: 6, yAxisID: 'y', order: 2
            },
            {
              type: 'line', label: 'Comuni opachi SIOPE (n°)',
              data: opCntByY,
              borderColor: '#7c3aed', backgroundColor: 'rgba(124, 58, 237, 0.10)',
              borderWidth: 2.5, pointRadius: 3.5, pointBackgroundColor: '#fff', pointBorderWidth: 2,
              tension: 0.32, fill: true, yAxisID: 'y1', order: 1
            }
          ]
        },
        options: {
          devicePixelRatio: 3,
          animation: false, responsive: true, maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: { position: 'bottom', labels: { boxWidth: 11, font: { size: 11, weight: '600' }, padding: 12 } }
          },
          scales: {
            x: { grid: { display: false }, ticks: { font: { size: 11, weight: '600' }, color: '#334155' } },
            y: { position: 'left', beginAtZero: true, grid: { color: '#f1f5f9' }, ticks: { font: { size: 10.5 }, callback: v => '€ ' + v + 'M' } },
            y1: { position: 'right', beginAtZero: true, grid: { drawOnChartArea: false }, ticks: { font: { size: 10.5 }, color: '#7c3aed' } }
          }
        }
      });
    }

    // 2. PCC Overdue Commercial Debt / Late Comuni by Region (or Province if a Region is selected!)
    const pccMode = document.getElementById('ov-pcc-mode')?.value || 'deb';
    const byGrp = {};
    const groupByProv = Boolean(state.geoRegion && !state.geoProvince);
    const use26 = state.year === 2026, use24 = state.year === 2024;
    const pccLblYr = use26 ? '30/06/2026 (1° sem.)' : (use24 ? '31/12/2024' : '31/12/2025');
    for (const m of pool) {
      const k = groupByProv ? (m.prov || m.sigla) : m.reg;
      if (!byGrp[k]) byGrp[k] = { deb: 0, late: 0, n: 0 };
      byGrp[k].n++;
      const d = use26 ? m.deb26 : (use24 ? m.deb24 : m.deb25);
      const t = use26 ? m.tmr26 : (use24 ? m.tmr24 : m.tmr25);
      if (d != null && d > 0) byGrp[k].deb += d;
      if (t != null && t >= 15) byGrp[k].late++;
    }
    const ranked = Object.entries(byGrp)
      .map(([k, v]) => ({ k, debM: +(v.deb / 1e6).toFixed(1), late: v.late, n: v.n }))
      .sort((a, b) => pccMode === 'late' ? (b.late - a.late) : (b.debM - a.debM))
      .slice(0, 12);

    const pTitle = document.getElementById('ov-pcc-title');
    const pSub = document.getElementById('ov-pcc-sub');
    if (pTitle) pTitle.textContent = pccMode === 'late' ? `Comuni in ritardo fornitori ≥ +15 gg (${groupByProv ? 'Province' : 'Top 12 Regioni'})` : `Debito scaduto ai fornitori PCC (${groupByProv ? 'Province' : 'Top 12 Regioni'})`;
    if (pSub) pSub.textContent = `${scope} · Dati ufficiali MEF-RGS PCC al ${pccLblYr}.`;

    const pCanvas = document.getElementById('ov-pcc-chart');
    if (pCanvas) {
      if (ovPccChart) ovPccChart.destroy();
      const vals = ranked.map(x => pccMode === 'late' ? x.late : x.debM);
      const maxV = Math.max(...vals, 1);
      ovPccChart = new Chart(pCanvas.getContext('2d'), {
        type: 'bar',
        data: {
          labels: ranked.map(x => x.k.replace('FRIULI-VENEZIA GIULIA', 'FRIULI-VG').replace('TRENTINO-ALTO ADIGE', 'TRENTINO-AA').replace('EMILIA-ROMAGNA', 'EMILIA-ROM.')),
          datasets: [{
            label: pccMode === 'late' ? 'Comuni TMR ≥ +15 gg' : 'Debito scaduto (€ M)',
            data: vals,
            backgroundColor: vals.map(v => {
              const r = v / maxV;
              return r > 0.72 ? '#be123c' : (r > 0.42 ? '#e11d48' : (r > 0.20 ? '#f59e0b' : '#3b82f6'));
            }),
            borderRadius: 6
          }]
        },
        options: {
          devicePixelRatio: 3,
          indexAxis: 'y', animation: false, responsive: true, maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: { callbacks: { label: c => pccMode === 'late' ? `${c.raw} comuni su ${ranked[c.dataIndex].n}` : `€ ${c.raw} M scaduti` } }
          },
          scales: {
            x: { beginAtZero: true, grid: { color: '#f1f5f9' }, ticks: { font: { size: 10.5 }, callback: v => pccMode === 'late' ? v : '€' + v + 'M' } },
            y: { grid: { display: false }, ticks: { font: { size: 10.5, weight: '600' }, color: '#1e293b' } }
          }
        }
      });
    }
  }

  function renderAnacVisuals(currentRows) {
    const mt = RADAR.meta || {};
    const byY = mt.byYear || {};
    const rng = anacRangeLabel();

    // 1. ANAC 8-Year Evolution (2019-2026)
    const yrMetric = document.getElementById('anac-yr-metric')?.value || 'rf1';
    const yrEur = ANAC_YEARS.map(y => +(((byY[String(y)]?.eur) || 0) / 1e9).toFixed(1));
    const yrLine = ANAC_YEARS.map(y => {
      const v = byY[String(y)] || {};
      if (yrMetric === 'dirPct') return +(100 * (v.dirEur || 0) / Math.max(v.eur || 1, 1)).toFixed(1);
      if (yrMetric === 'urg') return +(((v.urgEur) || 0) / 1e9).toFixed(2);
      return v.splitsClean || 0;
    });
    const yrLineLbl = yrMetric === 'dirPct' ? '% Senza gara (escl. AQ)' : (yrMetric === 'urg' ? 'Somma Urgenza (€ Mld)' : 'Diretti ripetuti RF1');
    const yrTitle = document.getElementById('anac-yr-title');
    if (yrTitle) yrTitle.textContent = yrMetric === 'dirPct' ? 'Volume appalti & % senza gara' : (yrMetric === 'urg' ? 'Volume appalti & Somma Urgenza' : 'Volume appalti & diretti ripetuti (RF1)');

    const yCanvas = document.getElementById('anac-yr-chart');
    if (yCanvas) {
      if (anacYrChart) anacYrChart.destroy();
      anacYrChart = new Chart(yCanvas.getContext('2d'), {
        data: {
          labels: ANAC_YEARS.map(String),
          datasets: [
            {
              type: 'bar', label: 'Spesa Appalti (€ Mld)',
              data: yrEur,
              backgroundColor: ANAC_YEARS.map(y => (y >= state.anacYrFrom && y <= state.anacYrTo) ? 'rgba(30, 58, 138, 0.82)' : 'rgba(203, 213, 225, 0.65)'),
              borderRadius: 6, yAxisID: 'y', order: 2
            },
            {
              type: 'line', label: yrLineLbl,
              data: yrLine,
              borderColor: yrMetric === 'urg' ? '#0d9488' : '#dc2626',
              backgroundColor: yrMetric === 'urg' ? 'rgba(13, 148, 136, 0.12)' : 'rgba(220, 38, 38, 0.10)',
              borderWidth: 2.5, pointRadius: 3.5, pointBackgroundColor: '#fff', pointBorderWidth: 2,
              tension: 0.3, fill: true, yAxisID: 'y1', order: 1
            }
          ]
        },
        options: {
          devicePixelRatio: 3,
          animation: false, responsive: true, maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 10.5, weight: '600' }, padding: 10 } } },
          scales: {
            x: { grid: { display: false }, ticks: { font: { size: 10.5, weight: '600' } } },
            y: { position: 'left', beginAtZero: true, grid: { color: '#f1f5f9' }, ticks: { font: { size: 10 }, callback: v => '€' + v + 'B' } },
            y1: { position: 'right', beginAtZero: true, grid: { drawOnChartArea: false }, ticks: { font: { size: 10 }, color: yrMetric === 'urg' ? '#0d9488' : '#dc2626', callback: v => yrMetric === 'dirPct' ? v + '%' : (yrMetric === 'urg' ? '€' + v + 'B' : v) } }
          }
        }
      });
    }

    // 2. 12 Sectors Risk Bubble Chart (% Senza gara vs % Offerente unico, size = EUR)
    const bCanvas = document.getElementById('anac-bubble-chart');
    const bSub = document.getElementById('anac-bubble-sub');
    if (bSub) bSub.textContent = `Periodo ${rng} · Asse X = % senza gara, Asse Y = % gare 1-offerente, bolla = € Mld.`;
    if (bCanvas && (SECTORS_DATA.sectors || []).length) {
      if (anacBubbleChart) anacBubbleChart.destroy();
      const secs = SECTORS_DATA.sectors.map(projectSectorForRange);
      const maxEur = Math.max(...secs.map(s => s.eur || 1), 1);
      const pal = {
        PSICOLOGIA: '#dc2626', SANITA: '#0284c7', SOCIALE: '#ea580c', SCUOLA: '#ca8a04',
        EDILIZIA: '#1e3a8a', RIFIUTI: '#059669', DIGITALE: '#7c3aed', CULTURA: '#db2777',
        CONSULENZE: '#4f46e5', PULIZIE: '#d97706', TRASPORTI: '#0d9488', ENERGIA: '#475569'
      };
      const pts = secs.map(s => {
        const isPsy = s.id === 'PSICOLOGIA';
        const r = Math.max(7, Math.min(24, 6 + 18 * Math.sqrt((s.eur || 0) / maxEur)));
        return {
          id: s.id,
          x: s.dirPct || 0, y: s.sbPct || 0, r: isPsy ? Math.max(r, 9) : r,
          short: s.id === 'PSICOLOGIA' ? 'Psicologia & SM' : s.short.split('&')[0].trim(),
          full: s.name, eur: s.eur, cigs: s.cigs, spCnt: s.spCnt,
          color: pal[s.id] || '#1e3a8a', highlight: isPsy
        };
      });
      anacBubbleChart = new Chart(bCanvas.getContext('2d'), {
        type: 'bubble',
        plugins: [BUBBLE_LABEL_PLUGIN],
        data: {
          datasets: [{
            label: 'Settori',
            data: pts,
            backgroundColor: pts.map(p => p.color + (p.highlight ? 'cc' : '88')),
            borderColor: pts.map(p => p.highlight ? '#7f1d1d' : p.color),
            borderWidth: pts.map(p => p.highlight ? 2.8 : 1.5)
          }]
        },
        options: {
          devicePixelRatio: 3,
          animation: false, responsive: true, maintainAspectRatio: false,
          layout: { padding: { top: 20, right: 32, bottom: 8, left: 8 } },
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: (c) => {
                  const p = c.raw;
                  return `${p.full}: ${fmtEur(p.eur)} · Senza gara ${p.x}% · 1-Offerente ${p.y}% · RF1 ${p.spCnt}`;
                }
              }
            }
          },
          scales: {
            x: { beginAtZero: true, title: { display: true, text: '% Senza gara (escl. AQ)', font: { size: 10.5, weight: '700' } }, grid: { color: '#f1f5f9' }, ticks: { font: { size: 10 }, callback: v => v + '%' } },
            y: { beginAtZero: true, max: 82, title: { display: true, text: '% Gare a 1 Offerente', font: { size: 10.5, weight: '700' } }, grid: { color: '#f1f5f9' }, ticks: { font: { size: 10 }, callback: v => v + '%' } }
          }
        }
      });
    }

    // 3. Dynamic Top 10 Bar Chart reflecting the active Radar sub-view & filters!
    const sv = state.anacSubView;
    const tCanvas = document.getElementById('anac-top-chart');
    const tTitle = document.getElementById('anac-top-title');
    const tSub = document.getElementById('anac-top-sub');
    if (tCanvas) {
      if (anacTopChart) anacTopChart.destroy();
      let items = [];
      let metricUnit = '€ M';
      let titleTxt = 'Top 10 nella selezione corrente';
      let barClr = '#1e3a8a';
      if (sv === 'sanita') {
        const srows = getFilteredSanRows('san_asl').slice().sort((a, b) => (b.gett + b.ris) - (a.gett + a.ris)).slice(0, 10);
        titleTxt = 'Top 10 ASL/Ospedali · Gettonisti (3136) + Risarcimenti (5597)';
        metricUnit = '€ M';
        barClr = '#dc2626';
        items = srows.map(x => ({ lbl: x.n.slice(0, 24), val: +((x.gett + x.ris) / 1e6).toFixed(1), full: `${x.n} (${x.r}): Gettonisti ${fmtEur(x.gett)} + Risarcimenti ${fmtEur(x.ris)} · Debito PCC ${x.deb ? fmtEur(x.deb) : 'n/d'}` }));
      } else if (sv === 'concessioni') {
        const crows = getFilteredConcRows('conc_wins').slice(0, 10);
        titleTxt = 'Top 10 Concessionari / Operatori PPP (€ M)';
        metricUnit = '€ M';
        barClr = '#0f766e';
        items = crows.map(x => ({ lbl: x.n.slice(0, 24), val: +(x.eur / 1e6).toFixed(1), full: `${x.n} (P.IVA ${x.cf}): ${fmtInt(x.cnt)} concessioni per ${fmtEur(x.eur)} · ${fmtInt(x.ents)} enti · ${fmtInt(x.sb)} gare 1-off.` }));
      } else if (sv === 'eurna') {
        const erows = getFilteredEuRows('eu_double').slice(0, 10);
        titleTxt = 'Top 10 Doppio Flusso · Fondi UE OpenCoesione (€ M)';
        metricUnit = '€ M';
        barClr = '#0284c7';
        items = erows.map(x => ({ lbl: x.n.slice(0, 24), val: +(x.euEur / 1e6).toFixed(1), full: `${x.n}: Fondi UE ${fmtEur(x.euEur)} + Appalti ANAC ${fmtEur(x.anacEur)}` }));
      } else if (sv === 'forensics') {
        const frows = getFilteredForRows('for_surg').slice(0, 10);
        titleTxt = 'Top 10 Enti · Affidamenti in Soglia Chirurgica (97–100%)';
        metricUnit = 'CIG';
        barClr = '#dc2626';
        items = frows.map(e => ({ lbl: e.sa.slice(0, 24), val: e.sCnt, full: `${e.sa}: ${e.sCnt} affidamenti in fascia 97–100% (${e.sPct}% dei diretti ≥40k, picco ${e.maxP}%)` }));
      } else if (sv === 'partecipate') {
        const prows = getFilteredPartRows('part_pa').slice(0, 10);
        titleTxt = 'Top 10 Enti · Partecipate con Segnali TUSP / ANAC';
        metricUnit = 'soc.';
        barClr = '#7c3aed';
        items = prows.map(e => ({ lbl: e.n.slice(0, 24), val: e.nL + e.nSh + e.nLq, full: `${e.n}: ${e.nP} partecipate (${e.nL} perdite ≥4/5a, ${e.nSh} scatole vuote, ${e.nLq} liq., ${e.nA} ANAC)` }));
      } else if (sv === 'rigging') {
        const rrows = getFilteredRigRows('rig_ents').slice(0, 10);
        titleTxt = 'Top 10 Enti · Segnali Co-Partecipazione & Rotazione';
        metricUnit = 'segn.';
        barClr = '#b91c1c';
        items = rrows.map(e => ({ lbl: e.sa.slice(0, 24), val: e.totSig, full: `${e.sa}: ${e.cv} coppie asimmetriche + ${e.rt} in rotazione (${e.n} gare comp.)` }));
      } else if (sv === 'pnrr') {
        const prows = getFilteredPnrrRows('pnrr_ents').slice(0, 10);
        titleTxt = 'Top 10 Enti Attuatori PNRR (€ M)';
        metricUnit = '€ M';
        barClr = '#0284c7';
        items = prows.map(e => ({ lbl: e.n.slice(0, 24), val: +(e.eur / 1e6).toFixed(1), full: `${e.n}: ${fmtEur(e.eur)} (${e.finePct}% conclusi)` }));
      } else if (sv === 'network') {
        const nrows = getFilteredNetRows('bridges').slice(0, 10);
        titleTxt = 'Top 10 Fornitori Ponte (N° Enti collegati)';
        metricUnit = 'enti';
        barClr = '#d97706';
        items = nrows.map(s => ({ lbl: s.n.slice(0, 24), val: s.deg, full: `${s.n}: ${s.deg} enti nel grafo (${fmtEur(s.eur)})` }));
      } else if (sv === 'econ') {
        const erows = getFilteredEconRows('bunch').slice(0, 10);
        titleTxt = 'Top 10 Enti · Indice Bunching (×)';
        metricUnit = '×';
        barClr = '#dc2626';
        items = erows.map(e => ({ lbl: e.n.slice(0, 24), val: e.ratio, full: `${e.n}: ${e.ratio}× (${e.below} diretti sotto vs ${e.above} sopra)` }));
      } else if (sv === 'sectors') {
        const sec = projectSectorForRange(getActiveSector());
        const srows = getFilteredSectorRows(sec, 'cigs').slice(0, 10);
        titleTxt = `Top 10 bandi · ${sec ? sec.short : 'Settore'}`;
        barClr = '#7c3aed';
        items = srows.map(c => ({ lbl: c.sa.slice(0, 24), val: +(c.imp / 1e6).toFixed(2), full: `${c.sa} → ${c.w} (${fmtEur(c.imp)})` }));
      } else if (sv === 'macro') {
        titleTxt = 'Top 10 Debito Scaduto PCC';
        barClr = '#be123c';
        items = (currentRows || []).slice().sort((a, b) => (b.deb25 || 0) - (a.deb25 || 0)).slice(0, 10)
          .map(x => ({ lbl: x.n.slice(0, 24), val: +((x.deb25 || 0) / 1e6).toFixed(1), full: `${x.n}: ${fmtEur(x.deb25 || 0)}` }));
      } else if (sv === 'splits') {
        titleTxt = 'Top 10 Affidamenti Diretti Ripetuti (RF1)';
        barClr = '#dc2626';
        items = (currentRows || []).slice(0, 10)
          .map(s => ({ lbl: s.sa.slice(0, 24), val: +(s.tot / 1e6).toFixed(2), full: `${s.sa} → ${s.w}: ${s.cnt}× (${fmtEur(s.tot)})` }));
      } else if (sv === 'suppliers') {
        titleTxt = 'Top 10 Imprese / P.IVA';
        barClr = '#0d9488';
        items = (currentRows || []).slice(0, 10)
          .map(s => ({ lbl: s.n.slice(0, 24), val: +(s.eur / 1e6).toFixed(1), full: `${s.n}: ${fmtEur(s.eur)} (${s.dPct}% senza gara)` }));
      } else if (sv === 'cases') {
        titleTxt = 'Top 10 Singoli Bandi con Indicatori Atipici';
        barClr = '#d97706';
        items = (currentRows || []).slice(0, 10)
          .map(c => ({ lbl: c.sa.slice(0, 24), val: +(c.imp / 1e6).toFixed(1), full: `${c.sa} (${c.yr}): ${fmtEur(c.imp)} · ${c.why}` }));
      } else {
        titleTxt = 'Top 10 Enti per valore anomalo';
        barClr = '#1e3a8a';
        items = (currentRows || []).slice(0, 10)
          .map(e => {
            const anom = (e.spE || 0) + (e.sbE || 0) + (e.uE || 0);
            const v = anom > 0 ? anom : e.eur;
            return { lbl: e.n.slice(0, 24), val: +(v / 1e6).toFixed(1), full: `${e.n}: anom. ${fmtEur(anom)} (tot. ${fmtEur(e.eur)}, score ${e.sc})` };
          });
      }
      if (tTitle) tTitle.textContent = titleTxt;
      if (tSub) tSub.textContent = `${state.anacReg || 'Tutta Italia'} · Periodo ${rng} (${fmtInt((currentRows || []).length)} record filtrati).`;

      anacTopChart = new Chart(tCanvas.getContext('2d'), {
        type: 'bar',
        data: {
          labels: items.map(x => x.lbl),
          datasets: [{
            label: metricUnit,
            data: items.map(x => x.val),
            backgroundColor: items.map((_, i) => i < 3 ? barClr : barClr + 'aa'),
            borderRadius: 5
          }]
        },
        options: {
          devicePixelRatio: 3,
          indexAxis: 'y', animation: false, responsive: true, maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: { callbacks: { label: c => items[c.dataIndex]?.full || ('€ ' + c.raw + ' M') } }
          },
          scales: {
            x: { beginAtZero: true, grid: { color: '#f1f5f9' }, ticks: { font: { size: 10 }, callback: v => '€' + v + 'M' } },
            y: { grid: { display: false }, ticks: { font: { size: 10, weight: '600' }, color: '#1e293b' } }
          }
        }
      });
    }
  }

  function renderKPIs() {
    const pool = getGeoFilteredComuni();
    let activeN = 0, flagged = 0, totL1 = 0, l1Cnt = 0, opCnt = 0, recCnt = 0, totPccDeb = 0, pccLateCnt = 0;
    const use26Pcc = state.year === 2026;
    const use24Pcc = state.year === 2024;
    for (const m of pool) {
      const s = computeSev(m);
      if (!s.yv.hasData) continue;
      activeN++;
      if (s.score > 0) flagged++;
      if (s.yv.l1 > 0) { totL1 += s.yv.l1; l1Cnt++; }
      if (s.yv.op) opCnt++;
      if (m.recAny >= 4) recCnt++;
      const deb = use26Pcc ? m.deb26 : (use24Pcc ? m.deb24 : m.deb25);
      const tmr = use26Pcc ? m.tmr26 : (use24Pcc ? m.tmr24 : m.tmr25);
      if (deb != null && deb > 0) totPccDeb += deb;
      if (tmr != null && tmr >= 15) pccLateCnt++;
    }
    const pctFlagged = activeN ? (100 * flagged / activeN).toFixed(1) : '0.0';
    const pctOp = activeN ? (100 * opCnt / activeN).toFixed(1) : '0.0';
    const scopeLabel = state.geoProvince ? `Prov. ${state.geoProvince}` : (state.geoRegion || 'Tutta Italia');
    const pccYr = use26Pcc ? '2026 S1' : (use24Pcc ? '2024' : '2025');

    document.getElementById('kpi-grid').innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">Comuni ${state.year === 2026 ? '2026*' : state.year} (${escHtml(scopeLabel)})</div>
        <div class="kpi-val">${fmtInt(activeN)}</div>
        <div class="kpi-note">${state.selectedProxies.size} proxy attivi · Serie 2017–2026*</div>
      </div>
      <div class="kpi-card danger">
        <div class="kpi-label">Comuni con proxy attivi (${state.year})</div>
        <div class="kpi-val">${fmtInt(flagged)} <span style="font-size:15px; color:var(--danger);">(${pctFlagged}%)</span></div>
        <div class="kpi-note">Recidivi cronici (&ge;4/9a): <strong>${fmtInt(recCnt)}</strong></div>
      </div>
      <div class="kpi-card warn">
        <div class="kpi-label">Anticipazioni non restituite (${state.year})</div>
        <div class="kpi-val">${fmtEur(totL1)}</div>
        <div class="kpi-note">Art. 222 TUEL · <strong>${fmtInt(l1Cnt)}</strong> comuni scoperti</div>
      </div>
      <div class="kpi-card purple">
        <div class="kpi-label">Opacità contabile SIOPE (${state.year})</div>
        <div class="kpi-val">${fmtInt(opCnt)} <span style="font-size:15px; color:var(--purple);">(${pctOp}%)</span></div>
        <div class="kpi-note">U103 n.a.c. &ge; 20% U1 o buchi € 0 (+46% dal 2017)</div>
      </div>
      <div class="kpi-card teal">
        <div class="kpi-label">Debiti fornitori scaduti PCC (${pccYr})</div>
        <div class="kpi-val">${fmtEur(totPccDeb)}</div>
        <div class="kpi-note">MEF-RGS PCC · <strong>${fmtInt(pccLateCnt)}</strong> comuni con ritardo &ge; +15 gg</div>
      </div>
    `;
  }

  function metricColor(t) {
    const x = Math.max(0, Math.min(1, t));
    const stops = [
      [0.00, [224, 242, 254]],
      [0.25, [56, 189, 248]],
      [0.52, [14, 165, 233]],
      [0.75, [29, 78, 216]],
      [1.00, [109, 40, 217]],
    ];
    for (let i = 0; i < stops.length - 1; i++) {
      const [t0, c0] = stops[i];
      const [t1, c1] = stops[i + 1];
      if (x <= t1) {
        const f = Math.max(0, Math.min(1, (x - t0) / (t1 - t0)));
        return `rgb(${Math.round(c0[0] + (c1[0] - c0[0]) * f)},${Math.round(c0[1] + (c1[1] - c0[1]) * f)},${Math.round(c0[2] + (c1[2] - c0[2]) * f)})`;
      }
    }
    return 'rgb(109,40,217)';
  }

  function renderTopList() {
    const pool = getGeoFilteredComuni();
    const wrap = document.getElementById('rank-list');

    if (state.mapMetric !== 'proxy' && MAP_METRICS[state.mapMetric]) {
      const mm = MAP_METRICS[state.mapMetric];
      const sorted = pool.filter(m => m.pop >= 20 && mm.get(m) > 0)
        .map(m => ({ m, val: mm.get(m) }))
        .sort((a, b) => b.val - a.val);
      document.getElementById('top-list-title').textContent = `Top 2025: ${mm.label}`;
      wrap.innerHTML = sorted.slice(0, 15).map(({ m, val }) => `
        <div class="rank-row" data-id="${m.id}">
          <div class="rank-left">
            <div class="rank-name">${escHtml(m.ente)} <span style="font-weight:400; color:var(--subtle);">(${escHtml(m.sigla || m.prov)})</span></div>
            <div class="rank-meta">${escHtml(m.reg)} · ${fmtInt(m.pop)} ab. · Fascia ${escHtml(m.fa)}</div>
          </div>
          <div class="rank-right">
            <div class="rank-metric" style="color:var(--navy-700);">${escHtml(mm.fmt(val))}</div>
          </div>
        </div>`).join('');
      wrap.querySelectorAll('.rank-row').forEach(el => { el.onclick = () => openDrawerById(el.dataset.id); });
      return;
    }

    const activeList = [...state.selectedProxies].map(id => PROXY_MAP[id]);
    const singleProxy = activeList.length === 1 ? activeList[0] : null;

    const scored = pool.map(m => ({ m, sev: computeSev(m) }))
      .filter(x => x.sev.score > 0)
      .sort((a, b) => {
        if (singleProxy) {
          const ay = a.sev.yv, by = b.sev.yv;
          if (singleProxy.id === 'l1') return by.l1 - ay.l1;
          if (singleProxy.id === 'rec') return b.m.recAny - a.m.recAny || b.m.recL1 - a.m.recL1;
          if (singleProxy.id === 'l4') return by.intPct - ay.intPct;
          if (singleProxy.id === 'op') return (by.missCnt === 3 ? 1 : 0) - (ay.missCnt === 3 ? 1 : 0) || by.nacPct - ay.nacPct;
          if (singleProxy.id === 'cont') return by.contPc - ay.contPc;
          if (singleProxy.id === 'l2') return Math.abs(by.pgDiff) - Math.abs(ay.pgDiff);
          if (singleProxy.id === 'l3') return by.l3Def - ay.l3Def;
          if (singleProxy.id === 'pat') return by.patPc - ay.patPc;
          if (singleProxy.id === 'pcc') return (b.m.tmr25 ?? -999) - (a.m.tmr25 ?? -999) || (b.m.deb25 || 0) - (a.m.deb25 || 0);
          if (singleProxy.id === 'shock') return b.m.shockScore - a.m.shockScore || b.sev.yv.l1 - a.sev.yv.l1 || b.sev.yv.cont - a.sev.yv.cont;
          if (singleProxy.id === 'dec') return b.m.decPct - a.m.decPct || b.m.negAmt - a.m.negAmt;
          if (singleProxy.id === 'anac_rf') return b.m.anacRfScore - a.m.anacRfScore || ((b.m.anacRf ? b.m.anacRf[6] + b.m.anacRf[7] : 0) - (a.m.anacRf ? a.m.anacRf[6] + a.m.anacRf[7] : 0));
          if (singleProxy.id === 'anac') return by.anacAnomImp - ay.anacAnomImp;
        }
        return b.sev.score - a.sev.score || b.sev.yv.l1 - a.sev.yv.l1 || b.m.recAny - a.m.recAny;
      });

    document.getElementById('top-list-title').textContent = singleProxy
      ? `Top ${state.year}: ${singleProxy.short}`
      : `Comuni più critici nel ${state.year} (${fmtInt(scored.length)})`;

    if (!scored.length) {
      wrap.innerHTML = `<div style="padding:20px; text-align:center; color:var(--subtle);">Nessun comune anomalo in questa selezione (${state.year}).</div>`;
      return;
    }

    wrap.innerHTML = scored.slice(0, 15).map(({ m, sev }) => {
      const rightVal = singleProxy ? singleProxy.metricText(m, sev.yv) : `Gravità ${sev.score}`;
      const badge = m.l2b
        ? `<span class="badge ${m.l2b.cat === 'confermato' ? 'b-red' : (m.l2b.cat === 'sommerso' ? 'b-purple' : 'b-amber')}">${escHtml(m.l2b.cat === 'confermato' ? 'Corte dei Conti' : (m.l2b.cat === 'sommerso' ? 'Sommerso' : 'Verificato'))}</span>`
        : (m.lean && m.lean.length ? '<span class="badge b-teal">Lean 4</span>' : '');
      return `<div class="rank-row" data-id="${m.id}">
        <div class="rank-left">
          <div class="rank-name">${escHtml(m.ente)} <span style="font-weight:400; color:var(--subtle);">(${escHtml(m.sigla || m.prov)})</span> ${badge}</div>
          <div class="rank-meta">${escHtml(m.reg)} · ${fmtInt(m.pop)} ab. · Recid. ${m.recAny}/9a · ${sev.matched.map(p => p.short).join(', ')}</div>
        </div>
        <div class="rank-right">
          <div class="rank-metric" style="color:${severityColor(sev.norm)};">${escHtml(rightVal)}</div>
        </div>
      </div>`;
    }).join('');

    wrap.querySelectorAll('.rank-row').forEach(el => {
      el.onclick = () => openDrawerById(el.dataset.id);
    });
  }

  function renderRegionChart() {
    const byReg = {};
    for (const m of COMUNI) {
      const s = computeSev(m);
      if (!s.yv.hasData) continue;
      if (!byReg[m.reg]) byReg[m.reg] = { n: 0, flagged: 0 };
      byReg[m.reg].n++;
      if (s.score > 0) byReg[m.reg].flagged++;
    }
    const items = Object.entries(byReg)
      .map(([reg, v]) => ({ reg, pct: +(100 * v.flagged / Math.max(v.n, 1)).toFixed(1), flagged: v.flagged, n: v.n }))
      .sort((a, b) => b.pct - a.pct);

    const labels = items.map(x => x.reg.replace('FRIULI-VENEZIA GIULIA', 'FRIULI-VG').replace('TRENTINO-ALTO ADIGE', 'TRENTINO-AA').replace('EMILIA-ROMAGNA', 'EMILIA-ROM.'));
    const data = items.map(x => x.pct);
    const maxPct = Math.max(...data, 1);
    const colors = items.map(x => (state.geoRegion && x.reg === state.geoRegion) ? '#0b1f3a' : severityColor(x.pct / maxPct));

    const ctx = document.getElementById('region-chart').getContext('2d');
    if (regionChart) regionChart.destroy();
    regionChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{ label: `% comuni (${state.year})`, data, backgroundColor: colors, borderRadius: 3 }]
      },
      options: {
        indexAxis: 'y',
        animation: false,
        responsive: true,
        maintainAspectRatio: false,
        onClick: (evt, elems) => {
          if (elems.length) {
            const reg = items[elems[0].index].reg;
            state.geoRegion = (state.geoRegion === reg) ? '' : reg;
            state.geoProvince = '';
            syncGeoDropdowns();
            if (state.geoRegion) zoomToGeoFeature('region', state.geoRegion);
            else resetMapView();
            refreshAll();
          }
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const it = items[ctx.dataIndex];
                return `${it.pct}% (${it.flagged} su ${it.n} comuni nel ${state.year})`;
              }
            }
          }
        },
        scales: {
          x: { beginAtZero: true, ticks: { callback: v => v + '%', font: { size: 10 } }, grid: { color: '#f1f5f9' } },
          y: { ticks: { font: { size: 10 } }, grid: { display: false } }
        }
      }
    });
  }

  // =========================================================================
  // 6. Interactive Canvas Map of Italy (Comuni / Provinces / Regions)
  // =========================================================================
  const LON_MIN = 6.4, LON_MAX = 18.8, LAT_MIN = 35.4, LAT_MAX = 47.2;
  const COS_LAT = Math.cos(41.8 * Math.PI / 180);

  const canvas = document.getElementById('map-canvas');
  const mapStage = document.getElementById('map-stage');
  const tooltip = document.getElementById('map-tooltip');
  let mapW = 700, mapH = 610;
  let projScale = 1, projOx = 0, projOy = 0;

  let regionAgg = {};
  let provAgg = {};
  let plottedPoints = [];

  function computeGeoBounds() {
    const spanX = (LON_MAX - LON_MIN) * COS_LAT;
    const spanY = (LAT_MAX - LAT_MIN);
    const pad = 22;
    projScale = Math.min((mapW - 2 * pad) / spanX, (mapH - 2 * pad) / spanY);
    projOx = (mapW - spanX * projScale) / 2;
    projOy = (mapH - spanY * projScale) / 2;
  }

  function project(lon, lat) {
    const bx = projOx + (lon - LON_MIN) * COS_LAT * projScale;
    const by = projOy + (LAT_MAX - lat) * projScale;
    return [
      (bx - mapW / 2) * state.zoom + mapW / 2 + state.panX,
      (by - mapH / 2) * state.zoom + mapH / 2 + state.panY
    ];
  }

  function computeGeoAggregates() {
    regionAgg = {};
    provAgg = {};
    const mm = state.mapMetric !== 'proxy' ? MAP_METRICS[state.mapMetric] : null;
    for (const m of COMUNI) {
      const s = computeSev(m);
      if (!s.yv.hasData) continue;
      if (!regionAgg[m.reg]) regionAgg[m.reg] = { n: 0, flagged: 0, totL1: 0, mSum: 0, mW: 0 };
      regionAgg[m.reg].n++;
      if (s.score > 0) regionAgg[m.reg].flagged++;
      regionAgg[m.reg].totL1 += s.yv.l1;

      const pk = m.sigla || m.prov;
      if (!provAgg[pk]) provAgg[pk] = { n: 0, flagged: 0, totL1: 0, mSum: 0, mW: 0, name: m.prov, reg: m.reg };
      provAgg[pk].n++;
      if (s.score > 0) provAgg[pk].flagged++;
      provAgg[pk].totL1 += s.yv.l1;

      if (mm && m.pop >= 20) {
        const mv = mm.get(m);
        const w = mm.unit === '%' ? 1 : m.pop;
        regionAgg[m.reg].mSum += mv * w;
        regionAgg[m.reg].mW += w;
        provAgg[pk].mSum += mv * w;
        provAgg[pk].mW += w;
      }
    }
  }

  function drawGeomPath(ctx, geom) {
    const drawRing = (ring) => {
      for (let i = 0; i < ring.length; i++) {
        const [x, y] = project(ring[i][0], ring[i][1]);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
    };
    ctx.beginPath();
    if (geom.type === 'Polygon') {
      for (const ring of geom.coordinates) drawRing(ring);
    } else if (geom.type === 'MultiPolygon') {
      for (const poly of geom.coordinates) {
        for (const ring of poly) drawRing(ring);
      }
    }
  }

  function pointInRing(x, y, ring) {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = project(ring[i][0], ring[i][1]);
      const [xj, yj] = project(ring[j][0], ring[j][1]);
      const intersect = ((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / ((yj - yi) || 1e-9) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function pointInGeom(x, y, geom) {
    if (geom.type === 'Polygon') return pointInRing(x, y, geom.coordinates[0]);
    if (geom.type === 'MultiPolygon') {
      for (const poly of geom.coordinates) {
        if (pointInRing(x, y, poly[0])) return true;
      }
    }
    return false;
  }

  function zoomToGeoFeature(kind, nameOrSigla) {
    const list = kind === 'region' ? GEO.regions : GEO.provinces;
    const feat = list.find(f => kind === 'region' ? f.name === nameOrSigla : (f.name === nameOrSigla || f.sigla === nameOrSigla));
    if (!feat) return;
    let minLon = 99, maxLon = -99, minLat = 99, maxLat = -99;
    const scan = (ring) => {
      for (const [lo, la] of ring) {
        if (lo < minLon) minLon = lo;
        if (lo > maxLon) maxLon = lo;
        if (la < minLat) minLat = la;
        if (la > maxLat) maxLat = la;
      }
    };
    if (feat.g.type === 'Polygon') feat.g.coordinates.forEach(scan);
    else feat.g.coordinates.forEach(p => p.forEach(scan));

    const cx = projOx + (((minLon + maxLon) / 2) - LON_MIN) * COS_LAT * projScale;
    const cy = projOy + (LAT_MAX - ((minLat + maxLat) / 2)) * projScale;
    const wPx = Math.max((maxLon - minLon) * COS_LAT * projScale, 20);
    const hPx = Math.max((maxLat - minLat) * projScale, 20);
    state.zoom = Math.min(8, Math.max(1.2, Math.min((mapW * 0.72) / wPx, (mapH * 0.72) / hPx)));
    state.panX = -(cx - mapW / 2) * state.zoom;
    state.panY = -(cy - mapH / 2) * state.zoom;
  }

  function resetMapView() {
    state.zoom = 1;
    state.panX = 0;
    state.panY = 0;
  }

  function updateMapLegend() {
    const active = [...state.selectedProxies].map(id => PROXY_MAP[id]);
    const tEl = document.getElementById('legend-title');
    const lMin = document.getElementById('legend-min');
    const lMid = document.getElementById('legend-mid');
    const lMax = document.getElementById('legend-max');
    const lBar = document.querySelector('#map-legend .legend-bar');
    const lblFlg = document.getElementById('lbl-only-flagged');

    if (state.mapMetric !== 'proxy' && MAP_METRICS[state.mapMetric]) {
      const mm = MAP_METRICS[state.mapMetric];
      document.getElementById('map-title').textContent = `Mappa esplorativa 2025: ${mm.label}`;
      tEl.textContent = mm.label;
      lMin.textContent = mm.unit === '%' ? '0%' : '€ 0';
      lMid.textContent = mm.unit === '%' ? Math.round(mm.cap / 2) + '%' : '€ ' + Math.round(mm.cap / 2);
      lMax.textContent = mm.unit === '%' ? mm.cap + '%+' : '€ ' + mm.cap + '+';
      if (lBar) lBar.style.background = 'linear-gradient(90deg, #e0f2fe 0%, #38bdf8 28%, #0ea5e9 55%, #1d4ed8 78%, #6d28d9 100%)';
      if (lblFlg) lblFlg.style.display = 'none';
      return;
    }
    if (lBar) lBar.style.background = 'linear-gradient(90deg, #e2e8f0 0%, #fde68a 25%, #fb923c 55%, #dc2626 82%, #7e22ce 100%)';
    if (lblFlg) lblFlg.style.display = 'inline-flex';
    document.getElementById('map-title').textContent = `Mappa di gravità ${state.year} sui proxy selezionati`;
    if (state.mapMode !== 'comuni') {
      tEl.textContent = `${state.mapMode === 'regions' ? '% comuni per Regione' : '% comuni per Provincia'} (${state.year})`;
      lMin.textContent = '0%'; lMid.textContent = 'Media'; lMax.textContent = 'Picco max';
    } else if (active.length === 1) {
      tEl.textContent = `${active[0].short} (${state.year})`;
      [lMin.textContent, lMid.textContent, lMax.textContent] = active[0].legendLabels;
    } else {
      tEl.textContent = `Gravità combinata ${state.year} (${active.length} proxy)`;
      lMin.textContent = '0 (Regolare)'; lMid.textContent = 'Media'; lMax.textContent = 'Estrema';
    }
  }

  function renderMap() {
    const dpr = window.devicePixelRatio || 1;
    mapW = mapStage.clientWidth || 700;
    mapH = mapStage.clientHeight || 610;
    canvas.width = Math.round(mapW * dpr);
    canvas.height = Math.round(mapH * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, mapW, mapH);

    computeGeoBounds();
    computeGeoAggregates();
    updateMapLegend();

    const mm = state.mapMetric !== 'proxy' ? MAP_METRICS[state.mapMetric] : null;

    if (state.mapMode === 'regions') {
      const vals = mm
        ? Object.values(regionAgg).map(v => v.mW ? v.mSum / v.mW : 0)
        : Object.values(regionAgg).map(v => v.flagged / Math.max(v.n, 1));
      const maxRate = Math.max(...vals, 0.01);
      for (const f of GEO.regions) {
        const st = regionAgg[f.name] || { n: 0, flagged: 0, mSum: 0, mW: 0 };
        const rate = mm ? (st.mW ? st.mSum / st.mW : 0) : (st.flagged / Math.max(st.n, 1));
        const isSel = state.geoRegion === f.name;
        drawGeomPath(ctx, f.g);
        ctx.fillStyle = rate > 0 ? (mm ? metricColor(rate / maxRate) : severityColor(rate / maxRate)) : '#e2e8f0';
        ctx.fill();
        ctx.lineWidth = isSel ? 2.4 : 0.9;
        ctx.strokeStyle = isSel ? '#0b1f3a' : '#ffffff';
        ctx.stroke();
      }
      plottedPoints = [];
      return;
    }

    if (state.mapMode === 'provinces') {
      const vals = mm
        ? Object.values(provAgg).map(v => v.mW ? v.mSum / v.mW : 0)
        : Object.values(provAgg).map(v => v.flagged / Math.max(v.n, 1));
      const maxRate = Math.max(...vals, 0.01);
      for (const f of GEO.provinces) {
        const st = provAgg[f.sigla] || { n: 0, flagged: 0, mSum: 0, mW: 0 };
        const rate = mm ? (st.mW ? st.mSum / st.mW : 0) : (st.flagged / Math.max(st.n, 1));
        const dimmed = state.geoRegion && f.reg !== state.geoRegion;
        const isSel = state.geoProvince === f.name;
        drawGeomPath(ctx, f.g);
        ctx.fillStyle = dimmed ? '#eef2f6' : (rate > 0 ? (mm ? metricColor(rate / maxRate) : severityColor(rate / maxRate)) : '#e2e8f0');
        ctx.fill();
        ctx.lineWidth = isSel ? 2.2 : 0.65;
        ctx.strokeStyle = isSel ? '#0b1f3a' : '#ffffff';
        ctx.stroke();
      }
      plottedPoints = [];
      return;
    }

    // Mode: 'comuni'
    for (const f of GEO.regions) {
      const isFocused = !state.geoRegion || f.name === state.geoRegion;
      drawGeomPath(ctx, f.g);
      ctx.fillStyle = isFocused ? '#ffffff' : '#f1f5f9';
      ctx.fill();
      ctx.lineWidth = 0.85;
      ctx.strokeStyle = '#cbd5e1';
      ctx.stroke();
    }

    const list = [];
    for (const m of COMUNI) {
      if (m.lat == null || m.lon == null) continue;
      if (state.geoRegion && m.reg !== state.geoRegion) continue;
      if (state.geoProvince && m.prov !== state.geoProvince) continue;
      const sev = computeSev(m);
      if (!mm && !sev.yv.hasData) continue;
      const mNorm = mm ? Math.min(1, Math.max(0, mm.get(m) / mm.cap)) : sev.norm;
      list.push({ m, sev, mNorm });
    }
    list.sort((a, b) => a.mNorm - b.mNorm || a.m.pop - b.m.pop);

    plottedPoints = [];
    const zFactor = Math.sqrt(state.zoom);
    for (const { m, sev, mNorm } of list) {
      const [x, y] = project(m.lon, m.lat);
      if (x < -12 || x > mapW + 12 || y < -12 || y > mapH + 12) continue;

      let r, fill, stroke = null;
      if (mm) {
        const popBoost = m.pop >= 60000 ? 2.2 : (m.pop >= 15000 ? 1.1 : 0);
        r = (2.1 + mNorm * 2.8 + popBoost) * Math.min(zFactor, 2.0);
        fill = metricColor(mNorm);
        if (mNorm >= 0.85) stroke = '#0b1f3a';
      } else if (sev.score === 0) {
        r = (state.onlyFlaggedHighlight ? 1.4 : 2.0) * Math.min(zFactor, 2.2);
        fill = state.onlyFlaggedHighlight ? 'rgba(148, 163, 184, 0.28)' : 'rgba(16, 185, 129, 0.45)';
      } else {
        const popBoost = m.pop >= 60000 ? 2.0 : (m.pop >= 15000 ? 1.0 : 0);
        r = (2.6 + sev.norm * 3.6 + popBoost) * Math.min(zFactor, 2.0);
        fill = severityColor(sev.norm);
        if (sev.norm >= 0.72 || m.l2b) stroke = '#0b1f3a';
      }

      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.fill();
      if (stroke) {
        ctx.lineWidth = 0.9;
        ctx.strokeStyle = stroke;
        ctx.stroke();
      }
      plottedPoints.push({ x, y, r, m, sev });
    }

    // Subtle year watermark in top-left of map canvas during exploration / timelapse
    ctx.fillStyle = 'rgba(11, 31, 58, 0.14)';
    ctx.font = '800 42px Segoe UI, sans-serif';
    ctx.fillText(mm ? '2025' : String(state.year), 16, 48);
  }

  let dragging = false, dragMoved = false, lastMx = 0, lastMy = 0;

  canvas.addEventListener('mousedown', (e) => { dragging = true; dragMoved = false; lastMx = e.clientX; lastMy = e.clientY; });
  window.addEventListener('mouseup', () => { dragging = false; });

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    if (dragging) {
      const dx = e.clientX - lastMx, dy = e.clientY - lastMy;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) dragMoved = true;
      state.panX += dx; state.panY += dy;
      lastMx = e.clientX; lastMy = e.clientY;
      renderMap();
      tooltip.style.display = 'none';
      return;
    }
    handleMapHover(mx, my);
  });

  canvas.addEventListener('mouseleave', () => { tooltip.style.display = 'none'; });

  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left, my = e.clientY - rect.top;
    const factor = e.deltaY < 0 ? 1.25 : 0.8;
    const newZoom = Math.max(1, Math.min(12, state.zoom * factor));
    const ratio = newZoom / state.zoom;
    state.panX = (mx - mapW / 2) - ratio * ((mx - mapW / 2) - state.panX);
    state.panY = (my - mapH / 2) - ratio * ((my - mapH / 2) - state.panY);
    state.zoom = newZoom;
    renderMap();
  }, { passive: false });

  canvas.addEventListener('click', (e) => {
    if (dragMoved) return;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left, my = e.clientY - rect.top;

    if (state.mapMode === 'comuni') {
      const hit = hitTestMunicipality(mx, my);
      if (hit) openDrawer(hit.m);
    } else if (state.mapMode === 'regions') {
      for (const f of GEO.regions) {
        if (pointInGeom(mx, my, f.g)) {
          if (state.geoRegion === f.name && !state.geoProvince) {
            clearGeoFilter();
          } else {
            state.geoRegion = f.name; state.geoProvince = ''; state.mapMode = 'comuni';
            syncMapModeButtons(); syncGeoDropdowns(); zoomToGeoFeature('region', f.name); refreshAll();
          }
          return;
        }
      }
    } else if (state.mapMode === 'provinces') {
      for (const f of GEO.provinces) {
        if (pointInGeom(mx, my, f.g)) {
          if (state.geoProvince === f.name) {
            clearGeoFilter();
          } else {
            state.geoRegion = f.reg; state.geoProvince = f.name; state.mapMode = 'comuni';
            syncMapModeButtons(); syncGeoDropdowns(); zoomToGeoFeature('province', f.name); refreshAll();
          }
          return;
        }
      }
    }
  });

  function hitTestMunicipality(mx, my) {
    let best = null, bestDist = 11;
    for (let i = plottedPoints.length - 1; i >= 0; i--) {
      const p = plottedPoints[i];
      const d = Math.hypot(p.x - mx, p.y - my);
      const thresh = Math.max(p.r + 3, 7);
      if (d <= thresh && (best === null || (p.sev.score > 0 && best.sev.score === 0) || d < bestDist)) {
        best = p; bestDist = d;
        if (p.sev.score > 0 && d <= p.r + 1) break;
      }
    }
    return best;
  }

  function handleMapHover(mx, my) {
    let html = '';
    const mm = state.mapMetric !== 'proxy' ? MAP_METRICS[state.mapMetric] : null;
    if (state.mapMode === 'comuni') {
      const hit = hitTestMunicipality(mx, my);
      if (hit) {
        const { m, sev } = hit;
        const rows = mm
          ? `<div class="tt-row"><span>${escHtml(mm.label)}:</span><strong>${escHtml(mm.fmt(mm.get(m)))}</strong></div>
             <div class="tt-row"><span>Autonomia finanziaria:</span><strong>${m.autonPct.toFixed(1)}%</strong></div>
             <div class="tt-row"><span>Spesa concentrata Dic.:</span><strong>${m.decPct.toFixed(1)}%</strong></div>`
          : [...state.selectedProxies].map(pid => {
              const pr = PROXY_MAP[pid];
              return `<div class="tt-row"><span>${escHtml(pr.short)}:</span><strong>${escHtml(pr.metricText(m, sev.yv))}</strong></div>`;
            }).join('');
        html = `<strong>${escHtml(m.ente)} (${escHtml(m.sigla || m.prov)}) — ${mm ? '2025' : state.year}</strong>
          <div class="tt-sub">${escHtml(m.reg)} · ${fmtInt(m.pop)} ab. · Recidiva: ${m.recAny}/9 anni</div>
          ${rows}
          <div style="margin-top:5px; font-size:10.5px; color:#93c5fd;">Clicca per aprire la scheda e il bilancio completo</div>`;
        canvas.style.cursor = 'pointer';
      } else {
        canvas.style.cursor = 'grab';
      }
    } else if (state.mapMode === 'regions') {
      for (const f of GEO.regions) {
        if (pointInGeom(mx, my, f.g)) {
          const st = regionAgg[f.name] || { n: 0, flagged: 0, totL1: 0, mSum: 0, mW: 0 };
          const pct = (100 * st.flagged / Math.max(st.n, 1)).toFixed(1);
          const avgM = mm && st.mW ? mm.fmt(st.mSum / st.mW) : '—';
          html = `<strong>${escHtml(f.name)} (${mm ? '2025' : state.year})</strong>
            <div class="tt-sub">${fmtInt(st.n)} comuni analizzati</div>
            ${mm ? `<div class="tt-row"><span>Media ${escHtml(mm.short)}:</span><strong>${escHtml(avgM)}</strong></div>` : ''}
            <div class="tt-row"><span>Comuni con proxy attivi:</span><strong>${fmtInt(st.flagged)} (${pct}%)</strong></div>
            <div class="tt-row"><span>Anticipazioni non rest.:</span><strong>${fmtEur(st.totL1)}</strong></div>
            <div style="margin-top:5px; font-size:10.5px; color:#93c5fd;">Clicca per zoomare sui comuni</div>`;
          canvas.style.cursor = 'pointer'; break;
        }
      }
      if (!html) canvas.style.cursor = 'grab';
    } else if (state.mapMode === 'provinces') {
      for (const f of GEO.provinces) {
        if (pointInGeom(mx, my, f.g)) {
          const st = provAgg[f.sigla] || { n: 0, flagged: 0, totL1: 0, mSum: 0, mW: 0 };
          const pct = (100 * st.flagged / Math.max(st.n, 1)).toFixed(1);
          const avgM = mm && st.mW ? mm.fmt(st.mSum / st.mW) : '—';
          html = `<strong>Provincia di ${escHtml(f.name)} (${escHtml(f.sigla)}) — ${mm ? '2025' : state.year}</strong>
            <div class="tt-sub">${escHtml(f.reg)} · ${fmtInt(st.n)} comuni</div>
            ${mm ? `<div class="tt-row"><span>Media ${escHtml(mm.short)}:</span><strong>${escHtml(avgM)}</strong></div>` : ''}
            <div class="tt-row"><span>Comuni con proxy attivi:</span><strong>${fmtInt(st.flagged)} (${pct}%)</strong></div>
            <div class="tt-row"><span>Anticipazioni non rest.:</span><strong>${fmtEur(st.totL1)}</strong></div>`;
          canvas.style.cursor = 'pointer'; break;
        }
      }
      if (!html) canvas.style.cursor = 'grab';
    }

    if (html) {
      tooltip.innerHTML = html;
      tooltip.style.display = 'block';
      const tx = mx + 14 + 290 > mapW ? mx - 295 : mx + 14;
      const ty = my + 14 + 150 > mapH ? my - 140 : my + 14;
      tooltip.style.left = Math.max(8, tx) + 'px';
      tooltip.style.top = Math.max(8, ty) + 'px';
    } else {
      tooltip.style.display = 'none';
    }
  }

  // =========================================================================
  // 7. Explorer Table (7,896 municipalities, sortable, paginated, year-aware)
  // =========================================================================
  function populateGeoDropdowns() {
    const regs = [...new Set(COMUNI.map(m => m.reg))].sort();
    const rSel = document.getElementById('exp-reg');
    regs.forEach(r => {
      const o = document.createElement('option');
      o.value = r; o.textContent = r;
      rSel.appendChild(o);
    });
    updateProvDropdown();
  }

  function updateProvDropdown() {
    const pSel = document.getElementById('exp-prov');
    const cur = state.geoProvince;
    const provs = [...new Set(COMUNI.filter(m => !state.geoRegion || m.reg === state.geoRegion).map(m => m.prov))].sort();
    pSel.innerHTML = '<option value="">Tutte le province</option>' + provs.map(p => `<option value="${escHtml(p)}">${escHtml(p)}</option>`).join('');
    pSel.value = provs.includes(cur) ? cur : '';
  }

  function syncGeoDropdowns() {
    document.getElementById('exp-reg').value = state.geoRegion;
    updateProvDropdown();
    document.getElementById('exp-prov').value = state.geoProvince;
  }

  function getSortedExplorerRows() {
    const q = normTxt(state.expSearch.trim());
    const useSearchRank = Boolean(q && !state.expManualSort);
    const filtered = getExplorerFilteredComuni().map(m => ({ m, sev: computeSev(m), rank: useSearchRank ? comuneMatchRank(m, q) : 0 }));
    const col = state.expSortCol;
    const dir = state.expSortDir === 'asc' ? 1 : -1;

    filtered.sort((a, b) => {
      if (useSearchRank && a.rank !== b.rank) return a.rank - b.rank;
      if (useSearchRank && a.rank <= 1 && a.m.pop !== b.m.pop) return b.m.pop - a.m.pop;
      let va, vb;
      if (col === 'sev') { va = a.sev.score; vb = b.sev.score; }
      else if (col === 'recAny') { va = a.m.recAny; vb = b.m.recAny; }
      else if (col === 'l1') { va = a.sev.yv.l1; vb = b.sev.yv.l1; }
      else if (col === 'intPct') { va = a.sev.yv.intPct; vb = b.sev.yv.intPct; }
      else if (col === 'nacPct') { va = a.sev.yv.nacPct; vb = b.sev.yv.nacPct; }
      else if (col === 'cont25') { va = a.sev.yv.cont; vb = b.sev.yv.cont; }
      else if (col === 'tmr25') { va = a.m.tmr25 != null ? a.m.tmr25 : -999; vb = b.m.tmr25 != null ? b.m.tmr25 : -999; }
      else if (col === 'deb25') { va = a.m.deb25 != null ? a.m.deb25 : -1; vb = b.m.deb25 != null ? b.m.deb25 : -1; }
      else if (col === 'shockScore') { va = a.m.shockScore; vb = b.m.shockScore; }
      else if (col === 'anacAnomImp') { va = a.sev.yv.anacAnomImp; vb = b.sev.yv.anacAnomImp; }
      else if (col === 'ente' || col === 'reg') { return dir * a.m[col].localeCompare(b.m[col]); }
      else { va = a.m[col] || 0; vb = b.m[col] || 0; }
      if (va !== vb) return dir * (va - vb);
      return b.sev.yv.l1 - a.sev.yv.l1 || b.m.recAny - a.m.recAny;
    });
    return filtered;
  }

  function renderExplorerVisuals(rows) {
    const dCanvas = document.getElementById('exp-dist-chart');
    const tCanvas = document.getElementById('exp-top-chart');
    if (!dCanvas || !tCanvas) return;

    const scope = state.geoProvince ? `Prov. ${state.geoProvince}` : (state.geoRegion || 'Tutta Italia');
    const yrLbl = state.year === 2026 ? '2026*' : String(state.year);

    // 1. Composition / Distribution chart (geo / fascia / severity)
    const dMode = document.getElementById('exp-dist-mode')?.value || 'geo';
    const dTitle = document.getElementById('exp-dist-title');
    const dSub = document.getElementById('exp-dist-sub');
    if (expDistChart) expDistChart.destroy();
    let dItems = [];
    if (dMode === 'geo') {
      const byProv = Boolean(state.geoRegion && !state.geoProvince);
      const map = new Map();
      for (const { m } of rows) {
        const k = byProv ? (m.prov || 'N/D') : (m.reg || 'N/D');
        map.set(k, (map.get(k) || 0) + 1);
      }
      dItems = [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12)
        .map(([k, v]) => ({ lbl: k.replace('FRIULI-VENEZIA GIULIA', 'FRIULI-VG').replace('TRENTINO-ALTO ADIGE', 'TRENTINO-AA').replace('EMILIA-ROMAGNA', 'EMILIA-ROM.'), val: v, clr: '#1e3a8a' }));
      if (dTitle) dTitle.textContent = byProv ? `Comuni filtrati per Provincia (${state.geoRegion})` : 'Comuni filtrati per Regione (Top 12)';
      if (dSub) dSub.textContent = `${fmtInt(rows.length)} comuni nella selezione · ${scope} · Anno ${yrLbl}.`;
    } else if (dMode === 'fascia') {
      const order = ['<5k', '5k-20k', '20k-60k', '>=60k'];
      const labelsMap = { '<5k': 'Piccoli (< 5k ab.)', '5k-20k': 'Medio-piccoli (5k–20k)', '20k-60k': 'Medi (20k–60k)', '>=60k': 'Grandi (≥ 60k ab.)' };
      const pal = ['#0284c7', '#2563eb', '#4f46e5', '#1e1b4b'];
      const map = new Map(order.map(k => [k, 0]));
      for (const { m } of rows) {
        const k = m.fascia || (m.pop < 5000 ? '<5k' : m.pop < 20000 ? '5k-20k' : m.pop < 60000 ? '20k-60k' : '>=60k');
        map.set(k, (map.get(k) || 0) + 1);
      }
      dItems = order.map((k, i) => ({ lbl: labelsMap[k], val: map.get(k) || 0, clr: pal[i] }));
      if (dTitle) dTitle.textContent = 'Comuni filtrati per fascia demografica';
      if (dSub) dSub.textContent = `${fmtInt(rows.length)} comuni nella selezione · ${scope} · Anno ${yrLbl}.`;
    } else {
      const buckets = [
        { k: '0', lbl: 'Gravità 0 (Regolari)', clr: '#94a3b8', n: 0 },
        { k: '1', lbl: 'Gravità 1', clr: '#f59e0b', n: 0 },
        { k: '2', lbl: 'Gravità 2', clr: '#ea580c', n: 0 },
        { k: '3', lbl: 'Gravità 3', clr: '#dc2626', n: 0 },
        { k: '4', lbl: 'Gravità 4', clr: '#991b1b', n: 0 },
        { k: '5+', lbl: 'Gravità ≥ 5 (Critici)', clr: '#581c87', n: 0 }
      ];
      for (const { sev } of rows) {
        const s = sev.score || 0;
        const bi = s >= 5 ? 5 : Math.max(0, Math.min(4, Math.floor(s)));
        buckets[bi].n += 1;
      }
      dItems = buckets.map(b => ({ lbl: b.lbl, val: b.n, clr: b.clr }));
      if (dTitle) dTitle.textContent = 'Distribuzione per gravità combinata';
      if (dSub) dSub.textContent = `${fmtInt(rows.length)} comuni nella selezione · ${state.selectedProxies.size} proxy attivi (${yrLbl}).`;
    }
    const maxD = Math.max(...dItems.map(x => x.val), 1);
    expDistChart = new Chart(dCanvas.getContext('2d'), {
      type: 'bar',
      data: {
        labels: dItems.map(x => x.lbl),
        datasets: [{
          label: 'Comuni',
          data: dItems.map(x => x.val),
          backgroundColor: dItems.map(x => dMode === 'geo' ? `rgba(30, 58, 138, ${(0.35 + 0.6 * (x.val / maxD)).toFixed(2)})` : x.clr),
          borderRadius: 4
        }]
      },
      options: {
        devicePixelRatio: 3,
        indexAxis: 'y',
        animation: false, responsive: true, maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: c => `${fmtInt(c.parsed.x)} comuni` } }
        },
        scales: {
          x: { beginAtZero: true, grid: { color: '#f1f5f9' }, ticks: { font: { size: 10 }, precision: 0 } },
          y: { grid: { display: false }, ticks: { font: { size: 10.5, weight: '600' } } }
        }
      }
    });

    // 2. Top 10 Comuni in the current filtered set by selected metric
    const tMetric = document.getElementById('exp-top-metric')?.value || 'l1';
    const tTitle = document.getElementById('exp-top-title');
    const tSub = document.getElementById('exp-top-sub');
    if (expTopChart) expTopChart.destroy();
    const specMap = {
      l1:   { title: 'Top 10 Fido scoperto (art. 222 TUEL)', unit: '€ M', clr: '#dc2626', get: ({ sev }) => (sev.yv.l1 || 0) / 1e6, fmt: v => `€ ${v.toFixed(2)} M` },
      deb:  { title: 'Top 10 Debito scaduto fornitori (PCC)', unit: '€ M', clr: '#be123c', get: ({ m }) => ((state.year === 2026 ? m.deb26 : (state.year === 2024 ? m.deb24 : m.deb25)) || 0) / 1e6, fmt: v => `€ ${v.toFixed(2)} M` },
      tmr:  { title: 'Top 10 Ritardo medio fornitori (PCC)', unit: 'gg',  clr: '#ea580c', get: ({ m }) => { const v = (state.year === 2026 ? m.tmr26 : (state.year === 2024 ? m.tmr24 : m.tmr25)); return v != null && v > 0 ? v : 0; }, fmt: v => `+${v.toFixed(0)} gg` },
      nac:  { title: 'Top 10 Spesa opaca SIOPE (% n.a.c.)', unit: '%',   clr: '#7c3aed', get: ({ sev }) => sev.yv.nacPct || 0, fmt: v => `${v.toFixed(1)}%` },
      cont: { title: 'Top 10 Contenziosi & risarcimenti',   unit: '€ k', clr: '#0f766e', get: ({ sev }) => (sev.yv.cont || 0) / 1e3, fmt: v => `€ ${v.toFixed(0)} k` }
    };
    const sp = specMap[tMetric] || specMap.l1;
    const top10 = rows.map(r => ({ lbl: `${r.m.ente.slice(0, 22)} (${r.m.sigla || r.m.prov.slice(0, 2)})`, full: `${r.m.ente} (${r.m.reg})`, val: sp.get(r) }))
      .filter(x => x.val > 0)
      .sort((a, b) => b.val - a.val)
      .slice(0, 10);
    if (tTitle) tTitle.textContent = sp.title;
    if (tSub) tSub.textContent = top10.length
      ? `${scope} · Anno ${yrLbl} · Su ${fmtInt(rows.length)} comuni filtrati (${sp.unit}).`
      : `Nessun comune con valore > 0 nella selezione corrente (${fmtInt(rows.length)} comuni).`;
    expTopChart = new Chart(tCanvas.getContext('2d'), {
      type: 'bar',
      data: {
        labels: top10.length ? top10.map(x => x.lbl) : ['Nessun dato > 0'],
        datasets: [{
          label: sp.unit,
          data: top10.length ? top10.map(x => +x.val.toFixed(2)) : [0],
          backgroundColor: sp.clr,
          borderRadius: 4
        }]
      },
      options: {
        devicePixelRatio: 3,
        indexAxis: 'y',
        animation: false, responsive: true, maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: c => top10[c.dataIndex] ? `${top10[c.dataIndex].full}: ${sp.fmt(top10[c.dataIndex].val)}` : '0' } }
        },
        scales: {
          x: { beginAtZero: true, grid: { color: '#f1f5f9' }, ticks: { font: { size: 10 }, callback: v => sp.unit === '%' ? v + '%' : (sp.unit === 'gg' ? '+' + v : v) } },
          y: { grid: { display: false }, ticks: { font: { size: 10.5, weight: '600' } } }
        }
      }
    });
  }

  function getFilteredPeerRows() {
    const q = normTxt(state.expSearch.trim());
    const base = (PEERS_EL.topOutliers || []).filter(o => {
      if (state.geoRegion && o.reg !== state.geoRegion) return false;
      if (state.expMinPop && o.pop < state.expMinPop) return false;
      if (q && textMatchRank(o.ente, q, `${o.sigla} ${o.reg} ${o.ck}`) >= 99) return false;
      return true;
    });
    return applyAnacSort('exp_peers', base);
  }

  function getFilteredCommRows() {
    const q = normTxt(state.expSearch.trim());
    const base = (PEERS_EL.commissariati || []).filter(c => {
      if (state.geoRegion && c.reg !== state.geoRegion) return false;
      if (state.expMinPop && c.pop < state.expMinPop) return false;
      if (q && textMatchRank(c.ente, q, `${c.sigla} ${c.reg} ${c.car}`) >= 99) return false;
      return true;
    });
    return applyAnacSort('exp_comm', base);
  }

  function renderExplorerSpecialView(slot) {
    const esv = state.expSubView;
    const scope = state.geoProvince ? `Prov. ${state.geoProvince}` : (state.geoRegion || 'Tutta Italia');
    const metricsMeta = PEERS_EL.meta?.metrics || [];

    if (esv === 'fiscal') {
      const FM = FISCAL_BENCH.meta || {};
      const SM = SRV_OUT.meta || {};
      const q = (state.expSearch || '').trim().toLowerCase();
      const rg = state.geoRegion;
      const regRow = rg ? (FISCAL_BENCH.regions || []).find(x => x.r === rg) : null;
      const srvRegRow = rg ? (SRV_OUT.regions || []).find(x => x.r === rg) : null;
      const kInc = regRow ? regRow.incMed : FM.natIncMed;
      const kAdd = regRow ? regRow.addAvg : FM.natAddAvg;
      const kEff = regRow ? regRow.effMed : FM.natEffMed;
      const kQuad = regRow ? regRow.nQuad : FM.totQuadHighTaxCrit;
      const kRd = srvRegRow ? srvRegRow.rdMed : SM.natRdMed;
      const kSose = srvRegRow ? srvRegRow.soseOut : SM.natSoseOut;
      const kBad2 = srvRegRow ? srvRegRow.nBad2 : SM.totSoseBad2;

      const fTbl = state.expFiscalTbl || 'tax';
      const c2Mode = state.expFiscalC2Mode || 'tax';

      const fRows = applyAnacSort('exp_fiscal', (FISCAL_BENCH.topQuad || []).filter(x => {
        if (rg && x.r !== rg) return false;
        if (state.geoProvince && x.pr !== state.geoProvince) return false;
        if (q && !(`${x.e} ${x.pr} ${x.r}`).toLowerCase().includes(q)) return false;
        return true;
      }));

      const sRows = applyAnacSort('exp_srv', (SRV_OUT.topIneff || []).filter(x => {
        if (rg && x.r !== rg) return false;
        if (state.geoProvince && x.pr !== state.geoProvince) return false;
        if (q && !(`${x.e} ${x.pr} ${x.r}`).toLowerCase().includes(q)) return false;
        return true;
      }));

      const tblHtml = fTbl === 'srv'
        ? `<div class="table-wrap"><table class="data-tbl">
          <thead><tr>
            ${thS('exp_srv', 'e', 'Comune (Servizi Bassi vs Spesa · SOSE/ISPRA)')}${thS('exp_srv', 'r', 'Regione')}${thS('exp_srv', 'pop', 'Abitanti', 'num')}
            ${thS('exp_srv', 'rd', 'Diff. ISPRA 2025', 'num')}${thS('exp_srv', 'rdD', 'Var. 17→25', 'num')}${thS('exp_srv', 'rif', 'Spesa Rifiuti €/ab.', 'num')}
            ${thS('exp_srv', 'sOut', 'Voto SOSE /10', 'num')}${thS('exp_srv', 'badQ', 'Spende+/Serv−', 'num')}
            ${thS('exp_srv', 'eff', 'Sforzo Fisc. %', 'num')}${thS('exp_srv', 'sc', 'Score Outcome', 'num')}
          </tr></thead>
          <tbody>${sRows.slice(0, 80).map(x => `<tr data-id="${escHtml(x.id)}" style="cursor:pointer;">
            <td><strong>${escHtml(x.e)}</strong> <span style="color:var(--subtle);">(${escHtml(x.pr)})</span></td>
            <td>${escHtml(x.r)}</td>
            <td class="num">${fmtInt(x.pop)}</td>
            <td class="num" style="color:${x.rd != null && x.rd < 50 ? 'var(--danger)' : (x.rd != null && x.rd >= 65 ? '#059669' : 'var(--warn)')};font-weight:700;">${x.rd != null ? x.rd.toFixed(1) + '%' : '—'}</td>
            <td class="num" style="color:${x.rdD != null && x.rdD < 0 ? 'var(--danger)' : (x.rdD != null && x.rdD >= 10 ? '#059669' : 'var(--muted)')};">${x.rdD != null ? (x.rdD >= 0 ? '+' : '') + x.rdD.toFixed(1) + ' pp' : '—'}</td>
            <td class="num">${x.rif != null ? '€ ' + fmtInt(x.rif) : '—'}</td>
            <td class="num" style="color:${x.sOut != null && x.sOut < 5 ? 'var(--danger)' : 'inherit'};font-weight:${x.sOut != null && x.sOut < 5 ? '700' : '400'};">${x.sOut != null ? x.sOut.toFixed(2) + '/10' : '—'}</td>
            <td class="num">${x.badQ ? `<span class="badge ${x.badQ >= 2 ? 'b-red' : 'b-amber'}">${x.badQ}/${x.nF} funz.</span>` : '—'}</td>
            <td class="num">${x.eff != null ? x.eff.toFixed(2) + '%' : '—'}</td>
            <td class="num"><span class="badge ${x.sc >= 6 ? 'b-red' : 'b-amber'}">${x.sc.toFixed(1)}</span></td>
          </tr>`).join('')}</tbody>
        </table></div>`
        : `<div class="table-wrap"><table class="data-tbl">
          <thead><tr>
            ${thS('exp_fiscal', 'e', 'Comune (Quadrante Alte Tasse & Criticità)')}${thS('exp_fiscal', 'r', 'Regione')}${thS('exp_fiscal', 'pop', 'Abitanti', 'num')}
            ${thS('exp_fiscal', 'inc', 'Reddito IRPEF', 'num')}${thS('exp_fiscal', 'add', 'Add. IRPEF', 'num')}
            ${thS('exp_fiscal', 'trib', 'Tributi €/ab.', 'num')}${thS('exp_fiscal', 'eff', 'Sforzo %', 'num')}
            ${thS('exp_fiscal', 'tmr', 'Ritardo PCC', 'num')}${thS('exp_fiscal', 'nac', 'Opacità %', 'num')}
            ${thS('exp_fiscal', 'crit', 'Indice Crit.', 'num')}
          </tr></thead>
          <tbody>${fRows.slice(0, 80).map(x => `<tr data-id="${escHtml(x.id)}" style="cursor:pointer;">
            <td><strong>${escHtml(x.e)}</strong> <span style="color:var(--subtle);">(${escHtml(x.pr)})</span></td>
            <td>${escHtml(x.r)}</td>
            <td class="num">${fmtInt(x.pop)}</td>
            <td class="num">€ ${fmtInt(x.inc)}</td>
            <td class="num" style="color:${x.add >= 0.75 ? 'var(--danger)' : 'inherit'};font-weight:${x.add >= 0.75 ? '700' : '400'};">${x.add.toFixed(2)}%</td>
            <td class="num">€ ${fmtInt(x.trib)}</td>
            <td class="num" style="color:var(--warn);font-weight:700;">${x.eff.toFixed(2)}%</td>
            <td class="num" style="color:${x.tmr >= 15 ? 'var(--danger)' : 'inherit'};">${x.tmr >= 0 ? '+' : ''}${x.tmr} gg</td>
            <td class="num">${x.nac}%</td>
            <td class="num"><span class="badge ${x.crit >= 60 ? 'b-red' : 'b-amber'}">${x.crit}/100</span></td>
          </tr>`).join('')}</tbody>
        </table></div>`;

      slot.innerHTML = `
        <div class="kpi-grid" style="margin-bottom:14px;">
          <div class="kpi-card"><div class="kpi-label">Reddito IRPEF Mediano (${escHtml(scope)})</div><div class="kpi-val" style="color:var(--navy-900);">€ ${fmtInt(kInc || 0)}</div><div class="kpi-sub">MEF Finanze 2024 · Addiz. media ${(kAdd || 0).toFixed(2)}%</div></div>
          <div class="kpi-card"><div class="kpi-label">Sforzo Fiscale Locale / Reddito</div><div class="kpi-val" style="color:var(--warn);">${(kEff || 0).toFixed(2)}%</div><div class="kpi-sub">Tributi propri (IMU+TARI+IRPEF) / Reddito IRPEF</div></div>
          <div class="kpi-card"><div class="kpi-label">Raccolta Differenziata ISPRA 2025</div><div class="kpi-val" style="color:${(kRd || 0) >= 65 ? '#059669' : 'var(--danger)'};">${kRd != null ? kRd.toFixed(1) + '%' : '—'}</div><div class="kpi-sub">Mediana ISPRA (${fmtInt(SM.ispraMatched || 0)} comuni · ${fmtInt(SM.totLowRd50 || 0)} sotto 50%)</div></div>
          <div class="kpi-card"><div class="kpi-label">Qualità Servizi SOSE 2023</div><div class="kpi-val" style="color:#0284c7;">${kSose != null ? kSose.toFixed(2) + '/10' : '—'}</div><div class="kpi-sub">OpenCivitas (${fmtInt(SM.soseMatched || 0)} RSO · ${fmtInt(kBad2 || 0)} in "Spende+/Serv−")</div></div>
          <div class="kpi-card"><div class="kpi-label">Alte Tasse &amp; Criticità / Basso Outcome</div><div class="kpi-val" style="color:var(--danger);">${fmtInt(kQuad || 0)} / ${fmtInt(SM.totIneffFlagged || 0)}</div><div class="kpi-sub">Comuni nel quadrante critico fiscale / outcome servizi</div></div>
        </div>

        <div class="viz-grid-2" style="margin-bottom:14px;">
          <div class="viz-card">
            <div class="viz-head">
              <div>
                <div class="viz-kicker">MEF FINANZE IRPEF 2024 + SIOPE 2025 + PCC · COMUNI &ge; 10.000 AB.</div>
                <div class="viz-title" id="fisc-scat-title">Pressione Fiscale Locale (%) vs Indice Criticità Spesa — ${escHtml(scope)}</div>
                <div class="viz-sub" id="fisc-scat-sub">In alto a destra: comuni con alta pressione fiscale locale e forti ritardi PCC / opacità / contenziosi.</div>
              </div>
              <div class="viz-actions">
                <button type="button" class="btn-png" data-dl-chart="fiscalScatter" title="Scarica infografica PNG">&#8595; PNG</button>
                <button type="button" class="btn-add-rep" data-rep-chart="fiscalScatter" title="Aggiungi a un tuo Report">+ Report</button>
              </div>
            </div>
            <div class="viz-canvas-wrap" style="height:265px;"><canvas id="fiscal-scatter-chart"></canvas></div>
          </div>

          <div class="viz-card">
            <div class="viz-head">
              <div>
                <div class="viz-kicker">${c2Mode === 'srv' ? 'ISPRA CATASTO RIFIUTI 2025 + MEF/SOSE OPENCIVITAS 2023 · 20 REGIONI' : 'CONFRONTO TERRITORIALE · 20 REGIONI'}</div>
                <div class="viz-title" id="fisc-reg-title">${c2Mode === 'srv' ? 'Raccolta Differenziata ISPRA 2025 (%) &amp; Voto Servizi SOSE per Regione' : 'Sforzo Fiscale Locale (% reddito) vs Criticità Media per Regione'}</div>
                <div class="viz-sub" id="fisc-reg-sub">${c2Mode === 'srv' ? 'Barre = Raccolta Differenziata mediana (%), Linea = Voto Servizi SOSE OpenCivitas 2023 (1–10).' : 'Barre = Sforzo Fiscale mediano (%), Linea = Indice medio criticità bilancio/PCC (0–100).'}</div>
              </div>
              <div class="viz-actions">
                <select id="fiscal-c2-mode" class="viz-select" aria-label="Metrica grafico regionale">
                  <option value="tax" ${c2Mode === 'tax' ? 'selected' : ''}>Tasse vs Criticità</option>
                  <option value="srv" ${c2Mode === 'srv' ? 'selected' : ''}>Servizi ISPRA / SOSE</option>
                </select>
                <button type="button" class="btn-png" data-dl-chart="fiscalReg" title="Scarica infografica PNG">&#8595; PNG</button>
                <button type="button" class="btn-add-rep" data-rep-chart="fiscalReg" title="Aggiungi a un tuo Report">+ Report</button>
              </div>
            </div>
            <div class="viz-canvas-wrap" style="height:265px;"><canvas id="fiscal-reg-chart"></canvas></div>
          </div>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
          <div class="seg-control" id="fiscal-tbl-ctrl">
            <button type="button" class="seg-btn ${fTbl === 'tax' ? 'active' : ''}" data-ftbl="tax">Alte Tasse &amp; Criticità (${fmtInt(fRows.length)})</button>
            <button type="button" class="seg-btn ${fTbl === 'srv' ? 'active' : ''}" data-ftbl="srv">Qualità Servizi Bassa vs Spesa — SOSE/ISPRA (${fmtInt(sRows.length)})</button>
          </div>
          <span style="font-size:11.5px; color:var(--muted);">Fonti ufficiali: MEF Finanze (IRPEF 2024), ISPRA Catasto Rifiuti 2025, MEF/SOSE OpenCivitas 2023 · Clicca un comune per la scheda</span>
        </div>

        ${tblHtml}`;

      slot.querySelectorAll('#fiscal-tbl-ctrl .seg-btn').forEach(b => {
        b.onclick = () => {
          state.expFiscalTbl = b.dataset.ftbl;
          renderExplorerSpecialView(slot);
        };
      });
      const c2Sel = document.getElementById('fiscal-c2-mode');
      if (c2Sel) {
        c2Sel.onchange = (e) => {
          state.expFiscalC2Mode = e.target.value;
          renderExplorerSpecialView(slot);
        };
      }

      slot.querySelectorAll('tbody tr[data-id]').forEach(tr => {
        tr.onclick = () => openDrawerById(tr.dataset.id);
      });
      bindAnacSortHeaders(slot);

      // Chart 1: Scatter
      const scEl = document.getElementById('fiscal-scatter-chart');
      if (scEl) {
        if (fiscalScatterChart) fiscalScatterChart.destroy();
        const ptsAll = (FISCAL_BENCH.scatter || []).filter(p => !rg || p[2] === rg);
        const byArea = { N: [], C: [], S: [] };
        for (const p of ptsAll) {
          (byArea[p[3]] || byArea.S).push({ x: p[4], y: p[5], _p: p });
        }
        fiscalScatterChart = new Chart(scEl.getContext('2d'), {
          type: 'scatter',
          data: {
            datasets: [
              { label: 'Nord', data: byArea.N, backgroundColor: 'rgba(2, 132, 199, 0.55)', pointRadius: 3.5 },
              { label: 'Centro', data: byArea.C, backgroundColor: 'rgba(217, 119, 6, 0.6)', pointRadius: 3.8 },
              { label: 'Sud & Isole', data: byArea.S, backgroundColor: 'rgba(220, 38, 38, 0.6)', pointRadius: 3.8 }
            ]
          },
          options: {
            devicePixelRatio: 3, animation: false, responsive: true, maintainAspectRatio: false,
            plugins: {
              legend: { position: 'bottom', labels: { boxWidth: 11, font: { size: 10.5 } } },
              tooltip: {
                callbacks: {
                  label: ctx => {
                    const p = ctx.raw?._p;
                    return p ? `${p[1]} (${p[2]}): Sforzo ${p[4]}% (€${p[8]}/ab., Add.${p[7]}%) · Crit. ${p[5]}/100 · Redd. €${fmtInt(p[6])}` : '';
                  }
                }
              }
            },
            scales: {
              x: { beginAtZero: true, max: 12, title: { display: true, text: 'Sforzo Fiscale Locale (% su Reddito IRPEF)', font: { size: 10, weight: '700' } }, grid: { color: '#f1f5f9' } },
              y: { beginAtZero: true, max: 100, title: { display: true, text: 'Indice Criticità Spesa / PCC (0–100)', font: { size: 10, weight: '700' } }, grid: { color: '#f1f5f9' } }
            }
          }
        });
      }

      // Chart 2: Regional Fiscal Effort vs Quality Stress OR ISPRA RD + SOSE Output
      const rgEl = document.getElementById('fiscal-reg-chart');
      if (rgEl) {
        if (fiscalRegChart) fiscalRegChart.destroy();
        if (c2Mode === 'srv') {
          const sRegs = (SRV_OUT.regions || []).slice(0, 20);
          fiscalRegChart = new Chart(rgEl.getContext('2d'), {
            type: 'bar',
            data: {
              labels: sRegs.map(x => x.r.replace('FRIULI-VENEZIA GIULIA', 'FRIULI-VG').replace('TRENTINO-ALTO ADIGE', 'TRENTINO-AA').replace('EMILIA-ROMAGNA', 'EMILIA-ROM.')),
              datasets: [
                { label: 'Raccolta Diff. ISPRA 2025 (%)', data: sRegs.map(x => x.rdMed), backgroundColor: sRegs.map(x => (rg && x.r === rg) ? '#0b1f3a' : (x.rdMed >= 65 ? '#059669' : '#d97706')), borderRadius: 4, yAxisID: 'y', order: 2 },
                { type: 'line', label: 'Voto Servizi SOSE 2023 (1–10)', data: sRegs.map(x => x.soseOut), borderColor: '#0284c7', backgroundColor: '#ffffff', borderWidth: 2.5, pointRadius: 3.5, tension: 0.25, spanGaps: true, yAxisID: 'y1', order: 1 }
              ]
            },
            options: {
              devicePixelRatio: 3, animation: false, responsive: true, maintainAspectRatio: false,
              plugins: { legend: { position: 'bottom', labels: { boxWidth: 11, font: { size: 10 } } } },
              scales: {
                x: { grid: { display: false }, ticks: { font: { size: 9 }, maxRotation: 45 } },
                y: { beginAtZero: true, max: 100, position: 'left', title: { display: true, text: 'Differenziata %', font: { size: 10, weight: '700' } }, grid: { color: '#f1f5f9' } },
                y1: { beginAtZero: true, max: 10, position: 'right', title: { display: true, text: 'SOSE /10', font: { size: 10, weight: '700' } }, grid: { drawOnChartArea: false } }
              }
            }
          });
        } else {
          const regs = (FISCAL_BENCH.regions || []).slice(0, 20);
          fiscalRegChart = new Chart(rgEl.getContext('2d'), {
            type: 'bar',
            data: {
              labels: regs.map(x => x.r.replace('FRIULI-VENEZIA GIULIA', 'FRIULI-VG').replace('TRENTINO-ALTO ADIGE', 'TRENTINO-AA').replace('EMILIA-ROMAGNA', 'EMILIA-ROM.')),
              datasets: [
                { label: 'Sforzo Fiscale mediano (%)', data: regs.map(x => x.effMed), backgroundColor: regs.map(x => (rg && x.r === rg) ? '#0b1f3a' : '#0f766e'), borderRadius: 4, yAxisID: 'y', order: 2 },
                { type: 'line', label: 'Indice Criticità medio (0–100)', data: regs.map(x => x.critAvg), borderColor: '#dc2626', backgroundColor: '#ffffff', borderWidth: 2.5, pointRadius: 3.5, tension: 0.25, yAxisID: 'y1', order: 1 }
              ]
            },
            options: {
              devicePixelRatio: 3, animation: false, responsive: true, maintainAspectRatio: false,
              plugins: { legend: { position: 'bottom', labels: { boxWidth: 11, font: { size: 10 } } } },
              scales: {
                x: { grid: { display: false }, ticks: { font: { size: 9 }, maxRotation: 45 } },
                y: { beginAtZero: true, position: 'left', title: { display: true, text: 'Sforzo %', font: { size: 10, weight: '700' } }, grid: { color: '#f1f5f9' } },
                y1: { beginAtZero: true, max: 60, position: 'right', title: { display: true, text: 'Criticità /100', font: { size: 10, weight: '700' } }, grid: { drawOnChartArea: false } }
              }
            }
          });
        }
      }
      return;
    }

    if (esv === 'peers') {
      const rows = getFilteredPeerRows();
      const byMetric = metricsMeta.map((mm, idx) => ({
        lbl: mm.lbl,
        cnt: rows.filter(r => r.topIdx === idx).length
      }));
      slot.innerHTML = `
        <div class="viz-card" style="margin-bottom:14px;">
          <div class="viz-head">
            <div>
              <div class="viz-kicker">MOTORE "GEMELLI STATISTICI" · Z-SCORE ROBUSTO (MAD) SU 15 CLUSTER</div>
              <div class="viz-title" id="peer-dist-title">Comuni outlier rispetto ai propri "Gemelli Statistici" — ${escHtml(scope)}</div>
              <div class="viz-sub" id="peer-dist-sub">${fmtInt(rows.length)} comuni con scostamento Z &ge; +3,0 rispetto alla mediana dei pari (stessa Macro-Area e fascia demografica).</div>
            </div>
            <div class="viz-actions">
              <button type="button" class="btn-png" data-dl-chart="peerDist" title="Scarica grafico PNG">&#8595; PNG</button>
              <button type="button" class="btn-add-rep" data-rep-chart="peerDist" title="Aggiungi grafico a un Report">+ Report</button>
            </div>
          </div>
          <div class="viz-canvas-wrap" style="height:230px;"><canvas id="peer-dist-chart"></canvas></div>
        </div>

        <div class="table-wrap"><table class="data-tbl">
          <thead><tr>
            ${thS('exp_peers', 'ente', 'Comune')}${thS('exp_peers', 'reg', 'Regione')}${thS('exp_peers', 'pop', 'Abitanti', 'num')}
            <th>Cluster Gemelli</th><th>Voce più anomala</th>
            ${thS('exp_peers', 'val', 'Valore Comune', 'num')}${thS('exp_peers', 'med', 'Mediana Gemelli', 'num')}
            ${thS('exp_peers', 'maxZ', 'Z-score', 'num')}${thS('exp_peers', 'anomCnt', 'Outlier /7', 'num')}${thS('exp_peers', 'eyr', 'Elezioni', 'num')}
          </tr></thead>
          <tbody>${rows.slice(0, 80).map(o => {
            const mm = metricsMeta[o.topIdx] || { lbl: 'Spesa', unit: '' };
            return `<tr data-id="${o.id}" style="cursor:pointer;">
              <td><strong>${escHtml(o.ente)}</strong> <span style="color:var(--subtle);">(${escHtml(o.sigla)})</span>${o.comm ? ' <span class="badge b-purple">Comm.</span>' : ''}</td>
              <td>${escHtml(o.reg)}</td>
              <td class="num">${fmtInt(o.pop)}</td>
              <td style="font-size:11.5px; color:var(--muted);">${escHtml(o.ck.replace('|', ' · '))} <small>(n=${o.nPeers})</small></td>
              <td><span class="badge b-slate">${escHtml(mm.lbl)}</span></td>
              <td class="num"><strong style="color:var(--danger);">${mm.unit === '%' ? o.val.toFixed(1) + '%' : '€ ' + fmtInt(Math.round(o.val))}</strong></td>
              <td class="num">${mm.unit === '%' ? o.med.toFixed(1) + '%' : '€ ' + fmtInt(Math.round(o.med))}</td>
              <td class="num"><strong style="color:var(--danger);">+${o.maxZ.toFixed(1)}&sigma;</strong></td>
              <td class="num"><strong>${o.anomCnt}/7</strong></td>
              <td class="num">${o.eyr || '—'}</td>
            </tr>`;
          }).join('')}</tbody>
        </table></div>`;

      const pCanvas = document.getElementById('peer-dist-chart');
      if (pCanvas) {
        if (peerDistChart) peerDistChart.destroy();
        peerDistChart = new Chart(pCanvas.getContext('2d'), {
          type: 'bar',
          data: {
            labels: byMetric.map(x => x.lbl),
            datasets: [{
              label: 'Comuni outlier (voce principale)',
              data: byMetric.map(x => x.cnt),
              backgroundColor: ['#1e3a8a', '#0284c7', '#059669', '#d97706', '#ea580c', '#dc2626', '#7c3aed'],
              borderRadius: 4
            }]
          },
          options: {
            devicePixelRatio: 3,
            indexAxis: 'y',
            animation: false, responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => `${fmtInt(c.parsed.x)} comuni outlier` } } },
            scales: {
              x: { beginAtZero: true, grid: { color: '#f1f5f9' }, ticks: { precision: 0, font: { size: 10 } } },
              y: { grid: { display: false }, ticks: { font: { size: 10.5, weight: '600' } } }
            }
          }
        });
      }
      slot.querySelectorAll('tbody tr[data-id]').forEach(tr => {
        tr.onclick = () => openDrawerById(tr.dataset.id);
      });
      bindAnacSortHeaders(slot);
      return;
    }

    // esv === 'elections'
    const commRows = getFilteredCommRows();
    const cyc = PEERS_EL.cycle || [];
    slot.innerHTML = `
      <div class="kpi-grid" style="margin-bottom:14px;">
        <div class="kpi-card"><div class="kpi-label">Comuni con date Viminale DAIT</div><div class="kpi-val" style="color:var(--navy-900);">${fmtInt(PEERS_EL.meta?.matchedElections || 0)}</div><div class="kpi-sub">Anagrafe Sindaci aggiornata al ${escHtml(PEERS_EL.meta?.viminaleDate || '2026')}</div></div>
        <div class="kpi-card"><div class="kpi-label">Picco pre-elettorale (t&minus;1)</div><div class="kpi-val" style="color:var(--danger);">+${cyc[1]?.totUPct || 0}%</div><div class="kpi-sub">Uscite totali de-trendate vs baseline (+${cyc[3]?.totUPct || 0}% a t+1)</div></div>
        <div class="kpi-card"><div class="kpi-label">Spesa Corrente pre-voto (t&minus;1)</div><div class="kpi-val" style="color:var(--warn);">+${cyc[1]?.u1Pct || 0}%</div><div class="kpi-sub">Scende a +${cyc[3]?.u1Pct || 0}% nell'anno post-elettorale (t+1)</div></div>
        <div class="kpi-card"><div class="kpi-label">Comuni Commissariati (${escHtml(scope)})</div><div class="kpi-val" style="color:#7c3aed;">${fmtInt(commRows.length)}</div><div class="kpi-sub">Organi straordinari in carica (Viminale DAIT)</div></div>
      </div>

      <div class="viz-card" style="margin-bottom:14px;">
        <div class="viz-head">
          <div>
            <div class="viz-kicker">ECONOMETRIA POLITICA · CICLO ELETTORALE DELLA SPESA (7.770 COMUNI · SIOPE 2017–2025)</div>
            <div class="viz-title" id="elec-cycle-title">Andamento spesa comunale attorno all'anno delle elezioni (t&minus;2 &rarr; t+2)</div>
            <div class="viz-sub" id="elec-cycle-sub">Variazione % media de-trendata rispetto alla mediana del singolo comune: picco nell'anno pre-elettorale (t&minus;1) e frenata post-voto (t+1).</div>
          </div>
          <div class="viz-actions">
            <button type="button" class="btn-png" data-dl-chart="elecCycle" title="Scarica infografica PNG">&#8595; PNG</button>
            <button type="button" class="btn-add-rep" data-rep-chart="elecCycle" title="Aggiungi grafico a un Report">+ Report</button>
          </div>
        </div>
        <div class="viz-canvas-wrap" style="height:260px;"><canvas id="elec-cycle-chart"></canvas></div>
      </div>

      <div class="card-title" style="margin-bottom:8px;">
        <span>Comuni attualmente Commissariati — Organi Straordinari Viminale DAIT (${commRows.length})</span>
        <span class="card-sub">Clicca una riga per aprire la Scheda Comune con i marker elettorali e di commissariamento.</span>
      </div>
      <div class="table-wrap"><table class="data-tbl">
        <thead><tr>
          ${thS('exp_comm', 'ente', 'Comune')}${thS('exp_comm', 'reg', 'Regione')}${thS('exp_comm', 'pop', 'Abitanti', 'num')}
          ${thS('exp_comm', 'car', 'Organo Straordinario')}${thS('exp_comm', 'dt', 'In carica dal')}
          ${thS('exp_comm', 'l1', 'Fido scoperto L1', 'num')}${thS('exp_comm', 'nacPct', 'Spesa opaca', 'num')}${thS('exp_comm', 'maxZ', 'Max Z Gemelli', 'num')}
        </tr></thead>
        <tbody>${commRows.map(c => `<tr data-id="${c.id}" style="cursor:pointer;">
          <td><strong>${escHtml(c.ente)}</strong> <span style="color:var(--subtle);">(${escHtml(c.sigla)})</span></td>
          <td>${escHtml(c.reg)}</td>
          <td class="num">${fmtInt(c.pop)}</td>
          <td><span class="badge b-purple">${escHtml(c.car)}</span></td>
          <td>${escHtml(c.dt || '—')}</td>
          <td class="num">${c.l1 > 0 ? `<strong style="color:var(--danger);">${fmtEur(c.l1)}</strong>` : '—'}</td>
          <td class="num">${c.nacPct.toFixed(1)}%</td>
          <td class="num">${c.maxZ >= 2.5 ? `<strong style="color:var(--danger);">+${c.maxZ.toFixed(1)}&sigma;</strong>` : `+${c.maxZ.toFixed(1)}&sigma;`}</td>
        </tr>`).join('')}</tbody>
      </table></div>`;

    const cCanvas = document.getElementById('elec-cycle-chart');
    if (cCanvas && cyc.length) {
      if (elecCycleChart) elecCycleChart.destroy();
      elecCycleChart = new Chart(cCanvas.getContext('2d'), {
        type: 'bar',
        data: {
          labels: cyc.map(x => x.lbl),
          datasets: [
            {
              label: 'Uscite Totali (% vs baseline comune)',
              data: cyc.map(x => x.totUPct),
              backgroundColor: cyc.map(x => x.k === -1 ? '#dc2626' : (x.k === 0 ? '#ea580c' : (x.k === 1 ? '#0284c7' : '#64748b'))),
              borderRadius: 5,
              order: 2,
              yAxisID: 'y'
            },
            {
              type: 'line',
              label: 'Spesa Corrente U1 (% vs baseline)',
              data: cyc.map(x => x.u1Pct),
              borderColor: '#0b1f3a',
              backgroundColor: '#0b1f3a',
              borderWidth: 3,
              pointRadius: 5.5,
              pointBackgroundColor: '#ffffff',
              pointBorderColor: '#0b1f3a',
              pointBorderWidth: 2.5,
              tension: 0.25,
              order: 1,
              yAxisID: 'y'
            }
          ]
        },
        options: {
          devicePixelRatio: 3,
          animation: false, responsive: true, maintainAspectRatio: false,
          plugins: {
            legend: { position: 'bottom', labels: { boxWidth: 11, font: { size: 10.5 } } },
            tooltip: { callbacks: { label: c => `${c.dataset.label}: +${c.parsed.y.toFixed(2)}% (n=${fmtInt(cyc[c.dataIndex].n)} comuni)` } }
          },
          scales: {
            x: { grid: { display: false }, ticks: { font: { size: 10.5, weight: '600' } } },
            y: { beginAtZero: true, grid: { color: '#f1f5f9' }, title: { display: true, text: 'Scostamento % medio de-trendato', font: { size: 10, weight: '700' } }, ticks: { callback: v => '+' + v + '%' } }
          }
        }
      });
    }
    slot.querySelectorAll('tbody tr[data-id]').forEach(tr => {
      tr.onclick = () => openDrawerById(tr.dataset.id);
    });
    bindAnacSortHeaders(slot);
  }

  function renderExplorerTable() {
    const stdWrap = document.getElementById('exp-std-wrap');
    const spSlot = document.getElementById('exp-special-slot');
    if (state.expSubView !== 'table' && stdWrap && spSlot) {
      stdWrap.style.display = 'none';
      spSlot.style.display = 'block';
      renderExplorerSpecialView(spSlot);
      return;
    }
    if (stdWrap) stdWrap.style.display = '';
    if (spSlot) spSlot.style.display = 'none';

    const rows = getSortedExplorerRows();
    renderExplorerVisuals(rows);
    const total = rows.length;
    const pages = Math.max(1, Math.ceil(total / state.expPageSize));
    if (state.expPage > pages) state.expPage = 1;
    const start = (state.expPage - 1) * state.expPageSize;
    const slice = rows.slice(start, start + state.expPageSize);

    const tbody = document.getElementById('exp-tbody');
    tbody.innerHTML = slice.map(({ m, sev }) => {
      const yv = sev.yv;
      const badges = [];
      if (m.l2b) {
        const cls = m.l2b.cat === 'confermato' ? 'b-red' : (m.l2b.cat === 'sommerso' ? 'b-purple' : 'b-amber');
        badges.push(`<span class="badge ${cls}">${escHtml(m.l2b.cat === 'confermato' ? 'Corte Conti' : (m.l2b.cat === 'sommerso' ? 'Sommerso' : 'Spiegato'))}</span>`);
      }
      if (m.lean && m.lean.length) badges.push(`<span class="badge b-teal">Lean 4</span>`);
      if (m.shockScore > 0) badges.push(`<span class="badge b-slate" style="background:#e0f2fe;color:#0369a1;border-color:#bae6fd;">Shock</span>`);
      for (const p of sev.matched.slice(0, 3)) {
        badges.push(`<span class="badge b-slate">${escHtml(p.short)}</span>`);
      }
      const stOn = isStarred(m.id);
      const cpOn = isCompared(m.id);
      const tmrVal = state.year === 2026 ? m.tmr26 : (state.year === 2024 ? m.tmr24 : m.tmr25);
      const debVal = state.year === 2026 ? m.deb26 : (state.year === 2024 ? m.deb24 : m.deb25);
      const tmrHtml = tmrVal == null ? '—' : (tmrVal >= 15
        ? `<strong style="color:var(--danger);">+${tmrVal.toFixed(0)} gg</strong>`
        : (tmrVal > 0 ? `<span style="color:var(--warn);">+${tmrVal.toFixed(0)} gg</span>` : `<span style="color:var(--ok);">${tmrVal.toFixed(0)} gg</span>`));
      const debHtml = (debVal == null || debVal <= 0) ? '—' : (debVal >= 500000
        ? `<strong style="color:var(--danger);">${fmtEur(debVal)}</strong>`
        : fmtEur(debVal));
      return `<tr data-id="${m.id}">
        <td style="white-space:nowrap;">
          <button class="icon-btn ${stOn ? 'starred' : ''}" data-act="star" data-id="${m.id}" title="${stOn ? 'Rimuovi da Watchlist' : 'Salva in Watchlist'}">${stOn ? '&#9733;' : '&#9734;'}</button>
          <button class="icon-btn ${cpOn ? 'compared' : ''}" data-act="cmp" data-id="${m.id}" title="${cpOn ? 'Rimuovi dal Confronto' : 'Aggiungi al Confronto'}">&#8644;</button>
        </td>
        <td><strong>${escHtml(m.ente)}</strong> <span style="color:var(--subtle);">(${escHtml(m.sigla || m.prov)})</span></td>
        <td>${escHtml(m.reg)}</td>
        <td class="num">${fmtInt(m.pop)}</td>
        <td class="num"><strong style="color:${severityColor(sev.norm)};">${sev.score}</strong></td>
        <td class="num"><span class="badge ${m.recAny >= 6 ? 'b-purple' : (m.recAny >= 4 ? 'b-amber' : 'b-slate')}">${m.recAny}/9</span></td>
        <td class="num">${yv.l1 > 0 ? `<strong style="color:var(--danger);">${fmtEur(yv.l1)}</strong>` : '—'}</td>
        <td class="num">${tmrHtml}</td>
        <td class="num">${debHtml}</td>
        <td class="num">${yv.op ? `<strong style="color:var(--purple);">${yv.nacPct.toFixed(1)}%</strong>` : yv.nacPct.toFixed(1) + '%'}</td>
        <td class="num">${yv.cont > 0 ? fmtEur(yv.cont) : '—'}</td>
        <td>${badges.join(' ') || '<span style="color:#94a3b8;">Regolare</span>'}</td>
      </tr>`;
    }).join('');

    tbody.querySelectorAll('button[data-act]').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        if (btn.dataset.act === 'star') toggleWatchlist(btn.dataset.id);
        else if (btn.dataset.act === 'cmp') toggleCompare(btn.dataset.id);
      };
    });
    tbody.querySelectorAll('tr').forEach(tr => {
      tr.onclick = () => openDrawerById(tr.dataset.id);
    });

    document.getElementById('exp-pager').innerHTML = `
      <div>Anno <strong>${state.year}</strong> · Mostrati <strong>${fmtInt(total ? start + 1 : 0)}–${fmtInt(Math.min(start + state.expPageSize, total))}</strong> di <strong>${fmtInt(total)}</strong> comuni</div>
      <div style="display:flex; gap:6px; align-items:center;">
        <button class="btn btn-outline btn-sm" id="pg-prev" ${state.expPage <= 1 ? 'disabled' : ''}>&larr; Prec</button>
        <span>Pagina <strong>${state.expPage}</strong> / ${pages}</span>
        <button class="btn btn-outline btn-sm" id="pg-next" ${state.expPage >= pages ? 'disabled' : ''}>Succ &rarr;</button>
      </div>
    `;
    document.getElementById('pg-prev').onclick = () => { if (state.expPage > 1) { state.expPage--; renderExplorerTable(); } };
    document.getElementById('pg-next').onclick = () => { if (state.expPage < pages) { state.expPage++; renderExplorerTable(); } };

    // Sync sort arrows (▲ / ▼ / ⇅) on Explorer table headers
    document.querySelectorAll('#tab-explorer table.data-tbl th[data-sort]').forEach(th => {
      const col = th.dataset.sort;
      const active = !((state.expSearch || '').trim() && !state.expManualSort) && state.expSortCol === col;
      th.classList.toggle('sort-active', active);
      let ind = th.querySelector('.sort-ind');
      if (!ind) {
        ind = document.createElement('span');
        ind.className = 'sort-ind';
        th.appendChild(ind);
      }
      ind.textContent = active ? (state.expSortDir === 'asc' ? '▲' : '▼') : '⇅';
    });
  }

  // =========================================================================
  // 8. Dossiers & Plain-Italian Guide View
  // =========================================================================
  function renderDossiers() {
    const verified = COMUNI.filter(m => m.l2b && (state.dossierCat === 'all' || m.l2b.cat === state.dossierCat));
    const order = { confermato: 0, sommerso: 1, spiegato: 2 };
    verified.sort((a, b) => order[a.l2b.cat] - order[b.l2b.cat] || b.l1 - a.l1 || b.cont25 - a.cont25);

    document.getElementById('dossier-grid').innerHTML = verified.map(m => {
      const bCls = m.l2b.cat === 'confermato' ? 'b-red' : (m.l2b.cat === 'sommerso' ? 'b-purple' : 'b-amber');
      return `<div class="dossier-card ${m.l2b.cat}" data-id="${m.id}">
        <h4>
          <span>${escHtml(m.ente)} (${escHtml(m.sigla || m.prov)})</span>
          <span class="badge ${bCls}">${escHtml(m.l2b.badge)}</span>
        </h4>
        <div class="rank-meta">${escHtml(m.reg)} · ${fmtInt(m.pop)} ab. · Recidiva: <strong>${m.recAny}/9 anni</strong> ${m.lean.length ? '· <strong>Lean 4</strong>' : ''}</div>
        <p>${escHtml(m.l2b.summary)}</p>
      </div>`;
    }).join('');

    document.querySelectorAll('.dossier-card').forEach(c => {
      c.onclick = () => openDrawerById(c.dataset.id);
    });

    const rfGuide = [
      ['RF1 · Affidamenti diretti ripetuti (sopra soglia annua)', '#dc2626', 'Un ente registra ≥ 3 affidamenti diretti distinti nello stesso anno verso lo stesso operatore (stessa P.IVA), ciascuno sotto la soglia diretta (€ 140k servizi/forniture, € 150k lavori), con somma complessiva annua superiore a tale soglia.', 'Indicatore statistico di ricorso ripetuto ad affidamenti diretti: verificare sempre le determine ufficiali (può trattarsi di fabbisogni autonomi e distinti, forniture specialistiche o proroghe tecniche legittime).'],
      ['RF2 · Gara a offerente unico (Single Bidding)', '#dc2626', 'Una procedura competitiva (aperta/ristretta/negoziata ≥ € 40.000) in cui risulta pervenuta 1 sola offerta. L\'indicatore segnala anche i casi con ribasso contenuto (≤ 1%).', 'Nella letteratura economica europea sugli appalti pubblici (Opentender / Commissione Europea) misura il livello di competizione effettiva del mercato; può dipendere anche da mercati di nicchia o fornitori specializzati.'],
      ['RF3 · Concentrazione sul 1° fornitore (≥ 45%)', '#7c3aed', 'Un singolo operatore economico (stessa P.IVA) raccoglie almeno il 45% della spesa annua registrata dall\'ente su ANAC (su enti con ≥ € 1M e ≥ 5 contratti).', 'Verificare sempre la natura del fornitore: può trattarsi di un gestore di servizi pubblici locali (rifiuti, energia, TPL), una società in-house o un appalto pluriennale di grande dimensione.'],
      ['RF4 · Procedure in Somma / Estrema Urgenza', '#d97706', 'Affidamenti in procedura di somma o estrema urgenza (protezione civile, calamità, sicurezza) per ≥ € 500k o ≥ 3 procedure/€ 200k.', 'Strumento previsto dal Codice Appalti per emergenze indifferibili: l\'indicatore ne rende trasparente il volume per consentire la verifica sugli atti e sui verbali di urgenza.'],
      ['RF5 · Varianti in corso d\'opera', '#0f766e', 'Contratti con modifiche o varianti registrate su ANAC dopo l\'aggiudicazione (≥ 5 CIG con varianti nello stesso ente).', 'Indicatore descrittivo della frequenza di modifiche contrattuali: può riflettere imprevisti tecnici, adeguamenti normativi/prezzi o estensioni di servizio.'],
      ['RF6 · Termini brevi / Alta quota di affidamenti diretti', '#475569', 'Procedure competitive ≥ € 150k con finestra di presentazione ≤ 10 giorni, oppure enti con quota di affidamenti diretti ≥ 80% (esclusi Consip, Accordi Quadro e In-House).', 'Indicatore statistico di apertura temporale e ricorso a gare competitive: i termini brevi possono essere motivati da urgenza prevista dalla legge o da errori nelle date inserite in banca dati.']
    ];

    document.getElementById('guide-grid').innerHTML = `
      <div class="guide-section-title">1. I 13 campanelli d'allarme sui Bilanci Comunali (SIOPE, PCC MEF, ANAC)</div>
      <div class="guide-grid">
        ${PROXIES.map(p => {
          const d = PROXY_DETAILS[p.id] || {};
          return `<div class="guide-item">
            <h5><span style="display:inline-block; width:9px; height:9px; border-radius:50%; background:${p.color}; margin-right:6px;"></span>${escHtml(p.label)}</h5>
            <p>${escHtml(p.help)}</p>
            ${d.why ? `<div class="g-meta"><strong>Perché conta:</strong> ${escHtml(d.why)}</div>` : ''}
            ${d.caution ? `<div class="g-meta"><strong>Come verificarlo:</strong> ${escHtml(d.caution)}</div>` : ''}
          </div>`;
        }).join('')}
      </div>

      <div class="guide-section-title">2. I 6 Red Flag sugli Appalti Pubblici (Tab "Radar Appalti" — ANAC BDNCP 2025–2026)</div>
      <div class="guide-grid">
        ${rfGuide.map(([t, col, desc, note]) => `
          <div class="guide-item">
            <h5><span style="display:inline-block; width:9px; height:9px; border-radius:50%; background:${col}; margin-right:6px;"></span>${escHtml(t)}</h5>
            <p>${escHtml(desc)}</p>
            <div class="g-meta"><strong>Nota investigativa:</strong> ${escHtml(note)}</div>
          </div>
        `).join('')}
      </div>

      <div class="guide-section-title">3. Capire le fonti ufficiali e la verifica matematica Lean 4</div>
      <div class="guide-grid">
        <div class="guide-item" style="background:var(--warn-bg); border-color:#fde68a;">
          <h5>Cassa SIOPE vs Debiti PCC vs Rendiconto BDAP</h5>
          <p><strong>SIOPE (Banca d'Italia)</strong> misura i soldi realmente incassati e pagati dal conto corrente del Comune (cassa pura, omogenea dal 2017 al 2025). <strong>PCC (MEF-RGS)</strong> aggiunge ciò che la cassa non vede: le fatture scadute e non pagate ai fornitori e i giorni di ritardo. Manca solo il rendiconto di competenza BDAP (disavanzo/residui attivi), integrabile appena il portale MEF termina la manutenzione.</p>
        </div>
        <div class="guide-item" style="background:#f0f9ff; border-color:#bae6fd;">
          <h5>Cosa sono "Autonomia finanziaria" e "Benchmark pari"</h5>
          <p>L'<strong>Autonomia finanziaria (%)</strong> misura quanta spesa corrente del Comune è pagata con tasse e tariffe locali (IMU, TARI, IRPEF, servizi, multe) anziché con trasferimenti da Stato/Regione. I <strong>Benchmark pari</strong> confrontano ogni Comune con la mediana dei comuni della sua <strong>stessa fascia di popolazione</strong> sia in Italia sia nella sua Regione.</p>
        </div>
        <div class="guide-item" style="background:var(--teal-bg); border-color:#99f6e4;">
          <h5>Cosa certifica Lean 4 (242 teoremi, zero sorry)</h5>
          <p><strong>Lean 4</strong> è un dimostratore formale di teoremi matematici: verifica in aritmetica esatta (centesimi interi, senza errori di arrotondamento) che le violazioni contabili (art. 222/204 TUEL, opacità SIOPE, sforamenti ANAC) discendano con certezza logica dai dati ufficiali scaricati da Banca d'Italia e ANAC.</p>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // 9. Municipality Detail Slide-Over Drawer (with 2017-2025 History Chart!)
  // =========================================================================
  function openDrawerById(id) {
    const m = COMUNI.find(x => x.id === id);
    if (m) openDrawer(m);
  }

  function buildHistoryRows(m) {
    return YEARS.map((y, idx) => {
      const row = m.h ? m.h[idx] : null;
      if (!row) return { y, has: false, totE: 0, totU: 0, l1: 0, intPct: 0, nacPct: 0, cont: 0, pat: 0, defCorr: 0, mask: 0 };
      const [totE, totU, eCorr, u1, u4, l1, intPct, pgPct, pgDiff, nacPct, cont, pat, mask] = row;
      return { y, has: true, totE, totU, l1, intPct, nacPct, cont, pat, defCorr: Math.max(0, (u1 + u4) - eCorr), mask };
    });
  }

  const ELECTION_LINE_PLUGIN = {
    id: 'electionLines',
    afterDatasetsDraw(chart) {
      const markers = chart.options?.plugins?.electionLines?.markers || [];
      if (!markers.length) return;
      const xScale = chart.scales.x;
      const { top, bottom } = chart.chartArea;
      const ctx = chart.ctx;
      for (const mk of markers) {
        const idx = YEARS.indexOf(mk.yr);
        if (idx < 0) continue;
        const x = xScale.getPixelForValue(idx);
        ctx.save();
        ctx.beginPath();
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = mk.color || '#0284c7';
        ctx.lineWidth = 1.8;
        ctx.moveTo(x, top);
        ctx.lineTo(x, bottom);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = '800 9px system-ui, -apple-system, sans-serif';
        const tw = ctx.measureText(mk.lbl).width + 8;
        const bx = Math.min(Math.max(x - tw / 2, chart.chartArea.left + 2), chart.chartArea.right - tw - 2);
        const by = top + (mk.offsetY || 2);
        ctx.fillStyle = mk.color || '#0284c7';
        ctx.fillRect(bx, by, tw, 15);
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(mk.lbl, bx + tw / 2, by + 7.5);
        ctx.restore();
      }
    }
  };

  function renderDrawerHistChart(m) {
    const hRows = buildHistoryRows(m);
    const metric = state.drawerHistMetric;
    const configs = {
      l1: { label: 'Anticipazioni non restituite (€)', vals: hRows.map(r => r.l1), color: '#dc2626', isPct: false },
      cont: { label: 'Contenziosi e risarcimenti (€)', vals: hRows.map(r => r.cont), color: '#ea580c', isPct: false },
      nacPct: { label: 'Opacità U103 n.a.c. (% spesa corrente)', vals: hRows.map(r => r.nacPct), color: '#7c3aed', isPct: true },
      defCorr: { label: 'Deficit cassa corrente (€)', vals: hRows.map(r => r.defCorr), color: '#d97706', isPct: false },
      pat: { label: 'Patrocinio legale esterno (€)', vals: hRows.map(r => r.pat), color: '#be185d', isPct: false },
    };
    const cfg = configs[metric] || configs.l1;

    // Build Viminale Election + Commissario vertical markers for this municipality
    const markers = [];
    const elInfo = PEERS_EL.elections ? PEERS_EL.elections[m.id] : null;
    if (elInfo && elInfo[0]) {
      const eyr = elInfo[0];
      if (YEARS.includes(eyr)) markers.push({ yr: eyr, lbl: `Elez. ${eyr}`, color: '#0284c7', offsetY: 2 });
      const prevYr = eyr - 5;
      if (YEARS.includes(prevYr)) markers.push({ yr: prevYr, lbl: `Ciclo ${prevYr}`, color: '#64748b', offsetY: 2 });
      if (elInfo[2] && elInfo[3]) {
        const cm = String(elInfo[3]).match(/(\d{4})/);
        if (cm) {
          const cyr = Number(cm[1]);
          if (YEARS.includes(cyr)) markers.push({ yr: cyr, lbl: `Comm. ${cyr}`, color: '#7c3aed', offsetY: 19 });
        }
      }
    }

    const hCtx = document.getElementById('dr-hist-chart').getContext('2d');
    if (histChart) histChart.destroy();
    histChart = new Chart(hCtx, {
      type: 'line',
      plugins: [ELECTION_LINE_PLUGIN],
      data: {
        labels: YEARS.map(String),
        datasets: [{
          label: cfg.label,
          data: cfg.vals,
          borderColor: cfg.color,
          backgroundColor: cfg.color + '22',
          fill: true,
          tension: 0.25,
          borderWidth: 2.5,
          pointRadius: YEARS.map(y => y === state.year ? 6 : 3.5),
          pointBackgroundColor: YEARS.map(y => y === state.year ? '#0b1f3a' : cfg.color)
        }]
      },
      options: {
        devicePixelRatio: 3,
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          electionLines: { markers },
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => cfg.isPct ? `${ctx.parsed.y.toFixed(1)}% U1` : fmtEur(ctx.parsed.y)
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            grace: '14%',
            grid: { color: '#f1f5f9' },
            ticks: { callback: v => cfg.isPct ? v + '%' : fmtEur(v), font: { size: 10 } }
          },
          x: { grid: { display: false } }
        }
      }
    });
  }

  function fmtDeltaPill(val, med) {
    if (med == null || med <= 0 || val == null) return '<span class="delta-pill delta-eq">—</span>';
    const pct = ((val - med) / med) * 100;
    const sign = pct >= 0 ? '+' : '';
    const cls = pct >= 25 ? 'delta-hi' : (pct <= -20 ? 'delta-lo' : 'delta-eq');
    return `<span class="delta-pill ${cls}">${sign}${pct.toFixed(0)}%</span>`;
  }
  function fmtDeltaText(val, med) {
    if (med == null || med <= 0 || val == null) return '—';
    const pct = ((val - med) / med) * 100;
    return `${pct >= 0 ? '+' : ''}${pct.toFixed(0)}% (med. € ${med.toFixed(0)})`;
  }

  function buildSpendRowsForExport(m) {
    if (!m.spend || !m.pop) return [];
    const nat = EXTRAS.peerNat[m.fa] || {};
    const reg = EXTRAS.peerReg[`${m.reg}|${m.fa}`] || null;
    const pop = Math.max(m.pop, 1);
    return SPEND_LABELS.map((lbl, i) => {
      const eur = m.spend[i] || 0;
      const pc = eur / pop;
      const k = SPEND_KEYS[i];
      return [
        lbl,
        fmtEur(eur),
        `€ ${pc.toFixed(1)}`,
        fmtDeltaText(pc, nat[k]),
        reg ? fmtDeltaText(pc, reg[k]) : 'n/d (<5 pari)'
      ];
    });
  }

  function buildRevRowsForExport(m) {
    if (!m.rev || !m.pop) return [];
    const nat = EXTRAS.peerNat[m.fa] || {};
    const reg = EXTRAS.peerReg[`${m.reg}|${m.fa}`] || null;
    const pop = Math.max(m.pop, 1);
    return REV_LABELS.map((lbl, i) => {
      const eur = m.rev[i] || 0;
      const pc = eur / pop;
      const k = REV_KEYS[i];
      return [
        lbl,
        fmtEur(eur),
        `€ ${pc.toFixed(1)}`,
        fmtDeltaText(pc, nat[k]),
        reg ? fmtDeltaText(pc, reg[k]) : 'n/d (<5 pari)'
      ];
    });
  }

  function buildDecSummary(m) {
    if (!m.monthly) return '';
    const avg11 = m.monthly.slice(0, 11).reduce((a, b) => a + b, 0) / 11;
    const decEur = m.monthly[11] || 0;
    const base = `Spesa pagata a dicembre 2025: ${fmtEur(decEur)} (${m.decPct.toFixed(1)}% dell'anno vs media Gen–Nov ${fmtEur(avg11)}/mese)`;
    return m.negCnt > 0
      ? `${base} · Storni negativi rilevanti (≤ -€ 10k): ${m.negCnt} voci per ${fmtEur(m.negAmt)}`
      : `${base} · Nessuno storno negativo rilevante (≤ -€ 10k).`;
  }

  function renderDrawerFinSection(m) {
    const box = document.getElementById('dr-fin-body');
    const modeWrap = document.getElementById('dr-spend-mode');
    if (!box) return;
    const tab = state.drawerFinTab;
    if (modeWrap) modeWrap.style.display = tab === 'monthly' ? 'none' : 'inline-flex';
    const nat = EXTRAS.peerNat[m.fa] || {};
    const reg = EXTRAS.peerReg[`${m.reg}|${m.fa}`] || null;
    const pop = Math.max(m.pop, 1);

    if (tab === 'monthly') {
      const ms = m.monthly || Array(12).fill(0);
      const avg11 = ms.slice(0, 11).reduce((a, b) => a + b, 0) / 11;
      const natDec = nat.decPct != null ? nat.decPct.toFixed(1) + '%' : '—';
      box.innerHTML = `
        <div style="font-size:12px; color:var(--muted); margin-bottom:8px; display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
          <span class="badge ${m.decF ? 'b-red' : 'b-slate'}">Dicembre: ${m.decPct.toFixed(1)}% (mediana pari: ${natDec})</span>
          <span class="badge b-slate">Media Gen–Nov: ${fmtEur(avg11)}/mese</span>
          <span class="badge ${m.negCnt >= 3 ? 'b-amber' : 'b-slate'}">Storni negativi &le; -€10k: ${m.negCnt} (${fmtEur(m.negAmt)})</span>
        </div>
        <div style="height:215px; position:relative;"><canvas id="dr-spend-chart"></canvas></div>
      `;
      const sCtx = document.getElementById('dr-spend-chart');
      if (spendChart) spendChart.destroy();
      spendChart = new Chart(sCtx.getContext('2d'), {
        type: 'bar',
        data: {
          labels: ['Gen', 'Feb', 'Mar', 'Apr', 'Mag', 'Giu', 'Lug', 'Ago', 'Set', 'Ott', 'Nov', 'Dic'],
          datasets: [{
            label: 'Spesa reale 2025 (U1+U2+U4)',
            data: ms,
            backgroundColor: ms.map((_, i) => i === 11 ? (m.decPct >= 28 ? '#dc2626' : (m.decPct >= 20 ? '#f97316' : '#1d4e89')) : '#3b82f6'),
            borderRadius: 4
          }]
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: { callbacks: { label: c => fmtEur(c.parsed.y) } }
          },
          scales: {
            y: { beginAtZero: true, grid: { color: '#f1f5f9' }, ticks: { callback: v => fmtEur(v), font: { size: 10 } } },
            x: { grid: { display: false } }
          }
        }
      });
      return;
    }

    const isRev = tab === 'rev';
    const arr = isRev ? m.rev : m.spend;
    const labels = isRev ? REV_LABELS : SPEND_LABELS;
    const keys = isRev ? REV_KEYS : SPEND_KEYS;
    if (!arr) { box.innerHTML = '<div class="empty-state">Dati non disponibili.</div>'; return; }

    const totReal = arr.reduce((a, b) => a + b, 0) || 1;
    const bRows = labels.map((lbl, i) => {
      const eur = arr[i] || 0;
      const pc = eur / pop;
      const pctTot = (100 * eur / totReal).toFixed(1);
      const k = keys[i];
      return `<tr>
        <td><strong>${escHtml(lbl)}</strong></td>
        <td class="num">${fmtEur(eur)} <span style="color:var(--subtle); font-size:10.5px;">(${pctTot}%)</span></td>
        <td class="num"><strong>€ ${pc.toFixed(1)}</strong></td>
        <td class="num">${fmtDeltaPill(pc, nat[k])}</td>
        <td class="num">${reg ? fmtDeltaPill(pc, reg[k]) : '<span class="delta-pill delta-eq">n/d</span>'}</td>
      </tr>`;
    }).join('');

    const autonBar = isRev ? `<div style="font-size:12px; color:var(--muted); margin-bottom:8px; display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
      <span class="badge ${m.autonPct >= 60 ? 'b-green' : (m.autonPct < 40 ? 'b-amber' : 'b-slate')}">Autonomia finanziaria: ${m.autonPct.toFixed(1)}%</span>
      <span>Mediana Italia (${escHtml(m.fa)}): <strong>${nat.autonPct != null ? nat.autonPct.toFixed(1) + '%' : '—'}</strong>${reg && reg.autonPct != null ? ` · Mediana ${escHtml(m.reg)}: <strong>${reg.autonPct.toFixed(1)}%</strong>` : ''}</span>
    </div>` : '';

    const finExplain = isRev
      ? '<div style="font-size:11.5px; color:var(--subtle); margin-bottom:6px;">Mostra <strong>da dove arrivano i soldi</strong> del Comune nel 2025: <em>Autonomia finanziaria</em> = quota di spesa corrente coperta con tasse e tariffe locali invece di trasferimenti da Stato/Regione. Le pillole <strong>vs Italia / vs Regione</strong> confrontano i €/ab. con la mediana dei comuni della stessa dimensione.</div>'
      : '<div style="font-size:11.5px; color:var(--subtle); margin-bottom:6px;">Mostra <strong>dove vanno i soldi</strong> del Comune nel 2025 in 9 voci reali (escluse partite di giro). Le pillole <strong>vs Italia / vs Regione</strong> indicano di quanto il Comune spende in più (<span style="color:#dc2626;font-weight:700;">+</span>) o in meno (<span style="color:#059669;font-weight:700;">-</span>) rispetto alla mediana dei comuni della stessa fascia demografica.</div>';

    box.innerHTML = `
      ${finExplain}
      ${autonBar}
      <div style="display:flex; justify-content:flex-end; gap:5px; margin-bottom:4px;"><button type="button" class="btn-png" id="btn-dl-dr-spend" title="Scarica grafico PNG">&#8595; PNG</button><button type="button" class="btn-add-rep" data-rep-chart="drSpend" title="Aggiungi grafico a un Report">+ Report</button></div>
      <div style="height:${isRev ? 200 : 230}px; position:relative;"><canvas id="dr-spend-chart"></canvas></div>
      <table class="bench-tbl">
        <thead><tr><th>${isRev ? 'Fonte di entrata 2025' : 'Categoria spesa 2025'}</th><th class="num">Totale (%)</th><th class="num">€/ab.</th><th class="num">vs Italia</th><th class="num">vs ${escHtml(m.reg.slice(0, 12))}</th></tr></thead>
        <tbody>${bRows}</tbody>
      </table>
    `;

    const sCtx = document.getElementById('dr-spend-chart');
    if (spendChart) spendChart.destroy();
    const mode = state.drawerSpendMode;
    const shortLbls = isRev
      ? ['Tributi propri', 'Trasferim. corr.', 'Tariffe/Proventi', 'Multe/Sanzioni', 'Contrib. Opere', 'Permessi/Vend.', 'Nuovi Mutui']
      : ['Personale', 'Rifiuti', 'Utenze/Man.', 'Contenz./Leg.', 'Generiche n.a.c.', 'Altri beni/serv.', 'Trasf./Soc./Imp.', 'Debito', 'Invest./Opere'];
    const datasets = mode === 'pc' ? [
      { label: `${m.ente} (€/ab.)`, data: arr.map(v => +(v / pop).toFixed(1)), backgroundColor: isRev ? '#0f766e' : '#1d4e89', borderRadius: 3 },
      { label: `Mediana Italia (${m.fa})`, data: keys.map(k => nat[k] || 0), backgroundColor: '#94a3b8', borderRadius: 3 },
      ...(reg ? [{ label: `Mediana ${m.reg} (${m.fa})`, data: keys.map(k => reg[k] || 0), backgroundColor: '#cbd5e1', borderRadius: 3 }] : [])
    ] : [
      { label: isRev ? 'Entrate 2025 (€)' : 'Spesa totale 2025 (€)', data: arr, backgroundColor: isRev ? ['#0f766e', '#2563eb', '#0284c7', '#d97706', '#059669', '#7c3aed', '#dc2626'] : ['#1d4e89', '#0f766e', '#2563eb', '#dc2626', '#7c3aed', '#475569', '#0284c7', '#d97706', '#059669'], borderRadius: 4 }
    ];

    spendChart = new Chart(sCtx.getContext('2d'), {
      type: 'bar',
      data: { labels: shortLbls, datasets },
      options: {
        indexAxis: 'y', responsive: true, maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top', labels: { font: { size: 10.5 } } },
          tooltip: { callbacks: { label: c => mode === 'pc' ? `${c.dataset.label}: € ${c.parsed.x.toFixed(1)}/ab.` : `${c.dataset.label}: ${fmtEur(c.parsed.x)}` } }
        },
        scales: {
          x: { beginAtZero: true, grid: { color: '#f1f5f9' }, ticks: { callback: v => mode === 'pc' ? '€ ' + v : fmtEur(v), font: { size: 10 } } },
          y: { grid: { display: false }, ticks: { font: { size: 10.5 } } }
        }
      }
    });
  }

  function renderDrawerSpendChart(m) { renderDrawerFinSection(m); }

  function openDrawer(m) {
    // Restore standard Comune drawer buttons (in case an ANAC Entity/Supplier drawer hid them)
    ['dr-btn-report', 'dr-btn-foia', 'dr-btn-star', 'dr-btn-cmp', 'dr-btn-docx', 'dr-btn-pdf'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.display = '';
    });
    state.currentDrawerMuni = m;
    state.currentDrawerAnac = null;
    state.currentDrawerSan = null;
    state.currentDrawerShare = { comune: m.ist || m.id };
    const yv = getYrView(m, state.year);
    const elInfo = PEERS_EL.elections ? PEERS_EL.elections[m.id] : null;
    const elMetaTxt = elInfo && elInfo[1] ? ` · Ultima elezione: ${elInfo[1]}` : '';
    const fb = FISCAL_BENCH.byId ? FISCAL_BENCH.byId[m.id] : null;
    const fbMetaTxt = fb ? ` · IRPEF 2024: € ${fmtInt(fb[0])}${fb[6] != null ? ` (${fb[6] >= 0 ? '+' : ''}${fb[6]}% vs 2017)` : ''} · Add. ${fb[1].toFixed(2)}%` : '';
    document.getElementById('dr-title').textContent = `${m.ente} (${m.prov})`;
    document.getElementById('dr-meta').textContent = `${m.reg} · ${fmtInt(m.pop)} ab. (fascia ${m.fa}) · CF: ${m.cf || '—'} · ISTAT: ${m.ist} · Anno: ${state.year}${elMetaTxt}${fbMetaTxt}`;
    syncDrawerButtons();

    const sev = computeSev(m);
    const badges = [
      `<span class="badge b-slate">Anno ${state.year} · Gravità: ${sev.score}</span>`,
      `<span class="badge ${m.recAny >= 4 ? 'b-purple' : 'b-slate'}">Recidiva 2017–25: ${m.recAny}/9 anni</span>`
    ];
    if (elInfo && elInfo[2]) {
      badges.push(`<span class="badge b-purple" title="Fonte: Ministero dell'Interno DAIT (${elInfo[3] || ''})">${escHtml(elInfo[2])} (${escHtml(elInfo[3] || '')})</span>`);
    }
    if (m.pccF) {
      badges.push(`<span class="badge b-red">PCC: ${m.tmr25 != null ? (m.tmr25 >= 0 ? '+' : '') + m.tmr25.toFixed(0) + 'gg' : 'Deb. alto'}</span>`);
    }
    if (m.shockScore > 0) {
      badges.push(`<span class="badge b-slate" style="background:#e0f2fe;color:#0369a1;border-color:#bae6fd;">Salto improvviso 2024–25</span>`);
    }
    if (m.osl) {
      badges.push(`<span class="badge b-red">OSL / Gestione Commissariale attiva</span>`);
    }
    const art143 = window.MAFIA_TUEL_AMM_DATA && window.MAFIA_TUEL_AMM_DATA.byComuneId ? window.MAFIA_TUEL_AMM_DATA.byComuneId[m.id] : null;
    if (art143) {
      badges.push(`<span class="badge b-red" title="Fonte: Ministero dell'Interno / Decreti DPR art. 143 TUEL (${art143.years.join(', ')})">Art. 143 TUEL: ${art143.cnt}× (${art143.years.join(', ')})${art143.active ? ' · ATTIVO' : ''}</span>`);
    }
    const giurHit = window.GIURISPRUDENZA_DATA && window.GIURISPRUDENZA_DATA.byComuneId ? window.GIURISPRUDENZA_DATA.byComuneId[m.id] : null;
    if (giurHit) {
      badges.push(`<span class="badge b-navy" title="${escHtml(giurHit.sample || 'Sentenze TAR/CdS 2025-26 su spesa pubblica')}">TAR/CdS 25–26: ${giurHit.cnt} sent.${giurHit.app ? ` (${giurHit.app} appalti)` : ''}${giurHit.maf ? ` · ${giurHit.maf} antimafia` : ''}</span>`);
    }
    if (m.l2b) {
      const cls = m.l2b.cat === 'confermato' ? 'b-red' : (m.l2b.cat === 'sommerso' ? 'b-purple' : 'b-amber');
      badges.push(`<span class="badge ${cls}">${escHtml(m.l2b.badge)}</span>`);
    }
    if (m.lean && m.lean.length) {
      badges.push(`<span class="badge b-teal">Certificato Lean 4 (${m.lean.length} ${m.lean.length === 1 ? 'teorema' : 'teoremi'})</span>`);
    }
    document.getElementById('dr-badges').innerHTML = badges.join('');

    const links = [];
    if (m.web) {
      const href = m.web.startsWith('http') ? m.web : 'https://' + m.web;
      links.push(`<a class="ext-link" href="${escHtml(href)}" target="_blank" rel="noopener">Sito Comune &nearr;</a>`);
    }
    links.push(`<a class="ext-link" href="https://soldipubblici.gov.it/it/ricerca" target="_blank" rel="noopener" title="Cerca ${escHtml(m.ente)} su SoldiPubblici SIOPE">SoldiPubblici &nearr;</a>`);
    links.push(`<a class="ext-link" href="https://openbdap.rgs.mef.gov.it/" target="_blank" rel="noopener" title="Rendiconti e bilanci di competenza BDAP">OpenBDAP &nearr;</a>`);
    if (m.cf) {
      links.push(`<a class="ext-link" href="https://dati.anticorruzione.it/superset/dashboard/appalti/?native_filters_key=&cf=${encodeURIComponent(m.cf)}" target="_blank" rel="noopener" title="Contratti pubblici ANAC BDNCP (CF ${escHtml(m.cf)})">ANAC BDNCP &nearr;</a>`);
    }
    links.push(`<a class="ext-link" href="https://cruscotto-italia.dati.gov.it/?comune=${escHtml(m.ist)}" target="_blank" rel="noopener">Cruscotto Italia &nearr;</a>`);
    const q = encodeURIComponent(`"Comune di ${m.ente}" "Corte dei Conti" OR "debiti fuori bilancio" OR "dissesto"`);
    links.push(`<a class="ext-link" href="https://www.google.com/search?q=${q}" target="_blank" rel="noopener">Delibere Corte Conti &nearr;</a>`);
    if (window.ALERTS_CENTER) {
      const wOn = window.ALERTS_CENTER.isWatched(m.ente);
      links.push(`<button type="button" class="btn btn-outline btn-sm" id="dr-btn-watch-alert" style="padding:2px 8px;font-size:11px;border-color:#d97706;color:${wOn ? '#fff' : '#92400e'};background:${wOn ? '#d97706' : '#fffbeb'};font-weight:700;">${wOn ? '★ Alert Attivo' : '☆ Segui Alert'}</button>`);
    }
    document.getElementById('dr-ext-links').innerHTML = links.join('');
    const btnWatchCom = document.getElementById('dr-btn-watch-alert');
    if (btnWatchCom && window.ALERTS_CENTER) {
      btnWatchCom.onclick = () => {
        const added = window.ALERTS_CENTER.toggleWatch(m.ente, `Comune di ${m.ente} (${m.sigla || m.prov})`);
        btnWatchCom.textContent = added ? '★ Alert Attivo' : '☆ Segui Alert';
        btnWatchCom.style.background = added ? '#d97706' : '#fffbeb';
        btnWatchCom.style.color = added ? '#fff' : '#92400e';
        showToast(added ? `Alert attivato per ${m.ente}` : `Alert rimosso per ${m.ente}`);
      };
    }

    const hRows = buildHistoryRows(m);
    const recCells = hRows.map(r => {
      if (!r.has) return `<div class="rec-cell y-na" data-yr="${r.y}">${r.y}<small>n/d</small></div>`;
      const serious = ((r.mask & 1) ? 1 : 0) + ((r.mask & 2) ? 1 : 0) + ((r.mask & 4) ? 1 : 0) + ((r.mask & 8) ? 1 : 0);
      const cls = serious >= 2 ? 'y-crit' : (serious === 1 ? 'y-bad' : ((r.mask & (16 | 32)) ? 'y-warn' : 'y-ok'));
      const tags = [];
      if (r.mask & 1) tags.push('L1');
      if (r.mask & 2) tags.push('204');
      if (r.mask & 4) tags.push('Op');
      if (r.mask & 8) tags.push('Ct');
      const sel = r.y === state.year ? ' y-sel' : '';
      return `<div class="rec-cell ${cls}${sel}" data-yr="${r.y}" title="Clicca per visualizzare l'anno ${r.y}">${r.y}<small>${tags.join('+') || 'OK'}</small></div>`;
    }).join('');

    const parts = [];
    if (m.l2b) {
      parts.push(`<div class="callout-box ${m.l2b.cat}">
        <strong>Verifica Livello 2B — ${escHtml(m.l2b.badge)}</strong>
        <div style="margin-top:4px;">${escHtml(m.l2b.summary)}</div>
      </div>`);
    }
    if (m.osl) {
      parts.push(`<div class="callout-box confermato">
        <strong>Gestione Commissariale / OSL attiva in SIOPE (Banca d'Italia)</strong>
        <div style="margin-top:4px;">${escHtml(m.osl[0])} · Flussi 2025 gestiti dalla Commissione di Liquidazione: <strong>Entrate ${fmtEur(m.osl[1])}</strong> · <strong>Pagamenti ${fmtEur(m.osl[2])}</strong>. Indica una procedura di dissesto finanziario o gestione commissariale separata dei debiti pregressi.</div>
      </div>`);
    }
    if (m.shockScore > 0) {
      parts.push(`<div class="callout-box shock">
        <strong>Rilevazione Salto Improvviso (2024–2025 vs 2017–2023)</strong>
        <div style="margin-top:4px;">${escHtml(m.shockText)}</div>
      </div>`);
    }

    parts.push(`<div>
      <div class="card-title" style="margin-bottom:4px;">
        <span>Cronologia anomalie 2017–2025 (clicca un anno per ispezionarlo)</span>
        <span class="card-sub">Fido L1: ${m.recL1}/9 · Opacità: ${m.recOp}/9 · Cont.: ${m.recCont}/9 · Art.204: ${m.recL4}/9</span>
      </div>
      <div class="rec-strip" id="dr-rec-strip">${recCells}</div>
      <div class="strip-legend">
        <span><strong>Legenda:</strong></span>
        <span><span class="badge b-green" style="padding:0 5px;">OK</span> Regolare</span>
        <span><span class="badge b-red" style="padding:0 5px;">L1</span> Fido bancario scoperto</span>
        <span><span class="badge b-red" style="padding:0 5px;">204</span> Interessi &gt;10%</span>
        <span><span class="badge b-purple" style="padding:0 5px;">Op</span> Spesa opaca n.a.c.</span>
        <span><span class="badge b-amber" style="padding:0 5px;">Ct</span> Contenziosi alti</span>
      </div>
    </div>`);

    parts.push(`<div>
      <div class="card-title" style="margin-bottom:6px;">
        <span>Andamento storico 2017–2026* (SIOPE Banca d'Italia)</span>
        <button type="button" class="btn-png" id="btn-dl-dr-hist" title="Scarica grafico storico PNG">&#8595; PNG</button>
        <button type="button" class="btn-add-rep" data-rep-chart="drHist" title="Aggiungi grafico a un Report">+ Report</button>
      </div>
      <div class="hist-tabs" id="dr-hist-tabs">
        <button class="hist-tab ${state.drawerHistMetric === 'l1' ? 'active' : ''}" data-hm="l1">Anticipazioni (€)</button>
        <button class="hist-tab ${state.drawerHistMetric === 'cont' ? 'active' : ''}" data-hm="cont">Contenziosi (€)</button>
        <button class="hist-tab ${state.drawerHistMetric === 'nacPct' ? 'active' : ''}" data-hm="nacPct">Opacità n.a.c. (%)</button>
        <button class="hist-tab ${state.drawerHistMetric === 'defCorr' ? 'active' : ''}" data-hm="defCorr">Deficit corrente (€)</button>
        <button class="hist-tab ${state.drawerHistMetric === 'pat' ? 'active' : ''}" data-hm="pat">Patrocinio legale (€)</button>
      </div>
      <div style="height:185px; position:relative;"><canvas id="dr-hist-chart"></canvas></div>
      ${elInfo && elInfo[1] ? `<div style="font-size:11px; color:var(--muted); margin-top:4px;">Linee verticali Viminale DAIT: <strong>Elezioni ${elInfo[0]}</strong> (${escHtml(elInfo[1])})${elInfo[2] ? ` · <strong>${escHtml(elInfo[2])}</strong> dal ${escHtml(elInfo[3])}` : ''}.</div>` : ''}
    </div>`);

    // Statistical Twins ("Gemelli Statistici") Robust MAD Z-score Diagnostic Box
    const pr = PEERS_EL.peers ? PEERS_EL.peers[m.id] : null;
    if (pr && PEERS_EL.clusters && PEERS_EL.clusters[pr[0]]) {
      const cl = PEERS_EL.clusters[pr[0]];
      const metricsMeta = PEERS_EL.meta?.metrics || [];
      const [ckIdx, maxZ, topIdx, anomCnt, ...zs] = pr;
      const topM = metricsMeta[topIdx] || { lbl: 'Spesa', unit: '' };
      const diagSummary = anomCnt > 0
        ? `Rispetto ai <strong>${fmtInt(cl.n)} comuni gemelli</strong> (${escHtml(cl.k.replace('|', ' · '))}), questo comune presenta <strong>${anomCnt}/7 indicatori fuori scala (Z &ge; +2,5)</strong>; scostamento massimo su <strong>${escHtml(topM.lbl)}</strong> (<strong>Z = +${maxZ.toFixed(1)}</strong>, mediana gemelli: ${cl.meds[topIdx]} ${topM.unit}).`
        : `Rispetto ai <strong>${fmtInt(cl.n)} comuni gemelli</strong> (${escHtml(cl.k.replace('|', ' · '))}), tutte le 7 dimensioni di spesa e debito rientrano nella fascia ordinaria (Z max = ${maxZ >= 0 ? '+' : ''}${maxZ.toFixed(1)}).`;
      const zBars = zs.map((z, j) => {
        const mm = metricsMeta[j] || { lbl: 'V' + j, unit: '' };
        const clr = z >= 4 ? '#dc2626' : (z >= 2.5 ? '#ea580c' : (z <= -1.5 ? '#0284c7' : '#0f766e'));
        const wPct = Math.min(100, Math.max(6, Math.round(Math.abs(z) / 8 * 100)));
        return `<div style="display:grid; grid-template-columns:130px 1fr 56px; align-items:center; gap:8px; font-size:11.5px; margin-bottom:4px;">
          <span style="color:var(--navy-900); font-weight:600;">${escHtml(mm.lbl)}</span>
          <div style="background:#e2e8f0; border-radius:4px; height:8px; overflow:hidden;"><div style="width:${wPct}%; height:100%; background:${clr}; border-radius:4px;"></div></div>
          <span style="text-align:right; font-weight:800; color:${clr};">${z >= 0 ? '+' : ''}${z.toFixed(1)}&sigma;</span>
        </div>`;
      }).join('');
      parts.push(`<div style="background:#f8fafc; border:1px solid var(--border-strong); border-radius:9px; padding:11px 13px;">
        <div class="card-title" style="margin-bottom:5px; font-size:13px;">
          <span>Motore "Gemelli Statistici" (Z-score robusto MAD)</span>
          <span class="badge ${anomCnt >= 2 ? 'b-red' : (anomCnt === 1 ? 'b-amber' : 'b-green')}">${anomCnt}/7 outlier</span>
        </div>
        <div style="font-size:12px; color:#334155; margin-bottom:9px; line-height:1.45;">${diagSummary}</div>
        ${zBars}
      </div>`);
    }

    // Galassia Partecipate (MEF Dipartimento dell'Economia / Tesoro — Censimento 2023 + incrocio ANAC)
    const mp = PART_DATA.byComune ? PART_DATA.byComune[m.id] : null;
    if (mp && mp[0] > 0) {
      const [nPart, nLoss4, nShell, nLiq, nAnac, totOn, childPairs] = mp;
      const cDict = PART_DATA.compDict || [];
      const pBadges = [
        `<span class="badge b-navy">${nPart} partecipat${nPart === 1 ? 'a' : 'e'}</span>`,
        nLoss4 > 0 ? `<span class="badge b-red">${nLoss4} perdite &ge;4/5a</span>` : '',
        nShell > 0 ? `<span class="badge b-amber">${nShell} TUSP lett. b (0 add/amm&gt;add)</span>` : '',
        nLiq > 0 ? `<span class="badge b-gray">${nLiq} in liquidazione</span>` : '',
        nAnac > 0 ? `<span class="badge b-teal">${nAnac} nel Radar ANAC</span>` : ''
      ].filter(Boolean).join(' ');
      const childRows = (childPairs || []).map(([cidx, quota]) => {
        const cd = cDict[cidx];
        if (!cd) return '';
        const [pCf, pNm, add, amm, r23k, fmask, aSc] = cd;
        const fl = [];
        if (fmask & 1) fl.push('<span class="badge b-red">Perd. 4/5a</span>');
        if (fmask & 2) fl.push('<span class="badge b-red">PN&lt;0</span>');
        if (fmask & 4) fl.push('<span class="badge b-amber">TUSP b</span>');
        if (fmask & 8) fl.push('<span class="badge b-gray">Liq.</span>');
        if (aSc > 0) fl.push(`<span class="badge b-teal">ANAC sc.${aSc}</span>`);
        const staffTxt = (add >= 0 || amm >= 0) ? `${add >= 0 ? add : '—'} add. / ${amm >= 0 ? amm : '—'} amm.` : '—';
        const rTxt = r23k != null ? `<span style="color:${r23k < 0 ? 'var(--danger)' : '#059669'}; font-weight:700;">${r23k >= 0 ? '+' : ''}${fmtInt(r23k)}k €</span>` : '—';
        return `<tr>
          <td><strong>${escHtml(pNm)}</strong><div style="font-size:10px;color:var(--subtle);">P.IVA ${escHtml(pCf)}</div></td>
          <td class="num">${quota > 0 ? quota.toFixed(1) + '%' : 'ind.'}</td>
          <td class="num" style="font-size:11px;">${staffTxt}</td>
          <td class="num">${rTxt}</td>
          <td>${fl.join(' ') || '<span class="badge b-green">Regolare</span>'}</td>
        </tr>`;
      }).join('');
      parts.push(`<div style="background:#f8fafc; border:1px solid var(--border-strong); border-radius:9px; padding:11px 13px;">
        <div class="card-title" style="margin-bottom:6px; font-size:13px; flex-wrap:wrap; gap:6px;">
          <span>Galassia Partecipate (MEF Tesoro 2023 · TUSP)</span>
          <div style="display:flex; gap:4px; flex-wrap:wrap;">${pBadges}</div>
        </div>
        <div style="font-size:11.5px; color:#475569; margin-bottom:8px;">
          Partecipazioni dichiarate dal Comune al MEF (D.Lgs. 175/2016)${totOn > 0 ? ` · Oneri dichiarati: <strong>${fmtEur(totOn)}</strong>` : ''}. Mostrate le prime ${Math.min(5, (childPairs || []).length)} per rilevanza/segnali:
        </div>
        <div class="table-wrap"><table class="data-tbl" style="font-size:11.5px;">
          <thead><tr><th>Società Partecipata</th><th class="num">Quota</th><th class="num">Add. / Amm.</th><th class="num">Ris. 2023</th><th>Segnali TUSP / ANAC</th></tr></thead>
          <tbody>${childRows}</tbody>
        </table></div>
      </div>`);
    }

    // Qualità Servizi vs Spesa (ISPRA Catasto Rifiuti 2017–2025 + MEF/SOSE OpenCivitas 2023)
    const sv = SRV_OUT.byId ? SRV_OUT.byId[m.id] : null;
    if (sv) {
      const [rdPct, kgAb, sOut, sSpe, badQ, nF, rd17, rdDelta, yLow] = sv;
      const rifPc = m.spend ? Math.round(m.spend[1] / Math.max(m.pop, 1)) : null;
      const svBadges = [];
      if (rdPct != null) {
        svBadges.push(`<span class="badge ${rdPct >= 65 ? 'b-green' : (rdPct >= 50 ? 'b-amber' : 'b-red')}">Diff. ISPRA: ${rdPct.toFixed(1)}%</span>`);
      }
      if (rdDelta != null) {
        svBadges.push(`<span class="badge ${rdDelta >= 5 ? 'b-teal' : (rdDelta < 0 ? 'b-red' : 'b-slate')}">2017&rarr;25: ${rdDelta >= 0 ? '+' : ''}${rdDelta.toFixed(1)} pp</span>`);
      }
      if (sOut != null) {
        svBadges.push(`<span class="badge ${sOut >= 6 ? 'b-teal' : (sOut >= 4.5 ? 'b-amber' : 'b-red')}">Voto SOSE: ${sOut.toFixed(1)}/10</span>`);
      }
      if (badQ >= 1) {
        svBadges.push(`<span class="badge ${badQ >= 2 ? 'b-red' : 'b-amber'}">${badQ}/${nF} funzioni Spende+ / Servizi&minus;</span>`);
      }
      parts.push(`<div style="background:#f8fafc; border:1px solid var(--border-strong); border-radius:9px; padding:11px 13px;">
        <div class="card-title" style="margin-bottom:6px; font-size:13px; flex-wrap:wrap; gap:6px;">
          <span>Qualità Servizi vs Spesa (ISPRA 2017–2025 + SOSE OpenCivitas 2023)</span>
          <div style="display:flex; gap:4px; flex-wrap:wrap;">${svBadges.join(' ')}</div>
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(175px, 1fr)); gap:8px; font-size:12px;">
          <div style="background:#fff; border:1px solid var(--border); border-radius:7px; padding:8px 10px;">
            <div style="font-size:10.5px; color:var(--subtle); text-transform:uppercase; font-weight:700;">Rifiuti ISPRA 2017–2025 (9 anni)</div>
            <div style="font-weight:800; color:${rdPct != null && rdPct < 50 ? 'var(--danger)' : 'var(--navy-900)'}; margin-top:2px;">${rdPct != null ? rdPct.toFixed(1) + '% diff.' : 'n/d'} ${kgAb != null ? `<span style="font-weight:500;color:var(--muted);">(${fmtInt(Math.round(kgAb))} kg/ab.)</span>` : ''}</div>
            <div style="font-size:11px; color:var(--muted); margin-top:2px;">${rd17 != null ? `Nel 2017: <strong>${rd17.toFixed(1)}%</strong> (${yLow || 0}/9 anni &lt;50%) · ` : ''}Spesa SIOPE: <strong>${rifPc != null ? '€ ' + fmtInt(rifPc) + '/ab.' : 'n/d'}</strong></div>
          </div>
          <div style="background:#fff; border:1px solid var(--border); border-radius:7px; padding:8px 10px;">
            <div style="font-size:10.5px; color:var(--subtle); text-transform:uppercase; font-weight:700;">Valutazione SOSE OpenCivitas 2023</div>
            <div style="font-weight:800; color:${sOut != null && sOut < 5 ? 'var(--danger)' : '#0284c7'}; margin-top:2px;">${sOut != null ? `Servizi ${sOut.toFixed(2)}/10 · Spesa ${sSpe != null ? sSpe.toFixed(2) + '/10' : 'n/d'}` : 'Non censito RSO (Regione Statuto Speciale)'}</div>
            <div style="font-size:11px; color:var(--muted); margin-top:2px;">${sOut != null ? `Media su ${nF} funzioni base (Amm., Polizia, Rifiuti, Viabilità)${badQ ? ` · ${badQ} in quadrante critico` : ''}` : 'OpenCivitas copre i comuni delle Regioni a Statuto Ordinario'}</div>
          </div>
        </div>
      </div>`);
    }

    const pccTmrTxt = m.tmr25 != null ? `${m.tmr25 >= 0 ? '+' : ''}${m.tmr25.toFixed(1)} gg ritardo (TMP ${m.tmp25 != null ? m.tmp25.toFixed(1) + ' gg' : 'n/d'})` : 'Dato n/d';
    const pccDebTxt = m.deb25 != null ? `${fmtEur(m.deb25)} (€ ${(m.deb25 / Math.max(m.pop, 1)).toFixed(0)}/ab.)` : 'n/d';
    const pccHist = [2019, 2020, 2021, 2022, 2023].map(y => {
      const v = m.tmrByYr ? m.tmrByYr[y] : null;
      return v != null ? `${String(y).slice(2)}:${v >= 0 ? '+' : ''}${v.toFixed(0)}gg` : null;
    }).filter(Boolean).join(', ');
    const pccSub = [
      m.tmr26 != null ? `2026 S1: ${m.tmr26 >= 0 ? '+' : ''}${m.tmr26.toFixed(0)} gg` : null,
      m.deb26 != null ? `Deb. 30/06/26: ${fmtEur(m.deb26)}` : null,
      m.pagPct25 != null ? `Pagato 2025: ${m.pagPct25.toFixed(1)}%` : null,
      m.tmr24 != null ? `2024: ${m.tmr24 >= 0 ? '+' : ''}${m.tmr24.toFixed(0)} gg` : null,
      m.pccLateYrs ? `Ritardi ≥15gg: ${m.pccLateYrs}/8 anni` : null,
      pccHist ? `Storico TMR (${pccHist})` : null
    ].filter(Boolean).join(' · ');

    parts.push(`<div>
      <div class="card-title" style="margin-bottom:8px;">Diagnosi sugli indicatori — Anno ${state.year} &amp; PCC MEF</div>
      <div class="diag-grid">
        <div class="diag-card ${yv.l1 > 0 ? 'alert' : 'ok'}">
          <div class="diag-title">Anticipazioni tesoreria / Fido (art. 222)</div>
          <div class="diag-val">${yv.l1 > 0 ? fmtEurExact(yv.l1) + ' scoperte' : 'Regolari (€ 0 scoperte)'}</div>
          <div class="diag-sub">${state.year === 2025 ? `Incassate E7: ${fmtEur(m.eAnt)} · Restituite U5: ${fmtEur(m.uAnt)}` : `Recidiva L1: ${m.recL1}/9 anni`}</div>
          <div class="diag-explain">Scoperto di conto corrente con la banca tesoriera non restituito al 31/12: se &gt; € 0 segnala tensione di liquidità.</div>
        </div>
        <div class="diag-card ${m.pccF ? 'alert' : 'ok'}">
          <div class="diag-title">Tempi pagamento &amp; debiti fornitori (PCC 2025)</div>
          <div class="diag-val">${pccTmrTxt}</div>
          <div class="diag-sub">Debito scaduto 31/12/25: <strong>${pccDebTxt}</strong>${pccSub ? ' · ' + pccSub : ''}</div>
          <div class="diag-explain">Giorni medi di ritardo (+) o anticipo (-) sulle fatture dei fornitori (limite di legge: 30 gg) e fatture rimaste scadute.</div>
        </div>
        <div class="diag-card ${yv.l4 ? 'alert' : 'ok'}">
          <div class="diag-title">Interessi passivi sui mutui (proxy art. 204)</div>
          <div class="diag-val">${yv.intPct.toFixed(2)}% su entrate correnti</div>
          <div class="diag-sub">Soglia TUEL: 10% · Recidiva: ${m.recL4}/9 anni</div>
          <div class="diag-explain">Quota delle entrate correnti assorbita solo dagli interessi sui prestiti: oltre il 10% è indice di sovraindebitamento.</div>
        </div>
        <div class="diag-card ${yv.op ? 'purple' : 'ok'}">
          <div class="diag-title">Opacità contabile SIOPE (spese "n.a.c.")</div>
          <div class="diag-val">${yv.nacPct.toFixed(1)}% su spesa corrente</div>
          <div class="diag-sub">${state.year === 2025 && m.miss.length ? 'Buchi € 0: ' + escHtml(m.miss.join(', ')) : (yv.missCnt ? `${yv.missCnt} voci essenziali a € 0` : 'Voci essenziali presenti')}</div>
          <div class="diag-explain">Quota di spesa finita nei codici generici "non altrimenti classificabili" (soglia critica: &ge; 20% o servizi base a € 0).</div>
        </div>
        <div class="diag-card ${yv.contF ? 'alert' : 'ok'}">
          <div class="diag-title">Contenziosi, cause perse e risarcimenti</div>
          <div class="diag-val">${state.year}: ${fmtEur(yv.cont)} (€ ${yv.contPc.toFixed(1)}/ab.)</div>
          <div class="diag-sub">${state.year === 2025 ? `Cronicità 2026: ${fmtEur(m.cont26)}` : `Recidiva contenziosi: ${m.recCont}/9 anni`}</div>
          <div class="diag-explain">Esborsi per sentenze sfavorevoli, transazioni e risarcimenti danni: se cronici indicano contenzioso strutturale.</div>
        </div>
        <div class="diag-card ${yv.l2 ? 'alert' : 'ok'}">
          <div class="diag-title">Partite di giro (soldi per conto terzi)</div>
          <div class="diag-val">Scarto ${yv.pgPct.toFixed(1)}% (${fmtEur(yv.pgDiff)})</div>
          <div class="diag-sub">Soglia anomalia: &gt; € 50k e &gt; 5%</div>
          <div class="diag-explain">Soldi "di passaggio" (IVA split payment, ritenute, cauzioni) che devono pareggiare; scarti 5–10% sono spesso slittamenti di dicembre.</div>
        </div>
        <div class="diag-card ${yv.l3 ? 'alert' : 'ok'}">
          <div class="diag-title">Equilibrio di cassa corrente</div>
          <div class="diag-val">${yv.l3 ? 'Deficit ' + fmtEur(yv.l3Def) : 'In avanzo corrente'}</div>
          <div class="diag-sub">Entrate corr.: ${fmtEur(yv.eCorr)} · Spese corr.+mutui: ${fmtEur(yv.u1 + yv.u4)}</div>
          <div class="diag-explain">Verifica se gli incassi ordinari dell'anno (tasse, trasferimenti, tariffe) coprono spese ordinarie e rimborso mutui.</div>
        </div>
        <div class="diag-card ${yv.patF ? 'alert' : 'ok'}">
          <div class="diag-title">Avvocati esterni (patrocinio legale)</div>
          <div class="diag-val">${state.year}: ${fmtEur(yv.pat)} (€ ${yv.patPc.toFixed(1)}/ab.)</div>
          <div class="diag-sub">${state.year === 2025 ? `Cronicità 2026: ${fmtEur(m.pat26)} · Rimborsi org.: ${fmtEur(m.rimbOrg)}` : `Entrate tot.: ${fmtEur(yv.totE)}`}</div>
          <div class="diag-explain">Spese per incarichi legali esterni: segnalate quando superano sia € 10/abitante sia € 50.000 annui.</div>
        </div>
        <div class="diag-card ${m.anacF ? 'purple' : 'ok'}" style="grid-column: span 2;">
          <div class="diag-title">Livello 2A (2025–26): Appalti ANAC &amp; Opere Pubbliche BDAP</div>
          <div class="diag-val">${m.anacF ? 'ANOMALIA ' + fmtEur(m.anacAnomImp) : fmtInt(m.anacCnt) + ' CIG (' + fmtEur(m.anacImp) + ')'}</div>
          <div class="diag-sub">${m.anacF ? escHtml(m.anacAnomDesc) : `Opere BDAP: ${fmtInt(m.bdapCnt)} (${fmtInt(m.bdapOpen)} aperte, fin. ${fmtEur(m.bdapFin)})`}</div>
        </div>
        ${m.anacRf ? (() => {
          const r = m.anacRf; // [cnt, eur, dirPct, sbCnt, sbPct, spCnt, spEur, urgEur, varCnt, topSupName, topSupPct, mask, score]
          const rfs = [];
          if (r[11] & 1) rfs.push(`RF1 Diretti ripetuti: ${r[5]} (${fmtEur(r[6])})`);
          if (r[11] & 2) rfs.push(`RF2 Offerente unico: ${r[3]} gare (${r[4]}%)`);
          if (r[11] & 4) rfs.push(`RF3 Concentrazione Top-1: ${r[10]}%`);
          if (r[11] & 8) rfs.push(`RF4 Somma urgenza: ${fmtEur(r[7])}`);
          if (r[11] & 16) rfs.push(`RF5 Varianti: ${r[8]} CIG`);
          if (r[11] & 32) rfs.push(`RF6 Senza gara/lampo: ${r[2]}% dir.`);
          return `<div class="diag-card ${r[12] > 0 ? 'alert' : 'ok'}" style="grid-column: span 2;">
            <div class="diag-title">Livello 3 — Radar Appalti ANAC 2025–2026 (CIG &ge; € 5k: ${fmtInt(r[0])} lotti · ${fmtEur(r[1])})</div>
            <div class="diag-val">${rfs.length ? rfs.join(' · ') : `Nessun red flag maggiore (${r[2]}% senza gara · ${r[8]} varianti)`}</div>
            <div class="diag-sub">Senza gara: <strong>${r[2]}%</strong> · Offerente unico: <strong>${r[3]}</strong> gare · Top fornitore: <strong>${escHtml(r[9] || 'n/d')}</strong> (${r[10]}%)</div>
            <div class="diag-explain">Analisi CIG per CIG su affidamenti diretti, affidamenti diretti ripetuti, gare a 1 offerente e concentrazione fornitori (vedi dettagli completi nel tab "Radar Appalti").</div>
          </div>`;
        })() : ''}
      </div>
    </div>`);

    // NEW: 3-tab Financial Breakdown (Spese 2025 | Entrate 2025 | Curva mensile Gen-Dic)
    if (m.spend || m.rev || m.monthly) {
      parts.push(`<div>
        <div class="card-title" style="margin-bottom:6px; flex-wrap:wrap;">
          <div class="seg-control" id="dr-fin-tabs">
            <button class="seg-btn ${state.drawerFinTab === 'spend' ? 'active' : ''}" data-ft="spend">Dove vanno (Spese)</button>
            <button class="seg-btn ${state.drawerFinTab === 'rev' ? 'active' : ''}" data-ft="rev">Da dove arrivano (Entrate)</button>
            <button class="seg-btn ${state.drawerFinTab === 'monthly' ? 'active' : ''}" data-ft="monthly">Curva mensile (${m.decPct.toFixed(0)}% Dic.)</button>
          </div>
          <div class="seg-control" id="dr-spend-mode">
            <button class="seg-btn ${state.drawerSpendMode === 'pc' ? 'active' : ''}" data-sm="pc">€/ab. vs Pari</button>
            <button class="seg-btn ${state.drawerSpendMode === 'eur' ? 'active' : ''}" data-sm="eur">Totale €</button>
          </div>
        </div>
        <div id="dr-fin-body"></div>
      </div>`);
    }

    if (m.lean && m.lean.length) {
      const blocks = m.lean.map(th => `
        <div class="lean-code" style="margin-bottom:8px;">
          <div class="cm">-- ${escHtml(th.doc)} (${escHtml(th.file)})</div>
          <div><span class="kw">theorem</span> ${escHtml(th.name)} :</div>
          <div style="padding-left:14px;">${escHtml(th.stmt)} := <span class="kw">by</span> ... <span class="cm">-- VERIFICATO (0 sorry)</span></div>
        </div>`).join('');
      parts.push(`<div>
        <div class="card-title" style="margin-bottom:8px;">Certificati formali verificati dal kernel Lean 4.24.0</div>
        ${blocks}
      </div>`);
    }

    // Patrimonio Immobiliare (MEF 2024) & Portale Amministrazione Trasparente card
    if (window.PATRIMONIO_UI && window.PATRIMONIO_UI.renderComuneCard) {
      const pCard = window.PATRIMONIO_UI.renderComuneCard(m);
      if (pCard) parts.push(pCard);
    }

    // Personal Note Box (auto-saved to Watchlist in localStorage)
    const curNote = state.watchlist[m.id] ? state.watchlist[m.id].note : '';
    parts.push(`<div>
      <div class="card-title" style="margin-bottom:6px;">
        <span>Note operative personali (salvate nella Watchlist)</span>
        <span class="card-sub">Incluse nell'export Scheda e Dossier Word/PDF</span>
      </div>
      <textarea id="dr-note-input" class="dr-note-area" placeholder="Scrivi qui appunti, numeri di delibera, contatti o piste da verificare per ${escHtml(m.ente)}...">${escHtml(curNote)}</textarea>
    </div>`);

    document.getElementById('dr-body').innerHTML = parts.join('');
    document.getElementById('drawer-backdrop').classList.add('open');
    if (window.ANOMALIE_ALBI_UI && window.ANOMALIE_ALBI_UI.injectComuneDrawerCard) {
      window.ANOMALIE_ALBI_UI.injectComuneDrawerCard(m, document.getElementById('dr-body'));
    }

    // Wire Patrimonio & Art. 30 card buttons inside Scheda Comune
    const bPatS = document.getElementById('dr-btn-pat-search');
    if (bPatS && window.PATRIMONIO_UI) {
      bPatS.onclick = () => {
        closeDrawer();
        window.PATRIMONIO_UI.jumpToComune(bPatS.dataset.ente, bPatS.dataset.reg);
        state.anacSubView = 'patrimonio';
        switchTab('appalti');
        if (window.syncAnacMacroGroup) window.syncAnacMacroGroup('pa');
        document.querySelectorAll('#anac-subview-ctrl .seg-btn').forEach(b => b.classList.toggle('active', b.dataset.sv === 'patrimonio'));
        renderAppaltiTab();
      };
    }
    const bMunJ = document.getElementById('dr-btn-mun-jump');
    if (bMunJ && window.MUNICIPI_UI) {
      bMunJ.onclick = () => {
        closeDrawer();
        window.MUNICIPI_UI.jumpToCity(bMunJ.dataset.cf);
        state.anacSubView = 'municipi';
        switchTab('appalti');
        if (window.syncAnacMacroGroup) window.syncAnacMacroGroup('pa');
        document.querySelectorAll('#anac-subview-ctrl .seg-btn').forEach(b => b.classList.toggle('active', b.dataset.sv === 'municipi'));
        renderAppaltiTab();
      };
    }
    const bPatF = document.getElementById('dr-btn-pat-foia');
    if (bPatF) {
      bPatF.onclick = () => {
        if (window._ossOpenFoia) {
          window._ossOpenFoia({
            cf: m.cf,
            muniId: m.id,
            ente: `COMUNE DI ${m.ente}`,
            customSubject: `Istanza di Accesso Civico Semplice (art. 5 co. 1 D.Lgs. 33/2013) — Patrimonio immobiliare e Canoni art. 30`,
            customBody: `Spett.le Responsabile della Prevenzione della Corruzione e della Trasparenza (RPCT)\nCOMUNE DI ${m.ente}\n\nOGGETTO: Istanza di Accesso Civico Semplice ai sensi dell'art. 5, comma 1, del D.Lgs. n. 33/2013.\n\nIl/La sottoscritto/a richiede la pubblicazione in formato aperto (art. 7 D.Lgs. 33/2013) nella sezione "Amministrazione Trasparente > Beni immobili e gestione patrimonio" (art. 30 D.Lgs. 33/2013) dell'elenco aggiornato degli immobili di proprietà/detenzione comunale, delle concessioni in corso e dei relativi canoni di locazione o affitto versati o percepiti, nonché il riscontro sull'adempimento della comunicazione MEF "Patrimonio della PA" 2024.\n\nDistinti saluti.\n[Nome Cognome — Email/PEC]`,
          });
        }
      };
    }

    // Wire 9-year strip click -> jump year inside drawer & dashboard
    document.querySelectorAll('#dr-rec-strip .rec-cell').forEach(c => {
      c.onclick = () => {
        stopTimelapse();
        state.year = Number(c.dataset.yr);
        refreshAll();
        openDrawer(m);
      };
    });

    // Wire historical metric tabs
    document.querySelectorAll('#dr-hist-tabs .hist-tab').forEach(b => {
      b.onclick = () => {
        state.drawerHistMetric = b.dataset.hm;
        document.querySelectorAll('#dr-hist-tabs .hist-tab').forEach(x => x.classList.toggle('active', x === b));
        renderDrawerHistChart(m);
      };
    });

    // Wire 3-tab financial breakdown (Spese | Entrate | Curva mensile)
    document.querySelectorAll('#dr-fin-tabs .seg-btn').forEach(b => {
      b.onclick = () => {
        state.drawerFinTab = b.dataset.ft;
        document.querySelectorAll('#dr-fin-tabs .seg-btn').forEach(x => x.classList.toggle('active', x === b));
        renderDrawerFinSection(m);
      };
    });

    // Wire spend/rev breakdown mode toggle
    document.querySelectorAll('#dr-spend-mode .seg-btn').forEach(b => {
      b.onclick = () => {
        state.drawerSpendMode = b.dataset.sm;
        document.querySelectorAll('#dr-spend-mode .seg-btn').forEach(x => x.classList.toggle('active', x === b));
        renderDrawerFinSection(m);
      };
    });

    // Wire personal note autosave
    const noteEl = document.getElementById('dr-note-input');
    if (noteEl) {
      noteEl.addEventListener('input', () => {
        setWatchlistNote(m.id, noteEl.value);
      });
    }

    renderDrawerHistChart(m);
    renderDrawerSpendChart(m);
  }

  function closeDrawer() {
    document.getElementById('drawer-backdrop').classList.remove('open');
  }

  // =========================================================================
  // 9b. Workspace Tab: Side-by-Side Comparison (2–4 comuni) & Watchlist
  // =========================================================================
  const CMP_COLORS = ['#1d4e89', '#dc2626', '#059669', '#7c3aed'];

  function renderWorkspace() {
    renderComparisonSection();
    renderWatchlistSection();
    updateWorkspaceBadge();
  }

  function buildComparisonTables(list) {
    const headers = ['Indicatore', ...list.map(m => `${m.ente} (${m.sigla || m.prov})`)];
    const mainRows = [
      ['Regione / Fascia', ...list.map(m => `${m.reg} · ${m.fa}`)],
      ['Abitanti', ...list.map(m => fmtInt(m.pop))],
      ['Uscite correnti U1 (€/ab.)', ...list.map(m => `€ ${(m.u1 / Math.max(m.pop, 1)).toFixed(0)}`)],
      ['Autonomia finanziaria 2025 (%)', ...list.map(m => `${m.autonPct.toFixed(1)}% (Tributi € ${m.tribPc.toFixed(0)}/ab.)`)],
      ['Spesa concentrata a Dicembre (%)', ...list.map(m => `${m.decPct.toFixed(1)}%${m.negCnt ? ` (${m.negCnt} storni)` : ''}`)],
      ['Anticipazioni non rest. L1 (2025)', ...list.map(m => m.l1 > 0 ? fmtEur(m.l1) : '€ 0')],
      ['Interessi passivi (art. 204 proxy)', ...list.map(m => m.intPct.toFixed(2) + '%')],
      ['Opacità contabile n.a.c. (%)', ...list.map(m => m.nacPct.toFixed(1) + '%')],
      ['Contenziosi 2025 (€ / €/ab.)', ...list.map(m => `${fmtEur(m.cont25)} (€ ${m.contPc.toFixed(0)}/ab.)`)],
      ['Patrocinio legale 2025 (€/ab.)', ...list.map(m => `€ ${m.patPc.toFixed(1)}/ab.`)],
      ['Tempi pagamento PCC 2025 (TMP / TMR)', ...list.map(m => m.tmr25 != null ? `${m.tmp25.toFixed(0)} gg (${m.tmr25 >= 0 ? '+' : ''}${m.tmr25.toFixed(0)} gg)` : 'n/d')],
      ['Debito fornitori scaduto 31/12/25 (PCC)', ...list.map(m => m.deb25 != null ? `${fmtEur(m.deb25)} (€ ${(m.deb25 / Math.max(m.pop, 1)).toFixed(0)}/ab.)` : 'n/d')],
      ['Recidiva pluriennale (2017–25)', ...list.map(m => `${m.recAny}/9 anni (L1:${m.recL1}, Op:${m.recOp})`)],
      ['Salti improvvisi 2024–25', ...list.map(m => m.shockScore > 0 ? m.shockText.split(' · ')[0] : 'Stabile')],
      ['ANAC BDNCP (12 mesi)', ...list.map(m => m.anacF ? `ANOMALIA ${fmtEur(m.anacAnomImp)}` : `${fmtInt(m.anacCnt)} CIG (${fmtEur(m.anacImp)})`)],
      ['Esito verifica Livello 2B', ...list.map(m => m.l2b ? m.l2b.badge : '—')]
    ];
    const spendRows = SPEND_LABELS.map((lbl, i) => [
      lbl,
      ...list.map(m => m.spend ? `€ ${(m.spend[i] / Math.max(m.pop, 1)).toFixed(1)}/ab.` : '—')
    ]);
    return { headers, mainRows, spendRows };
  }

  function renderComparisonCharts(list) {
    const sCanvas = document.getElementById('cmp-spend-chart');
    if (sCanvas) {
      if (cmpSpendChart) cmpSpendChart.destroy();
      const shortLbls = ['Personale', 'Rifiuti', 'Utenze/Man.', 'Contenz./Leg.', 'n.a.c.', 'Altri serv.', 'Trasf./Soc.', 'Debito', 'Invest./Opere'];
      cmpSpendChart = new Chart(sCanvas.getContext('2d'), {
        type: 'bar',
        data: {
          labels: shortLbls,
          datasets: list.map((m, idx) => ({
            label: `${m.ente} (${m.sigla})`,
            data: m.spend ? m.spend.map(v => +(v / Math.max(m.pop, 1)).toFixed(1)) : [],
            backgroundColor: CMP_COLORS[idx % CMP_COLORS.length],
            borderRadius: 3
          }))
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: {
            legend: { position: 'top', labels: { font: { size: 11 } } },
            tooltip: { callbacks: { label: c => `${c.dataset.label}: € ${c.parsed.y.toFixed(1)}/ab.` } }
          },
          scales: {
            y: { beginAtZero: true, grid: { color: '#f1f5f9' }, ticks: { callback: v => '€ ' + v, font: { size: 10 } } },
            x: { grid: { display: false }, ticks: { font: { size: 10 } } }
          }
        }
      });
    }

    const hCanvas = document.getElementById('cmp-hist-chart');
    if (hCanvas) {
      if (cmpHistChart) cmpHistChart.destroy();
      const mKey = state.cmpHistMetric;
      const isPct = mKey === 'nacPct';
      cmpHistChart = new Chart(hCanvas.getContext('2d'), {
        type: 'line',
        data: {
          labels: YEARS.map(String),
          datasets: list.map((m, idx) => {
            const hr = buildHistoryRows(m);
            const pop = Math.max(m.pop, 1);
            return {
              label: `${m.ente} (${m.sigla})`,
              data: hr.map(r => {
                if (!r.has) return null;
                if (mKey === 'nacPct') return r.nacPct;
                if (mKey === 'contPc') return +(r.cont / pop).toFixed(1);
                return r[mKey] || 0;
              }),
              borderColor: CMP_COLORS[idx % CMP_COLORS.length],
              backgroundColor: CMP_COLORS[idx % CMP_COLORS.length] + '22',
              tension: 0.25, borderWidth: 2.3, pointRadius: 3
            };
          })
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: {
            legend: { position: 'top', labels: { font: { size: 11 } } },
            tooltip: {
              callbacks: {
                label: c => `${c.dataset.label}: ${isPct ? c.parsed.y.toFixed(1) + '%' : (mKey === 'contPc' ? '€ ' + c.parsed.y.toFixed(1) + '/ab.' : fmtEur(c.parsed.y))}`
              }
            }
          },
          scales: {
            y: { beginAtZero: true, grid: { color: '#f1f5f9' }, ticks: { callback: v => isPct ? v + '%' : (mKey === 'contPc' ? '€ ' + v : fmtEur(v)), font: { size: 10 } } },
            x: { grid: { display: false } }
          }
        }
      });
    }
  }

  function renderComparisonSection() {
    const list = state.compareIds.map(id => COMUNI.find(x => x.id === id)).filter(Boolean);
    const chipsEl = document.getElementById('cmp-chips');
    chipsEl.innerHTML = list.map((m, idx) => `
      <span class="cmp-chip">
        <span class="dot" style="background:${CMP_COLORS[idx % CMP_COLORS.length]};"></span>
        <span style="cursor:pointer;" data-open="${m.id}">${escHtml(m.ente)} (${escHtml(m.sigla || m.prov)})</span>
        <button data-rm="${m.id}" title="Rimuovi">&times;</button>
      </span>
    `).join('');
    chipsEl.querySelectorAll('button[data-rm]').forEach(b => { b.onclick = () => toggleCompare(b.dataset.rm); });
    chipsEl.querySelectorAll('span[data-open]').forEach(s => { s.onclick = () => openDrawerById(s.dataset.open); });

    const box = document.getElementById('cmp-content');
    if (list.length < 2) {
      box.innerHTML = `<div class="empty-state">
        <strong>Seleziona almeno 2 comuni (fino a 4)</strong> per metterli fianco a fianco.<br/>
        Usa la casella qui sopra, uno dei <em>Confronti pronti</em> oppure il bottone <strong>&#8644; Confronta</strong> in qualsiasi Scheda Comune o riga dell'Esploratore.
      </div>`;
      return;
    }

    const { headers, mainRows } = buildComparisonTables(list);
    box.innerHTML = `
      <div class="table-wrap">
        <table class="data-tbl">
          <thead><tr>${headers.map((h, i) => `<th style="${i === 0 ? '' : 'text-align:right;'} cursor:default;">${escHtml(h)}</th>`).join('')}</tr></thead>
          <tbody>
            ${mainRows.map(r => `<tr>${r.map((c, i) => `<td class="${i === 0 ? '' : 'num'}">${i === 0 ? `<strong>${escHtml(c)}</strong>` : escHtml(c)}</td>`).join('')}</tr>`).join('')}
          </tbody>
        </table>
      </div>
      <div class="cmp-charts-grid">
        <div class="card" style="box-shadow:none;">
          <div class="card-title">
            <span>Scomposizione spesa SIOPE 2025 (€/abitante)</span>
            <button type="button" class="btn-png" id="btn-dl-cmp-spend" title="Scarica grafico confronto PNG">&#8595; PNG</button>
            <button type="button" class="btn-add-rep" data-rep-chart="cmpSpend" title="Aggiungi grafico a un Report">+ Report</button>
          </div>
          <div style="height:260px; position:relative;"><canvas id="cmp-spend-chart"></canvas></div>
        </div>
        <div class="card" style="box-shadow:none;">
          <div class="card-title" style="margin-bottom:6px;">
            <span>Trend storico 2017–2026* a confronto</span>
            <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
              <div class="hist-tabs" id="cmp-hist-tabs" style="margin-bottom:0;">
                <button class="hist-tab ${state.cmpHistMetric === 'l1' ? 'active' : ''}" data-cm="l1">Anticip. €</button>
                <button class="hist-tab ${state.cmpHistMetric === 'nacPct' ? 'active' : ''}" data-cm="nacPct">Opacità %</button>
                <button class="hist-tab ${state.cmpHistMetric === 'contPc' ? 'active' : ''}" data-cm="contPc">Contenz. €/ab.</button>
                <button class="hist-tab ${state.cmpHistMetric === 'defCorr' ? 'active' : ''}" data-cm="defCorr">Deficit €</button>
              </div>
              <button type="button" class="btn-png" id="btn-dl-cmp-hist" title="Scarica grafico storico PNG">&#8595; PNG</button>
              <button type="button" class="btn-add-rep" data-rep-chart="cmpHist" title="Aggiungi grafico a un Report">+ Report</button>
            </div>
          </div>
          <div style="height:260px; position:relative;"><canvas id="cmp-hist-chart"></canvas></div>
        </div>
      </div>
    `;

    document.querySelectorAll('#cmp-hist-tabs .hist-tab').forEach(b => {
      b.onclick = () => {
        state.cmpHistMetric = b.dataset.cm;
        document.querySelectorAll('#cmp-hist-tabs .hist-tab').forEach(x => x.classList.toggle('active', x === b));
        renderComparisonCharts(list);
      };
    });
    renderComparisonCharts(list);
  }

  function renderWatchlistSection() {
    const ids = Object.keys(state.watchlist);
    const list = ids.map(id => COMUNI.find(x => x.id === id)).filter(Boolean);
    const box = document.getElementById('wl-content');
    if (!list.length) {
      box.innerHTML = `<div class="empty-state">
        <strong>La tua Watchlist è vuota.</strong><br/>
        Clicca la stella <strong>&#9734;</strong> su qualsiasi comune (nell'Esploratore o nella Scheda) per raccogliere i comuni della tua indagine, aggiungere note operative e generare un Dossier Word/PDF su misura.
      </div>`;
      return;
    }

    box.innerHTML = `<div class="wl-grid">${list.map(m => {
      const note = state.watchlist[m.id]?.note || '';
      const tmr = m.tmr25 != null ? `${m.tmr25 >= 0 ? '+' : ''}${m.tmr25.toFixed(0)} gg` : 'n/d';
      const deb = m.deb25 != null ? fmtEur(m.deb25) : 'n/d';
      return `<div class="wl-card" data-id="${m.id}">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div>
            <strong style="font-size:14.5px; color:var(--navy-900); cursor:pointer;" data-open="${m.id}">${escHtml(m.ente)} (${escHtml(m.sigla || m.prov)})</strong>
            <div class="rank-meta">${escHtml(m.reg)} · ${fmtInt(m.pop)} ab. · Recid. <strong>${m.recAny}/9a</strong></div>
          </div>
          <div style="display:flex; gap:4px;">
            <button class="icon-btn ${isCompared(m.id) ? 'compared' : ''}" data-cmp="${m.id}" title="Aggiungi/rimuovi dal Confronto">&#8644;</button>
            <button class="icon-btn" data-rm="${m.id}" title="Rimuovi dalla Watchlist">&times;</button>
          </div>
        </div>
        <div style="font-size:12px; color:var(--muted); display:flex; flex-wrap:wrap; gap:6px;">
          <span class="badge ${m.l1 > 0 ? 'b-red' : 'b-slate'}">L1: ${fmtEur(m.l1)}</span>
          <span class="badge ${m.pccF ? 'b-red' : 'b-slate'}">PCC: ${tmr} · ${deb}</span>
          <span class="badge ${m.op ? 'b-purple' : 'b-slate'}">Opac.: ${m.nacPct.toFixed(1)}%</span>
        </div>
        ${m.shockScore > 0 ? `<div style="font-size:11.5px; color:#0369a1; background:#f0f9ff; padding:5px 8px; border-radius:6px;"><strong>Shock:</strong> ${escHtml(m.shockText)}</div>` : ''}
        <textarea data-note="${m.id}" placeholder="Note operative, delibere o appunti su ${escHtml(m.ente)}...">${escHtml(note)}</textarea>
      </div>`;
    }).join('')}</div>`;

    box.querySelectorAll('[data-open]').forEach(el => { el.onclick = () => openDrawerById(el.dataset.open); });
    box.querySelectorAll('[data-cmp]').forEach(el => { el.onclick = () => toggleCompare(el.dataset.cmp); });
    box.querySelectorAll('[data-rm]').forEach(el => { el.onclick = () => toggleWatchlist(el.dataset.rm); });
    box.querySelectorAll('textarea[data-note]').forEach(ta => {
      ta.addEventListener('input', () => setWatchlistNote(ta.dataset.note, ta.value));
    });
  }

  function exportComparisonDocx() {
    const list = state.compareIds.map(id => COMUNI.find(x => x.id === id)).filter(Boolean);
    if (list.length < 2) { showToast('Seleziona almeno 2 comuni da confrontare.'); return; }
    const { headers, mainRows, spendRows } = buildComparisonTables(list);
    window.DocxExport.downloadComparisonReport({
      title: `Confronto Bilanci: ${list.map(m => m.ente).join(' vs ')}`,
      dateStr: new Date().toLocaleDateString('it-IT'),
      headers, mainRows, spendRows,
      filename: `Confronto_${list.map(m => m.ente.replace(/[^a-zA-Z0-9]+/g, '')).join('_')}.docx`
    });
    showToast('Confronto Word (.docx) scaricato!');
  }

  function exportComparisonPdf() {
    const list = state.compareIds.map(id => COMUNI.find(x => x.id === id)).filter(Boolean);
    if (list.length < 2) { showToast('Seleziona almeno 2 comuni da confrontare.'); return; }
    const { jsPDF } = window.jspdf;
    const { headers, mainRows, spendRows } = buildComparisonTables(list);
    const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
    doc.setFillColor(11, 31, 58);
    doc.rect(0, 0, doc.internal.pageSize.getWidth(), 58, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(15); doc.setFont('helvetica', 'bold');
    doc.text(`Confronto Bilanci: ${list.map(m => `${m.ente} (${m.sigla})`).join(' vs ')}`, 36, 30);
    doc.setFontSize(9); doc.setFont('helvetica', 'normal');
    doc.text(`Generato il ${new Date().toLocaleDateString('it-IT')} | SIOPE 2017–2025, MEF-RGS PCC 2025, ANAC BDNCP, BDAP-MOP`, 36, 46);

    doc.autoTable({
      startY: 74, head: [headers], body: mainRows, theme: 'grid',
      headStyles: { fillColor: [11, 31, 58], fontSize: 8.2 },
      bodyStyles: { fontSize: 8 }, margin: { left: 36, right: 36 }
    });
    doc.setFontSize(10.5); doc.setTextColor(15, 23, 42); doc.setFont('helvetica', 'bold');
    doc.text('Scomposizione spesa SIOPE 2025 (€/abitante):', 36, doc.lastAutoTable.finalY + 20);
    doc.autoTable({
      startY: doc.lastAutoTable.finalY + 26, head: [headers], body: spendRows, theme: 'striped',
      headStyles: { fillColor: [29, 78, 137], fontSize: 8.2 },
      bodyStyles: { fontSize: 8 }, margin: { left: 36, right: 36 }
    });
    doc.save(`Confronto_${list.map(m => m.ente.replace(/[^a-zA-Z0-9]+/g, '')).join('_')}.pdf`);
    showToast('Confronto PDF scaricato!');
  }

  function buildWatchlistPayload() {
    const title = (document.getElementById('wl-dossier-title')?.value || 'Dossier Watchlist Bilanci Comunali').trim();
    const list = Object.keys(state.watchlist).map(id => COMUNI.find(x => x.id === id)).filter(Boolean);
    return {
      title,
      dateStr: new Date().toLocaleDateString('it-IT'),
      items: list.map(m => ({
        ente: m.ente, prov: m.prov, sigla: m.sigla || m.prov, reg: m.reg, pop: m.pop,
        cf: m.cf, ist: m.ist, recAny: m.recAny, l1: m.l1, nacPct: m.nacPct, cont25: m.cont25,
        tmrTxt: m.tmr25 != null ? `${m.tmr25 >= 0 ? '+' : ''}${m.tmr25.toFixed(0)} gg` : 'n/d',
        debTxt: m.deb25 != null ? fmtEur(m.deb25) : 'n/d',
        shockText: m.shockText || '',
        l2bBadge: m.l2b ? m.l2b.badge : '',
        l2bSummary: m.l2b ? m.l2b.summary : '',
        note: state.watchlist[m.id]?.note || ''
      }))
    };
  }

  function exportWatchlistDocx() {
    const payload = buildWatchlistPayload();
    if (!payload.items.length) { showToast('Aggiungi almeno un comune alla Watchlist prima di esportare.'); return; }
    window.DocxExport.downloadWatchlistDossier(payload);
    showToast(`Dossier Watchlist Word (.docx) scaricato (${payload.items.length} comuni)!`);
  }

  function exportWatchlistPdf() {
    const payload = buildWatchlistPayload();
    if (!payload.items.length) { showToast('Aggiungi almeno un comune alla Watchlist prima di esportare.'); return; }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
    doc.setFillColor(11, 31, 58);
    doc.rect(0, 0, doc.internal.pageSize.getWidth(), 64, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16); doc.setFont('helvetica', 'bold');
    doc.text(payload.title, 36, 30);
    doc.setFontSize(9); doc.setFont('helvetica', 'normal');
    doc.text(`Watchlist personalizzata (${payload.items.length} comuni) | Data: ${payload.dateStr} | SIOPE + PCC MEF + ANAC`, 36, 48);

    doc.autoTable({
      startY: 78,
      head: [['Comune', 'Regione', 'Ab.', 'Rec.', 'Anticip. L1', 'PCC TMR', 'Debito PCC', 'Opac.']],
      body: payload.items.map(it => [
        `${it.ente} (${it.sigla})`, it.reg, fmtInt(it.pop), `${it.recAny}/9`,
        it.l1 > 0 ? fmtEur(it.l1) : '€ 0', it.tmrTxt, it.debTxt, it.nacPct.toFixed(1) + '%'
      ]),
      theme: 'striped',
      headStyles: { fillColor: [11, 31, 58], fontSize: 7.5 },
      bodyStyles: { fontSize: 7.3 },
      margin: { left: 32, right: 32 }
    });

    let y = doc.lastAutoTable.finalY + 22;
    doc.setTextColor(15, 23, 42);
    for (const it of payload.items) {
      if (y > 720) { doc.addPage(); y = 44; }
      doc.setFontSize(10.5); doc.setFont('helvetica', 'bold');
      doc.text(`${it.ente} (${it.prov}, ${it.reg}) — ${fmtInt(it.pop)} ab.`, 32, y);
      y += 13;
      doc.setFontSize(8.2); doc.setFont('helvetica', 'normal');
      const info = doc.splitTextToSize(`CF: ${it.cf || '-'} | Recidiva: ${it.recAny}/9 | L1: ${fmtEur(it.l1)} | PCC: ${it.tmrTxt} / Debito ${it.debTxt} | Opacità: ${it.nacPct.toFixed(1)}% | Contenziosi: ${fmtEur(it.cont25)}`, 530);
      doc.text(info, 32, y);
      y += info.length * 10 + 4;
      if (it.shockText) {
        const sl = doc.splitTextToSize(`Shock 2024-25: ${it.shockText}`, 520);
        doc.setTextColor(3, 105, 161); doc.text(sl, 38, y); doc.setTextColor(15, 23, 42);
        y += sl.length * 10 + 4;
      }
      if (it.note) {
        const nl = doc.splitTextToSize(`Note operative: ${it.note}`, 520);
        doc.setFont('helvetica', 'bold'); doc.text(nl, 38, y); doc.setFont('helvetica', 'normal');
        y += nl.length * 10 + 6;
      }
      y += 8;
    }
    const safeTitle = payload.title.replace(/[^a-zA-Z0-9]+/g, '_').slice(0, 40);
    doc.save(`${safeTitle}.pdf`);
    showToast(`Dossier Watchlist PDF scaricato (${payload.items.length} comuni)!`);
  }

  // =========================================================================
  // 9c. Radar Appalti Italia (ANAC BDNCP 2025-2026 — All Public Entities)
  // =========================================================================
  const RF_DEFS = [
    [1, 'RF1 Diretti ripetuti', 'b-red'],
    [2, 'RF2 Offerente unico', 'b-red'],
    [4, 'RF3 Concentr. Top-1', 'b-purple'],
    [8, 'RF4 Somma urgenza', 'b-amber'],
    [16, 'RF5 Varianti/Proroghe', 'b-teal'],
    [32, 'RF6 Lampo/Senza gara', 'b-slate'],
  ];
  function rfBadgesHtml(mask) {
    return RF_DEFS.filter(([b]) => mask & b).map(([, lbl, cls]) => `<span class="badge ${cls}">${lbl}</span>`).join(' ');
  }
  function rfLabelsText(mask) {
    return RF_DEFS.filter(([b]) => mask & b).map(([, lbl]) => lbl).join(', ') || 'Regolare';
  }

  function populateAnacRegDropdown() {
    const sel = document.getElementById('anac-reg');
    if (!sel || sel.options.length > 1) return;
    const regs = [...new Set([
      ...RADAR.entities.map(x => x.r),
      ...RADAR.splits.map(x => x.r)
    ].filter(Boolean))].sort();
    for (const r of regs) {
      const o = document.createElement('option');
      o.value = r; o.textContent = r;
      sel.appendChild(o);
    }
  }

  const ANAC_YEARS = (RADAR.meta && RADAR.meta.years) || [2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026];
  function anacRangeLabel() {
    return state.anacYrFrom === state.anacYrTo ? String(state.anacYrFrom) : `${state.anacYrFrom}–${state.anacYrTo}`;
  }
  function isFullAnacRange() {
    return state.anacYrFrom <= ANAC_YEARS[0] && state.anacYrTo >= ANAC_YEARS[ANAC_YEARS.length - 1];
  }
  function inAnacRange(yr) {
    if (!yr) return true;
    return yr >= state.anacYrFrom && yr <= state.anacYrTo;
  }

  function projectEntityForRange(e) {
    if (isFullAnacRange() || !e.byY) return e;
    let cnt = 0, eur = 0, dEur = 0, cKn = 0, sbC = 0, sbE = 0, sbZ = 0, spC = 0, spE = 0, uC = 0, uE = 0, vC = 0, fC = 0;
    for (let i = 0; i < ANAC_YEARS.length; i++) {
      const y = ANAC_YEARS[i];
      if (y < state.anacYrFrom || y > state.anacYrTo) continue;
      const sl = e.byY[i];
      if (!sl) continue;
      cnt += sl[0]; eur += sl[1]; dEur += sl[2]; cKn += sl[3];
      sbC += sl[4]; sbE += sl[5]; sbZ += sl[6]; spC += sl[7]; spE += sl[8];
      uC += sl[9]; uE += sl[10]; vC += sl[11]; fC += sl[12];
    }
    if (cnt === 0) return null;
    const dPct = +(100 * dEur / Math.max(eur, 1)).toFixed(1);
    const sbP = cKn >= 3 ? +(100 * sbC / Math.max(cKn, 1)).toFixed(1) : 0;
    let mask = 0, sc = 0;
    if (spC > 0) { mask |= 1; sc += 3; }
    if (sbC >= 3 && sbP >= 40 && sbE >= 500000) { mask |= 2; sc += 3; }
    else if (sbZ >= 2 && sbE >= 500000) { mask |= 2; sc += 2; }
    if (e.mask & 4) { mask |= 4; sc += 2; }
    if (uE >= 500000 || (uC >= 3 && uE >= 200000)) { mask |= 8; sc += 2; }
    if (vC >= 5) { mask |= 16; sc += 1; }
    if (fC >= 2 || (dPct >= 80 && dEur >= 2000000 && cnt >= 10)) { mask |= 32; sc += 1; }
    return { ...e, cnt, eur, dEur, dPct, sbC, sbE, sbP, sbZ, spC, spE, uC, uE, vC, fC, mask, sc };
  }

  function projectSupplierForRange(s) {
    if (isFullAnacRange() || !s.byY) return s;
    let cnt = 0, eur = 0, dEur = 0, sbC = 0, sbE = 0, uE = 0, vC = 0, sp = 0;
    for (let i = 0; i < ANAC_YEARS.length; i++) {
      const y = ANAC_YEARS[i];
      if (y < state.anacYrFrom || y > state.anacYrTo) continue;
      const sl = s.byY[i];
      if (!sl) continue;
      cnt += sl[0]; eur += sl[1]; dEur += sl[2]; sbC += sl[3]; sbE += sl[4]; uE += sl[5]; vC += sl[6]; sp += sl[7];
    }
    if (cnt === 0) return null;
    const dPct = +(100 * dEur / Math.max(eur, 1)).toFixed(1);
    return { ...s, cnt, eur, dEur, dPct, sbC, sbE, uE, vC, sp };
  }

  function projectSectorForRange(sec) {
    if (!sec || isFullAnacRange() || !sec.byY) return sec;
    let cigs = 0, eur = 0, dirCnt = 0, dirEur = 0, cKn = 0, sbCnt = 0, sbEur = 0, urgCnt = 0, urgEur = 0, varCnt = 0, spCnt = 0, spEur = 0;
    for (let i = 0; i < ANAC_YEARS.length; i++) {
      const y = ANAC_YEARS[i];
      if (y < state.anacYrFrom || y > state.anacYrTo) continue;
      const sl = sec.byY[i];
      if (!sl) continue;
      cigs += sl[0]; eur += sl[1]; dirCnt += sl[2]; dirEur += sl[3]; cKn += sl[4];
      sbCnt += sl[5]; sbEur += sl[6]; urgCnt += sl[7]; urgEur += sl[8]; varCnt += sl[9]; spCnt += sl[10]; spEur += sl[11];
    }
    return {
      ...sec, cigs, eur, dirCnt, dirEur,
      dirPct: +(100 * dirEur / Math.max(eur, 1)).toFixed(1),
      sbCnt, sbEur,
      sbPct: cKn >= 3 ? +(100 * sbCnt / Math.max(cKn, 1)).toFixed(1) : 0,
      urgCnt, urgEur, varCnt, spCnt, spEur
    };
  }

  function renderAnacKPIs() {
    const mt = RADAR.meta || {};
    const grid = document.getElementById('anac-kpi-grid');
    if (!grid) return;
    let cigs = mt.analyzedCigs || 0, eur = mt.analyzedEur || 0, dirEur = mt.dirEur || 0;
    let spClean = mt.splitsTotal || 0, spHigh = mt.splitsHigh || 0, spMed = mt.splitsMed || 0, spRec = mt.splitsRec || 0;
    let sbCigs = mt.sbCigs || 0, sbEur = mt.sbEur || 0, urgCigs = mt.urgCigs || 0, urgEur = mt.urgEur || 0;
    let varCigs = mt.varCigs || 0, aqExcl = mt.aqExcludedCigs || 0;
    if (mt.byYear) {
      cigs = eur = dirEur = spClean = spHigh = spMed = spRec = sbCigs = sbEur = urgCigs = urgEur = varCigs = aqExcl = 0;
      for (const y of ANAC_YEARS) {
        if (y < state.anacYrFrom || y > state.anacYrTo) continue;
        const v = mt.byYear[String(y)];
        if (!v) continue;
        cigs += v.cigs || 0; eur += v.eur || 0; dirEur += v.dirEur || 0;
        spClean += v.splitsClean || 0; spHigh += v.splitsHigh || 0; spMed += v.splitsMed || 0; spRec += v.splitsRec || 0;
        sbCigs += v.sbCigs || 0; sbEur += v.sbEur || 0; urgCigs += v.urgCigs || 0; urgEur += v.urgEur || 0;
        varCigs += v.varCigs || 0; aqExcl += v.aqExcl || 0;
      }
    }
    const dirPct = +(100 * dirEur / Math.max(eur, 1)).toFixed(1);
    const rng = anacRangeLabel();
    grid.innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">Appalti ANAC analizzati (${rng})</div>
        <div class="kpi-val">${fmtInt(cigs)} CIG</div>
        <div class="kpi-note"><strong>${fmtInt(mt.entitiesTotal || 0)}</strong> enti pubblici · <strong>${fmtInt(mt.suppliersTotal || 0)}</strong> imprese (valore BDNCP: ${fmtEur(eur)})</div>
      </div>
      <div class="kpi-card warn">
        <div class="kpi-label">Affidamenti senza gara (${rng})</div>
        <div class="kpi-val">${fmtEur(dirEur)} <span style="font-size:15px; color:var(--warn);">(${dirPct}%)</span></div>
        <div class="kpi-note">Esclusi ${fmtInt(aqExcl)} ordini da Accordi Quadro / Convenzioni ANAC</div>
      </div>
      <div class="kpi-card danger">
        <div class="kpi-label">Diretti ripetuti RF1 (${rng})</div>
        <div class="kpi-val">${fmtInt(spClean)}</div>
        <div class="kpi-note"><strong>${fmtInt(spHigh)} alta priorità</strong> · ${fmtInt(spMed)} media (esclusi ${fmtInt(spRec)} farmaci/carb.)</div>
      </div>
      <div class="kpi-card purple">
        <div class="kpi-label">Gare a offerente unico RF2 (${rng})</div>
        <div class="kpi-val">${fmtInt(sbCigs)}</div>
        <div class="kpi-note">Valore: <strong>${fmtEur(sbEur)}</strong> (gare competitive &ge; € 40k)</div>
      </div>
      <div class="kpi-card teal">
        <div class="kpi-label">Somma / Estrema urgenza RF4 (${rng})</div>
        <div class="kpi-val">${fmtEur(urgEur)}</div>
        <div class="kpi-note">${fmtInt(urgCigs)} affidamenti in deroga · ${fmtInt(varCigs)} CIG con varianti</div>
      </div>
    `;
  }

  const ANAC_TAXONOMY = RADAR.taxonomy || [];
  const SUBTYPE_LABEL_MAP = {};
  for (const grp of ANAC_TAXONOMY) {
    for (const ch of grp.children) SUBTYPE_LABEL_MAP[ch.id] = ch.label;
  }

  function getAnacEntityCatalog(sv) {
    // Deduplicated entity list (cf -> { cf, n, t, st, g, r }) for the active subview (respecting Region)
    const rg = state.anacReg;
    const map = new Map();
    const put = (cf, n, t, st, g, r) => {
      if (!cf || (rg && r !== rg)) return;
      if (!map.has(cf)) map.set(cf, { cf, n, t, st: st || 'ALTRO_ENTE', g: g || 'ALTRI', r: r || '' });
    };
    if (sv === 'entities') {
      const rfBit = state.anacRfFilter ? Number(state.anacRfFilter) : 0;
      for (const e of RADAR.entities) {
        if (rfBit && !(e.mask & rfBit)) continue;
        put(e.cf, e.n, e.t, e.st, e.g, e.r);
      }
    } else if (sv === 'macro') {
      for (const x of (PUBFIN.macro || [])) put(x.cf, x.n, x.t, x.st, x.g, x.r);
    } else if (sv === 'splits') {
      const stf = state.anacSplitTier || 'clean';
      for (const s of RADAR.splits) {
        if (stf === 'clean' && s.tier === 'R') continue;
        if (stf === 'H' && s.tier !== 'H') continue;
        if (stf === 'lavori' && (s.tier === 'R' || s.og !== 'Lavori')) continue;
        put(s.cfSa, s.sa, s.t, s.st, s.g, s.r);
      }
    } else if (sv === 'cases') {
      for (const c of RADAR.cases) put(c.cfSa, c.sa, c.t, c.st, c.g, c.r);
    }
    return Array.from(map.values());
  }

  function matchesAnacEntityFilter(cf, st) {
    if (state.anacSelectedCfs.size > 0) return state.anacSelectedCfs.has(cf);
    if (state.anacSubtypes.size > 0) return state.anacSubtypes.has(st || 'ALTRO_ENTE');
    return true;
  }

  function renderAnacTaxonomyUI() {
    const sv = state.anacSubView;
    const btn = document.getElementById('anac-tax-btn');
    const lbl = document.getElementById('anac-tax-btn-lbl');
    const chips = document.getElementById('anac-active-chips');
    if (!btn || !lbl) return;

    const nSub = state.anacSubtypes.size;
    const nEnt = state.anacSelectedCfs.size;
    btn.classList.toggle('has-filter', nSub > 0 || nEnt > 0);
    if (nEnt > 0) {
      lbl.textContent = nEnt === 1 ? '1 ente specifico selezionato' : `${nEnt} enti specifici selezionati`;
    } else if (nSub > 0) {
      const names = Array.from(state.anacSubtypes).slice(0, 2).map(id => SUBTYPE_LABEL_MAP[id] || id);
      lbl.textContent = nSub <= 2 ? names.join(', ') : `${names[0]} + altri ${nSub - 1} sottotipi`;
    } else {
      lbl.textContent = 'Tutti gli enti pubblici (28 sottotipi)';
    }

    // Active removable chips bar
    if (chips) {
      const cat = getAnacEntityCatalog(sv);
      const cfName = new Map(cat.map(x => [x.cf, x.n]));
      const parts = [];
      for (const st of state.anacSubtypes) {
        parts.push(`<span class="tax-chip">${escHtml(SUBTYPE_LABEL_MAP[st] || st)} <button type="button" data-rm-st="${escHtml(st)}" title="Rimuovi">&times;</button></span>`);
      }
      for (const cf of state.anacSelectedCfs) {
        parts.push(`<span class="tax-chip ent-chip">${escHtml((cfName.get(cf) || cf).slice(0, 42))} <button type="button" data-rm-cf="${escHtml(cf)}" title="Rimuovi">&times;</button></span>`);
      }
      if (parts.length) {
        parts.push(`<button type="button" class="btn btn-outline btn-sm" id="tax-chips-reset" style="padding:2px 8px;font-size:11px;">Rimuovi tutti</button>`);
        chips.innerHTML = parts.join('');
        chips.classList.add('has-chips');
        chips.querySelectorAll('button[data-rm-st]').forEach(b => {
          b.onclick = () => { state.anacSubtypes.delete(b.dataset.rmSt); state.anacPage = 1; renderAppaltiTab(); };
        });
        chips.querySelectorAll('button[data-rm-cf]').forEach(b => {
          b.onclick = () => { state.anacSelectedCfs.delete(b.dataset.rmCf); state.anacPage = 1; renderAppaltiTab(); };
        });
        const rst = document.getElementById('tax-chips-reset');
        if (rst) rst.onclick = () => { state.anacSubtypes.clear(); state.anacSelectedCfs.clear(); state.anacPage = 1; renderAppaltiTab(); };
      } else {
        chips.innerHTML = '';
        chips.classList.remove('has-chips');
      }
    }

    const panel = document.getElementById('anac-tax-panel');
    if (!panel || !panel.classList.contains('open')) return;

    const catalog = getAnacEntityCatalog(sv);
    const subCounts = {};
    for (const x of catalog) subCounts[x.st] = (subCounts[x.st] || 0) + 1;

    const subSum = document.getElementById('tax-sub-summary');
    if (subSum) subSum.textContent = nSub ? `${nSub} selezionati` : 'Tutte';
    const entSum = document.getElementById('tax-ent-summary');
    if (entSum) entSum.textContent = nEnt ? `${nEnt} selezionati` : `${fmtInt(catalog.length)} disp.`;

    // Render 2-level checkbox tree
    const treeEl = document.getElementById('tax-tree');
    if (treeEl) {
      treeEl.innerHTML = ANAC_TAXONOMY.map(grp => {
        const gCnt = grp.children.reduce((acc, ch) => acc + (subCounts[ch.id] || 0), 0);
        const selCnt = grp.children.filter(ch => state.anacSubtypes.has(ch.id)).length;
        const allChecked = selCnt === grp.children.length && grp.children.length > 0;
        const exp = state.anacTaxExpanded.has(grp.id);
        return `<div class="tax-group ${exp ? 'expanded' : ''}" data-grp="${grp.id}">
          <div class="tax-group-head">
            <button type="button" class="tax-exp-btn" data-exp="${grp.id}" aria-label="Espandi">${exp ? '&#9662;' : '&#9656;'}</button>
            <label>
              <input type="checkbox" class="tax-grp-chk" data-grp-chk="${grp.id}" ${allChecked ? 'checked' : ''} />
              <span>${escHtml(grp.label)}</span>
              <span class="tax-cnt">(${fmtInt(gCnt)})</span>
            </label>
          </div>
          <div class="tax-children">
            ${grp.children.map(ch => {
              const cnt = subCounts[ch.id] || 0;
              return `<label class="tax-sub ${cnt === 0 ? 'zero' : ''}">
                <input type="checkbox" class="tax-sub-chk" data-sub-chk="${ch.id}" ${state.anacSubtypes.has(ch.id) ? 'checked' : ''} />
                <span>${escHtml(ch.label)}</span>
                <span class="tax-cnt">(${fmtInt(cnt)})</span>
              </label>`;
            }).join('')}
          </div>
        </div>`;
      }).join('');

      // Set indeterminate state on partially-selected parent checkboxes
      for (const grp of ANAC_TAXONOMY) {
        const selCnt = grp.children.filter(ch => state.anacSubtypes.has(ch.id)).length;
        const cb = treeEl.querySelector(`input[data-grp-chk="${grp.id}"]`);
        if (cb && selCnt > 0 && selCnt < grp.children.length) cb.indeterminate = true;
      }

      treeEl.querySelectorAll('button[data-exp]').forEach(b => {
        b.onclick = (ev) => {
          ev.stopPropagation();
          const gid = b.dataset.exp;
          if (state.anacTaxExpanded.has(gid)) state.anacTaxExpanded.delete(gid);
          else state.anacTaxExpanded.add(gid);
          renderAnacTaxonomyUI();
        };
      });
      treeEl.querySelectorAll('input[data-grp-chk]').forEach(cb => {
        cb.onchange = () => {
          const grp = ANAC_TAXONOMY.find(g => g.id === cb.dataset.grpChk);
          if (!grp) return;
          for (const ch of grp.children) {
            if (cb.checked) state.anacSubtypes.add(ch.id);
            else state.anacSubtypes.delete(ch.id);
          }
          state.anacPage = 1;
          renderAppaltiTab();
        };
      });
      treeEl.querySelectorAll('input[data-sub-chk]').forEach(cb => {
        cb.onchange = () => {
          const sid = cb.dataset.subChk;
          if (cb.checked) state.anacSubtypes.add(sid);
          else state.anacSubtypes.delete(sid);
          state.anacPage = 1;
          renderAppaltiTab();
        };
      });
    }

    // Render right column: individual specific entities picker
    const listEl = document.getElementById('tax-ent-list');
    if (listEl) {
      const q = normTxt((state.anacTaxEntSearch || '').trim());
      let pool = catalog.filter(x => state.anacSubtypes.size === 0 || state.anacSubtypes.has(x.st) || state.anacSelectedCfs.has(x.cf));
      if (q) {
        pool = pool
          .map(x => ({ x, r: textMatchRank(x.n, q, `${x.cf} ${x.t} ${x.r}`) }))
          .filter(o => o.r < 99)
          .sort((a, b) => (state.anacSelectedCfs.has(b.x.cf) - state.anacSelectedCfs.has(a.x.cf)) || a.r - b.r || a.x.n.localeCompare(b.x.n))
          .map(o => o.x);
      } else {
        pool.sort((a, b) => (state.anacSelectedCfs.has(b.cf) - state.anacSelectedCfs.has(a.cf)) || a.n.localeCompare(b.n));
      }
      const maxShow = 120;
      const shown = pool.slice(0, maxShow);
      listEl.innerHTML = shown.length
        ? shown.map(x => {
            const chk = state.anacSelectedCfs.has(x.cf);
            return `<label class="tax-ent-item ${chk ? 'checked' : ''}">
              <input type="checkbox" data-ent-cf="${escHtml(x.cf)}" ${chk ? 'checked' : ''} />
              <span><strong>${escHtml(x.n)}</strong><span class="tax-ent-meta">${escHtml(x.t)}${x.r ? ' · ' + escHtml(x.r) : ''} · CF ${escHtml(x.cf)}</span></span>
            </label>`;
          }).join('') + (pool.length > maxShow ? `<div style="font-size:11px;color:var(--subtle);padding:6px 4px;text-align:center;">Mostrati i primi ${maxShow} di ${fmtInt(pool.length)} enti — usa la casella sopra per cercare un ente specifico.</div>` : '')
        : '<div style="font-size:12px;color:var(--subtle);padding:12px;text-align:center;">Nessun ente corrisponde ai filtri.</div>';

      listEl.querySelectorAll('input[data-ent-cf]').forEach(cb => {
        cb.onchange = () => {
          const cf = cb.dataset.entCf;
          if (cb.checked) state.anacSelectedCfs.add(cf);
          else state.anacSelectedCfs.delete(cf);
          state.anacPage = 1;
          renderAppaltiTab();
        };
      });
    }
  }

  const ANAC_SORT_SPECS = {
    entities: {
      n: { t: 's', g: e => e.n }, t: { t: 's', g: e => e.t }, r: { t: 's', g: e => e.r },
      sc: { t: 'n', g: e => e.sc }, eur: { t: 'n', g: e => e.eur }, dPct: { t: 'n', g: e => e.dPct },
      sbC: { t: 'n', g: e => e.sbC }, spE: { t: 'n', g: e => e.spE }, uE: { t: 'n', g: e => e.uE },
      mask: { t: 'n', g: e => e.sc }
    },
    macro: {
      n: { t: 's', g: x => x.n }, t: { t: 's', g: x => x.t }, r: { t: 's', g: x => x.r },
      risk: { t: 'n', g: x => x.risk }, totU: { t: 'n', g: x => x.totU },
      tmr25: { t: 'n', g: x => x.tmr25 }, deb25: { t: 'n', g: x => x.deb25 },
      l1: { t: 'n', g: x => x.l1 > 0 ? x.l1 : x.nacPct }, anacMask: { t: 'n', g: x => x.anacMask }
    },
    splits: {
      tier: { t: 'n', g: s => (s.tier === 'H' ? 3 : (s.tier === 'M' ? 2 : 1)) * 1000 + (s.near || 0) },
      sa: { t: 's', g: s => s.sa }, r: { t: 's', g: s => s.r }, w: { t: 's', g: s => s.w },
      yr: { t: 'n', g: s => s.yr }, og: { t: 's', g: s => s.og }, cnt: { t: 'n', g: s => s.cnt },
      tot: { t: 'n', g: s => s.tot }, max: { t: 'n', g: s => s.max }, ogg: { t: 's', g: s => s.ogg }
    },
    suppliers: {
      n: { t: 's', g: s => s.n }, cnt: { t: 'n', g: s => s.cnt }, ents: { t: 'n', g: s => s.ents },
      eur: { t: 'n', g: s => s.eur }, dPct: { t: 'n', g: s => s.dPct }, sp: { t: 'n', g: s => s.sp },
      sbC: { t: 'n', g: s => s.sbC }, uE: { t: 'n', g: s => s.uE },
      topE: { t: 's', g: s => (s.topE && s.topE[0]) ? s.topE[0][1] : '' }
    },
    cases: {
      cat: { t: 's', g: c => c.cat }, yr: { t: 'n', g: c => c.yr }, sa: { t: 's', g: c => c.sa },
      r: { t: 's', g: c => c.r }, w: { t: 's', g: c => c.w }, imp: { t: 'n', g: c => c.imp },
      ogg: { t: 's', g: c => c.ogg }, cig: { t: 's', g: c => c.cig }
    },
    sec_cigs: {
      tag: { t: 's', g: c => c.tag }, sa: { t: 's', g: c => c.sa }, r: { t: 's', g: c => c.r },
      w: { t: 's', g: c => c.w }, yr: { t: 'n', g: c => c.yr }, imp: { t: 'n', g: c => c.imp },
      ogg: { t: 's', g: c => c.ogg }
    },
    sec_splits: {
      sa: { t: 's', g: s => s.sa }, r: { t: 's', g: s => s.r }, w: { t: 's', g: s => s.w },
      yr: { t: 'n', g: s => s.yr }, ng: { t: 'n', g: s => s.ng }, tot: { t: 'n', g: s => s.tot },
      max: { t: 'n', g: s => s.max }, ogg: { t: 's', g: s => s.ogg }
    },
    sec_ents: {
      n: { t: 's', g: e => e.n }, t: { t: 's', g: e => e.t }, r: { t: 's', g: e => e.r },
      cnt: { t: 'n', g: e => e.cnt }, eur: { t: 'n', g: e => e.eur }, dPct: { t: 'n', g: e => e.dPct },
      sbC: { t: 'n', g: e => e.sbC }
    },
    sec_sups: {
      n: { t: 's', g: s => s.n }, topE: { t: 's', g: s => s.topE || '' }, cnt: { t: 'n', g: s => s.cnt },
      ents: { t: 'n', g: s => s.ents }, eur: { t: 'n', g: s => s.eur }, dPct: { t: 'n', g: s => s.dPct },
      sbC: { t: 'n', g: s => s.sbC }
    },
    sec_regs: {
      r: { t: 's', g: r => r.r }, cnt: { t: 'n', g: r => r.cnt }, eur: { t: 'n', g: r => r.eur },
      dPct: { t: 'n', g: r => r.dPct }, sbPct: { t: 'n', g: r => r.sbPct }
    }
  };

  function applyAnacSort(viewKey, rows) {
    const st = state.anacSort[viewKey];
    if (!st || !st.col || !rows.length) return rows;
    let spec = (ANAC_SORT_SPECS[viewKey] || {})[st.col];
    if (!spec) {
      const firstVal = rows.find(r => r && r[st.col] != null)?.[st.col];
      spec = { t: typeof firstVal === 'string' ? 's' : 'n', g: r => r[st.col] };
    }
    const dir = st.dir === 'asc' ? 1 : -1;
    const copy = rows.slice();
    copy.sort((a, b) => {
      const va = spec.g(a), vb = spec.g(b);
      const na = va == null || va === '', nb = vb == null || vb === '';
      if (na && nb) return 0;
      if (na) return 1;
      if (nb) return -1;
      if (spec.t === 's') return dir * String(va).localeCompare(String(vb), 'it', { sensitivity: 'base' });
      return dir * (Number(va) - Number(vb));
    });
    return copy;
  }

  function thS(viewKey, col, label, cls, title) {
    const st = state.anacSort[viewKey];
    const active = st && st.col === col;
    const arrow = active ? (st.dir === 'asc' ? '▲' : '▼') : '⇅';
    const clsAll = [cls || '', active ? 'sort-active' : ''].filter(Boolean).join(' ');
    const titleAttr = title ? ` title="${escHtml(title)}"` : '';
    return `<th${clsAll ? ` class="${clsAll}"` : ''} data-asort="${col}" data-aview="${viewKey}"${titleAttr}>${label}<span class="sort-ind">${arrow}</span></th>`;
  }

  function bindAnacSortHeaders(container) {
    container.querySelectorAll('th[data-asort]').forEach(th => {
      th.onclick = () => {
        const vk = th.dataset.aview;
        const col = th.dataset.asort;
        const spec = (ANAC_SORT_SPECS[vk] || {})[col];
        const cur = state.anacSort[vk];
        if (cur && cur.col === col) {
          cur.dir = cur.dir === 'asc' ? 'desc' : 'asc';
        } else {
          state.anacSort[vk] = { col, dir: (spec && spec.t === 's') ? 'asc' : 'desc' };
        }
        state.anacPage = 1;
        if (vk.startsWith('exp_')) renderExplorerTable();
        else renderAppaltiTab();
      };
    });
  }

  function getFilteredAnacData() {
    const sv = state.anacSubView;
    const q = normTxt(state.anacSearch.trim());
    const rg = state.anacReg;
    const rfBit = state.anacRfFilter ? Number(state.anacRfFilter) : 0;

    const rankAndReturn = (arr, getPrimary, getSecondary) => {
      if (!q) return arr;
      return arr
        .map((item, idx) => ({ item, idx, r: textMatchRank(getPrimary(item), q, getSecondary(item)) }))
        .filter(x => x.r < 99)
        .sort((a, b) => a.r - b.r || a.idx - b.idx)
        .map(x => x.item);
    };

    if (sv === 'entities') {
      const base = [];
      for (const rawE of RADAR.entities) {
        if (!matchesAnacEntityFilter(rawE.cf, rawE.st)) continue;
        if (rg && rawE.r !== rg) continue;
        const e = projectEntityForRange(rawE);
        if (!e) continue;
        if (rfBit && !(e.mask & rfBit)) continue;
        base.push(e);
      }
      if (!isFullAnacRange()) {
        base.sort((a, b) => (b.sc - a.sc) || ((b.spE + b.sbE + b.uE) - (a.spE + a.sbE + a.uE)) || (b.eur - a.eur));
      }
      return applyAnacSort('entities', rankAndReturn(base, e => e.n, e => `${e.cf} ${e.t} ${e.r} ${e.p} ${e.t1N}`));
    }
    if (sv === 'macro') {
      const base = (PUBFIN.macro || []).filter(x => {
        if (!matchesAnacEntityFilter(x.cf, x.st)) return false;
        if (rg && x.r !== rg) return false;
        return true;
      });
      return applyAnacSort('macro', rankAndReturn(base, x => x.n, x => `${x.cf} ${x.t} ${x.r} ${x.p}`));
    }
    if (sv === 'splits') {
      const st = state.anacSplitTier || 'clean';
      const base = RADAR.splits.filter(s => {
        if (!inAnacRange(s.yr)) return false;
        if (st === 'clean' && s.tier === 'R') return false;
        if (st === 'H' && s.tier !== 'H') return false;
        if (st === 'lavori' && (s.tier === 'R' || s.og !== 'Lavori')) return false;
        if (!matchesAnacEntityFilter(s.cfSa, s.st)) return false;
        if (rg && s.r !== rg) return false;
        return true;
      });
      return applyAnacSort('splits', rankAndReturn(base, s => `${s.sa} ${s.w}`, s => `${s.cfSa} ${s.cfW} ${s.r} ${s.ogg} ${s.cig}`));
    }
    if (sv === 'suppliers') {
      const base = [];
      for (const rawS of RADAR.suppliers) {
        const s = projectSupplierForRange(rawS);
        if (s) base.push(s);
      }
      if (!isFullAnacRange()) {
        base.sort((a, b) => (b.sp - a.sp) || (b.eur - a.eur));
      }
      return applyAnacSort('suppliers', rankAndReturn(base, s => s.n, s => `${s.cf} ${s.topE.map(x => `${x[1]} ${x[3]}`).join(' ')}`));
    }
    // cases
    const baseCases = RADAR.cases.filter(c => {
      if (!inAnacRange(c.yr)) return false;
      if (!matchesAnacEntityFilter(c.cfSa, c.st)) return false;
      if (rg && c.r !== rg) return false;
      return true;
    });
    return applyAnacSort('cases', rankAndReturn(baseCases, c => `${c.sa} ${c.w}`, c => `${c.cig} ${c.ogg} ${c.why} ${c.r}`));
  }

  function openAnacEntityDrawer(e) {
    if (e.cid) { openDrawerById(e.cid); return; }
    state.currentDrawerMuni = null;
    state.currentDrawerAnac = e;
    state.currentDrawerSan = null;
    state.currentDrawerShare = e.cf ? { ente: e.cf } : null;
    ['dr-btn-star', 'dr-btn-cmp', 'dr-btn-docx', 'dr-btn-pdf'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.display = 'none';
    });
    const foiaEl = document.getElementById('dr-btn-foia');
    if (foiaEl) foiaEl.style.display = '';
    document.getElementById('dr-title').textContent = e.n;
    document.getElementById('dr-meta').textContent = `${e.t} · ${e.r}${e.p ? ' (' + e.p + ')' : ''} · CF: ${e.cf}`;
    document.getElementById('dr-badges').innerHTML = `<span class="badge b-slate">Rischio Appalti: ${e.sc}</span> ${rfBadgesHtml(e.mask)}`;

    const q = encodeURIComponent(`"${e.n}" "ANAC" OR "appalti" OR "Corte dei Conti"`);
    document.getElementById('dr-ext-links').innerHTML = `
      <a class="ext-link" href="https://dati.anticorruzione.it/superset/dashboard/appalti/?cf=${encodeURIComponent(e.cf)}" target="_blank" rel="noopener">Portale ANAC BDNCP &nearr;</a>
      <a class="ext-link" href="https://www.google.com/search?q=${q}" target="_blank" rel="noopener">Cerca atti &amp; Corte Conti &nearr;</a>
    `;

    const top3Html = e.top3 && e.top3.length ? `<table class="bench-tbl">
      <thead><tr><th>Fornitore aggiudicatario (CF / P.IVA)</th><th class="num">Contratti</th><th class="num">Importo</th><th class="num">Quota ente</th></tr></thead>
      <tbody>${e.top3.map(s => `<tr data-open-piva="${escHtml(s[0])}" data-piva-name="${escHtml(s[1])}" style="cursor:pointer;" title="Apri Dossier Unificato Impresa (P.IVA)"><td><strong style="color:var(--navy-900);text-decoration:underline dotted;">${escHtml(s[1])}</strong><br/><span style="font-size:10.5px;color:var(--subtle);">${escHtml(s[0])} · Apri Dossier</span></td><td class="num">${s[2]}</td><td class="num"><strong>${fmtEur(s[3])}</strong></td><td class="num">${s[4]}%</td></tr>`).join('')}</tbody>
    </table>` : '<div class="empty-state">Nessun aggiudicatario associato.</div>';

    const spHtml = e.spEx && e.spEx.length ? `<div class="callout-box confermato">
      <strong>Affidamenti diretti ripetuti sopra soglia annua (RF1: ${e.spC} casi per ${fmtEur(e.spE)})</strong>
      ${e.spEx.map(x => `<div style="margin-top:6px; font-size:12px;">• <strong>${escHtml(x[1])}</strong> (${escHtml(x[0])}) — ${x[4]} affidamenti ${escHtml(x[3])} nel ${x[2]} = <strong>${fmtEur(x[5])}</strong> (max singolo ${fmtEur(x[6])})<br/><span style="color:var(--muted);">${escHtml(x[7])}</span></div>`).join('')}
    </div>` : '';

    const pccE = PUBFIN.pccByCf[e.cf] || null; // [tmp25, tmr25, pct25, deb25, tmp24, tmr24, deb24, debNote]
    const pccCard = pccE ? `<div class="diag-card ${(pccE[1] >= 15 || (pccE[3] || 0) >= 5000000) ? 'alert' : 'ok'}" style="grid-column: span 2;">
      <div class="diag-title">Tempi di pagamento &amp; Debito fornitori scaduto (MEF-RGS PCC 2025)</div>
      <div class="diag-val">${pccE[1] != null ? `TMR ${pccE[1] >= 0 ? '+' : ''}${pccE[1].toFixed(1)} gg (TMP ${pccE[0] != null ? pccE[0].toFixed(1) + ' gg' : 'n/d'})` : 'Tempi n/d'} · Debito scaduto: ${pccE[3] != null ? fmtEur(pccE[3]) : 'n/d'}</div>
      <div class="diag-sub">Pagato 2025: ${pccE[2] != null ? pccE[2].toFixed(1) + '%' : 'n/d'} · 2024: ${pccE[5] != null ? (pccE[5] >= 0 ? '+' : '') + pccE[5].toFixed(0) + ' gg' : 'n/d'} / Debito ${pccE[6] != null ? fmtEur(pccE[6]) : 'n/d'}</div>
      <div class="diag-explain">Dati ufficiali MEF-RGS Piattaforma Crediti Commerciali su quanto l'ente paga in ritardo i propri fornitori e quante fatture sono rimaste scadute al 31/12/2025.</div>
    </div>` : '';

    document.getElementById('dr-body').innerHTML = `
      <div class="section-intro" style="margin-bottom:0;">
        <strong>Scheda Stazione Appaltante (ANAC BDNCP 2025–2026):</strong> riepiloga gli appalti pubblici (&ge; € 5.000) assegnati da questo ente e i relativi campanelli d'allarme di trasparenza. I red flag sono indicatori statistici di rischio da riscontrare sempre sulle determine ufficiali dell'ente.
      </div>
      ${spHtml}
      <div class="diag-grid">
        ${pccCard}
        <div class="diag-card"><div class="diag-title">Appalti analizzati (2025–26, &ge; € 5k)</div><div class="diag-val">${fmtInt(e.cnt)} CIG · ${fmtEur(e.eur)}</div><div class="diag-sub">PNRR/PNC: ${fmtEur(e.pnrr || 0)}</div></div>
        <div class="diag-card ${e.dPct >= 75 ? 'alert' : 'ok'}"><div class="diag-title">Affidamenti senza gara (diretti/neg.)</div><div class="diag-val">${e.dPct}% (${fmtEur(e.dEur)})</div><div class="diag-sub">Esclusi Consip, Accordi Quadro e In-House</div></div>
        <div class="diag-card ${e.mask & 2 ? 'alert' : 'ok'}"><div class="diag-title">Gare a offerente unico (RF2)</div><div class="diag-val">${fmtInt(e.sbC)} gare (${e.sbP}%)</div><div class="diag-sub">Valore: ${fmtEur(e.sbE)} · Ribasso &le;1%: ${e.sbZ}</div></div>
        <div class="diag-card ${e.mask & 8 ? 'alert' : 'ok'}"><div class="diag-title">Somma / Estrema urgenza (RF4)</div><div class="diag-val">${fmtInt(e.uC)} contratti · ${fmtEur(e.uE)}</div><div class="diag-sub">Varianti: ${fmtInt(e.vC)} CIG · Bandi lampo &le;10gg: ${fmtInt(e.fC)}</div></div>
      </div>
      <div>
        <div class="card-title" style="margin-bottom:6px;">Top 3 imprese aggiudicatarie su questo ente (2025–2026)</div>
        ${top3Html}
      </div>
    `;
    document.getElementById('drawer-backdrop').classList.add('open');
  }

  function openUnifiedSupplierDossier(piva, fallbackName) {
    const cf = String(piva || '').trim().toUpperCase();
    if (!/^\d{11}$/.test(cf)) return; // Strict GDPR: 11-digit legal entities only!
    const sup = (RADAR.suppliers || []).find(x => x.cf === cf);
    if (sup) { openAnacSupplierDrawer(sup); return; }
    // Build synthetic dossier from Cross-Module datasets (Network, BidRigging, EU Cohesion, Partecipate)
    const net = getRelGraph();
    const nSup = net.sups.get(cf);
    const dbl = (EU_COH.doubleFlow || []).find(x => x.p === cf);
    const wr = (BID_RIG.winrate || []).find(x => x.p === cf);
    const topE = nSup ? (nSup.edgeArr || []).slice(0, 12).map(ed => [ed.cf, ed.n, ed.t || '', ed.r || '', ed.cnt, ed.eur]) : [];
    const totEur = nSup ? nSup.eur : (wr ? wr.eur : (dbl ? dbl.anacEur : 0));
    const totCnt = nSup ? nSup.cnt : (wr ? wr.wins : (dbl ? dbl.anacCnt : 0));
    openAnacSupplierDrawer({
      cf,
      n: (nSup && nSup.n) || (dbl && dbl.n) || (wr && wr.n) || fallbackName || `P.IVA ${cf}`,
      eur: totEur, cnt: totCnt, ents: topE.length || (wr ? wr.nEnt : 0),
      dPct: dbl ? dbl.dPct : 0, dEur: 0, sbC: 0, sbE: 0, uE: 0, vC: 0, topE
    });
  }

  function openAnacSupplierDrawer(s) {
    state.currentDrawerMuni = null;
    state.currentDrawerAnac = null;
    state.currentDrawerSan = null;
    ['dr-btn-report', 'dr-btn-foia', 'dr-btn-star', 'dr-btn-cmp', 'dr-btn-docx', 'dr-btn-pdf'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.display = 'none';
    });
    const piva = String(s.cf || '').trim();
    state.currentDrawerShare = piva ? { piva } : null;
    // Cross-reference ALL loaded modules for this legal entity (P.IVA)
    const net = getRelGraph();
    const nSup = net.sups.get(piva);
    const euHit = (EU_COH.doubleFlow || []).find(x => x.p === piva);
    const wrHit = (BID_RIG.winrate || []).find(x => x.p === piva);
    const covHits = (BID_RIG.cover || []).filter(x => x.wP === piva || x.lP === piva);
    const rotHits = (BID_RIG.rotation || []).filter(x => x.aP === piva || x.bP === piva);
    const partHit = (PART_DATA.anacLinked || []).find(x => x.cf === piva)
      || (PART_DATA.losses || []).find(x => x.cf === piva)
      || (PART_DATA.shells || []).find(x => x.cf === piva);

    // Cross-reference ALL investigative political/subsidy/antitrust layers (GDPR 0-PF/0-CF16)
    const normEnt = (str) => String(str || '').toUpperCase().replace(/[^A-Z0-9/]+/g, ' ').replace(/\b(S P A|SPA|S R L S|SRLS|S R L|SRL|S A S|SAS|S N C|SNC|S C A R L|SCARL|S C|SOC COOP|SOCIETA|ITALIA|ITALIANA|ONLUS|ETS|APS|SERVIZI|SERVICE)\b/g, ' ').replace(/\s+/g, ' ').trim();
    const GENERIC_ENT = new Set(['GRUPPO', 'CONSORZIO', 'NAZIONALE', 'GESTIONI', 'ENERGIA', 'AMBIENTE', 'IMPRESA', 'AZIENDA', 'COOPERATIVA', 'ASSOCIAZIONE', 'FONDAZIONE', 'COMUNE', 'REGIONE', 'STUDIO', 'CENTRO', 'ISTITUTO']);
    const supNorm = normEnt(s.n).replace(/\//g, ' ').trim();
    const sameCorp = (candName, candCf) => {
      if (piva && candCf && String(candCf).trim() === piva) return true;
      if (!supNorm || supNorm.length < 4 || GENERIC_ENT.has(supNorm)) return false;
      const alts = normEnt(candName).split('/').map(x => x.trim()).filter(x => x.length >= 4 && !GENERIC_ENT.has(x));
      for (const cn of alts) {
        if (cn === supNorm) return true;
        if (cn.length >= 5 && (supNorm === cn || supNorm.startsWith(cn + ' ') || supNorm.endsWith(' ' + cn))) return true;
        if (supNorm.length >= 5 && (cn.startsWith(supNorm + ' ') || cn.endsWith(' ' + supNorm))) return true;
      }
      return false;
    };

    const donData = window.DONAZIONI_PARTITI_DATA;
    const donHit = donData ? ((donData.anacCross || []).find(x => sameCorp(x.nome, x.anacCf)) || (donData.topDonors || []).find(x => sameCorp(x.nome, x.anacCf))) : null;
    const polData = window.POLITICA_BILANCIO_DATA;
    const lobbyHit = polData ? ((polData.lobbyCross || []).find(x => sameCorp(x.nome, x.cf)) || (polData.lobbyAll || []).find(x => sameCorp(x.n, ''))) : null;
    const ldbHits = polData ? (polData.allocations || []).filter(x => sameCorp(x.ben, '')).slice(0, 4) : [];
    const agcmData = window.AGCM_CDC_DATA;
    const agcmHit = agcmData ? (agcmData.entityCross || []).find(x => sameCorp(x.nome, x.cf)) : null;
    const regData = window.MANCETTE_REGIONALI_DATA;
    const regHit = regData ? ((regData.topRecurring || []).find(x => sameCorp(x.nome, x.cf)) || (regData.fondAssocCoop || []).find(x => sameCorp(x.ben, x.cf))) : null;
    const pacData = window.AGEA_DEMANIO_DATA && window.AGEA_DEMANIO_DATA.feasr;
    const pacHit = pacData ? ((pacData.topPriv || []).find(x => sameCorp(x.nome, x.cf)) || (pacData.topPub || []).find(x => sameCorp(x.nome, x.cf))) : null;
    const c5Data = window.CINQUE_PER_MILLE_DATA;
    const c5Hit = c5Data ? ((c5Data.ldbMatches || []).find(x => sameCorp(x.nome5, x.cf)) || (c5Data.top120 || []).find(x => sameCorp(x.nome, x.cf)) || (c5Data.topFondazioni || []).find(x => sameCorp(x.nome, x.cf))) : null;
    const osData = window.OPENSANCTIONS_DATA;
    const osHit = osData ? ((osData.crossMatches || []).find(x => sameCorp(x.itName || x.name, x.itCf)) || (osData.italyEntities || []).find(x => sameCorp(x.name, ''))) : null;

    document.getElementById('dr-title').textContent = s.n;
    document.getElementById('dr-meta').textContent = `Dossier Unificato Impresa (persona giuridica) · P.IVA: ${piva} · Presente in ${fmtInt(s.ents || (nSup ? nSup.deg : 0))} enti pubblici`;

    const badges = [
      `<span class="badge b-slate">${fmtInt(s.cnt)} contratti ANAC · ${fmtEur(s.eur)}</span>`,
      nSup && nSup.depPct >= 75 ? `<span class="badge b-amber">Mono-Ente (${nSup.depPct.toFixed(0)}%)</span>` : '',
      euHit ? `<span class="badge b-teal">Doppio Flusso UE: ${fmtEur(euHit.euEur)}</span>` : '',
      wrHit ? `<span class="badge b-red">Vittorie OCSE: ${wrHit.wr}% (${wrHit.rat}&times; atteso)</span>` : '',
      (covHits.length || rotHits.length) ? `<span class="badge b-amber">Screen OCSE: ${covHits.length} asimm. / ${rotHits.length} rotaz.</span>` : '',
      partHit ? `<span class="badge b-purple">Partecipata Pubblica MEF</span>` : '',
      donHit ? `<span class="badge b-navy" style="background:#dbeafe;color:#1d4ed8;">Donatore Partiti: ${fmtEur(donHit.donEur)}</span>` : '',
      lobbyHit ? `<span class="badge b-teal">Lobby Camera</span>` : '',
      agcmHit ? `<span class="badge b-red">Sanzionata AGCM: ${fmtEur(agcmHit.totSanzEur)}</span>` : '',
      osHit ? `<span class="badge b-red">OpenSanctions / EDES: ${escHtml(osHit.dataset.slice(0, 32))}</span>` : '',
      ldbHits.length ? `<span class="badge b-amber">Legge di Bilancio (${ldbHits.length})</span>` : '',
      pacHit ? `<span class="badge b-teal">FEASR / PAC: ${fmtEur(pacHit.finEur)}</span>` : ''
    ].filter(Boolean).join(' ');
    document.getElementById('dr-badges').innerHTML = badges;

    document.getElementById('dr-ext-links').innerHTML = `
      <a class="ext-link" href="https://dati.anticorruzione.it/opendata" target="_blank" rel="noopener">Portale Open Data ANAC &nearr;</a>
      <a class="ext-link" href="https://www.registroimprese.it/" target="_blank" rel="noopener" title="Cerca P.IVA ${escHtml(piva)} sul Registro Imprese ufficiale">Registro Imprese &nearr;</a>
      <a class="ext-link" href="https://www.inipec.gov.it/cerca-pec" target="_blank" rel="noopener" title="Cerca PEC aziendale su INI-PEC (MIMIT)">INI-PEC &nearr;</a>
      <a class="ext-link" href="https://banchedati.corteconti.it/" target="_blank" rel="noopener" title="Cerca eventuali sentenze di danno erariale su Corte dei Conti">Corte dei Conti &nearr;</a>
      <button type="button" class="btn btn-outline btn-sm" id="dr-btn-copy-piva" style="padding:2px 8px;font-size:11px;">Copia P.IVA</button>
      ${window.ALERTS_CENTER ? (() => { const wOn = window.ALERTS_CENTER.isWatched(s.n.split(' ')[0]); return `<button type="button" class="btn btn-outline btn-sm" id="dr-btn-watch-sup" style="padding:2px 8px;font-size:11px;border-color:#d97706;color:${wOn ? '#fff' : '#92400e'};background:${wOn ? '#d97706' : '#fffbeb'};font-weight:700;">${wOn ? '★ Alert Attivo' : '☆ Segui Alert'}</button>`; })() : ''}
      ${nSup ? `<button type="button" class="btn btn-outline btn-sm" id="dr-btn-open-net" style="padding:2px 8px;font-size:11px;border-color:#0284c7;color:#0284c7;font-weight:700;">Esplora nel Grafo Relazioni &rarr;</button>` : ''}
    `;

    const entsHtml = s.topE && s.topE.length ? `<table class="bench-tbl">
      <thead><tr><th>Ente pubblico committente</th><th>Tipologia / Regione</th><th class="num">Contratti</th><th class="num">Importo</th></tr></thead>
      <tbody>${s.topE.map(x => `<tr><td><strong>${escHtml(x[1])}</strong><br/><span style="font-size:10.5px;color:var(--subtle);">CF ${escHtml(x[0])}</span></td><td>${escHtml(x[2])}<br/><span style="font-size:10.5px;color:var(--subtle);">${escHtml(x[3])}</span></td><td class="num">${x[4]}</td><td class="num"><strong>${fmtEur(x[5])}</strong></td></tr>`).join('')}</tbody>
    </table>` : '<div class="empty-state">Nessun ente committente dettagliato nei top ANAC.</div>';

    const crossBlocks = [];
    if (euHit) {
      crossBlocks.push(`<div class="diag-card ok" style="grid-column:span 2; background:#f0f9ff; border-color:#bae6fd;">
        <div class="diag-title">Doppio Flusso Pubblico — Fondi Europei OpenCoesione (2014–2027)</div>
        <div class="diag-val" style="color:#0284c7;">${fmtEur(euHit.euEur)} su ${fmtInt(euHit.nEu)} progetti UE (${escHtml(euHit.fnd)})</div>
        <div class="diag-sub">Flusso pubblico combinato (Fondi UE + Appalti ANAC): <strong>${fmtEur(euHit.totFlow)}</strong>${euHit.cup ? ` · <a href="https://opencup.gov.it/portale/web/opencup/home/progetto/-/cup/${encodeURIComponent(euHit.cup)}" target="_blank" rel="noopener">CUP ${escHtml(euHit.cup)} &nearr;</a>` : ''}</div>
      </div>`);
    }
    if (wrHit || covHits.length || rotHits.length) {
      const lines = [];
      if (wrHit) lines.push(`<strong>Tasso vittoria competitivo:</strong> ${wrHit.wins}/${wrHit.bids} gare (${wrHit.wr}% reale vs ${wrHit.exp}% atteso 1/k = <strong>${wrHit.rat}&times;</strong>, ribasso medio ${wrHit.rib != null ? wrHit.rib + '%' : 'n/d'}).`);
      if (covHits.length) lines.push(`<strong>Coppie asimmetriche (Cover):</strong> ${covHits.length} rilevazioni (es. ${escHtml(covHits[0].sa)}: ${covHits[0].wW}/${covHits[0].co}).`);
      if (rotHits.length) lines.push(`<strong>Rotazione concorrenti:</strong> ${rotHits.length} rilevazioni (es. ${escHtml(rotHits[0].sa)}: ${rotHits[0].aW}+${rotHits[0].bW}/${rotHits[0].co}).`);
      crossBlocks.push(`<div class="diag-card alert" style="grid-column:span 2;">
        <div class="diag-title">Screen Concorrenza OCSE / AGCM (ANAC Partecipanti)</div>
        <div class="diag-sub" style="color:#1e293b; line-height:1.5;">${lines.join('<br/>')}</div>
      </div>`);
    }
    if (partHit) {
      crossBlocks.push(`<div class="diag-card" style="grid-column:span 2; background:#faf5ff; border-color:#e9d5ff;">
        <div class="diag-title">Partecipazione Pubblica rilevata nel Censimento MEF Tesoro 2023</div>
        <div class="diag-val" style="color:#7c3aed;">${escHtml(partHit.topS || 'Ente pubblico socio')} (${fmtInt(partHit.soci || 1)} soci PA)</div>
        <div class="diag-sub">Risultato 2023: <strong>${partHit.r23 != null ? fmtEur(partHit.r23) : 'n/d'}</strong> · Addetti/Amm.: ${partHit.add ?? '—'}/${partHit.amm ?? '—'}</div>
      </div>`);
    }
    if (donHit || lobbyHit || agcmHit || osHit || ldbHits.length || regHit || pacHit || c5Hit) {
      const pLines = [];
      if (osHit) pLines.push(`<strong style="color:#991b1b;">OpenSanctions / Esclusione Internazionale (${escHtml(osHit.dataset)}):</strong> ${escHtml(osHit.sanctions || osHit.list)} · <a href="${escHtml(osHit.url)}" target="_blank" rel="noopener">Scheda OpenSanctions ↗</a>.`);
      if (donHit) pLines.push(`<strong>Donazioni Partiti (L. 3/2019, 2021–26):</strong> ${fmtEur(donHit.donEur)} (${fmtInt(donHit.donCnt || 1)} vers.) a ${(donHit.families || []).map(f => `${escHtml(f[0])} (${fmtEur(f[1])})`).join(', ')}.`);
      if (lobbyHit) pLines.push(`<strong>Registro Lobbying Camera:</strong> soggetto registrato (${escHtml(lobbyHit.ruolo || lobbyHit.cat || 'Rappresentante di interessi')}).`);
      if (agcmHit) pLines.push(`<strong>Sanzioni Antitrust AGCM:</strong> ${fmtEur(agcmHit.totSanzEur)} su ${agcmHit.casesCnt} procedimenti (${escHtml((agcmHit.casesRif || []).join(', '))}).`);
      if (ldbHits.length) pLines.push(`<strong>Leggi di Bilancio (2019–26):</strong> ${ldbHits.length} stanziamenti diretti (${ldbHits.map(x => `L. ${escHtml(x.law)} c.${x.c}: ${fmtEur(x.eur)}`).join('; ')}).`);
      if (regHit) pLines.push(`<strong>Sovvenzioni Regionali Art. 26–27:</strong> ${escHtml(regHit.reg)} · ${fmtEur(regHit.eur)} (${fmtInt(regHit.cnt || 1)} atti).`);
      if (pacHit) pLines.push(`<strong>Fondi Agricoli UE FEASR / PSR:</strong> ${fmtEur(pacHit.finEur)} su ${fmtInt(pacHit.cnt)} progetti (${escHtml(pacHit.reg)}).`);
      if (c5Hit) pLines.push(`<strong>5×1000 Nazionale AdE:</strong> ${fmtEur(c5Hit.eur5 || c5Hit.eur)} (${fmtInt(c5Hit.scelte || 0)} firme).`);
      crossBlocks.push(`<div class="diag-card" style="grid-column:span 2; background:#fff7ed; border-color:#fed7aa;">
        <div class="diag-title" style="color:#9a3412;">Incroci Trasversali — Politica, Sussidi, 5×1000 &amp; Antitrust AGCM</div>
        <div class="diag-sub" style="color:#1e293b; line-height:1.55;">${pLines.join('<br/>')}</div>
      </div>`);
    }

    document.getElementById('dr-body').innerHTML = `
      <div class="section-intro" style="margin-bottom:0;">
        <strong>Dossier Unificato Impresa (solo persona giuridica P.IVA · GDPR 0 CF):</strong> incrocia automaticamente gli archivi <strong>ANAC BDNCP</strong>, il <strong>Grafo Relazioni</strong>, gli <strong>Screen OCSE su Partecipanti</strong>, i <strong>Fondi UE OpenCoesione</strong> e il <strong>Censimento Partecipate MEF</strong>. <em>Tutti gli indicatori sono statistiche descrittive su Open Data ufficiali e non costituiscono giudizi di responsabilità.</em>
      </div>
      <div class="diag-grid">
        <div class="diag-card"><div class="diag-title">Totale appalti ANAC (&ge; € 5k)</div><div class="diag-val">${fmtEur(s.eur)}</div><div class="diag-sub">${fmtInt(s.cnt)} contratti in ${fmtInt(s.ents)} enti pubblici</div></div>
        <div class="diag-card"><div class="diag-title">Quota affidamenti diretti / negoziati</div><div class="diag-val">${s.dPct}% (${fmtEur(s.dEur)})</div><div class="diag-sub">${nSup ? `Concentrazione 1° ente nel grafo: <strong>${nSup.depPct.toFixed(0)}%</strong>` : 'Esclusi Accordi Quadro e Consip'}</div></div>
        <div class="diag-card"><div class="diag-title">Gare competitive con 1 offerente</div><div class="diag-val">${fmtInt(s.sbC)} gare · ${fmtEur(s.sbE)}</div><div class="diag-sub">Procedure competitive &ge; € 40k</div></div>
        <div class="diag-card"><div class="diag-title">Somma urgenza &amp; Varianti</div><div class="diag-val">Urgenza: ${fmtEur(s.uE)}</div><div class="diag-sub">CIG con varianti registrate: <strong>${fmtInt(s.vC)}</strong></div></div>
        ${crossBlocks.join('')}
      </div>
      <div>
        <div class="card-title" style="margin-bottom:6px;">Principali enti pubblici committenti</div>
        ${entsHtml}
      </div>
      <div style="background:#f8fafc; border:1px solid var(--border-strong); border-radius:9px; padding:11px 13px; margin-top:4px;" id="dr-ri-byok-box">
        <div class="card-title" style="margin-bottom:6px; font-size:13px; flex-wrap:wrap; gap:6px;">
          <span>Registro Imprese — Arricchimento On-Demand (BYOK · API locale)</span>
          <span class="badge b-slate">Solo uso privato · 0 dati su server</span>
        </div>
        <div style="font-size:11.5px; color:#475569; line-height:1.45; margin-bottom:8px;">
          Inserisci opzionalmente il tuo token <strong>Openapi.com Company</strong> (salvato solo nel <code>localStorage</code> del tuo browser): potrai interrogare in tempo reale sede, data di costituzione, dipendenti, fatturato o soci per la P.IVA <strong>${escHtml(piva)}</strong> pagando a consumo sul tuo wallet (oppure gratis in <em>Sandbox</em>). I risultati restano solo nella sessione locale.
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center; margin-bottom:8px;">
          <input type="password" id="ri-byok-token" placeholder="Token Bearer Openapi.com (opzionale)" style="flex:1; min-width:210px; padding:5px 8px; font-size:12px; border:1px solid var(--border-strong); border-radius:6px; background:#fff;" />
          <select id="ri-byok-env" style="padding:5px 8px; font-size:12px; border:1px solid var(--border-strong); border-radius:6px; background:#fff;">
            <option value="prod">Produzione (company.openapi.com)</option>
            <option value="sandbox">Sandbox gratis (test.company.openapi.com)</option>
          </select>
          <button type="button" class="btn btn-outline btn-sm" id="ri-byok-save">Salva chiave</button>
          <button type="button" class="btn btn-outline btn-sm" id="ri-byok-clear" style="color:var(--danger); border-color:#fecaca;">Rimuovi</button>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center;">
          <button type="button" class="btn btn-outline btn-sm" data-ri-ep="IT-start" title="Sede, stato attività, codice SDI">IT-start (~€ 0,05)</button>
          <button type="button" class="btn btn-outline btn-sm" data-ri-ep="IT-advanced" title="Data costituzione, ATECO, PEC, dipendenti, fatturato, capitale">IT-advanced (~€ 0,50–2)</button>
          <button type="button" class="btn btn-outline btn-sm" data-ri-ep="IT-shareholders" title="Elenco soci e quote">IT-shareholders (~€ 2,30)</button>
        </div>
        <div id="ri-byok-result" style="margin-top:8px;"></div>
      </div>
    `;
    const btnCopyPiva = document.getElementById('dr-btn-copy-piva');
    if (btnCopyPiva) {
      btnCopyPiva.onclick = () => {
        if (navigator.clipboard) navigator.clipboard.writeText(piva).then(() => showToast(`P.IVA ${piva} copiata negli appunti`)).catch(() => {});
        else showToast(`P.IVA: ${piva}`);
      };
    }
    const btnWatchSup = document.getElementById('dr-btn-watch-sup');
    if (btnWatchSup && window.ALERTS_CENTER) {
      const watchTerm = s.n.split(' ')[0];
      btnWatchSup.onclick = () => {
        const added = window.ALERTS_CENTER.toggleWatch(watchTerm, s.n);
        btnWatchSup.textContent = added ? '★ Alert Attivo' : '☆ Segui Alert';
        btnWatchSup.style.background = added ? '#d97706' : '#fffbeb';
        btnWatchSup.style.color = added ? '#fff' : '#92400e';
        showToast(added ? `Alert attivato per ${s.n}` : `Alert rimosso per ${s.n}`);
      };
    }
    wireRiByokPanel(piva, s);
    const btnNet = document.getElementById('dr-btn-open-net');
    if (btnNet) {
      btnNet.onclick = () => {
        closeDrawer();
        switchTab('appalti');
        state.anacSubView = 'network';
        state.netFocusType = 'sup';
        state.netFocusCf = piva;
        if (typeof window.syncAnacMacroGroup === 'function') window.syncAnacMacroGroup('forensic');
        renderAppaltiTab();
      };
    }
    document.getElementById('drawer-backdrop').classList.add('open');
  }

  function wireRiByokPanel(piva, supObj) {
    const tokEl = document.getElementById('ri-byok-token');
    const envEl = document.getElementById('ri-byok-env');
    const resEl = document.getElementById('ri-byok-result');
    if (!tokEl || !envEl || !resEl) return;

    const savedTok = loadLocalJson('obc_openapi_key_v1', '') || '';
    const savedEnv = loadLocalJson('obc_openapi_env_v1', 'prod') || 'prod';
    tokEl.value = savedTok;
    envEl.value = savedEnv;

    const getCache = () => {
      try { return JSON.parse(sessionStorage.getItem('obc_ri_cache_v1') || '{}'); } catch { return {}; }
    };
    const setCache = (k, val) => {
      try {
        const c = getCache();
        c[k] = val;
        sessionStorage.setItem('obc_ri_cache_v1', JSON.stringify(c));
      } catch {}
    };

    const renderRiPayload = (ep, raw) => {
      const rec = Array.isArray(raw?.data) ? (raw.data[0] || {}) : (raw?.data || raw || {});
      if (ep === 'IT-shareholders') {
        const list = Array.isArray(raw?.data) ? raw.data : (rec.shareholders || rec.soci || []);
        if (!Array.isArray(list) || !list.length) {
          resEl.innerHTML = `<div class="empty-state" style="padding:8px;">Nessun socio strutturato restituito da <code>${escHtml(ep)}</code>.</div>`;
          return;
        }
        const rows = list.slice(0, 20).map(sh => {
          const nm = sh.name || sh.companyName || [sh.surname, sh.firstName].filter(Boolean).join(' ') || sh.denominazione || '—';
          const pct = sh.percentShare ?? sh.percentage ?? sh.quota ?? sh.sharePercentage;
          const role = sh.role || sh.type || sh.ownershipType || 'Socio';
          return `<tr><td><strong>${escHtml(String(nm))}</strong></td><td>${escHtml(String(role))}</td><td class="num">${pct != null ? Number(pct).toFixed(2) + '%' : '—'}</td></tr>`;
        }).join('');
        resEl.innerHTML = `<div style="font-size:11.5px; color:#0f766e; font-weight:700; margin-bottom:4px;">Assetto societario (${escHtml(ep)} · solo sessione locale)</div>
          <div class="table-wrap"><table class="data-tbl" style="font-size:11.5px;"><thead><tr><th>Socio / Titolare</th><th>Tipo</th><th class="num">Quota %</th></tr></thead><tbody>${rows}</tbody></table></div>`;
        return;
      }

      const addr = rec.address?.registeredOffice || rec.registeredOffice || {};
      const addrStr = [addr.toponym, addr.streetName || addr.street, addr.streetNumber, addr.zipCode, addr.town, addr.province ? `(${addr.province})` : ''].filter(Boolean).join(' ') || 'n/d';
      const status = rec.activityStatus || rec.status || 'n/d';
      const legalForm = rec.detailedLegalForm?.description || rec.legalForm?.description || rec.legalForm || 'n/d';
      const pec = rec.pec || rec.digitalDomicile || 'n/d';
      const atecoObj = rec.atecoClassification?.ateco || rec.ateco || {};
      const ateco = atecoObj.code ? `${atecoObj.code} — ${atecoObj.description || ''}` : 'n/d';
      const startDt = rec.registrationDate || rec.startDate || rec.activityStartDate || (rec.creationTimestamp ? new Date(rec.creationTimestamp * 1000).toISOString().slice(0, 10) : null);
      const bal = Array.isArray(rec.balanceSheets?.last) ? rec.balanceSheets.last[0] : (rec.balanceSheets?.last || rec.balanceSheets || {});
      const rev = bal?.turnover ?? bal?.revenue ?? rec.turnover ?? rec.revenue ?? null;
      const emp = bal?.employees ?? rec.employees ?? rec.numberOfEmployees ?? null;
      const cap = rec.shareCapital ?? bal?.shareCapital ?? null;
      const prof = bal?.netProfit ?? bal?.profit ?? rec.profit ?? null;

      const flags = [];
      if (status && /LIQUID|CESSAT|FALL|INATTIV|SCIOGL/i.test(String(status))) {
        flags.push(`<span class="badge b-red">Stato anomalo: ${escHtml(String(status))}</span>`);
      }
      if (startDt && /^\d{4}/.test(String(startDt))) {
        const yrs = (new Date().getFullYear()) - Number(String(startDt).slice(0, 4));
        if (yrs >= 0 && yrs <= 3) flags.push(`<span class="badge b-amber">Impresa neocostituita (${escHtml(String(startDt))})</span>`);
      }
      if (emp != null && Number(emp) <= 2 && (supObj?.eur || 0) >= 500000) {
        flags.push(`<span class="badge b-red">Micro-organico (${emp} dip.) vs ${fmtEur(supObj.eur)} ANAC</span>`);
      }
      if (rev != null && Number(rev) > 0 && (supObj?.eur || 0) > Number(rev) * 1.5) {
        flags.push(`<span class="badge b-amber">Appalti ANAC &gt; 1,5&times; fatturato dichiarato</span>`);
      }

      resEl.innerHTML = `
        <div style="background:#fff; border:1px solid var(--border); border-radius:7px; padding:9px 11px; font-size:11.5px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:4px; margin-bottom:6px;">
            <strong style="color:var(--navy-900);">${escHtml(rec.companyName || supObj?.n || piva)} (${escHtml(ep)})</strong>
            <div style="display:flex; gap:4px; flex-wrap:wrap;">${flags.join(' ') || '<span class="badge b-green">Nessun alert camerale immediato</span>'}</div>
          </div>
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:6px; color:#334155;">
            <div><strong>Stato:</strong> ${escHtml(String(status))}</div>
            <div><strong>Forma:</strong> ${escHtml(String(legalForm))}</div>
            <div><strong>Costituzione/Reg.:</strong> ${escHtml(String(startDt || 'n/d'))}</div>
            <div><strong>PEC:</strong> ${escHtml(String(pec))}</div>
            <div style="grid-column:span 2;"><strong>Sede legale:</strong> ${escHtml(addrStr)}</div>
            <div style="grid-column:span 2;"><strong>ATECO:</strong> ${escHtml(ateco)}</div>
            ${rev != null ? `<div><strong>Fatturato:</strong> ${fmtEur(Number(rev))}</div>` : ''}
            ${prof != null ? `<div><strong>Utile:</strong> ${fmtEur(Number(prof))}</div>` : ''}
            ${emp != null ? `<div><strong>Dipendenti:</strong> ${fmtInt(Number(emp))}</div>` : ''}
            ${cap != null ? `<div><strong>Capitale soc.:</strong> ${fmtEur(Number(cap))}</div>` : ''}
          </div>
        </div>`;
    };

    const cNow = getCache();
    for (const ep of ['IT-advanced', 'IT-start', 'IT-shareholders']) {
      if (cNow[`${savedEnv}:${ep}:${piva}`]) {
        renderRiPayload(ep, cNow[`${savedEnv}:${ep}:${piva}`]);
        break;
      }
    }

    document.getElementById('ri-byok-save').onclick = () => {
      saveLocalJson('obc_openapi_key_v1', tokEl.value.trim());
      saveLocalJson('obc_openapi_env_v1', envEl.value);
      showToast('Chiave API salvata solo nel tuo browser (localStorage).');
    };
    document.getElementById('ri-byok-clear').onclick = () => {
      tokEl.value = '';
      saveLocalJson('obc_openapi_key_v1', '');
      resEl.innerHTML = '';
      showToast('Chiave API rimossa dal browser.');
    };

    document.querySelectorAll('#dr-ri-byok-box [data-ri-ep]').forEach(btn => {
      btn.onclick = async () => {
        const ep = btn.dataset.riEp;
        const tok = tokEl.value.trim();
        const env = envEl.value;
        if (!tok) {
          resEl.innerHTML = `<div style="color:var(--danger); font-size:11.5px;">Inserisci prima un token Bearer di <strong>Openapi.com</strong> (oppure usa lo script locale <code>tools/audit_registro_imprese_privato.py</code>).</div>`;
          return;
        }
        saveLocalJson('obc_openapi_key_v1', tok);
        saveLocalJson('obc_openapi_env_v1', env);
        const cacheKey = `${env}:${ep}:${piva}`;
        const cached = getCache()[cacheKey];
        if (cached) {
          renderRiPayload(ep, cached);
          showToast(`Caricato da cache di sessione (${ep} · € 0).`);
          return;
        }
        const host = env === 'sandbox' ? 'test.company.openapi.com' : 'company.openapi.com';
        resEl.innerHTML = `<div style="font-size:11.5px; color:var(--muted);">Interrogazione <code>${escHtml(host)}/${escHtml(ep)}/${escHtml(piva)}</code> in corso...</div>`;
        try {
          const resp = await fetch(`https://${host}/${ep}/${encodeURIComponent(piva)}`, {
            headers: { 'Authorization': `Bearer ${tok}`, 'Accept': 'application/json' }
          });
          if (!resp.ok) {
            const txt = await resp.text().catch(() => '');
            resEl.innerHTML = `<div style="color:var(--danger); font-size:11.5px;">Errore HTTP ${resp.status}: ${escHtml(txt.slice(0, 180) || 'verifica token, credito wallet o ambiente Sandbox/Produzione')}.</div>`;
            return;
          }
          const json = await resp.json();
          setCache(cacheKey, json);
          renderRiPayload(ep, json);
        } catch (err) {
          resEl.innerHTML = `<div style="background:#fffbeb; border:1px solid #fde68a; border-radius:6px; padding:8px 10px; font-size:11.5px; color:#92400e; line-height:1.45;">
            <strong>Chiamata bloccata dal browser (CORS o rete):</strong> <code>${escHtml(String(err?.message || err))}</code>.<br/>
            Se Openapi.com blocca le chiamate dirette dal browser, usa lo script privato da terminale (zero limiti CORS, con cache su disco):<br/>
            <code style="display:inline-block; margin-top:4px; background:#fff; padding:2px 6px; border-radius:4px; color:#0f172a;">python tools/audit_registro_imprese_privato.py --piva ${escHtml(piva)} --mode ${ep.replace('IT-', '')} --env ${escHtml(env)}</code>
          </div>`;
        }
      };
    });
  }

  function getActiveSector() {
    const list = SECTORS_DATA.sectors || [];
    return list.find(s => s.id === state.anacSectorId) || list[0] || null;
  }

  function getFilteredSectorRows(sec, subOverride) {
    if (!sec) return [];
    const sub = subOverride || state.anacSectorSub || 'cigs';
    const rg = state.anacReg;
    const q = normTxt(state.anacSearch.trim());
    const filterAndRank = (arr, getP, getS, getReg) => {
      const regOk = rg ? arr.filter(x => getReg(x) === rg) : arr;
      if (!q) return regOk;
      return regOk
        .map((item, idx) => ({ item, idx, r: textMatchRank(getP(item), q, getS(item)) }))
        .filter(x => x.r < 99)
        .sort((a, b) => a.r - b.r || a.idx - b.idx)
        .map(x => x.item);
    };
    if (sub === 'cigs') return applyAnacSort('sec_cigs', filterAndRank((sec.cigsTop || []).filter(c => inAnacRange(c.yr)), c => `${c.sa} ${c.w} ${c.ogg}`, c => `${c.cig} ${c.tag} ${c.r} ${c.t}`, c => c.r));
    if (sub === 'splits') return applyAnacSort('sec_splits', filterAndRank((sec.splits || []).filter(s => inAnacRange(s.yr)), s => `${s.sa} ${s.w}`, s => `${s.cfSa} ${s.cfW} ${s.ogg} ${s.cig} ${s.r}`, s => s.r));
    if (sub === 'ents') return applyAnacSort('sec_ents', filterAndRank(sec.ents || [], e => e.n, e => `${e.cf} ${e.t} ${e.r}`, e => e.r));
    if (sub === 'sups') {
      const regOk = rg ? (sec.sups || []).filter(s => (s.regs && s.regs.includes(rg)) || s.r === rg) : (sec.sups || []);
      const filtered = !q ? regOk : regOk
        .map((item, idx) => ({ item, idx, r: textMatchRank(item.n, q, `${item.cf} ${item.topE || ''} ${(item.regs || []).join(' ')} ${item.r || ''}`) }))
        .filter(x => x.r < 99)
        .sort((a, b) => a.r - b.r || a.idx - b.idx)
        .map(x => x.item);
      return applyAnacSort('sec_sups', filtered);
    }
    return applyAnacSort('sec_regs', filterAndRank(sec.regs || [], r => r.r, () => '', r => r.r));
  }

  function renderSectorsView(slot) {
    const list = (SECTORS_DATA.sectors || []).map(projectSectorForRange);
    if (!list.length) {
      slot.innerHTML = '<div class="empty-state">Dati dei settori tematici non disponibili.</div>';
      return;
    }
    const rawSec = getActiveSector();
    const sec = projectSectorForRange(rawSec);
    const sub = state.anacSectorSub || 'cigs';
    const rows = getFilteredSectorRows(sec);
    const rng = anacRangeLabel();

    const cardsHtml = `<div class="sector-grid">${list.map(s => `
      <div class="sector-card ${s.id === sec.id ? 'active' : ''}" data-sec-id="${escHtml(s.id)}">
        <div class="sector-card-title">${escHtml(s.name)}</div>
        <div class="sector-card-eur">${fmtEur(s.eur)}</div>
        <div class="sector-card-meta">
          <span><strong>${fmtInt(s.cigs)}</strong> CIG</span>
          <span>Senza gara: <strong>${s.dirPct}%</strong></span>
          <span>RF1: <strong style="color:${s.spCnt ? 'var(--danger)' : 'inherit'};">${fmtInt(s.spCnt)}</strong></span>
        </div>
      </div>`).join('')}</div>`;

    const subTabsHtml = `
      <div class="seg-control" id="sector-sub-ctrl" style="margin-bottom:12px;">
        <button class="seg-btn ${sub === 'cigs' ? 'active' : ''}" data-ss="cigs">Appalti &amp; Anomalie (${getFilteredSectorRows(sec, 'cigs').length})</button>
        <button class="seg-btn ${sub === 'splits' ? 'active' : ''}" data-ss="splits">Diretti ripetuti RF1 (${getFilteredSectorRows(sec, 'splits').length})</button>
        <button class="seg-btn ${sub === 'ents' ? 'active' : ''}" data-ss="ents">Principali Enti (${getFilteredSectorRows(sec, 'ents').length})</button>
        <button class="seg-btn ${sub === 'sups' ? 'active' : ''}" data-ss="sups">Imprese / Cooperative (${getFilteredSectorRows(sec, 'sups').length})</button>
        <button class="seg-btn ${sub === 'regs' ? 'active' : ''}" data-ss="regs">Per Regione (${getFilteredSectorRows(sec, 'regs').length})</button>
      </div>`;

    let tblHtml = '';
    if (!rows.length) {
      tblHtml = '<div class="empty-state">Nessun record trovato in questo settore con i filtri correnti (prova a rimuovere il filtro Regione o ricerca).</div>';
    } else if (sub === 'cigs') {
      tblHtml = `<div class="table-wrap"><table class="data-tbl">
        <thead><tr>
          ${thS('sec_cigs', 'tag', 'Segnale')}${thS('sec_cigs', 'sa', 'Ente Appaltante')}${thS('sec_cigs', 'r', 'Regione')}${thS('sec_cigs', 'w', 'Impresa / Cooperativa')}
          ${thS('sec_cigs', 'yr', 'Anno', 'num')}${thS('sec_cigs', 'imp', 'Importo', 'num')}${thS('sec_cigs', 'ogg', 'Oggetto &amp; CIG ANAC')}
        </tr></thead>
        <tbody>${rows.map(c => {
          const bCls = c.tag.includes('1-Offerente') || c.tag.includes('1 offerente') ? 'b-red' : (c.tag.includes('Urgenza') ? 'b-amber' : (c.tag.includes('soglia') ? 'b-purple' : 'b-slate'));
          return `<tr data-cid="${escHtml(c.cid || '')}">
            <td><span class="badge ${bCls}">${escHtml(c.tag)}</span></td>
            <td><strong>${escHtml(c.sa)}</strong><br/><span style="font-size:10.5px;color:var(--subtle);">${escHtml(c.t)}</span></td>
            <td>${escHtml(c.r)}</td>
            <td>${escHtml(c.w)}</td>
            <td class="num">${c.yr}</td>
            <td class="num"><strong>${fmtEur(c.imp)}</strong></td>
            <td style="max-width:280px;font-size:11.5px;">${escHtml(c.ogg)} <a href="https://dati.anticorruzione.it/superset/dashboard/dettaglio_cig/?cig=${encodeURIComponent(c.cig)}" target="_blank" rel="noopener" onclick="event.stopPropagation();" style="color:var(--navy-700);font-weight:700;">[${escHtml(c.cig)} &nearr;]</a></td>
          </tr>`;
        }).join('')}</tbody>
      </table></div>`;
    } else if (sub === 'splits') {
      tblHtml = `<div class="table-wrap"><table class="data-tbl">
        <thead><tr>
          ${thS('sec_splits', 'sa', 'Ente Pubblico')}${thS('sec_splits', 'r', 'Regione')}${thS('sec_splits', 'w', 'Impresa / Cooperativa (P.IVA)')}
          ${thS('sec_splits', 'yr', 'Anno', 'num')}${thS('sec_splits', 'ng', 'Procedure', 'num')}${thS('sec_splits', 'tot', 'Totale Sforato', 'num')}${thS('sec_splits', 'max', 'Max Singolo', 'num')}${thS('sec_splits', 'ogg', 'Oggetto &amp; CIG')}
        </tr></thead>
        <tbody>${rows.map(s => `<tr data-cid="${escHtml(s.cid || '')}">
          <td><strong>${escHtml(s.sa)}</strong><br/><span style="font-size:10.5px;color:var(--subtle);">${escHtml(s.t)}</span></td>
          <td>${escHtml(s.r)}</td>
          <td><strong>${escHtml(s.w)}</strong><br/><span style="font-size:10.5px;color:var(--subtle);">${escHtml(s.cfW)}</span></td>
          <td class="num">${s.yr}</td>
          <td class="num"><strong style="color:var(--danger);">${s.ng}×</strong>${s.near ? `<br/><span style="font-size:10px;color:var(--subtle);">${s.near}× &ge;80%</span>` : ''}${s.span >= 0 ? `<br/><span style="font-size:10px;color:var(--subtle);">in ${s.span} gg</span>` : ''}</td>
          <td class="num"><strong style="color:var(--danger);">${fmtEur(s.tot)}</strong></td>
          <td class="num">${fmtEur(s.max)}</td>
          <td style="max-width:260px;font-size:11.5px;">${escHtml(s.ogg)} <a href="https://dati.anticorruzione.it/superset/dashboard/dettaglio_cig/?cig=${encodeURIComponent(s.cig)}" target="_blank" rel="noopener" onclick="event.stopPropagation();" style="color:var(--navy-700);font-weight:700;">[${escHtml(s.cig)} &nearr;]</a></td>
        </tr>`).join('')}</tbody>
      </table></div>`;
    } else if (sub === 'ents') {
      tblHtml = `<div class="table-wrap"><table class="data-tbl">
        <thead><tr>
          ${thS('sec_ents', 'n', 'Ente Pubblico')}${thS('sec_ents', 't', 'Tipologia')}${thS('sec_ents', 'r', 'Regione')}
          ${thS('sec_ents', 'cnt', 'N° CIG nel settore', 'num')}${thS('sec_ents', 'eur', 'Spesa 2019–26', 'num')}${thS('sec_ents', 'dPct', '% Senza gara', 'num')}${thS('sec_ents', 'sbC', 'Gare 1-Offerente', 'num')}
        </tr></thead>
        <tbody>${rows.map(e => `<tr data-cid="${escHtml(e.cid || '')}">
          <td><strong>${escHtml(e.n)}</strong><br/><span style="font-size:10.5px;color:var(--subtle);">CF ${escHtml(e.cf)}</span></td>
          <td><span class="badge b-slate">${escHtml(e.t)}</span></td>
          <td>${escHtml(e.r)}</td>
          <td class="num">${fmtInt(e.cnt)}</td>
          <td class="num"><strong>${fmtEur(e.eur)}</strong></td>
          <td class="num">${e.dPct >= 60 ? `<strong style="color:var(--danger);">${e.dPct}%</strong>` : e.dPct + '%'}</td>
          <td class="num">${e.sbC ? `<strong>${e.sbC}</strong> (${e.sbP}%)` : '—'}</td>
        </tr>`).join('')}</tbody>
      </table></div>`;
    } else if (sub === 'sups') {
      tblHtml = `<div class="table-wrap"><table class="data-tbl">
        <thead><tr>
          ${thS('sec_sups', 'n', 'Impresa / Cooperativa (P.IVA)')}${thS('sec_sups', 'topE', 'Principale Ente &amp; Regioni')}${thS('sec_sups', 'cnt', 'Contratti', 'num')}${thS('sec_sups', 'ents', 'Enti', 'num')}
          ${thS('sec_sups', 'eur', 'Totale Vinto', 'num')}${thS('sec_sups', 'dPct', '% Senza gara', 'num')}${thS('sec_sups', 'sbC', 'Vinte 1-Offerente', 'num')}
        </tr></thead>
        <tbody>${rows.map(s => `<tr>
          <td><strong>${escHtml(s.n)}</strong><br/><span style="font-size:10.5px;color:var(--subtle);">${escHtml(s.cf)}</span></td>
          <td style="font-size:11.5px;"><strong>${escHtml(s.topE || '—')}</strong><br/><span style="font-size:10.5px;color:var(--subtle);">${escHtml((s.regs && s.regs.length ? s.regs.join(', ') : (s.r || '')))}</span></td>
          <td class="num">${fmtInt(s.cnt)}</td>
          <td class="num">${fmtInt(s.ents)}</td>
          <td class="num"><strong>${fmtEur(s.eur)}</strong></td>
          <td class="num">${s.dPct >= 70 ? `<strong style="color:var(--danger);">${s.dPct}%</strong>` : s.dPct + '%'}</td>
          <td class="num">${s.sbC ? `<strong style="color:var(--danger);">${fmtInt(s.sbC)}</strong>` : '—'}</td>
        </tr>`).join('')}</tbody>
      </table></div>`;
    } else {
      tblHtml = `<div class="table-wrap"><table class="data-tbl">
        <thead><tr>
          ${thS('sec_regs', 'r', 'Regione / Sezione')}${thS('sec_regs', 'cnt', 'Appalti (CIG)', 'num')}${thS('sec_regs', 'eur', 'Spesa 2019–26', 'num')}
          ${thS('sec_regs', 'dPct', '% Senza gara (escl. AQ)', 'num')}${thS('sec_regs', 'sbPct', '% Gare a 1 Offerente', 'num')}
        </tr></thead>
        <tbody>${rows.map(r => `<tr>
          <td><strong>${escHtml(r.r)}</strong></td>
          <td class="num">${fmtInt(r.cnt)}</td>
          <td class="num"><strong>${fmtEur(r.eur)}</strong></td>
          <td class="num">${r.dPct >= 50 ? `<strong style="color:var(--danger);">${r.dPct}%</strong>` : r.dPct + '%'}</td>
          <td class="num">${r.sbPct >= 50 ? `<strong style="color:var(--danger);">${r.sbPct}%</strong>` : r.sbPct + '%'}</td>
        </tr>`).join('')}</tbody>
      </table></div>`;
    }

    slot.innerHTML = `${cardsHtml}
      <div class="sector-detail-box">
        <div class="sector-detail-head">
          <div>
            <h3>${escHtml(sec.name)}</h3>
            <p>${escHtml(sec.desc)}</p>
          </div>
        </div>
        <div class="sector-kpis">
          <div class="sector-kpi"><div class="sector-kpi-l">Spesa ${rng} (&ge; € 5k)</div><div class="sector-kpi-v">${fmtEur(sec.eur)}</div><div class="sector-kpi-s">${fmtInt(sec.cigs)} appalti CIG</div></div>
          <div class="sector-kpi"><div class="sector-kpi-l">Senza gara (escl. AQ)</div><div class="sector-kpi-v" style="color:${sec.dirPct >= 30 ? 'var(--danger)' : 'var(--navy-900)'};">${sec.dirPct}%</div><div class="sector-kpi-s">${fmtEur(sec.dirEur)} (${fmtInt(sec.dirCnt)} CIG)</div></div>
          <div class="sector-kpi"><div class="sector-kpi-l">Gare 1-Offerente (RF2)</div><div class="sector-kpi-v">${fmtInt(sec.sbCnt)} <span style="font-size:12px;color:var(--subtle);">(${sec.sbPct}%)</span></div><div class="sector-kpi-s">Valore: ${fmtEur(sec.sbEur)}</div></div>
          <div class="sector-kpi"><div class="sector-kpi-l">Diretti ripetuti (RF1)</div><div class="sector-kpi-v" style="color:var(--danger);">${fmtInt(sec.spCnt)}</div><div class="sector-kpi-s">Valore sforato: ${fmtEur(sec.spEur)}</div></div>
          <div class="sector-kpi"><div class="sector-kpi-l">Somma Urgenza &amp; Varianti</div><div class="sector-kpi-v">${fmtEur(sec.urgEur)}</div><div class="sector-kpi-s">${fmtInt(sec.urgCnt)} urgenze · ${fmtInt(sec.varCnt)} varianti</div></div>
        </div>
        ${subTabsHtml}
        ${tblHtml}
      </div>`;

    slot.querySelectorAll('.sector-card[data-sec-id]').forEach(c => {
      c.onclick = () => { state.anacSectorId = c.dataset.secId; renderAppaltiTab(); };
    });
    slot.querySelectorAll('#sector-sub-ctrl .seg-btn').forEach(b => {
      b.onclick = () => { state.anacSectorSub = b.dataset.ss; renderAppaltiTab(); };
    });
    slot.querySelectorAll('tr[data-cid]').forEach(tr => {
      if (tr.dataset.cid) tr.onclick = () => openDrawerById(tr.dataset.cid);
    });
    bindAnacSortHeaders(slot);
  }

  const BUNCH_THR_PLUGIN = {
    id: 'bunchThresholdLine',
    afterDatasetsDraw(chart) {
      const thrIdx = chart.options?.plugins?.bunchThresholdLine?.index;
      const lbl = chart.options?.plugins?.bunchThresholdLine?.label || '';
      if (thrIdx == null) return;
      const xScale = chart.scales.x;
      const { top, bottom } = chart.chartArea;
      const x = xScale.getPixelForValue(thrIdx) - (xScale.getPixelForValue(1) - xScale.getPixelForValue(0)) / 2;
      const ctx = chart.ctx;
      ctx.save();
      ctx.beginPath();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = '#b91c1c';
      ctx.lineWidth = 2;
      ctx.moveTo(x, top);
      ctx.lineTo(x, bottom);
      ctx.stroke();
      ctx.setLineDash([]);
      if (lbl) {
        ctx.font = '800 10.5px system-ui, -apple-system, sans-serif';
        const tw = ctx.measureText(lbl).width + 12;
        const bx = Math.min(Math.max(x - tw / 2, chart.chartArea.left + 2), chart.chartArea.right - tw - 2);
        ctx.fillStyle = '#b91c1c';
        ctx.fillRect(bx, top + 3, tw, 18);
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(lbl, bx + tw / 2, top + 12);
      }
      ctx.restore();
    }
  };

  function getFilteredEconRows(tblKey) {
    const rg = state.anacReg;
    const q = normTxt(state.anacSearch.trim());
    const filterList = (arr, getP, getS, getReg) => {
      const rOk = rg ? (arr || []).filter(x => getReg(x) === rg) : (arr || []);
      if (!q) return rOk;
      return rOk.map((item, idx) => ({ item, idx, r: textMatchRank(getP(item), q, getS(item)) }))
        .filter(x => x.r < 99)
        .sort((a, b) => a.r - b.r || a.idx - b.idx)
        .map(x => x.item);
    };
    const b = ECON_DATA.bunching || {};
    const o = ECON_DATA.overruns || {};
    if (tblKey === 'over_ents') {
      return applyAnacSort('econ_over_ents', filterList(o.topEnts || [], e => e.n, e => `${e.cf} ${e.t} ${e.r}`, e => e.r));
    }
    if (tblKey === 'over_cases') {
      return applyAnacSort('econ_over_cases', filterList(o.topCases || [], c => `${c.sa} ${c.ogg}`, c => `${c.cig} ${c.r} ${c.t} ${c.og}`, c => c.r));
    }
    return applyAnacSort('econ_bunch', filterList(b.topEnts || [], e => e.n, e => `${e.cf} ${e.t} ${e.r}`, e => e.r));
  }

  function renderEconometricsView(slot) {
    const B = ECON_DATA.bunching || {};
    const O = ECON_DATA.overruns || {};
    if (!B.nat || !O.nat) {
      slot.innerHTML = `<div style="padding:24px; text-align:center; color:var(--muted);">Dati econometrici non ancora caricati.</div>`;
      return;
    }
    const rg = state.anacReg;
    const scope = rg || 'Tutta Italia';
    const regB = rg && B.byReg && B.byReg[rg] ? B.byReg[rg] : null;
    const regO = rg && O.byReg ? O.byReg.find(x => x.k === rg) : null;
    const m140 = regB ? regB.m140 : (B.summary?.sf140 || {});
    const m150 = regB ? regB.m150 : (B.summary?.lav150 || {});
    const oSum = regO || O.nat;

    const regime = state.anacEconRegime || 'sf140';
    const overMode = state.anacEconOverMode || 'delay';
    const tblKey = state.anacEconTbl || 'bunch';
    const bunchRows = getFilteredEconRows('bunch');
    const overEntRows = getFilteredEconRows('over_ents');
    const overCaseRows = getFilteredEconRows('over_cases');

    const regMeta = {
      sf140:  { title: `Effetto Soglia Servizi/Forn. 2023–26 (€140k) · ${scope}`, thrIdx: 12, thrLbl: 'Soglia diretta € 140k', bins: B.bins.sf140, step: 5 },
      lav150: { title: `Effetto Soglia Lavori 2020–26 (€150k) · ${scope}`, thrIdx: 12, thrLbl: 'Soglia diretta € 150k', bins: B.bins.lav150, step: 5 },
      sf40:   { title: `Esperimento 2019 — Vecchia Soglia €40k · ${scope}`, thrIdx: 10, thrLbl: 'Vecchia soglia € 40k (2019)', bins: B.bins.sf40, step: 2 }
    }[regime];

    let tblHtml = '';
    if (tblKey === 'bunch') {
      tblHtml = `<div class="table-wrap"><table class="data-tbl">
        <thead><tr>
          ${thS('econ_bunch', 'n', 'Ente Pubblico')}${thS('econ_bunch', 't', 'Tipologia')}${thS('econ_bunch', 'r', 'Regione')}
          ${thS('econ_bunch', 'below', 'Diretti appena sotto', 'num')}${thS('econ_bunch', 'above', 'Appena sopra', 'num')}
          ${thS('econ_bunch', 'ratio', 'Indice Bunching (×)', 'num')}${thS('econ_bunch', 'share', '% Fascia sotto', 'num')}${thS('econ_bunch', 'eur', 'Valore sotto soglia', 'num')}
        </tr></thead>
        <tbody>${bunchRows.slice(0, 60).map(e => `<tr>
          <td><strong>${escHtml(e.n)}</strong><br/><span style="font-size:10.5px;color:var(--subtle);">CF ${escHtml(e.cf)}</span></td>
          <td><span class="badge b-slate">${escHtml(e.t)}</span></td>
          <td>${escHtml(e.r)}</td>
          <td class="num"><strong style="color:var(--danger);">${fmtInt(e.below)}</strong></td>
          <td class="num">${fmtInt(e.above)}</td>
          <td class="num"><strong style="color:${e.ratio >= 5 ? 'var(--danger)' : (e.ratio >= 2.5 ? 'var(--warn)' : 'var(--navy-900)')};">${e.ratio.toFixed(2)}&times;</strong></td>
          <td class="num">${e.share}%</td>
          <td class="num">${fmtEur(e.eur)}</td>
        </tr>`).join('')}</tbody>
      </table></div>`;
    } else if (tblKey === 'over_ents') {
      tblHtml = `<div class="table-wrap"><table class="data-tbl">
        <thead><tr>
          ${thS('econ_over_ents', 'n', 'Ente Pubblico')}${thS('econ_over_ents', 't', 'Tipologia')}${thS('econ_over_ents', 'r', 'Regione')}
          ${thS('econ_over_ents', 'nDel', 'Chiusi', 'num')}${thS('econ_over_ents', 'latePct', '% Rit. >30gg', 'num')}${thS('econ_over_ents', 'avgDel', 'Ritardo medio', 'num')}
          ${thS('econ_over_ents', 'nSal', 'SAL', 'num')}${thS('econ_over_ents', 'avgOver', 'Sforam. medio', 'num')}${thS('econ_over_ents', 'extraEur', 'Extracosto SAL', 'num')}${thS('econ_over_ents', 'nSusp', 'Sosp.', 'num')}${thS('econ_over_ents', 'resEur', 'Riserve Coll.', 'num')}
        </tr></thead>
        <tbody>${overEntRows.slice(0, 60).map(e => `<tr>
          <td><strong>${escHtml(e.n)}</strong><br/><span style="font-size:10.5px;color:var(--subtle);">CF ${escHtml(e.cf)}</span></td>
          <td><span class="badge b-slate">${escHtml(e.t)}</span></td>
          <td>${escHtml(e.r)}</td>
          <td class="num">${fmtInt(e.nDel)}</td>
          <td class="num"><strong style="color:${e.latePct >= 50 ? 'var(--danger)' : 'var(--navy-900)'};">${e.latePct}%</strong></td>
          <td class="num">${e.avgDel > 0 ? `+${fmtInt(e.avgDel)} gg` : '—'}</td>
          <td class="num">${fmtInt(e.nSal)}</td>
          <td class="num">${e.avgOver > 0 ? `+${e.avgOver}%` : '—'}</td>
          <td class="num"><strong style="color:${e.extraEur >= 1e6 ? 'var(--danger)' : 'var(--navy-900)'};">${e.extraEur > 0 ? fmtEur(e.extraEur) : '—'}</strong></td>
          <td class="num">${fmtInt(e.nSusp)}</td>
          <td class="num">${e.resEur > 0 ? fmtEur(e.resEur) : '—'}</td>
        </tr>`).join('')}</tbody>
      </table></div>`;
    } else {
      tblHtml = `<div class="table-wrap"><table class="data-tbl">
        <thead><tr>
          ${thS('econ_over_cases', 'yr', 'Anno')}${thS('econ_over_cases', 'sa', 'Ente Appaltante')}${thS('econ_over_cases', 'r', 'Regione')}${thS('econ_over_cases', 'og', 'Tipo')}
          ${thS('econ_over_cases', 'base', 'Aggiudicaz.', 'num')}${thS('econ_over_cases', 'sal', 'Liquidato SAL', 'num')}${thS('econ_over_cases', 'overPct', 'Sforam.', 'num')}${thS('econ_over_cases', 'delay', 'Ritardo', 'num')}
          <th>Oggetto &amp; CIG ANAC</th>
        </tr></thead>
        <tbody>${overCaseRows.slice(0, 60).map(c => `<tr>
          <td><strong>${c.yr}</strong></td>
          <td><strong>${escHtml(c.sa)}</strong><br/><span style="font-size:10.5px;color:var(--subtle);">${escHtml(c.t)}</span></td>
          <td>${escHtml(c.r)}</td>
          <td><span class="badge b-slate">${escHtml(c.og)}</span></td>
          <td class="num">${fmtEur(c.base)}</td>
          <td class="num">${c.sal > 0 ? fmtEur(c.sal) : '—'}</td>
          <td class="num">${c.overPct != null && c.overPct > 0 ? `<strong style="color:${c.overPct >= 25 ? 'var(--danger)' : 'var(--warn)'};">+${c.overPct}%</strong>` : '—'}</td>
          <td class="num">${c.delay != null && c.delay > 0 ? `<strong style="color:${c.delay >= 180 ? 'var(--danger)' : 'var(--warn)'};">+${fmtInt(c.delay)} gg</strong>` : '—'}${c.susp > 0 ? `<br/><span style="font-size:10.5px;color:var(--subtle);">${c.susp} sosp.</span>` : ''}</td>
          <td style="max-width:260px;font-size:11.5px;">${escHtml(c.ogg)} <a href="https://dati.anticorruzione.it/superset/dashboard/dettaglio_cig/?cig=${encodeURIComponent(c.cig)}" target="_blank" rel="noopener" style="font-weight:700;">CIG ${escHtml(c.cig)} &nearr;</a></td>
        </tr>`).join('')}</tbody>
      </table></div>`;
    }

    slot.innerHTML = `
      <div class="kpi-grid" style="margin-bottom:14px;">
        <div class="kpi-card"><div class="kpi-label">Effetto Soglia Servizi €140k (${escHtml(scope)})</div><div class="kpi-val" style="color:var(--danger);">${m140.ratioDir || 0}&times;</div><div class="kpi-sub">${fmtInt(m140.belowDir || 0)} diretti in €125–140k vs ${fmtInt(m140.aboveAll || 0)} in €140–155k</div></div>
        <div class="kpi-card"><div class="kpi-label">Effetto Soglia Lavori €150k (${escHtml(scope)})</div><div class="kpi-val" style="color:var(--warn);">${m150.ratioDir || 0}&times;</div><div class="kpi-sub">${fmtInt(m150.belowDir || 0)} diretti in €135–150k vs ${fmtInt(m150.aboveAll || 0)} in €150–165k</div></div>
        <div class="kpi-card"><div class="kpi-label">Contratti in ritardo &gt; 30 gg</div><div class="kpi-val" style="color:var(--navy-900);">${oSum.latePct}%</div><div class="kpi-sub">Ritardo medio: +${oSum.avgDel} gg · Su ${fmtInt(oSum.nDel)} contratti chiusi</div></div>
        <div class="kpi-card"><div class="kpi-label">Sforamento costi SAL &gt; +10%</div><div class="kpi-val" style="color:var(--danger);">${oSum.over10Pct}%</div><div class="kpi-sub">Extracosto: ${fmtEur(oSum.extraEur)} (medio +${oSum.avgOver}% su ${fmtInt(oSum.nSal)} SAL)</div></div>
        <div class="kpi-card"><div class="kpi-label">Sospensioni &amp; Riserve collaudo</div><div class="kpi-val" style="color:var(--navy-700);">${fmtInt(oSum.nSusp)}</div><div class="kpi-sub">Riserve / contenziosi in collaudo: ${fmtEur(oSum.resEur)}</div></div>
      </div>

      <div class="viz-grid-2" style="margin-bottom:14px;">
        <div class="viz-card">
          <div class="viz-head">
            <div>
              <div class="viz-kicker">ANALISI ECONOMETRICA · BUNCHING (EFFETTO SOGLIA)</div>
              <div class="viz-title" id="econ-bunch-title">${escHtml(regMeta.title)}</div>
              <div class="viz-sub" id="econ-bunch-sub">Distribuzione dei contratti intorno alla soglia legale di affidamento diretto (esclusi Accordi Quadro).</div>
            </div>
            <div class="viz-actions">
              <select id="econ-bunch-regime" class="viz-mini-sel">
                <option value="sf140" ${regime === 'sf140' ? 'selected' : ''}>Servizi/Forn. 2023–26 (€140k)</option>
                <option value="lav150" ${regime === 'lav150' ? 'selected' : ''}>Lavori 2020–26 (€150k)</option>
                <option value="sf40" ${regime === 'sf40' ? 'selected' : ''}>Esperimento 2019 (€40k)</option>
              </select>
              <button type="button" class="btn-png" data-dl-chart="econBunch" title="Scarica infografica PNG">&#8595; PNG</button>
              <button type="button" class="btn-add-rep" data-rep-chart="econBunch" title="Aggiungi a un tuo Report">+ Report</button>
            </div>
          </div>
          <div class="viz-canvas-wrap" style="height:285px;"><canvas id="econ-bunch-chart"></canvas></div>
        </div>

        <div class="viz-card">
          <div class="viz-head">
            <div>
              <div class="viz-kicker">CONFRONTO TERRITORIALE · INDICE DI BUNCHING</div>
              <div class="viz-title" id="econ-bunch-reg-title">Intensità dell'Effetto Soglia per Regione (${regime === 'lav150' ? 'Lavori €150k' : 'Servizi €140k'})</div>
              <div class="viz-sub" id="econ-bunch-reg-sub">Rapporto tra affidamenti diretti appena sotto soglia e contratti nella fascia simmetrica appena sopra.</div>
            </div>
            <div class="viz-actions">
              <button type="button" class="btn-png" data-dl-chart="econBunchReg" title="Scarica infografica PNG">&#8595; PNG</button>
              <button type="button" class="btn-add-rep" data-rep-chart="econBunchReg" title="Aggiungi a un tuo Report">+ Report</button>
            </div>
          </div>
          <div class="viz-canvas-wrap" style="height:285px;"><canvas id="econ-bunch-reg-chart"></canvas></div>
        </div>
      </div>

      <div class="viz-card" style="margin-bottom:14px;">
        <div class="viz-head">
          <div>
            <div class="viz-kicker">ESECUZIONE CONTRATTI ANAC · AVVIO, FINE LAVORI, SAL &amp; COLLAUDO</div>
            <div class="viz-title" id="econ-over-title">Ritardi effettivi di ultimazione e sforamenti di costo (SAL vs Aggiudicazione)</div>
            <div class="viz-sub" id="econ-over-sub">Confronto tra data termine contrattuale e ultimazione effettiva (avvio/fine-contratto) e tra importo aggiudicato e SAL liquidati.</div>
          </div>
          <div class="viz-actions">
            <select id="econ-over-mode" class="viz-mini-sel">
              <option value="delay" ${overMode === 'delay' ? 'selected' : ''}>Ritardo medio per Regione (gg)</option>
              <option value="extra" ${overMode === 'extra' ? 'selected' : ''}>Extracosto SAL per Regione (€ M)</option>
              <option value="yearly" ${overMode === 'yearly' ? 'selected' : ''}>Andamento annuo 2019–2026</option>
            </select>
            <button type="button" class="btn-png" data-dl-chart="econOver" title="Scarica infografica PNG">&#8595; PNG</button>
            <button type="button" class="btn-add-rep" data-rep-chart="econOver" title="Aggiungi a un tuo Report">+ Report</button>
          </div>
        </div>
        <div class="viz-canvas-wrap" style="height:265px;"><canvas id="econ-over-chart"></canvas></div>
      </div>

      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
        <div class="seg-control" id="econ-tbl-ctrl">
          <button class="seg-btn ${tblKey === 'bunch' ? 'active' : ''}" data-et="bunch">Enti per Effetto Soglia (${bunchRows.length})</button>
          <button class="seg-btn ${tblKey === 'over_ents' ? 'active' : ''}" data-et="over_ents">Enti per Ritardi &amp; Sforamenti (${overEntRows.length})</button>
          <button class="seg-btn ${tblKey === 'over_cases' ? 'active' : ''}" data-et="over_cases">Singoli Contratti con Ritardo/Sforam. (${overCaseRows.length})</button>
        </div>
        <span class="card-sub">Mostrati i primi ${Math.min(60, tblKey === 'bunch' ? bunchRows.length : (tblKey === 'over_ents' ? overEntRows.length : overCaseRows.length))} record · Clicca un'intestazione per ordinare.</span>
      </div>
      ${tblHtml}
    `;

    // Bind controls
    const rSel = document.getElementById('econ-bunch-regime');
    if (rSel) rSel.onchange = () => { state.anacEconRegime = rSel.value; renderAppaltiTab(); };
    const oSel = document.getElementById('econ-over-mode');
    if (oSel) oSel.onchange = () => { state.anacEconOverMode = oSel.value; renderAppaltiTab(); };
    slot.querySelectorAll('#econ-tbl-ctrl .seg-btn').forEach(btn => {
      btn.onclick = () => { state.anacEconTbl = btn.dataset.et; renderAppaltiTab(); };
    });
    bindAnacSortHeaders(slot);

    // Chart 1: Bunching Histogram
    const hSrc = regB ? regB[regime] : B.nat[regime];
    const bCanvas = document.getElementById('econ-bunch-chart');
    if (bCanvas && hSrc) {
      if (econBunchChart) econBunchChart.destroy();
      const labels = regMeta.bins.map(v => `€${v}k`);
      econBunchChart = new Chart(bCanvas.getContext('2d'), {
        type: 'bar',
        plugins: [BUNCH_THR_PLUGIN],
        data: {
          labels,
          datasets: [
            {
              label: 'Affidamenti diretti (escl. AQ)',
              data: hSrc.dir,
              backgroundColor: hSrc.dir.map((_, i) => (i >= regMeta.thrIdx - 3 && i < regMeta.thrIdx) ? '#dc2626' : '#fb923c'),
              borderRadius: 2
            },
            {
              label: 'Gare competitive / altre',
              data: hSrc.comp,
              backgroundColor: '#1e3a8a',
              borderRadius: 2
            }
          ]
        },
        options: {
          devicePixelRatio: 3,
          animation: false, responsive: true, maintainAspectRatio: false,
          plugins: {
            bunchThresholdLine: { index: regMeta.thrIdx, label: regMeta.thrLbl },
            legend: { position: 'bottom', labels: { boxWidth: 11, font: { size: 10.5 } } },
            tooltip: {
              callbacks: {
                title: items => {
                  const i = items[0].dataIndex;
                  const v = regMeta.bins[i];
                  return `Fascia € ${v}k – € ${v + regMeta.step}k`;
                }
              }
            }
          },
          scales: {
            x: { stacked: true, grid: { display: false }, ticks: { font: { size: 9.5 }, maxRotation: 45 } },
            y: { stacked: true, beginAtZero: true, grace: '14%', grid: { color: '#f1f5f9' }, title: { display: true, text: 'N° contratti (CIG)', font: { size: 10, weight: '700' } }, ticks: { font: { size: 10 } } }
          }
        }
      });
    }

    // Chart 2: Bunching Index by Region
    const brCanvas = document.getElementById('econ-bunch-reg-chart');
    if (brCanvas && B.byReg) {
      if (econBunchRegChart) econBunchRegChart.destroy();
      const mKey = regime === 'lav150' ? 'm150' : 'm140';
      const rItems = Object.entries(B.byReg)
        .filter(([k]) => k !== 'NAZIONALE / CENTRALE')
        .map(([k, v]) => ({ reg: k, ratio: v[mKey]?.ratioDir || 0, below: v[mKey]?.belowDir || 0, above: v[mKey]?.aboveAll || 0 }))
        .sort((a, b) => b.ratio - a.ratio);
      econBunchRegChart = new Chart(brCanvas.getContext('2d'), {
        type: 'bar',
        data: {
          labels: rItems.map(x => x.reg.replace('FRIULI-VENEZIA GIULIA', 'FRIULI-VG').replace('TRENTINO-ALTO ADIGE', 'TRENTINO-AA').replace('EMILIA-ROMAGNA', 'EMILIA-ROM.')),
          datasets: [{
            label: 'Indice Bunching (×)',
            data: rItems.map(x => x.ratio),
            backgroundColor: rItems.map(x => (rg && x.reg === rg) ? '#0b1f3a' : (x.ratio >= 4 ? '#dc2626' : (x.ratio >= 2.5 ? '#ea580c' : '#0284c7'))),
            borderRadius: 3
          }]
        },
        options: {
          devicePixelRatio: 3,
          indexAxis: 'y',
          animation: false, responsive: true, maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: { callbacks: { label: c => { const it = rItems[c.dataIndex]; return `${it.ratio}× (${fmtInt(it.below)} diretti sotto vs ${fmtInt(it.above)} sopra)`; } } }
          },
          scales: {
            x: { beginAtZero: true, grid: { color: '#f1f5f9' }, ticks: { font: { size: 10 }, callback: v => v + '×' } },
            y: { grid: { display: false }, ticks: { font: { size: 9.5, weight: '600' } } }
          }
        }
      });
    }

    // Chart 3: Delays & Cost Overruns by Region or Year
    const ovCanvas = document.getElementById('econ-over-chart');
    if (ovCanvas) {
      if (econOverChart) econOverChart.destroy();
      if (overMode === 'yearly') {
        const yrs = O.byYr || [];
        econOverChart = new Chart(ovCanvas.getContext('2d'), {
          type: 'bar',
          data: {
            labels: yrs.map(x => x.k),
            datasets: [
              { label: 'Extracosto SAL (€ M)', data: yrs.map(x => +(x.extraEur / 1e6).toFixed(1)), backgroundColor: '#1e3a8a', borderRadius: 4, yAxisID: 'y' },
              { type: 'line', label: 'Ritardo medio (giorni)', data: yrs.map(x => x.avgDel), borderColor: '#dc2626', backgroundColor: '#dc2626', borderWidth: 2.5, pointRadius: 4, tension: 0.25, yAxisID: 'y1' }
            ]
          },
          options: {
            devicePixelRatio: 3,
            animation: false, responsive: true, maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom', labels: { boxWidth: 11, font: { size: 10.5 } } } },
            scales: {
              x: { grid: { display: false } },
              y: { beginAtZero: true, position: 'left', title: { display: true, text: 'Extracosto (€ M)', font: { size: 10, weight: '700' } }, grid: { color: '#f1f5f9' } },
              y1: { beginAtZero: true, position: 'right', title: { display: true, text: 'Ritardo medio (gg)', font: { size: 10, weight: '700' } }, grid: { drawOnChartArea: false } }
            }
          }
        });
      } else {
        const list = (O.byReg || []).filter(x => x.k !== 'NAZIONALE / CENTRALE').slice();
        if (overMode === 'delay') list.sort((a, b) => b.avgDel - a.avgDel);
        else list.sort((a, b) => b.extraEur - a.extraEur);
        const top = list.slice(0, 15);
        econOverChart = new Chart(ovCanvas.getContext('2d'), {
          type: 'bar',
          data: {
            labels: top.map(x => x.k.replace('FRIULI-VENEZIA GIULIA', 'FRIULI-VG').replace('TRENTINO-ALTO ADIGE', 'TRENTINO-AA').replace('EMILIA-ROMAGNA', 'EMILIA-ROM.')),
            datasets: [{
              label: overMode === 'delay' ? 'Ritardo medio ultimazione (gg)' : 'Extracosto SAL (€ M)',
              data: top.map(x => overMode === 'delay' ? x.avgDel : +(x.extraEur / 1e6).toFixed(1)),
              backgroundColor: top.map(x => (rg && x.k === rg) ? '#0b1f3a' : (overMode === 'delay' ? '#ea580c' : '#be123c')),
              borderRadius: 4
            }]
          },
          options: {
            devicePixelRatio: 3,
            indexAxis: 'y',
            animation: false, responsive: true, maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: { callbacks: { label: c => { const it = top[c.dataIndex]; return overMode === 'delay' ? `+${it.avgDel} gg medi (${it.latePct}% >30gg su ${fmtInt(it.nDel)} contratti)` : `€ ${(it.extraEur / 1e6).toFixed(1)} M (${it.over10Pct}% >+10% su ${fmtInt(it.nSal)} SAL)`; } } }
            },
            scales: {
              x: { beginAtZero: true, grid: { color: '#f1f5f9' }, ticks: { font: { size: 10 }, callback: v => overMode === 'delay' ? `+${v} gg` : `€${v}M` } },
              y: { grid: { display: false }, ticks: { font: { size: 10, weight: '600' } } }
            }
          }
        });
      }
    }
  }

  // =========================================================================
  // Relational Network Graph Engine (Enti Pubblici <-> Imprese P.IVA, GDPR-safe)
  // =========================================================================
  let _relGraphCache = null;
  let netPlottedNodes = [];

  function getRelGraph() {
    if (_relGraphCache) return _relGraphCache;
    const ents = new Map();
    const sups = new Map();
    const ensureEnt = (cf, n, t, r, eur = 0, cnt = 0, dPct = 0, top1Pct = 0) => {
      if (!cf || cf.startsWith('*')) return null;
      let e = ents.get(cf);
      if (!e) {
        e = { cf, n: n || cf, t: t || 'Ente Pubblico', r: r || 'NAZIONALE / CENTRALE', eur: eur || 0, cnt: cnt || 0, dPct: dPct || 0, top1Pct: top1Pct || 0, edges: new Map() };
        ents.set(cf, e);
      } else {
        if (eur > e.eur) e.eur = eur;
        if (cnt > e.cnt) e.cnt = cnt;
        if (top1Pct > e.top1Pct) e.top1Pct = top1Pct;
      }
      return e;
    };
    const ensureSup = (cf, n, eur = 0, cnt = 0, entsCnt = 0, dPct = 0, sbC = 0) => {
      if (!cf || cf.startsWith('*') || cf.length > 12) return null;
      let s = sups.get(cf);
      if (!s) {
        s = { cf, n: n || cf, eur: eur || 0, cnt: cnt || 0, entsCnt: entsCnt || 0, dPct: dPct || 0, sbC: sbC || 0, edges: new Map() };
        sups.set(cf, s);
      } else {
        if (eur > s.eur) s.eur = eur;
        if (cnt > s.cnt) s.cnt = cnt;
        if (entsCnt > s.entsCnt) s.entsCnt = entsCnt;
        if (dPct > s.dPct) s.dPct = dPct;
      }
      return s;
    };
    const link = (e, s, eur, cnt, pct) => {
      if (!e || !s) return;
      const prevE = e.edges.get(s.cf);
      if (!prevE || eur > prevE.eur) e.edges.set(s.cf, { cf: s.cf, n: s.n, eur: eur || 0, cnt: cnt || 1, pct: pct || 0 });
      const prevS = s.edges.get(e.cf);
      if (!prevS || eur > prevS.eur) s.edges.set(e.cf, { cf: e.cf, n: e.n, r: e.r, t: e.t, eur: eur || 0, cnt: cnt || 1 });
    };

    for (const e of (RADAR.entities || [])) {
      const en = ensureEnt(e.cf, e.n, e.t, e.r, e.eur, e.cnt, e.dPct, e.t1P || 0);
      for (const row of (e.top3 || [])) {
        const [scf, sn, cnt, eur, pct] = row;
        const snObj = ensureSup(scf, sn, eur, cnt, 1, 0, 0);
        link(en, snObj, eur, cnt, pct);
      }
      for (const row of (e.spEx || [])) {
        const [scf, sn, , , cnt, tot] = row;
        const snObj = ensureSup(scf, sn, tot, cnt, 1, 100, 0);
        link(en, snObj, tot, cnt, e.eur > 0 ? +(100 * tot / e.eur).toFixed(1) : 0);
      }
    }
    for (const s of (RADAR.suppliers || [])) {
      const snObj = ensureSup(s.cf, s.n, s.eur, s.cnt, s.ents, s.dPct, s.sbC);
      for (const row of (s.topE || [])) {
        const [ecf, enNm, et, er, cnt, eur] = row;
        const enObj = ensureEnt(ecf, enNm, et, er, eur, cnt, 0, 0);
        link(enObj, snObj, eur, cnt, 0);
      }
    }

    // Compute relational summary metrics per node
    const monoList = [];
    const bridgeList = [];
    let totalEdges = 0;
    for (const s of sups.values()) {
      const arr = [...s.edges.values()].sort((a, b) => b.eur - a.eur);
      s.edgeArr = arr;
      s.deg = arr.length;
      const sumEdgeEur = arr.reduce((acc, x) => acc + x.eur, 0);
      if (sumEdgeEur > s.eur) s.eur = sumEdgeEur;
      const top1 = arr[0] || null;
      s.top1Ent = top1 ? top1.n : '—';
      s.top1Cf = top1 ? top1.cf : '';
      s.top1Reg = top1 ? top1.r : 'NAZIONALE / CENTRALE';
      s.top1Typ = top1 ? top1.t : '';
      s.top1Eur = top1 ? top1.eur : 0;
      s.top1Cnt = top1 ? top1.cnt : 0;
      s.depPct = s.eur > 0 ? Math.min(100, +(100 * s.top1Eur / s.eur).toFixed(1)) : 0;
      const avgC = s.top1Eur / Math.max(s.top1Cnt, 1);
      s.isTypo = Boolean((avgC > 150e6 && ['Comune', 'Scuola / Istituto', 'Altro Ente Pubblico'].includes(s.top1Typ)) || (s.eur > 2e9 && (s.entsCnt || s.deg) <= 15));
      if (s.depPct >= 75 && s.eur >= 250000 && top1) monoList.push(s);
      if (s.deg >= 2) bridgeList.push(s);
    }

    const entList = [];
    for (const e of ents.values()) {
      const arr = [...e.edges.values()].sort((a, b) => b.eur - a.eur);
      e.edgeArr = arr;
      e.deg = arr.length;
      totalEdges += arr.length;
      e.sharedSups = arr.filter(x => (sups.get(x.cf)?.deg || 0) >= 2).length;
      if (e.deg > 0) entList.push(e);
    }
    monoList.sort((a, b) => b.eur - a.eur);
    bridgeList.sort((a, b) => b.deg - a.deg || b.eur - a.eur);
    entList.sort((a, b) => b.sharedSups - a.sharedSups || b.deg - a.deg || b.eur - a.eur);

    _relGraphCache = { ents, sups, monoList, bridgeList, entList, totalEdges };
    return _relGraphCache;
  }

  function getFilteredNetRows(tblKey) {
    const G = getRelGraph();
    const rg = state.anacReg;
    const q = normTxt(state.anacSearch.trim());
    const matchQ = (p, s) => !q || textMatchRank(p, q, s) < 99;
    if (tblKey === 'bridges') {
      const base = G.bridgeList.filter(s => {
        if (state.netExcludeTypos && s.isTypo) return false;
        if (rg && !s.edgeArr.some(e => e.r === rg)) return false;
        return matchQ(s.n, `${s.cf} ${s.top1Ent} ${s.top1Reg}`);
      });
      return applyAnacSort('net_bridges', base);
    }
    if (tblKey === 'ents') {
      const base = G.entList.filter(e => {
        if (rg && e.r !== rg) return false;
        return matchQ(e.n, `${e.cf} ${e.t} ${e.r}`);
      });
      return applyAnacSort('net_ents', base);
    }
    const base = G.monoList.filter(s => {
      if (state.netExcludeTypos && s.isTypo) return false;
      if (rg && s.top1Reg !== rg) return false;
      return matchQ(s.n, `${s.cf} ${s.top1Ent} ${s.top1Reg} ${s.top1Typ}`);
    });
    return applyAnacSort('net_mono', base);
  }

  function drawNetworkCanvas(canvas, focusType, focusCf) {
    const G = getRelGraph();
    const centerObj = focusType === 'sup' ? G.sups.get(focusCf) : G.ents.get(focusCf);
    if (!canvas || !centerObj) return;
    const rect = canvas.getBoundingClientRect();
    const W = Math.max(520, Math.round(rect.width || 900));
    const H = Math.max(340, Math.round(rect.height || 470));
    const dpr = 3;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // Subtle radial background
    const bg = ctx.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, Math.max(W, H) * 0.65);
    bg.addColorStop(0, '#ffffff');
    bg.addColorStop(1, '#f1f5f9');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const cx = W / 2;
    const cy = H / 2;
    const ring1 = (centerObj.edgeArr || []).slice(0, 10);
    const n1 = Math.max(ring1.length, 1);
    const rx1 = Math.min(W * 0.27, 250);
    const ry1 = Math.min(H * 0.29, 140);
    const rx2 = Math.min(W * 0.44, 420);
    const ry2 = Math.min(H * 0.43, 205);

    const nodes = [{ x: cx, y: cy, r: 26, type: focusType, cf: centerObj.cf, data: centerObj, ring: 0 }];
    const edgesToDraw = [];
    const seenRing2 = new Set([centerObj.cf]);

    ring1.forEach((ed, idx) => {
      const ang = -Math.PI / 2 + (2 * Math.PI * idx) / n1;
      const x1 = cx + Math.cos(ang) * rx1;
      const y1 = cy + Math.sin(ang) * ry1;
      const n1Type = focusType === 'ent' ? 'sup' : 'ent';
      const n1Data = n1Type === 'sup' ? G.sups.get(ed.cf) : G.ents.get(ed.cf);
      const r1 = Math.max(13, Math.min(20, 11 + Math.log10(Math.max(ed.eur, 1e4) / 1e4) * 2.2));
      nodes.push({ x: x1, y: y1, r: r1, type: n1Type, cf: ed.cf, data: n1Data || ed, ring: 1, edgeEur: ed.eur, edgeCnt: ed.cnt });
      edgesToDraw.push({ x1: cx, y1: cy, x2: x1, y2: y1, eur: ed.eur, primary: true });

      // Ring 2: up to 2 secondary connections per Ring-1 node (max 14 total)
      if (n1Data && n1Data.edgeArr && nodes.length < 25) {
        const secs = n1Data.edgeArr.filter(x => !seenRing2.has(x.cf)).slice(0, n1 <= 6 ? 2 : 1);
        secs.forEach((sec, si) => {
          seenRing2.add(sec.cf);
          const spread = secs.length === 2 ? (si === 0 ? -0.17 : 0.17) : 0;
          const a2 = ang + spread;
          const x2 = cx + Math.cos(a2) * rx2;
          const y2 = cy + Math.sin(a2) * ry2;
          const n2Type = n1Type === 'sup' ? 'ent' : 'sup';
          const n2Data = n2Type === 'sup' ? G.sups.get(sec.cf) : G.ents.get(sec.cf);
          nodes.push({ x: x2, y: y2, r: 9.5, type: n2Type, cf: sec.cf, data: n2Data || sec, ring: 2, edgeEur: sec.eur, edgeCnt: sec.cnt });
          edgesToDraw.push({ x1, y1, x2, y2, eur: sec.eur, primary: false });
        });
      }
    });

    // Draw edges
    for (const e of edgesToDraw) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(e.x1, e.y1);
      ctx.lineTo(e.x2, e.y2);
      if (e.primary) {
        ctx.strokeStyle = 'rgba(30, 58, 138, 0.36)';
        ctx.lineWidth = Math.max(1.6, Math.min(5.5, 1.2 + Math.log10(Math.max(e.eur, 1e4) / 1e4) * 0.9));
      } else {
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = 'rgba(100, 116, 139, 0.35)';
        ctx.lineWidth = 1.2;
      }
      ctx.stroke();
      // Edge EUR pill on primary links (positioned at 60% from center so it never touches center label)
      if (e.primary && e.eur > 0) {
        const mx = e.x1 + (e.x2 - e.x1) * 0.60;
        const my = e.y1 + (e.y2 - e.y1) * 0.60;
        const lbl = fmtEur(e.eur);
        ctx.font = '700 9.5px system-ui, -apple-system, sans-serif';
        const tw = ctx.measureText(lbl).width + 8;
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        roundRectPath(ctx, mx - tw / 2, my - 8, tw, 15, 4);
        ctx.fill();
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 0.8;
        ctx.stroke();
        ctx.fillStyle = '#0f172a';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(lbl, mx, my);
      }
      ctx.restore();
    }

    // Draw nodes + crisp white-halo labels (draw Ring 2 -> Ring 1 -> Center last so center stays on top)
    for (const n of nodes.slice().sort((a, b) => b.ring - a.ring)) {
      let fill = '#1d4ed8';
      if (n.ring === 0) fill = n.type === 'ent' ? '#0b1f3a' : '#0f766e';
      else if (n.type === 'sup') {
        const dep = n.data?.depPct || 0;
        const deg = n.data?.deg || 0;
        fill = dep >= 80 ? '#dc2626' : (deg >= 3 ? '#d97706' : '#0d9488');
      } else {
        fill = n.ring === 2 ? '#64748b' : '#1d4ed8';
      }

      ctx.save();
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.lineWidth = n.ring === 0 ? 3.5 : 2;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();

      // Inner glyph (E = Ente, I = Impresa)
      ctx.fillStyle = '#ffffff';
      ctx.font = n.ring === 0 ? '800 12px system-ui, sans-serif' : (n.ring === 1 ? '800 9.5px system-ui, sans-serif' : '700 8px system-ui, sans-serif');
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(n.type === 'ent' ? 'PA' : 'P.IVA', n.x, n.y);

      // Node label with white halo
      const rawNm = (n.data?.n || n.cf || '').trim();
      const shortNm = rawNm.length > (n.ring === 0 ? 34 : 22) ? rawNm.slice(0, n.ring === 0 ? 33 : 21) + '…' : rawNm;
      ctx.font = n.ring === 0 ? '800 11.5px system-ui, sans-serif' : (n.ring === 1 ? '700 10px system-ui, sans-serif' : '600 9px system-ui, sans-serif');
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      const ly = Math.min(H - 16, n.y + n.r + 4);
      ctx.lineJoin = 'round';
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = 'rgba(255,255,255,0.95)';
      ctx.strokeText(shortNm, n.x, ly);
      ctx.fillStyle = n.ring === 0 ? '#0b1f3a' : (n.ring === 2 ? '#475569' : '#0f172a');
      ctx.fillText(shortNm, n.x, ly);
      ctx.restore();
    }

    netPlottedNodes = nodes;
  }

  function renderNetworkView(slot) {
    const G = getRelGraph();
    const rg = state.anacReg;
    const scope = rg || 'Tutta Italia';

    // Pick a smart default focus node if unset or outside current region
    let focusType = state.netFocusType || 'ent';
    let focusCf = state.netFocusCf;
    const curObj = focusType === 'sup' ? G.sups.get(focusCf) : G.ents.get(focusCf);
    if (!curObj || (rg && focusType === 'ent' && curObj.r !== rg)) {
      const cand = G.entList.find(e => (!rg || e.r === rg) && e.deg >= 2) || G.entList[0];
      if (cand) {
        state.netFocusType = 'ent';
        state.netFocusCf = cand.cf;
        focusType = 'ent';
        focusCf = cand.cf;
      }
    }
    const focusObj = focusType === 'sup' ? G.sups.get(focusCf) : G.ents.get(focusCf);

    const monoRows = getFilteredNetRows('mono');
    const bridgeRows = getFilteredNetRows('bridges');
    const entRows = getFilteredNetRows('ents');
    const tblKey = state.netTbl || 'mono';

    const regEntCnt = rg ? G.entList.filter(e => e.r === rg).length : G.entList.length;
    const regBridgeCnt = bridgeRows.length;
    const regMonoCnt = monoRows.filter(s => s.depPct >= 80).length;

    let tblHtml = '';
    if (tblKey === 'mono') {
      tblHtml = `<div class="table-wrap"><table class="data-tbl">
        <thead><tr>
          ${thS('net_mono', 'n', 'Operatore Economico (P.IVA)')}${thS('net_mono', 'top1Ent', 'Principale Ente Committente')}${thS('net_mono', 'top1Reg', 'Regione')}
          ${thS('net_mono', 'eur', 'Volume Totale', 'num')}${thS('net_mono', 'depPct', '% su 1° Ente', 'num')}${thS('net_mono', 'entsCnt', 'Enti serviti', 'num')}${thS('net_mono', 'dPct', '% Senza gara', 'num')}
          <th>Grafo</th>
        </tr></thead>
        <tbody>${monoRows.slice(0, 60).map(s => `<tr>
          <td><strong>${escHtml(s.n)}</strong><br/><span style="font-size:10.5px;color:var(--subtle);">P.IVA ${escHtml(s.cf)}</span></td>
          <td><strong>${escHtml(s.top1Ent)}</strong><br/><span style="font-size:10.5px;color:var(--subtle);">${escHtml(s.top1Typ)} · ${fmtEur(s.top1Eur)} (${s.top1Cnt} CIG)</span></td>
          <td>${escHtml(s.top1Reg)}</td>
          <td class="num"><strong>${fmtEur(s.eur)}</strong></td>
          <td class="num"><strong style="color:${s.depPct >= 90 ? 'var(--danger)' : 'var(--warn)'};">${s.depPct}%</strong></td>
          <td class="num">${fmtInt(s.entsCnt || s.deg)}</td>
          <td class="num">${s.dPct}%</td>
          <td><button type="button" class="net-pivot-btn" data-pivot-type="sup" data-pivot-cf="${escHtml(s.cf)}">Apri Grafo &rarr;</button></td>
        </tr>`).join('')}</tbody>
      </table></div>`;
    } else if (tblKey === 'bridges') {
      tblHtml = `<div class="table-wrap"><table class="data-tbl">
        <thead><tr>
          ${thS('net_bridges', 'n', 'Fornitore Ponte (P.IVA)')}${thS('net_bridges', 'deg', 'Enti collegati', 'num')}${thS('net_bridges', 'eur', 'Volume Totale', 'num')}
          ${thS('net_bridges', 'top1Ent', '1° Ente Committente')}${thS('net_bridges', 'depPct', '% su 1° Ente', 'num')}${thS('net_bridges', 'dPct', '% Senza gara', 'num')}
          <th>Grafo</th>
        </tr></thead>
        <tbody>${bridgeRows.slice(0, 60).map(s => `<tr>
          <td><strong>${escHtml(s.n)}</strong><br/><span style="font-size:10.5px;color:var(--subtle);">P.IVA ${escHtml(s.cf)}</span></td>
          <td class="num"><strong style="color:#0369a1;">${fmtInt(s.deg)}</strong> <span style="font-size:10.5px;color:var(--subtle);">(${fmtInt(s.entsCnt || s.deg)} tot.)</span></td>
          <td class="num"><strong>${fmtEur(s.eur)}</strong></td>
          <td>${escHtml(s.top1Ent)} <span style="font-size:10.5px;color:var(--subtle);">(${escHtml(s.top1Reg)})</span></td>
          <td class="num">${s.depPct}%</td>
          <td class="num">${s.dPct}%</td>
          <td><button type="button" class="net-pivot-btn" data-pivot-type="sup" data-pivot-cf="${escHtml(s.cf)}">Apri Grafo &rarr;</button></td>
        </tr>`).join('')}</tbody>
      </table></div>`;
    } else {
      tblHtml = `<div class="table-wrap"><table class="data-tbl">
        <thead><tr>
          ${thS('net_ents', 'n', 'Ente Pubblico')}${thS('net_ents', 't', 'Tipologia')}${thS('net_ents', 'r', 'Regione')}
          ${thS('net_ents', 'deg', 'Fornitori nel grafo', 'num')}${thS('net_ents', 'sharedSups', 'Fornitori ponte', 'num')}${thS('net_ents', 'top1Pct', 'Concentr. 1° forn.', 'num')}${thS('net_ents', 'eur', 'Volume Appalti', 'num')}
          <th>Grafo</th>
        </tr></thead>
        <tbody>${entRows.slice(0, 60).map(e => `<tr>
          <td><strong>${escHtml(e.n)}</strong><br/><span style="font-size:10.5px;color:var(--subtle);">CF ${escHtml(e.cf)}</span></td>
          <td><span class="badge b-slate">${escHtml(e.t)}</span></td>
          <td>${escHtml(e.r)}</td>
          <td class="num"><strong>${fmtInt(e.deg)}</strong></td>
          <td class="num"><strong style="color:#0369a1;">${fmtInt(e.sharedSups)}</strong></td>
          <td class="num">${e.top1Pct ? `<strong style="color:${e.top1Pct >= 45 ? 'var(--danger)' : 'var(--navy-900)'};">${e.top1Pct}%</strong>` : '—'}</td>
          <td class="num">${fmtEur(e.eur)}</td>
          <td><button type="button" class="net-pivot-btn" data-pivot-type="ent" data-pivot-cf="${escHtml(e.cf)}">Apri Grafo &rarr;</button></td>
        </tr>`).join('')}</tbody>
      </table></div>`;
    }

    const focusTitle = focusObj
      ? `${focusType === 'ent' ? 'Ente Pubblico' : 'Operatore P.IVA'}: ${focusObj.n}`
      : 'Grafo Relazionale Enti ↔ Imprese';
    const focusSub = focusObj
      ? (focusType === 'ent'
          ? `${focusObj.t} · ${focusObj.r} · ${focusObj.deg} fornitori principali nel grafo · Clicca qualsiasi nodo per ruotare il grafo.`
          : `P.IVA ${focusObj.cf} · ${fmtEur(focusObj.eur)} · Dipendenza 1° ente: ${focusObj.depPct}% · Clicca qualsiasi ente per esplorarne i fornitori.`)
      : '';

    slot.innerHTML = `
      <div class="kpi-grid" style="margin-bottom:14px;">
        <div class="kpi-card"><div class="kpi-label">Enti Pubblici nel Grafo (${escHtml(scope)})</div><div class="kpi-val" style="color:var(--navy-900);">${fmtInt(regEntCnt)}</div><div class="kpi-sub">Collegati a ${fmtInt(G.sups.size)} persone giuridiche (P.IVA)</div></div>
        <div class="kpi-card"><div class="kpi-label">Legami Ente &harr; Impresa</div><div class="kpi-val" style="color:#0284c7;">${fmtInt(G.totalEdges)}</div><div class="kpi-sub">Solo società / cooperative (0 CF persone fisiche)</div></div>
        <div class="kpi-card"><div class="kpi-label">Fornitori "Ponte" Multi-Ente</div><div class="kpi-val" style="color:#d97706;">${fmtInt(regBridgeCnt)}</div><div class="kpi-sub">Società che servono &ge; 2 amministrazioni nel grafo</div></div>
        <div class="kpi-card"><div class="kpi-label">Operatori Mono-Ente (&ge; 80%)</div><div class="kpi-val" style="color:var(--danger);">${fmtInt(regMonoCnt)}</div><div class="kpi-sub">Quota &ge; 80% del volume da un solo ente committente</div></div>
      </div>

      <div class="viz-card" style="margin-bottom:14px;">
        <div class="viz-head">
          <div>
            <div class="viz-kicker">NETWORK ANALYSIS · GRAFO RELAZIONALE A 2 LIVELLI (CLICCABILE)</div>
            <div class="viz-title" id="net-graph-title">${escHtml(focusTitle)}</div>
            <div class="viz-sub" id="net-graph-sub">${escHtml(focusSub)}</div>
          </div>
          <div class="viz-actions">
            ${state.netHistory.length ? `<button type="button" class="btn btn-outline btn-sm" id="btn-net-back">&larr; Indietro</button>` : ''}
            <button type="button" class="btn-png" data-dl-chart="netGraph" title="Scarica infografica PNG del grafo">&#8595; PNG</button>
            <button type="button" class="btn-add-rep" data-rep-chart="netGraph" title="Aggiungi questo grafo a un tuo Report">+ Report</button>
          </div>
        </div>

        <div class="net-toolbar">
          <div class="net-pick-wrap">
            <input type="text" id="net-node-search" placeholder="Cerca e centra su qualsiasi Ente o Impresa (es. Marche, ASL Roma, ANAS, Enel)..." autocomplete="off" />
            <div id="net-node-dropdown" class="search-dropdown"></div>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
            <span style="font-size:11px; font-weight:700; color:var(--subtle); text-transform:uppercase;">Hub rapidi:</span>
            <button type="button" class="preset-chip" data-net-hub="MARCHE">Marche (Top hub)</button>
            <button type="button" class="preset-chip" data-net-hub="LAZIO">Lazio / Sanità</button>
            <button type="button" class="preset-chip" data-net-hub="SICILIA">Sicilia</button>
            <button type="button" class="preset-chip" data-net-hub="LOMBARDIA">Lombardia</button>
          </div>
        </div>

        <div class="net-stage" id="net-stage">
          <canvas id="net-canvas"></canvas>
          <div class="net-tooltip" id="net-tooltip"></div>
        </div>

        <div class="net-legend-row">
          <span><span class="net-dot" style="background:#0b1f3a;"></span>Ente Pubblico (centro)</span>
          <span><span class="net-dot" style="background:#1d4ed8;"></span>Ente Pubblico collegato</span>
          <span><span class="net-dot" style="background:#0d9488;"></span>Impresa P.IVA</span>
          <span><span class="net-dot" style="background:#d97706;"></span>Fornitore "Ponte" (&ge; 3 enti)</span>
          <span><span class="net-dot" style="background:#dc2626;"></span>Operatore Mono-Ente (&ge; 80%)</span>
          <span style="margin-left:auto; font-style:italic;">Clicca un nodo per ruotare il grafo su di esso</span>
        </div>
      </div>

      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
        <div class="seg-control" id="net-tbl-ctrl">
          <button class="seg-btn ${tblKey === 'mono' ? 'active' : ''}" data-nt="mono">Operatori Mono-Ente (${monoRows.length})</button>
          <button class="seg-btn ${tblKey === 'bridges' ? 'active' : ''}" data-nt="bridges">Fornitori Ponte Multi-Ente (${bridgeRows.length})</button>
          <button class="seg-btn ${tblKey === 'ents' ? 'active' : ''}" data-nt="ents">Enti più Connessi (${entRows.length})</button>
        </div>
        <label style="display:inline-flex; align-items:center; gap:5px; font-size:12px; color:var(--muted); cursor:pointer;">
          <input type="checkbox" id="chk-net-typos" ${state.netExcludeTypos ? 'checked' : ''} />
          Escludi possibili errori di digitazione BDNCP (&gt; € 1 Mld su pochi enti)
        </label>
      </div>
      ${tblHtml}
    `;

    // Render Canvas
    const canvas = document.getElementById('net-canvas');
    drawNetworkCanvas(canvas, focusType, focusCf);

    // Canvas hover + click pivot
    const tip = document.getElementById('net-tooltip');
    const hitNode = (mx, my) => {
      for (let i = netPlottedNodes.length - 1; i >= 0; i--) {
        const n = netPlottedNodes[i];
        if (Math.hypot(mx - n.x, my - n.y) <= n.r + 5) return n;
      }
      return null;
    };
    if (canvas) {
      canvas.onmousemove = (ev) => {
        const rect = canvas.getBoundingClientRect();
        const mx = ev.clientX - rect.left;
        const my = ev.clientY - rect.top;
        const hit = hitNode(mx, my);
        if (!hit) { tip.style.display = 'none'; canvas.style.cursor = 'default'; return; }
        canvas.style.cursor = hit.ring === 0 ? 'default' : 'pointer';
        const d = hit.data || {};
        tip.innerHTML = hit.type === 'ent'
          ? `<strong>${escHtml(d.n || hit.cf)}</strong><br/>${escHtml(d.t || 'Ente Pubblico')} · ${escHtml(d.r || '')}<br/>Appalti: ${fmtEur(d.eur || 0)} · ${d.deg || 0} fornitori nel grafo${hit.ring > 0 ? '<br/><em>Clicca per centrare il grafo qui</em>' : ''}`
          : `<strong>${escHtml(d.n || hit.cf)}</strong><br/>P.IVA: ${escHtml(hit.cf)}<br/>Volume: ${fmtEur(d.eur || 0)} · Dipendenza 1° ente: <strong>${d.depPct || 0}%</strong><br/>Enti nel grafo: ${d.deg || 1}${hit.ring > 0 ? '<br/><em>Clicca per centrare il grafo qui</em>' : ''}`;
        tip.style.display = 'block';
        tip.style.left = Math.min(rect.width - 260, Math.max(8, mx + 14)) + 'px';
        tip.style.top = Math.min(rect.height - 95, Math.max(8, my - 10)) + 'px';
      };
      canvas.onmouseleave = () => { tip.style.display = 'none'; };
      canvas.onclick = (ev) => {
        const rect = canvas.getBoundingClientRect();
        const hit = hitNode(ev.clientX - rect.left, ev.clientY - rect.top);
        if (!hit || hit.ring === 0) return;
        state.netHistory.push({ type: state.netFocusType, cf: state.netFocusCf });
        if (state.netHistory.length > 20) state.netHistory.shift();
        state.netFocusType = hit.type;
        state.netFocusCf = hit.cf;
        renderAppaltiTab();
      };
    }

    // Back button
    const bBack = document.getElementById('btn-net-back');
    if (bBack) {
      bBack.onclick = () => {
        const prev = state.netHistory.pop();
        if (prev) {
          state.netFocusType = prev.type;
          state.netFocusCf = prev.cf;
          renderAppaltiTab();
        }
      };
    }

    // Quick search dropdown for pivoting to ANY entity or supplier
    const nInp = document.getElementById('net-node-search');
    const nDrop = document.getElementById('net-node-dropdown');
    if (nInp && nDrop) {
      nInp.oninput = () => {
        const q = normTxt(nInp.value.trim());
        if (q.length < 2) { nDrop.classList.remove('open'); return; }
        const matches = [];
        for (const e of G.entList) {
          const r = textMatchRank(e.n, q, `${e.cf} ${e.r} ${e.t}`);
          if (r < 99) matches.push({ r, type: 'ent', cf: e.cf, name: e.n, sub: `${e.t} · ${e.r} · ${e.deg} forn.` });
        }
        for (const s of G.sups.values()) {
          const r = textMatchRank(s.n, q, `${s.cf} ${s.top1Ent}`);
          if (r < 99) matches.push({ r, type: 'sup', cf: s.cf, name: s.n, sub: `P.IVA ${s.cf} · ${fmtEur(s.eur)} · ${s.deg} enti` });
        }
        matches.sort((a, b) => a.r - b.r);
        const top = matches.slice(0, 10);
        if (!top.length) { nDrop.classList.remove('open'); return; }
        nDrop.innerHTML = top.map(x => `<div class="search-item" data-pt="${x.type}" data-pcf="${escHtml(x.cf)}"><strong>${escHtml(x.name)}</strong><div style="font-size:11px;color:var(--muted);">${x.type === 'ent' ? 'PA' : 'P.IVA'} · ${escHtml(x.sub)}</div></div>`).join('');
        nDrop.classList.add('open');
        nDrop.querySelectorAll('.search-item').forEach(el => {
          el.onclick = () => {
            state.netHistory.push({ type: state.netFocusType, cf: state.netFocusCf });
            state.netFocusType = el.dataset.pt;
            state.netFocusCf = el.dataset.pcf;
            nDrop.classList.remove('open');
            renderAppaltiTab();
          };
        });
      };
    }

    // Quick Hub presets
    slot.querySelectorAll('[data-net-hub]').forEach(btn => {
      btn.onclick = () => {
        const reg = btn.dataset.netHub;
        const cand = G.entList.find(e => e.r === reg && e.deg >= 3) || G.entList.find(e => e.r === reg);
        if (cand) {
          state.netHistory.push({ type: state.netFocusType, cf: state.netFocusCf });
          state.netFocusType = 'ent';
          state.netFocusCf = cand.cf;
          renderAppaltiTab();
        }
      };
    });

    // Table switcher, typo toggle, pivot buttons, sort headers
    slot.querySelectorAll('#net-tbl-ctrl .seg-btn').forEach(b => {
      b.onclick = () => { state.netTbl = b.dataset.nt; renderAppaltiTab(); };
    });
    const chkT = document.getElementById('chk-net-typos');
    if (chkT) chkT.onchange = () => { state.netExcludeTypos = chkT.checked; renderAppaltiTab(); };
    slot.querySelectorAll('[data-pivot-cf]').forEach(b => {
      b.onclick = () => {
        state.netHistory.push({ type: state.netFocusType, cf: state.netFocusCf });
        state.netFocusType = b.dataset.pivotType;
        state.netFocusCf = b.dataset.pivotCf;
        renderAppaltiTab();
        document.getElementById('net-stage')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      };
    });
    bindAnacSortHeaders(slot);
  }

  // =========================================================================
  // PNRR/PNC Execution Tracker & ANAC Subappalti Engine (GDPR-safe)
  // =========================================================================
  function getFilteredPnrrRows(tk) {
    const P = PNRR_SUB.pnrr || {};
    const S = PNRR_SUB.subappalti || {};
    const rg = state.anacReg;
    const q = normTxt(state.anacSearch.trim());
    const filt = (arr, getP, getS, getReg) => {
      const rOk = rg ? (arr || []).filter(x => getReg(x) === rg) : (arr || []);
      if (!q) return rOk;
      return rOk.map((item, idx) => ({ item, idx, r: textMatchRank(getP(item), q, getS(item)) }))
        .filter(x => x.r < 99).sort((a, b) => a.r - b.r || a.idx - b.idx).map(x => x.item);
    };
    if (tk === 'pnrr_cases') return applyAnacSort('pnrr_cases', filt(P.topCases || [], c => `${c.sa} ${c.ogg}`, c => `${c.cig} ${c.r} ${c.stato} ${c.og}`, c => c.r));
    if (tk === 'sub_ents') return applyAnacSort('sub_ents', filt(S.topEnts || [], e => e.n, e => `${e.cf} ${e.t} ${e.r}`, e => e.r));
    if (tk === 'sub_cases') return applyAnacSort('sub_cases', filt(S.topCases || [], c => `${c.sa} ${c.ogg}`, c => `${c.cig} ${c.r} ${c.cat} ${c.og}`, c => c.r));
    return applyAnacSort('pnrr_ents', filt(P.topEnts || [], e => e.n, e => `${e.cf} ${e.t} ${e.r}`, e => e.r));
  }

  function renderPnrrSubView(slot) {
    const P = PNRR_SUB.pnrr || {};
    const S = PNRR_SUB.subappalti || {};
    if (!P.nat || !S.nat) {
      slot.innerHTML = `<div style="padding:24px; text-align:center; color:var(--muted);">Dati Subappalti &amp; PNRR non ancora caricati.</div>`;
      return;
    }
    const rg = state.anacReg;
    const scope = rg || 'Tutta Italia';
    const pSum = (rg && P.byReg ? P.byReg.find(x => x.k === rg) : null) || P.nat;
    const sSum = (rg && S.byReg ? S.byReg.find(x => x.r === rg) : null) || S.nat;
    const tk = state.anacPnrrTbl || 'pnrr_ents';
    const pMode = state.anacPnrrMode || 'reg';
    const sMode = state.anacSubMode || 'reg';

    const pEntRows = getFilteredPnrrRows('pnrr_ents');
    const pCaseRows = getFilteredPnrrRows('pnrr_cases');
    const sEntRows = getFilteredPnrrRows('sub_ents');
    const sCaseRows = getFilteredPnrrRows('sub_cases');

    let tblHtml = '';
    if (tk === 'pnrr_ents') {
      tblHtml = `<div class="table-wrap"><table class="data-tbl">
        <thead><tr>
          ${thS('pnrr_ents', 'n', 'Ente Attuatore PNRR')}${thS('pnrr_ents', 't', 'Tipologia')}${thS('pnrr_ents', 'r', 'Regione')}
          ${thS('pnrr_ents', 'eur', 'Appalti PNRR', 'num')}${thS('pnrr_ents', 'cigs', 'CIG', 'num')}${thS('pnrr_ents', 'execPct', '% Avviati/SAL', 'num')}
          ${thS('pnrr_ents', 'finePct', '% Conclusi', 'num')}${thS('pnrr_ents', 'latePct', '% Rit. >30gg', 'num')}${thS('pnrr_ents', 'susp', 'Sosp.', 'num')}${thS('pnrr_ents', 'subs', 'CIG Subapp.', 'num')}
        </tr></thead>
        <tbody>${pEntRows.slice(0, 60).map(e => `<tr>
          <td><strong>${escHtml(e.n)}</strong><br/><span style="font-size:10.5px;color:var(--subtle);">CF ${escHtml(e.cf)}${e.bdapOpen ? ` · BDAP: ${fmtInt(e.bdapOpen)} opere aperte` : ''}</span></td>
          <td><span class="badge b-slate">${escHtml(e.t)}</span></td>
          <td>${escHtml(e.r)}</td>
          <td class="num"><strong>${fmtEur(e.eur)}</strong></td>
          <td class="num">${fmtInt(e.cigs)}</td>
          <td class="num">${e.execPct}%</td>
          <td class="num"><strong style="color:${e.finePct < 20 ? 'var(--warn)' : 'var(--ok)'};">${e.finePct}%</strong></td>
          <td class="num">${e.latePct > 0 ? `<strong style="color:${e.latePct >= 35 ? 'var(--danger)' : 'var(--navy-900)'};">${e.latePct}%</strong>` : '—'}</td>
          <td class="num">${fmtInt(e.susp)}</td>
          <td class="num">${fmtInt(e.subs)}</td>
        </tr>`).join('')}</tbody>
      </table></div>`;
    } else if (tk === 'pnrr_cases') {
      tblHtml = `<div class="table-wrap"><table class="data-tbl">
        <thead><tr>
          ${thS('pnrr_cases', 'yr', 'Anno')}${thS('pnrr_cases', 'sa', 'Ente Attuatore')}${thS('pnrr_cases', 'r', 'Regione')}${thS('pnrr_cases', 'imp', 'Importo', 'num')}
          ${thS('pnrr_cases', 'stato', 'Stato BDNCP')}${thS('pnrr_cases', 'delay', 'Ritardo', 'num')}${thS('pnrr_cases', 'subs', 'Subapp.', 'num')}
          <th>Oggetto &amp; CIG ANAC</th>
        </tr></thead>
        <tbody>${pCaseRows.slice(0, 60).map(c => `<tr>
          <td><strong>${c.yr}</strong></td>
          <td><strong>${escHtml(c.sa)}</strong><br/><span style="font-size:10.5px;color:var(--subtle);">${escHtml(c.t)} · ${escHtml(c.og)}</span></td>
          <td>${escHtml(c.r)}</td>
          <td class="num"><strong>${fmtEur(c.imp)}</strong></td>
          <td><span class="badge ${c.stato.includes('ritardo') || c.stato.includes('Sospeso') ? 'b-red' : (c.stato.includes('Senza') ? 'b-amber' : 'b-slate')}">${escHtml(c.stato)}</span></td>
          <td class="num">${c.delay > 0 ? `<strong style="color:var(--danger);">+${fmtInt(c.delay)} gg</strong>` : '—'}</td>
          <td class="num">${c.subs > 0 ? `<strong>${c.subs}</strong>` : '—'}</td>
          <td style="max-width:260px;font-size:11.5px;">${escHtml(c.ogg)} <a href="https://dati.anticorruzione.it/superset/dashboard/dettaglio_cig/?cig=${encodeURIComponent(c.cig)}" target="_blank" rel="noopener" style="font-weight:700;">CIG ${escHtml(c.cig)} &nearr;</a></td>
        </tr>`).join('')}</tbody>
      </table></div>`;
    } else if (tk === 'sub_ents') {
      tblHtml = `<div class="table-wrap"><table class="data-tbl">
        <thead><tr>
          ${thS('sub_ents', 'n', 'Ente Appaltante')}${thS('sub_ents', 't', 'Tipologia')}${thS('sub_ents', 'r', 'Regione')}
          ${thS('sub_ents', 'subs', 'Tot. Subappalti', 'num')}${thS('sub_ents', 'cigs', 'Contratti subapp.', 'num')}${thS('sub_ents', 'avg', 'Media / CIG', 'num')}
          ${thS('sub_ents', 'maxOne', 'Max su 1 CIG', 'num')}${thS('sub_ents', 'casc5', 'CIG ≥5 sub.', 'num')}${thS('sub_ents', 'eur', 'Valore CIG', 'num')}
        </tr></thead>
        <tbody>${sEntRows.slice(0, 60).map(e => `<tr>
          <td><strong>${escHtml(e.n)}</strong><br/><span style="font-size:10.5px;color:var(--subtle);">CF ${escHtml(e.cf)}</span></td>
          <td><span class="badge b-slate">${escHtml(e.t)}</span></td>
          <td>${escHtml(e.r)}</td>
          <td class="num"><strong style="color:#0369a1;">${fmtInt(e.subs)}</strong></td>
          <td class="num">${fmtInt(e.cigs)}</td>
          <td class="num">${e.avg.toFixed(1)}</td>
          <td class="num"><strong style="color:${e.maxOne >= 15 ? 'var(--danger)' : 'var(--navy-900)'};">${fmtInt(e.maxOne)}</strong></td>
          <td class="num">${fmtInt(e.casc5)}</td>
          <td class="num">${fmtEur(e.eur)}</td>
        </tr>`).join('')}</tbody>
      </table></div>`;
    } else {
      tblHtml = `<div class="table-wrap"><table class="data-tbl">
        <thead><tr>
          ${thS('sub_cases', 'yr', 'Anno')}${thS('sub_cases', 'sa', 'Ente Appaltante')}${thS('sub_cases', 'r', 'Regione')}
          ${thS('sub_cases', 'imp', 'Importo CIG', 'num')}${thS('sub_cases', 'subs', 'N° Subappalti', 'num')}
          <th>Categoria prevalente</th><th>Oggetto &amp; CIG ANAC</th>
        </tr></thead>
        <tbody>${sCaseRows.slice(0, 60).map(c => `<tr>
          <td><strong>${c.yr}</strong>${c.pnrr ? ' <span class="badge b-teal">PNRR</span>' : ''}</td>
          <td><strong>${escHtml(c.sa)}</strong><br/><span style="font-size:10.5px;color:var(--subtle);">${escHtml(c.t)} · ${escHtml(c.og)}</span></td>
          <td>${escHtml(c.r)}</td>
          <td class="num"><strong>${fmtEur(c.imp)}</strong></td>
          <td class="num"><strong style="color:${c.subs >= 15 ? 'var(--danger)' : 'var(--warn)'};">${fmtInt(c.subs)}</strong></td>
          <td style="font-size:11.5px; color:var(--muted);">${escHtml(c.cat)}</td>
          <td style="max-width:250px;font-size:11.5px;">${escHtml(c.ogg)} <a href="https://dati.anticorruzione.it/superset/dashboard/dettaglio_cig/?cig=${encodeURIComponent(c.cig)}" target="_blank" rel="noopener" style="font-weight:700;">CIG ${escHtml(c.cig)} &nearr;</a></td>
        </tr>`).join('')}</tbody>
      </table></div>`;
    }

    slot.innerHTML = `
      <div class="kpi-grid" style="margin-bottom:14px;">
        <div class="kpi-card"><div class="kpi-label">Appalti PNRR / PNC (${escHtml(scope)})</div><div class="kpi-val" style="color:var(--navy-900);">${fmtEur(pSum.eur)}</div><div class="kpi-sub">${fmtInt(pSum.cigs)} CIG (2021–2026) · BDAP: ${fmtInt(PNRR_SUB.meta?.bdapOpen || 0)} opere aperte</div></div>
        <div class="kpi-card"><div class="kpi-label">Avanzamento PNRR registrato</div><div class="kpi-val" style="color:#0284c7;">${pSum.execPct}%</div><div class="kpi-sub">Conclusi (fine-contratto): <strong>${pSum.finePct}%</strong> (${fmtInt(pSum.fine)} CIG)</div></div>
        <div class="kpi-card"><div class="kpi-label">Ritardi &amp; Sospensioni PNRR</div><div class="kpi-val" style="color:var(--danger);">${pSum.latePct}%</div><div class="kpi-sub">Conclusi &gt;30 gg ritardo (+${pSum.avgDel} gg medi) · ${fmtInt(pSum.susp)} sospesi</div></div>
        <div class="kpi-card"><div class="kpi-label">Subappalti Autorizzati (${escHtml(scope)})</div><div class="kpi-val" style="color:#0f766e;">${fmtInt(sSum.subs)}</div><div class="kpi-sub">Su ${fmtInt(sSum.cigs)} contratti (media ${sSum.avg} subappalti/CIG)</div></div>
        <div class="kpi-card"><div class="kpi-label">Contratti con &ge; 5 Subappalti</div><div class="kpi-val" style="color:var(--warn);">${fmtInt(sSum.casc5)}</div><div class="kpi-sub">Cantieri ad alta frammentazione esecutiva</div></div>
      </div>

      <div class="viz-grid-2" style="margin-bottom:14px;">
        <div class="viz-card">
          <div class="viz-head">
            <div>
              <div class="viz-kicker">MONITORAGGIO PNRR / PNC · ANAC BDNCP 2021–2026</div>
              <div class="viz-title" id="pnrr-chart-title">${pMode === 'yr' ? 'Andamento annuo appalti PNRR/PNC (2021–2026)' : 'Volume appalti PNRR/PNC & % conclusi per Regione'}</div>
              <div class="viz-sub" id="pnrr-chart-sub">Barre = valore aggiudicato (€ Mld), linea = quota contratti conclusi (fine-contratto).</div>
            </div>
            <div class="viz-actions">
              <select id="pnrr-chart-mode" class="viz-mini-sel">
                <option value="reg" ${pMode === 'reg' ? 'selected' : ''}>Per Regione</option>
                <option value="yr" ${pMode === 'yr' ? 'selected' : ''}>Per Anno (2021–26)</option>
              </select>
              <button type="button" class="btn-png" data-dl-chart="pnrrChart" title="Scarica infografica PNG">&#8595; PNG</button>
              <button type="button" class="btn-add-rep" data-rep-chart="pnrrChart" title="Aggiungi a un tuo Report">+ Report</button>
            </div>
          </div>
          <div class="viz-canvas-wrap" style="height:275px;"><canvas id="pnrr-main-chart"></canvas></div>
        </div>

        <div class="viz-card">
          <div class="viz-head">
            <div>
              <div class="viz-kicker">ARCHIVIO SUBAPPALTI ANAC · ${fmtInt(PNRR_SUB.meta?.subAuthTotal || 0)} AUTORIZZAZIONI</div>
              <div class="viz-title" id="sub-chart-title">${sMode === 'cats' ? 'Top 12 Categorie SOA / Lavori più subappaltate' : (sMode === 'yr' ? 'Andamento annuo subappalti autorizzati (2019–2026)' : 'Subappalti autorizzati per Regione (Top 15)')}</div>
              <div class="viz-sub" id="sub-chart-sub">Elaborazione ufficiale su tutti i subappalti registrati in ANAC BDNCP (CC BY 4.0).</div>
            </div>
            <div class="viz-actions">
              <select id="sub-chart-mode" class="viz-mini-sel">
                <option value="reg" ${sMode === 'reg' ? 'selected' : ''}>Per Regione</option>
                <option value="cats" ${sMode === 'cats' ? 'selected' : ''}>Top 12 Categorie</option>
                <option value="yr" ${sMode === 'yr' ? 'selected' : ''}>Per Anno (2019–26)</option>
              </select>
              <button type="button" class="btn-png" data-dl-chart="subChart" title="Scarica infografica PNG">&#8595; PNG</button>
              <button type="button" class="btn-add-rep" data-rep-chart="subChart" title="Aggiungi a un tuo Report">+ Report</button>
            </div>
          </div>
          <div class="viz-canvas-wrap" style="height:275px;"><canvas id="sub-main-chart"></canvas></div>
        </div>
      </div>

      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
        <div class="seg-control" id="pnrr-tbl-ctrl">
          <button class="seg-btn ${tk === 'pnrr_ents' ? 'active' : ''}" data-pt="pnrr_ents">Enti Attuatori PNRR (${pEntRows.length})</button>
          <button class="seg-btn ${tk === 'pnrr_cases' ? 'active' : ''}" data-pt="pnrr_cases">Bandi PNRR Critici / Ritardo (${pCaseRows.length})</button>
          <button class="seg-btn ${tk === 'sub_ents' ? 'active' : ''}" data-pt="sub_ents">Enti per Subappalti (${sEntRows.length})</button>
          <button class="seg-btn ${tk === 'sub_cases' ? 'active' : ''}" data-pt="sub_cases">Cantieri &ge; 5 Subappalti (${sCaseRows.length})</button>
        </div>
        <span class="card-sub">Mostrati i primi 60 record · Clicca le intestazioni per ordinare · Clicca CIG &nearr; per l'atto ANAC.</span>
      </div>
      ${tblHtml}
    `;

    // Bind controls
    const pmSel = document.getElementById('pnrr-chart-mode');
    if (pmSel) pmSel.onchange = () => { state.anacPnrrMode = pmSel.value; renderAppaltiTab(); };
    const smSel = document.getElementById('sub-chart-mode');
    if (smSel) smSel.onchange = () => { state.anacSubMode = smSel.value; renderAppaltiTab(); };
    slot.querySelectorAll('#pnrr-tbl-ctrl .seg-btn').forEach(b => {
      b.onclick = () => { state.anacPnrrTbl = b.dataset.pt; renderAppaltiTab(); };
    });
    bindAnacSortHeaders(slot);

    // Chart 1: PNRR
    const pc = document.getElementById('pnrr-main-chart');
    if (pc) {
      if (pnrrMainChart) pnrrMainChart.destroy();
      const src = pMode === 'yr' ? (P.byYr || []) : (P.byReg || []).filter(x => x.k !== 'NAZIONALE / CENTRALE').slice(0, 14);
      pnrrMainChart = new Chart(pc.getContext('2d'), {
        type: 'bar',
        data: {
          labels: src.map(x => x.k.replace('FRIULI-VENEZIA GIULIA', 'FRIULI-VG').replace('TRENTINO-ALTO ADIGE', 'TRENTINO-AA').replace('EMILIA-ROMAGNA', 'EMILIA-ROM.')),
          datasets: [
            { label: 'Appalti PNRR (€ Mld)', data: src.map(x => +(x.eur / 1e9).toFixed(2)), backgroundColor: src.map(x => (rg && x.k === rg) ? '#0b1f3a' : '#0284c7'), borderRadius: 4, order: 2, yAxisID: 'y' },
            { type: 'line', label: '% Conclusi (fine-contratto)', data: src.map(x => x.finePct), borderColor: '#059669', backgroundColor: '#ffffff', borderWidth: 2.6, pointRadius: 4, tension: 0.25, order: 1, yAxisID: 'y1' }
          ]
        },
        options: {
          devicePixelRatio: 3, animation: false, responsive: true, maintainAspectRatio: false,
          plugins: { legend: { position: 'bottom', labels: { boxWidth: 11, font: { size: 10.5 } } } },
          scales: {
            x: { grid: { display: false }, ticks: { font: { size: 9.5 }, maxRotation: 40 } },
            y: { beginAtZero: true, position: 'left', title: { display: true, text: '€ Miliardi', font: { size: 10, weight: '700' } }, grid: { color: '#f1f5f9' } },
            y1: { beginAtZero: true, max: 100, position: 'right', title: { display: true, text: '% Conclusi', font: { size: 10, weight: '700' } }, grid: { drawOnChartArea: false }, ticks: { callback: v => v + '%' } }
          }
        }
      });
    }

    // Chart 2: Subappalti
    const sc = document.getElementById('sub-main-chart');
    if (sc) {
      if (subMainChart) subMainChart.destroy();
      if (sMode === 'cats') {
        const cats = S.topCats || [];
        subMainChart = new Chart(sc.getContext('2d'), {
          type: 'bar',
          data: { labels: cats.map(x => x.cat.slice(0, 28)), datasets: [{ label: 'Autorizzazioni subappalto', data: cats.map(x => x.cnt), backgroundColor: '#0f766e', borderRadius: 4 }] },
          options: {
            devicePixelRatio: 3, indexAxis: 'y', animation: false, responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: { x: { beginAtZero: true, grid: { color: '#f1f5f9' } }, y: { grid: { display: false }, ticks: { font: { size: 9.5, weight: '600' } } } }
          }
        });
      } else if (sMode === 'yr') {
        const yrs = S.byYr || [];
        subMainChart = new Chart(sc.getContext('2d'), {
          type: 'bar',
          data: {
            labels: yrs.map(x => x.yr),
            datasets: [
              { label: 'Autorizzazioni subappalto', data: yrs.map(x => x.subs), backgroundColor: '#0f766e', borderRadius: 4, order: 2, yAxisID: 'y' },
              { type: 'line', label: 'Cantieri ≥ 5 subappalti', data: yrs.map(x => x.casc5), borderColor: '#dc2626', backgroundColor: '#ffffff', borderWidth: 2.5, pointRadius: 4, tension: 0.25, order: 1, yAxisID: 'y1' }
            ]
          },
          options: {
            devicePixelRatio: 3, animation: false, responsive: true, maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom', labels: { boxWidth: 11, font: { size: 10.5 } } } },
            scales: {
              x: { grid: { display: false } },
              y: { beginAtZero: true, position: 'left', grid: { color: '#f1f5f9' } },
              y1: { beginAtZero: true, position: 'right', grid: { drawOnChartArea: false } }
            }
          }
        });
      } else {
        const regs = (S.byReg || []).filter(x => x.r !== 'NAZIONALE / CENTRALE').slice(0, 15);
        subMainChart = new Chart(sc.getContext('2d'), {
          type: 'bar',
          data: {
            labels: regs.map(x => x.r.replace('FRIULI-VENEZIA GIULIA', 'FRIULI-VG').replace('TRENTINO-ALTO ADIGE', 'TRENTINO-AA').replace('EMILIA-ROMAGNA', 'EMILIA-ROM.')),
            datasets: [{ label: 'Subappalti autorizzati', data: regs.map(x => x.subs), backgroundColor: regs.map(x => (rg && x.r === rg) ? '#0b1f3a' : '#0f766e'), borderRadius: 4 }]
          },
          options: {
            devicePixelRatio: 3, indexAxis: 'y', animation: false, responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => `${fmtInt(regs[c.dataIndex].subs)} subappalti su ${fmtInt(regs[c.dataIndex].cigs)} CIG (media ${regs[c.dataIndex].avg})` } } },
            scales: { x: { beginAtZero: true, grid: { color: '#f1f5f9' } }, y: { grid: { display: false }, ticks: { font: { size: 9.5, weight: '600' } } } }
          }
        });
      }
    }
  }

  // =========================================================================
  // OECD / AGCM Competition & Bid-Rigging Screens (ANAC partecipanti, GDPR-safe)
  // =========================================================================
  function getFilteredRigRows(tk) {
    const q = (state.anacSearch || '').trim().toLowerCase();
    const rg = state.anacReg;
    const filt = (arr, getText, getReg) => arr.filter(x => {
      if (rg && getReg(x) !== rg) return false;
      if (q && !(getText(x) || '').toLowerCase().includes(q)) return false;
      return true;
    });
    if (tk === 'rig_rot') return applyAnacSort('rig_rot', filt(BID_RIG.rotation || [], x => `${x.sa} ${x.aN} ${x.aP} ${x.bN} ${x.bP} ${x.r}`, x => x.r));
    if (tk === 'rig_win') return applyAnacSort('rig_win', filt(BID_RIG.winrate || [], x => `${x.n} ${x.p} ${x.topSa} ${x.r}`, x => x.r));
    if (tk === 'rig_ents') return applyAnacSort('rig_ents', filt(BID_RIG.entities || [], x => `${x.sa} ${x.cf} ${x.t} ${x.r}`, x => x.r));
    return applyAnacSort('rig_cover', filt(BID_RIG.cover || [], x => `${x.sa} ${x.wN} ${x.wP} ${x.lN} ${x.lP} ${x.r}`, x => x.r));
  }

  function renderBidRiggingView(slot) {
    const M = BID_RIG.meta || {};
    if (!M.validMultiCigs) {
      slot.innerHTML = `<div style="padding:24px; text-align:center; color:var(--muted);">Dati ANAC Partecipanti / Concorrenza non caricati.</div>`;
      return;
    }
    const rg = state.anacReg;
    const scope = rg || 'Tutta Italia';
    const tk = state.anacRigTbl || 'rig_cover';
    const m1 = state.anacRigChart1Mode || 'reg';
    const m2 = state.anacRigChart2Mode || 'scatter';

    const regRow = rg ? (BID_RIG.regions || []).find(x => x.r === rg) : null;
    const kCigs = regRow ? regRow.n : M.validMultiCigs;
    const kEur = regRow ? regRow.eur : M.totalMultiEur;
    const kAvgK = regRow ? regRow.avgK : M.avgBidders;
    const kLowR = regRow ? regRow.lowRibP : M.lowRibPct;
    const kCv = regRow ? regRow.cv : M.coverTotal;
    const kRt = regRow ? regRow.rt : M.rotTotal;
    const kWr = regRow ? regRow.wr : M.winrateTotal;

    const cvRows = getFilteredRigRows('rig_cover');
    const rtRows = getFilteredRigRows('rig_rot');
    const wrRows = getFilteredRigRows('rig_win');
    const enRows = getFilteredRigRows('rig_ents');

    const cigLinks = (arr) => (arr || []).slice(0, 3).map(c =>
      `<a href="https://dati.anticorruzione.it/superset/dashboard/dettaglio_cig/?cig=${encodeURIComponent(c)}" target="_blank" rel="noopener" style="font-weight:700; margin-right:6px;">${escHtml(c)}&nearr;</a>`
    ).join('');

    let tblHtml = '';
    if (tk === 'rig_cover') {
      tblHtml = `<div class="table-wrap"><table class="data-tbl">
        <thead><tr>
          ${thS('rig_cover', 'sa', 'Ente Appaltante')}${thS('rig_cover', 'r', 'Regione')}
          ${thS('rig_cover', 'wN', 'Aggiudicatario Ricorrente (P.IVA)')}${thS('rig_cover', 'lN', 'Concorrente Ricorrente (P.IVA)')}
          ${thS('rig_cover', 'co', 'Sfide', 'num')}${thS('rig_cover', 'wPct', 'Vittorie %', 'num')}
          ${thS('rig_cover', 'rib', 'Ribasso', 'num')}${thS('rig_cover', 'eur', 'Valore Gare', 'num')}
          <th>CIG verificabili</th>
        </tr></thead>
        <tbody>${cvRows.slice(0, 60).map(x => `<tr>
          <td><strong>${escHtml(x.sa)}</strong><div style="font-size:11px;color:var(--subtle);">${escHtml(x.t)}</div></td>
          <td>${escHtml(x.r)}</td>
          <td><strong>${escHtml(x.wN)}</strong><div style="font-size:10.5px;color:var(--subtle);">${escHtml(x.wP)} · ${x.wW} vitt.</div></td>
          <td>${escHtml(x.lN)}<div style="font-size:10.5px;color:var(--subtle);">${escHtml(x.lP)} · ${x.lW} vitt.</div></td>
          <td class="num"><strong>${fmtInt(x.co)}</strong><div style="font-size:10px;color:var(--subtle);">k=${x.k}</div></td>
          <td class="num" style="color:var(--danger);font-weight:700;">${x.wPct}%</td>
          <td class="num" style="color:${x.rib != null && x.rib <= 5 ? 'var(--danger)' : 'inherit'};font-weight:${x.rib != null && x.rib <= 5 ? '700' : '400'};">${x.rib != null ? x.rib.toFixed(1) + '%' : '—'}</td>
          <td class="num">${fmtEur(x.eur)}</td>
          <td style="font-size:11px;white-space:nowrap;">${cigLinks(x.cigs)}</td>
        </tr>`).join('')}</tbody>
      </table></div>`;
    } else if (tk === 'rig_rot') {
      tblHtml = `<div class="table-wrap"><table class="data-tbl">
        <thead><tr>
          ${thS('rig_rot', 'sa', 'Ente Appaltante')}${thS('rig_rot', 'r', 'Regione')}
          ${thS('rig_rot', 'aN', 'Impresa A (Vittorie)')}${thS('rig_rot', 'bN', 'Impresa B (Vittorie)')}
          ${thS('rig_rot', 'co', 'Sfide', 'num')}${thS('rig_rot', 'shPct', 'Quota Congiunta', 'num')}
          ${thS('rig_rot', 'rib', 'Ribasso', 'num')}${thS('rig_rot', 'eur', 'Valore Gare', 'num')}
          <th>CIG verificabili</th>
        </tr></thead>
        <tbody>${rtRows.slice(0, 60).map(x => `<tr>
          <td><strong>${escHtml(x.sa)}</strong><div style="font-size:11px;color:var(--subtle);">${escHtml(x.t)}</div></td>
          <td>${escHtml(x.r)}</td>
          <td><strong>${escHtml(x.aN)}</strong><div style="font-size:10.5px;color:#0284c7;font-weight:700;">${escHtml(x.aP)} · ${x.aW} vitt.</div></td>
          <td><strong>${escHtml(x.bN)}</strong><div style="font-size:10.5px;color:#0f766e;font-weight:700;">${escHtml(x.bP)} · ${x.bW} vitt.</div></td>
          <td class="num"><strong>${fmtInt(x.co)}</strong><div style="font-size:10px;color:var(--subtle);">k=${x.k}</div></td>
          <td class="num" style="color:var(--warn);font-weight:700;">${x.shPct}%</td>
          <td class="num">${x.rib != null ? x.rib.toFixed(1) + '%' : '—'}</td>
          <td class="num">${fmtEur(x.eur)}</td>
          <td style="font-size:11px;white-space:nowrap;">${cigLinks(x.cigs)}</td>
        </tr>`).join('')}</tbody>
      </table></div>`;
    } else if (tk === 'rig_win') {
      tblHtml = `<div class="table-wrap"><table class="data-tbl">
        <thead><tr>
          ${thS('rig_win', 'n', 'Impresa / P.IVA (Persona Giuridica)')}
          ${thS('rig_win', 'bids', 'Gare Comp.', 'num')}${thS('rig_win', 'wins', 'Vittorie', 'num')}
          ${thS('rig_win', 'wr', 'Tasso Reale', 'num')}${thS('rig_win', 'exp', 'Atteso 1/k', 'num')}
          ${thS('rig_win', 'rat', 'Rapporto ×', 'num')}${thS('rig_win', 'rib', 'Ribasso', 'num')}
          ${thS('rig_win', 'topSa', 'Ente Principale (% vitt.)')}${thS('rig_win', 'eur', 'Valore Vinto', 'num')}
          <th>CIG</th>
        </tr></thead>
        <tbody>${wrRows.slice(0, 60).map(x => `<tr data-open-piva="${escHtml(x.p)}" data-piva-name="${escHtml(x.n)}" style="cursor:pointer;" title="Clicca per aprire il Dossier Unificato Impresa">
          <td><strong style="color:var(--navy-900);text-decoration:underline dotted;">${escHtml(x.n)}</strong><div style="font-size:10.5px;color:var(--subtle);">${escHtml(x.p)} · ${x.nEnt} enti · media ${x.avgK} off.</div></td>
          <td class="num">${fmtInt(x.bids)}</td>
          <td class="num"><strong>${fmtInt(x.wins)}</strong></td>
          <td class="num" style="color:var(--danger);font-weight:700;">${x.wr}%</td>
          <td class="num">${x.exp}%</td>
          <td class="num"><span class="badge b-red">${x.rat.toFixed(2)}&times;</span></td>
          <td class="num">${x.rib != null ? x.rib.toFixed(1) + '%' : '—'}</td>
          <td style="max-width:210px;font-size:11.5px;">${escHtml(x.topSa)} <span style="color:var(--subtle);">(${x.topPct}% · ${escHtml(x.r)})</span></td>
          <td class="num">${fmtEur(x.eur)}</td>
          <td style="font-size:11px;white-space:nowrap;">${cigLinks(x.cigs)}</td>
        </tr>`).join('')}</tbody>
      </table></div>`;
    } else {
      tblHtml = `<div class="table-wrap"><table class="data-tbl">
        <thead><tr>
          ${thS('rig_ents', 'sa', 'Ente Appaltante')}${thS('rig_ents', 't', 'Tipologia')}${thS('rig_ents', 'r', 'Regione')}
          ${thS('rig_ents', 'n', 'Gare Comp.', 'num')}${thS('rig_ents', 'avgK', 'Media Off.', 'num')}
          ${thS('rig_ents', 'avgRib', 'Ribasso Med.', 'num')}${thS('rig_ents', 'lowRibP', '% Rib. ≤3%', 'num')}
          ${thS('rig_ents', 'cv', 'Coppie Asimm.', 'num')}${thS('rig_ents', 'rt', 'Rotazione', 'num')}
          ${thS('rig_ents', 'eur', 'Valore Comp.', 'num')}
        </tr></thead>
        <tbody>${enRows.slice(0, 60).map(e => `<tr>
          <td><strong>${escHtml(e.sa)}</strong><div style="font-size:10.5px;color:var(--subtle);">${escHtml(e.cf)} · ${fmtInt(e.uniqW)} vincitori distinti</div></td>
          <td><span class="badge b-gray">${escHtml(e.t)}</span></td>
          <td>${escHtml(e.r)}</td>
          <td class="num">${fmtInt(e.n)}</td>
          <td class="num">${e.avgK}</td>
          <td class="num">${e.avgRib != null ? e.avgRib + '%' : '—'}</td>
          <td class="num" style="color:${(e.lowRibP || 0) >= 35 ? 'var(--danger)' : 'inherit'};font-weight:${(e.lowRibP || 0) >= 35 ? '700' : '400'};">${e.lowRibP != null ? e.lowRibP + '%' : '—'}</td>
          <td class="num" style="color:var(--danger);font-weight:700;">${fmtInt(e.cv)}</td>
          <td class="num" style="color:var(--warn);font-weight:700;">${fmtInt(e.rt)}</td>
          <td class="num">${fmtEur(e.eur)}</td>
        </tr>`).join('')}</tbody>
      </table></div>`;
    }

    slot.innerHTML = `
      <div class="kpi-grid" style="margin-bottom:14px;">
        <div class="kpi-card"><div class="kpi-label">Gare Competitive (${escHtml(scope)})</div><div class="kpi-val" style="color:var(--navy-900);">${fmtInt(kCigs)}</div><div class="kpi-sub">${fmtEur(kEur)} · Media <strong>${kAvgK}</strong> offerenti indipendenti/gara</div></div>
        <div class="kpi-card"><div class="kpi-label">Coppie Asimmetriche (Cover)</div><div class="kpi-val" style="color:var(--danger);">${fmtInt(kCv)}</div><div class="kpi-sub">&ge; 6 sfide sullo stesso ente, 1 vince &ge; 80% (escluse RTI)</div></div>
        <div class="kpi-card"><div class="kpi-label">Coppie in Rotazione (Turn-Taking)</div><div class="kpi-val" style="color:var(--warn);">${fmtInt(kRt)}</div><div class="kpi-sub">&ge; 6 sfide, entrambe vincono &ge; 3 volte (&ge; 75% quota)</div></div>
        <div class="kpi-card"><div class="kpi-label">Tasso Vittoria Anomalo (p&lt;0,001)</div><div class="kpi-val" style="color:#7c3aed;">${fmtInt(kWr)}</div><div class="kpi-sub">Imprese con &ge; 10 gare, vittorie &ge; 65% e &ge; 2&times; atteso 1/k</div></div>
        <div class="kpi-card"><div class="kpi-label">Gare Multi-Off. Ribasso &le; 3%</div><div class="kpi-val" style="color:#0f766e;">${kLowR}%</div><div class="kpi-sub">Su ${fmtInt(M.totPartRows || 0)} righe ANAC Partecipanti (2019–2026)</div></div>
      </div>

      <div class="viz-grid-2" style="margin-bottom:14px;">
        <div class="viz-card">
          <div class="viz-head">
            <div>
              <div class="viz-kicker">SCREEN CONCORRENZA OCSE / AGCM · ANAC PARTECIPANTI</div>
              <div class="viz-title" id="rig-chart1-title">${m1 === 'khist' ? 'Distribuzione N° offerenti indipendenti per gara' : 'Segnali di Co-Partecipazione Asimmetrica & Rotazione per Regione'}</div>
              <div class="viz-sub" id="rig-chart1-sub">${m1 === 'khist' ? 'Gare competitive ≥ € 40k (esclusi affidamenti diretti, AQ/Consip e partner RTI).' : 'Barre impilate = coppie asimmetriche + rotazione · Linea = media offerenti/gara.'}</div>
            </div>
            <div class="viz-actions">
              <select id="rig-c1-mode" class="viz-mini-sel">
                <option value="reg" ${m1 === 'reg' ? 'selected' : ''}>Per Regione</option>
                <option value="khist" ${m1 === 'khist' ? 'selected' : ''}>Distribuz. N° Offerenti</option>
              </select>
              <button type="button" class="btn-png" data-dl-chart="rigRegChart" title="Scarica infografica PNG">&#8595; PNG</button>
              <button type="button" class="btn-add-rep" data-rep-chart="rigRegChart" title="Aggiungi a un tuo Report">+ Report</button>
            </div>
          </div>
          <div class="viz-canvas-wrap" style="height:275px;"><canvas id="rig-reg-chart"></canvas></div>
        </div>

        <div class="viz-card">
          <div class="viz-head">
            <div>
              <div class="viz-kicker">ANALISI STATISTICA OFFERENTI · SOLO PERSONE GIURIDICHE (P.IVA)</div>
              <div class="viz-title" id="rig-chart2-title">${m2 === 'ents' ? 'Top 12 Enti per segnali di co-partecipazione & rotazione' : 'Tasso di Vittoria Reale (%) vs Atteso Casuale (1/k)'}</div>
              <div class="viz-sub" id="rig-chart2-sub">${m2 === 'ents' ? 'Numero di coppie asimmetriche e in rotazione rilevate sullo stesso ente.' : 'Ogni punto è un\'impresa (≥ 10 gare competitive): più è sopra la diagonale, più il tasso è anomalo.'}</div>
            </div>
            <div class="viz-actions">
              <select id="rig-c2-mode" class="viz-mini-sel">
                <option value="scatter" ${m2 === 'scatter' ? 'selected' : ''}>Vittoria Reale vs Attesa</option>
                <option value="ents" ${m2 === 'ents' ? 'selected' : ''}>Top 12 Enti</option>
              </select>
              <button type="button" class="btn-png" data-dl-chart="rigScatterChart" title="Scarica infografica PNG">&#8595; PNG</button>
              <button type="button" class="btn-add-rep" data-rep-chart="rigScatterChart" title="Aggiungi a un tuo Report">+ Report</button>
            </div>
          </div>
          <div class="viz-canvas-wrap" style="height:275px;"><canvas id="rig-scatter-chart"></canvas></div>
        </div>
      </div>

      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
        <div class="seg-control" id="rig-tbl-ctrl">
          <button class="seg-btn ${tk === 'rig_cover' ? 'active' : ''}" data-rt="rig_cover">Coppie Asimmetriche / Cover (${cvRows.length})</button>
          <button class="seg-btn ${tk === 'rig_rot' ? 'active' : ''}" data-rt="rig_rot">Rotazione Concorrenti (${rtRows.length})</button>
          <button class="seg-btn ${tk === 'rig_win' ? 'active' : ''}" data-rt="rig_win">Tasso Vittoria Anomalo (${wrRows.length})</button>
          <button class="seg-btn ${tk === 'rig_ents' ? 'active' : ''}" data-rt="rig_ents">Enti Appaltanti (${enRows.length})</button>
        </div>
        <span class="card-sub">Esclusi affidamenti diretti, Consip/AQ, partner RTI e persone fisiche (GDPR) · Clicca CIG &nearr; per verifica ANAC.</span>
      </div>
      ${tblHtml}
    `;

    const c1Sel = document.getElementById('rig-c1-mode');
    if (c1Sel) c1Sel.onchange = () => { state.anacRigChart1Mode = c1Sel.value; renderAppaltiTab(); };
    const c2Sel = document.getElementById('rig-c2-mode');
    if (c2Sel) c2Sel.onchange = () => { state.anacRigChart2Mode = c2Sel.value; renderAppaltiTab(); };
    slot.querySelectorAll('#rig-tbl-ctrl .seg-btn').forEach(b => {
      b.onclick = () => { state.anacRigTbl = b.dataset.rt; renderAppaltiTab(); };
    });
    bindAnacSortHeaders(slot);

    // Chart 1
    const c1 = document.getElementById('rig-reg-chart');
    if (c1) {
      if (rigRegChart) rigRegChart.destroy();
      if (m1 === 'khist') {
        const kh = M.kHist || [];
        rigRegChart = new Chart(c1.getContext('2d'), {
          type: 'bar',
          data: {
            labels: kh.map(x => x.lbl + ' off.'),
            datasets: [{ label: 'Gare competitive', data: kh.map(x => x.n), backgroundColor: ['#dc2626', '#ea580c', '#d97706', '#0284c7', '#0f766e', '#1e3a8a'], borderRadius: 5 }]
          },
          options: {
            devicePixelRatio: 3, animation: false, responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: { x: { grid: { display: false } }, y: { beginAtZero: true, grid: { color: '#f1f5f9' } } }
          }
        });
      } else {
        const regs = (BID_RIG.regions || []).filter(x => x.r !== 'NAZIONALE / CENTRALE').slice(0, 15);
        rigRegChart = new Chart(c1.getContext('2d'), {
          type: 'bar',
          data: {
            labels: regs.map(x => x.r.replace('FRIULI-VENEZIA GIULIA', 'FRIULI-VG').replace('TRENTINO-ALTO ADIGE', 'TRENTINO-AA').replace('EMILIA-ROMAGNA', 'EMILIA-ROM.')),
            datasets: [
              { label: 'Coppie Asimmetriche (Cover)', data: regs.map(x => x.cv), backgroundColor: regs.map(x => (rg && x.r === rg) ? '#7f1d1d' : '#dc2626'), stack: 's', borderRadius: 3, yAxisID: 'y' },
              { label: 'Coppie in Rotazione', data: regs.map(x => x.rt), backgroundColor: regs.map(x => (rg && x.r === rg) ? '#92400e' : '#f59e0b'), stack: 's', borderRadius: 3, yAxisID: 'y' },
              { type: 'line', label: 'Media offerenti/gara', data: regs.map(x => x.avgK), borderColor: '#0284c7', backgroundColor: '#ffffff', borderWidth: 2.4, pointRadius: 3.5, tension: 0.25, yAxisID: 'y1' }
            ]
          },
          options: {
            devicePixelRatio: 3, animation: false, responsive: true, maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom', labels: { boxWidth: 11, font: { size: 10 } } } },
            scales: {
              x: { stacked: true, grid: { display: false }, ticks: { font: { size: 9.5 }, maxRotation: 40 } },
              y: { stacked: true, beginAtZero: true, position: 'left', title: { display: true, text: 'N° Coppie', font: { size: 10, weight: '700' } }, grid: { color: '#f1f5f9' } },
              y1: { beginAtZero: true, position: 'right', title: { display: true, text: 'Media Off.', font: { size: 10, weight: '700' } }, grid: { drawOnChartArea: false } }
            }
          }
        });
      }
    }

    // Chart 2
    const c2 = document.getElementById('rig-scatter-chart');
    if (c2) {
      if (rigScatterChart) rigScatterChart.destroy();
      if (m2 === 'ents') {
        const topE = enRows.slice(0, 12);
        rigScatterChart = new Chart(c2.getContext('2d'), {
          type: 'bar',
          data: {
            labels: topE.map(e => e.sa.slice(0, 26)),
            datasets: [
              { label: 'Coppie Asimmetriche', data: topE.map(e => e.cv), backgroundColor: '#dc2626', stack: 'e', borderRadius: 3 },
              { label: 'Rotazione', data: topE.map(e => e.rt), backgroundColor: '#f59e0b', stack: 'e', borderRadius: 3 }
            ]
          },
          options: {
            devicePixelRatio: 3, indexAxis: 'y', animation: false, responsive: true, maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom', labels: { boxWidth: 11, font: { size: 10 } } } },
            scales: { x: { stacked: true, beginAtZero: true, grid: { color: '#f1f5f9' } }, y: { stacked: true, grid: { display: false }, ticks: { font: { size: 9.5, weight: '600' } } } }
          }
        });
      } else {
        const pts = wrRows.slice(0, 80).map(x => ({
          x: x.exp, y: x.wr,
          r: Math.max(4, Math.min(13, Math.sqrt(x.wins) * 1.6)),
          _item: x
        }));
        rigScatterChart = new Chart(c2.getContext('2d'), {
          type: 'bubble',
          data: {
            datasets: [
              { label: 'Imprese anomale (p<0,001)', data: pts, backgroundColor: 'rgba(124, 58, 237, 0.55)', borderColor: '#6d28d9', borderWidth: 1.2 },
              { type: 'line', label: 'Atteso casuale (1:1)', data: [{ x: 0, y: 0 }, { x: 50, y: 50 }], borderColor: '#94a3b8', borderDash: [5, 4], borderWidth: 1.5, pointRadius: 0 }
            ]
          },
          options: {
            devicePixelRatio: 3, animation: false, responsive: true, maintainAspectRatio: false,
            plugins: {
              legend: { position: 'bottom', labels: { boxWidth: 11, font: { size: 10 } } },
              tooltip: {
                callbacks: {
                  label: ctx => {
                    const it = ctx.raw?._item;
                    if (!it) return 'Linea di attesa casuale (1/k)';
                    return `${it.n}: ${it.wins}/${it.bids} (${it.wr}% vs atteso ${it.exp}%, ${it.rat}×)`;
                  }
                }
              }
            },
            scales: {
              x: { beginAtZero: true, max: 50, title: { display: true, text: 'Tasso vittoria atteso casuale 1/k (%)', font: { size: 10, weight: '700' } }, grid: { color: '#f1f5f9' } },
              y: { beginAtZero: true, max: 105, title: { display: true, text: 'Tasso vittoria reale (%)', font: { size: 10, weight: '700' } }, grid: { color: '#f1f5f9' } }
            }
          }
        });
      }
    }
  }

  // =========================================================================
  // Galassia Partecipate (MEF Tesoro 2023 TUSP + ANAC BDNCP Cross-Link)
  // =========================================================================
  function getFilteredPartRows(tk) {
    const q = (state.anacSearch || '').trim().toLowerCase();
    const rg = state.anacReg;
    const filt = (arr, getText, getReg) => arr.filter(x => {
      if (rg && getReg(x) !== rg) return false;
      if (q && !(getText(x) || '').toLowerCase().includes(q)) return false;
      return true;
    });
    if (tk === 'part_loss') return applyAnacSort('part_loss', filt(PART_DATA.losses || [], x => `${x.n} ${x.cf} ${x.topS} ${x.ateco} ${x.r}`, x => x.r));
    if (tk === 'part_shell') return applyAnacSort('part_shell', filt(PART_DATA.shells || [], x => `${x.n} ${x.cf} ${x.topS} ${x.ateco} ${x.r}`, x => x.r));
    if (tk === 'part_anac') return applyAnacSort('part_anac', filt(PART_DATA.anacLinked || [], x => `${x.n} ${x.cf} ${x.topS} ${x.role} ${x.r}`, x => x.r));
    return applyAnacSort('part_pa', filt(PART_DATA.topPAs || [], x => `${x.n} ${x.cf} ${x.cat} ${x.top} ${x.r}`, x => x.r));
  }

  function renderPartecipateView(slot) {
    const M = PART_DATA.meta || {};
    if (!M.totCompanies) {
      slot.innerHTML = `<div style="padding:24px; text-align:center; color:var(--muted);">Dati MEF Partecipazioni PA non caricati.</div>`;
      return;
    }
    const rg = state.anacReg;
    const scope = rg || 'Tutta Italia';
    const tk = state.anacPartTbl || 'part_pa';
    const c1m = state.anacPartC1Mode || 'reg';
    const c2m = state.anacPartC2Mode || 'ateco';

    const regRow = rg ? (PART_DATA.regions || []).find(x => x.r === rg) : null;
    const kComp = regRow ? regRow.n : M.totCompanies;
    const kLoss4 = regRow ? regRow.loss4 : M.totLoss4;
    const kNegEq = regRow ? regRow.negEq : M.totNegEq;
    const kShell = regRow ? regRow.shell : M.totShell;
    const kLiq = regRow ? regRow.liq : M.totLiq;
    const kAnac = regRow ? regRow.anac : M.totAnacLinked;
    const kLossEur = regRow ? regRow.loss23Eur : M.totLoss23Eur;

    const paRows = getFilteredPartRows('part_pa');
    const lsRows = getFilteredPartRows('part_loss');
    const shRows = getFilteredPartRows('part_shell');
    const anRows = getFilteredPartRows('part_anac');

    let tblHtml = '';
    if (tk === 'part_pa') {
      tblHtml = `<div class="table-wrap"><table class="data-tbl">
        <thead><tr>
          ${thS('part_pa', 'n', 'Ente Pubblico Socio')}${thS('part_pa', 'cat', 'Categoria')}${thS('part_pa', 'r', 'Regione')}
          ${thS('part_pa', 'nP', 'Partecipate', 'num')}${thS('part_pa', 'nL', 'Perd. ≥4/5a', 'num')}
          ${thS('part_pa', 'nSh', 'TUSP lett. b', 'num')}${thS('part_pa', 'nLq', 'In Liq.', 'num')}
          ${thS('part_pa', 'nA', 'In ANAC', 'num')}${thS('part_pa', 'on', 'Oneri Dich.', 'num')}
          <th>Principale Partecipata</th>
        </tr></thead>
        <tbody>${paRows.slice(0, 60).map(x => `<tr ${x.cid ? `data-open-comune="${escHtml(x.cid)}" style="cursor:pointer;"` : ''}>
          <td><strong>${escHtml(x.n)}</strong><div style="font-size:10.5px;color:var(--subtle);">${escHtml(x.cf)}${x.cid ? ' · Clicca per Scheda Comune' : ''}</div></td>
          <td><span class="badge b-gray">${escHtml(x.cat)}</span></td>
          <td>${escHtml(x.r)}</td>
          <td class="num"><strong>${fmtInt(x.nP)}</strong></td>
          <td class="num" style="color:${x.nL > 0 ? 'var(--danger)' : 'inherit'};font-weight:${x.nL > 0 ? '700' : '400'};">${fmtInt(x.nL)}</td>
          <td class="num" style="color:${x.nSh > 0 ? 'var(--warn)' : 'inherit'};font-weight:${x.nSh > 0 ? '700' : '400'};">${fmtInt(x.nSh)}</td>
          <td class="num">${fmtInt(x.nLq)}</td>
          <td class="num" style="color:${x.nA > 0 ? '#0f766e' : 'inherit'};font-weight:${x.nA > 0 ? '700' : '400'};">${fmtInt(x.nA)}</td>
          <td class="num">${x.on > 0 ? fmtEur(x.on) : '—'}</td>
          <td style="font-size:11.5px;max-width:210px;">${escHtml(x.top)}</td>
        </tr>`).join('')}</tbody>
      </table></div>`;
    } else if (tk === 'part_loss') {
      tblHtml = `<div class="table-wrap"><table class="data-tbl">
        <thead><tr>
          ${thS('part_loss', 'n', 'Società Partecipata (P.IVA)')}${thS('part_loss', 'r', 'Regione')}
          ${thS('part_loss', 'lYrs', 'Anni in Perd. /5', 'num')}${thS('part_loss', 'r23', 'Risultato 2023', 'num')}
          ${thS('part_loss', 'pn', 'Patrimonio Netto', 'num')}${thS('part_loss', 'add', 'Add. / Amm.', 'num')}
          ${thS('part_loss', 'soci', 'N° Soci PA', 'num')}${thS('part_loss', 'topS', 'Principale Socio PA')}
          ${thS('part_loss', 'on', 'Oneri PA', 'num')}
        </tr></thead>
        <tbody>${lsRows.slice(0, 60).map(x => `<tr>
          <td><strong>${escHtml(x.n)}</strong><div style="font-size:10.5px;color:var(--subtle);">${escHtml(x.cf)} · ${escHtml(x.ateco || x.st)}</div></td>
          <td>${escHtml(x.r)}</td>
          <td class="num"><span class="badge ${x.lYrs >= 4 ? 'b-red' : 'b-amber'}">${x.lYrs}/5 anni</span></td>
          <td class="num" style="color:${(x.r23 || 0) < 0 ? 'var(--danger)' : '#059669'};font-weight:700;">${x.r23 != null ? fmtEur(x.r23) : '—'}</td>
          <td class="num" style="color:${(x.pn || 0) < 0 ? 'var(--danger)' : 'inherit'};font-weight:${(x.pn || 0) < 0 ? '700' : '400'};">${x.pn != null ? fmtEur(x.pn) : '—'}</td>
          <td class="num" style="font-size:11px;">${x.add != null ? x.add : '—'} / ${x.amm != null ? x.amm : '—'}</td>
          <td class="num">${fmtInt(x.soci)}</td>
          <td style="font-size:11.5px;max-width:200px;">${escHtml(x.topS)}</td>
          <td class="num">${x.on > 0 ? fmtEur(x.on) : '—'}</td>
        </tr>`).join('')}</tbody>
      </table></div>`;
    } else if (tk === 'part_shell') {
      tblHtml = `<div class="table-wrap"><table class="data-tbl">
        <thead><tr>
          ${thS('part_shell', 'n', 'Società Attiva TUSP art. 20 lett. b (P.IVA)')}${thS('part_shell', 'r', 'Regione')}
          ${thS('part_shell', 'add', 'Dipendenti', 'num')}${thS('part_shell', 'amm', 'Amministratori', 'num')}
          ${thS('part_shell', 'fat', 'Fatt. Medio 3a', 'num')}${thS('part_shell', 'r23', 'Risultato 2023', 'num')}
          ${thS('part_shell', 'soci', 'Soci PA', 'num')}${thS('part_shell', 'topS', 'Principale Socio PA')}
          ${thS('part_shell', 'esito', 'Esito Ricognizione')}
        </tr></thead>
        <tbody>${shRows.slice(0, 60).map(x => `<tr>
          <td><strong>${escHtml(x.n)}</strong><div style="font-size:10.5px;color:var(--subtle);">${escHtml(x.cf)} · ${escHtml(x.ateco)}</div></td>
          <td>${escHtml(x.r)}</td>
          <td class="num" style="color:var(--danger);font-weight:700;">${x.add != null ? fmtInt(x.add) : '0'}</td>
          <td class="num"><span class="badge b-amber">${x.amm != null ? fmtInt(x.amm) : '0'} amm.</span></td>
          <td class="num">${x.fat != null ? fmtEur(x.fat) : '—'}</td>
          <td class="num" style="color:${(x.r23 || 0) < 0 ? 'var(--danger)' : 'inherit'};">${x.r23 != null ? fmtEur(x.r23) : '—'}</td>
          <td class="num">${fmtInt(x.soci)}</td>
          <td style="font-size:11.5px;max-width:190px;">${escHtml(x.topS)}</td>
          <td style="font-size:11px;">${escHtml(x.esito)}</td>
        </tr>`).join('')}</tbody>
      </table></div>`;
    } else {
      tblHtml = `<div class="table-wrap"><table class="data-tbl">
        <thead><tr>
          ${thS('part_anac', 'n', 'Società Partecipata nel Radar ANAC')}${thS('part_anac', 'r', 'Regione')}
          ${thS('part_anac', 'role', 'Ruolo ANAC')}${thS('part_anac', 'aSc', 'Score ANAC', 'num')}
          ${thS('part_anac', 'saEur', 'Appalti Banditi (SA)', 'num')}${thS('part_anac', 'spEur', 'Appalti Vinti (Forn.)', 'num')}
          ${thS('part_anac', 'lYrs', 'Perdite /5a', 'num')}${thS('part_anac', 'r23', 'Ris. 2023', 'num')}
          ${thS('part_anac', 'topS', 'Principale Socio PA')}
        </tr></thead>
        <tbody>${anRows.slice(0, 60).map(x => `<tr>
          <td><strong>${escHtml(x.n)}</strong><div style="font-size:10.5px;color:var(--subtle);">${escHtml(x.cf)} · ${x.soci} soci PA${x.isLiq ? ' · <strong style="color:var(--danger);">IN LIQ.</strong>' : ''}</div></td>
          <td>${escHtml(x.r)}</td>
          <td><span class="badge b-teal">${escHtml(x.role)}</span></td>
          <td class="num">${x.aSc > 0 ? `<span class="badge ${x.aSc >= 8 ? 'b-red' : 'b-amber'}">${x.aSc}</span>` : '—'}</td>
          <td class="num">${x.saEur > 0 ? fmtEur(x.saEur) : '—'}</td>
          <td class="num">${x.spEur > 0 ? fmtEur(x.spEur) : '—'}</td>
          <td class="num">${x.lYrs >= 4 ? `<span class="badge b-red">${x.lYrs}/5</span>` : `${x.lYrs}/5`}</td>
          <td class="num" style="color:${(x.r23 || 0) < 0 ? 'var(--danger)' : '#059669'};">${x.r23 != null ? fmtEur(x.r23) : '—'}</td>
          <td style="font-size:11.5px;max-width:190px;">${escHtml(x.topS)}</td>
        </tr>`).join('')}</tbody>
      </table></div>`;
    }

    slot.innerHTML = `
      <div class="kpi-grid" style="margin-bottom:14px;">
        <div class="kpi-card"><div class="kpi-label">Società Partecipate (${escHtml(scope)})</div><div class="kpi-val" style="color:var(--navy-900);">${fmtInt(kComp)}</div><div class="kpi-sub">${fmtInt(M.totLinks || 0)} partecipazioni da ${fmtInt(M.totPAs || 0)} PA (${fmtInt(M.comuniMatched || 0)} Comuni)</div></div>
        <div class="kpi-card"><div class="kpi-label">Perdite Croniche (TUSP lett. e)</div><div class="kpi-val" style="color:var(--danger);">${fmtInt(kLoss4)}</div><div class="kpi-sub">&ge; 4/5 anni in perdita · <strong>${fmtInt(kNegEq)}</strong> con PN negativo · Perdite 2023: ${fmtEur(kLossEur)}</div></div>
        <div class="kpi-card"><div class="kpi-label">Scatole Vuote / Amm.&gt;Add. (TUSP b)</div><div class="kpi-val" style="color:var(--warn);">${fmtInt(kShell)}</div><div class="kpi-sub">Società attive con 0 dipendenti o più amministratori che dipendenti</div></div>
        <div class="kpi-card"><div class="kpi-label">In Liquidazione / Concorsuale</div><div class="kpi-val" style="color:#475569;">${fmtInt(kLiq)}</div><div class="kpi-sub">Società in scioglimento, liquidazione o procedura concorsuale</div></div>
        <div class="kpi-card"><div class="kpi-label">Incrocio Radar Appalti ANAC</div><div class="kpi-val" style="color:#0f766e;">${fmtInt(kAnac)}</div><div class="kpi-sub">Partecipate attive in ANAC BDNCP (come Stazione Appaltante o Fornitore)</div></div>
      </div>

      <div class="viz-grid-2" style="margin-bottom:14px;">
        <div class="viz-card">
          <div class="viz-head">
            <div>
              <div class="viz-kicker">CENSIMENTO MEF TESORO 2023 · TUSP D.LGS. 175/2016</div>
              <div class="viz-title" id="part-c1-title">${c1m === 'lossEur' ? 'Perdite d\'esercizio 2023 delle Partecipate per Regione (€ M)' : 'Società Partecipate con segnali TUSP per Regione (Top 15)'}</div>
              <div class="viz-sub" id="part-c1-sub">${c1m === 'lossEur' ? 'Somma delle perdite d\'esercizio 2023 dichiarate dalle società partecipate nella Regione.' : 'Barre impilate: Scatole vuote (TUSP lett. b), In liquidazione, Perdite croniche (≥4/5 anni).'}</div>
            </div>
            <div class="viz-actions">
              <select id="part-c1-mode" class="viz-mini-sel">
                <option value="reg" ${c1m === 'reg' ? 'selected' : ''}>Segnali TUSP per Regione</option>
                <option value="lossEur" ${c1m === 'lossEur' ? 'selected' : ''}>Perdite 2023 (€ M)</option>
              </select>
              <button type="button" class="btn-png" data-dl-chart="partRegChart" title="Scarica infografica PNG">&#8595; PNG</button>
              <button type="button" class="btn-add-rep" data-rep-chart="partRegChart" title="Aggiungi a un tuo Report">+ Report</button>
            </div>
          </div>
          <div class="viz-canvas-wrap" style="height:275px;"><canvas id="part-reg-chart"></canvas></div>
        </div>

        <div class="viz-card">
          <div class="viz-head">
            <div>
              <div class="viz-kicker">SETTORI ATECO &amp; ENTI SOCI · SPESA FUORI BILANCIO</div>
              <div class="viz-title" id="part-c2-title">${c2m === 'pas' ? 'Top 12 Enti Pubblici per Partecipate con segnali TUSP' : 'Top 12 Settori ATECO delle Società Partecipate pubbliche'}</div>
              <div class="viz-sub" id="part-c2-sub">${c2m === 'pas' ? 'Numero di società controllate/partecipate in perdita cronica, scatole vuote o in liquidazione.' : 'Distribuzione settoriale delle 7.979 società censite dal MEF.'}</div>
            </div>
            <div class="viz-actions">
              <select id="part-c2-mode" class="viz-mini-sel">
                <option value="ateco" ${c2m === 'ateco' ? 'selected' : ''}>Top 12 Settori ATECO</option>
                <option value="pas" ${c2m === 'pas' ? 'selected' : ''}>Top 12 Enti Soci</option>
              </select>
              <button type="button" class="btn-png" data-dl-chart="partAtecoChart" title="Scarica infografica PNG">&#8595; PNG</button>
              <button type="button" class="btn-add-rep" data-rep-chart="partAtecoChart" title="Aggiungi a un tuo Report">+ Report</button>
            </div>
          </div>
          <div class="viz-canvas-wrap" style="height:275px;"><canvas id="part-ateco-chart"></canvas></div>
        </div>
      </div>

      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
        <div class="seg-control" id="part-tbl-ctrl">
          <button class="seg-btn ${tk === 'part_pa' ? 'active' : ''}" data-pk="part_pa">Enti Pubblici Soci (${paRows.length})</button>
          <button class="seg-btn ${tk === 'part_loss' ? 'active' : ''}" data-pk="part_loss">Perdite Croniche &amp; PN&lt;0 (${lsRows.length})</button>
          <button class="seg-btn ${tk === 'part_shell' ? 'active' : ''}" data-pk="part_shell">Scatole Vuote / Amm.&gt;Add. (${shRows.length})</button>
          <button class="seg-btn ${tk === 'part_anac' ? 'active' : ''}" data-pk="part_anac">Partecipate in ANAC (${anRows.length})</button>
        </div>
        <span class="card-sub">Fonte ufficiale MEF Dipartimento dell'Economia (dati 2023) · Clicca un Comune per aprirne la Scheda completa.</span>
      </div>
      ${tblHtml}
    `;

    const c1s = document.getElementById('part-c1-mode');
    if (c1s) c1s.onchange = () => { state.anacPartC1Mode = c1s.value; renderAppaltiTab(); };
    const c2s = document.getElementById('part-c2-mode');
    if (c2s) c2s.onchange = () => { state.anacPartC2Mode = c2s.value; renderAppaltiTab(); };
    slot.querySelectorAll('#part-tbl-ctrl .seg-btn').forEach(b => {
      b.onclick = () => { state.anacPartTbl = b.dataset.pk; renderAppaltiTab(); };
    });
    slot.querySelectorAll('tr[data-open-comune]').forEach(tr => {
      tr.onclick = () => { const cm = COMUNI.find(x => x.id === tr.dataset.openComune); if (cm) openDrawer(cm); };
    });
    bindAnacSortHeaders(slot);

    // Chart 1
    const c1 = document.getElementById('part-reg-chart');
    if (c1) {
      if (partRegChart) partRegChart.destroy();
      const regs = (PART_DATA.regions || []).filter(x => x.r !== 'NAZIONALE / CENTRALE').slice(0, 15);
      const lbls = regs.map(x => x.r.replace('FRIULI-VENEZIA GIULIA', 'FRIULI-VG').replace('TRENTINO-ALTO ADIGE', 'TRENTINO-AA').replace('EMILIA-ROMAGNA', 'EMILIA-ROM.'));
      if (c1m === 'lossEur') {
        const sorted = [...regs].sort((a, b) => b.loss23Eur - a.loss23Eur);
        partRegChart = new Chart(c1.getContext('2d'), {
          type: 'bar',
          data: {
            labels: sorted.map(x => x.r.replace('FRIULI-VENEZIA GIULIA', 'FRIULI-VG').replace('TRENTINO-ALTO ADIGE', 'TRENTINO-AA').replace('EMILIA-ROMAGNA', 'EMILIA-ROM.')),
            datasets: [{ label: 'Perdite 2023 (€ M)', data: sorted.map(x => +(x.loss23Eur / 1e6).toFixed(1)), backgroundColor: sorted.map(x => (rg && x.r === rg) ? '#7f1d1d' : '#dc2626'), borderRadius: 4 }]
          },
          options: {
            devicePixelRatio: 3, animation: false, responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: { x: { grid: { display: false }, ticks: { font: { size: 9.5 }, maxRotation: 40 } }, y: { beginAtZero: true, title: { display: true, text: '€ Milioni', font: { size: 10, weight: '700' } }, grid: { color: '#f1f5f9' } } }
          }
        });
      } else {
        partRegChart = new Chart(c1.getContext('2d'), {
          type: 'bar',
          data: {
            labels: lbls,
            datasets: [
              { label: 'Scatole Vuote / Amm.>Add. (TUSP b)', data: regs.map(x => x.shell), backgroundColor: '#f59e0b', stack: 'p', borderRadius: 3 },
              { label: 'In Liquidazione', data: regs.map(x => x.liq), backgroundColor: '#64748b', stack: 'p', borderRadius: 3 },
              { label: 'Perdite ≥4/5 anni (TUSP e)', data: regs.map(x => x.loss4), backgroundColor: '#dc2626', stack: 'p', borderRadius: 3 }
            ]
          },
          options: {
            devicePixelRatio: 3, animation: false, responsive: true, maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom', labels: { boxWidth: 11, font: { size: 10 } } } },
            scales: {
              x: { stacked: true, grid: { display: false }, ticks: { font: { size: 9.5 }, maxRotation: 40 } },
              y: { stacked: true, beginAtZero: true, title: { display: true, text: 'N° Società', font: { size: 10, weight: '700' } }, grid: { color: '#f1f5f9' } }
            }
          }
        });
      }
    }

    // Chart 2
    const c2 = document.getElementById('part-ateco-chart');
    if (c2) {
      if (partAtecoChart) partAtecoChart.destroy();
      if (c2m === 'pas') {
        const topP = paRows.slice(0, 12);
        partAtecoChart = new Chart(c2.getContext('2d'), {
          type: 'bar',
          data: {
            labels: topP.map(e => e.n.slice(0, 26)),
            datasets: [
              { label: 'Scatole Vuote', data: topP.map(e => e.nSh), backgroundColor: '#f59e0b', stack: 'pa', borderRadius: 3 },
              { label: 'Perdite ≥4/5a', data: topP.map(e => e.nL), backgroundColor: '#dc2626', stack: 'pa', borderRadius: 3 },
              { label: 'Liquidazione', data: topP.map(e => e.nLq), backgroundColor: '#64748b', stack: 'pa', borderRadius: 3 }
            ]
          },
          options: {
            devicePixelRatio: 3, indexAxis: 'y', animation: false, responsive: true, maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom', labels: { boxWidth: 11, font: { size: 10 } } } },
            scales: { x: { stacked: true, beginAtZero: true, grid: { color: '#f1f5f9' } }, y: { stacked: true, grid: { display: false }, ticks: { font: { size: 9.5, weight: '600' } } } }
          }
        });
      } else {
        const at = M.topAteco || [];
        partAtecoChart = new Chart(c2.getContext('2d'), {
          type: 'bar',
          data: {
            labels: at.map(x => x.k.slice(0, 30)),
            datasets: [{ label: 'Società Partecipate', data: at.map(x => x.n), backgroundColor: '#7c3aed', borderRadius: 4 }]
          },
          options: {
            devicePixelRatio: 3, indexAxis: 'y', animation: false, responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: { x: { beginAtZero: true, grid: { color: '#f1f5f9' } }, y: { grid: { display: false }, ticks: { font: { size: 9.5, weight: '600' } } } }
          }
        });
      }
    }
  }

  // =========================================================================
  // Forensic Audit: Benford Law (Nigrini), Surgical Threshold 97-100%, Multi-CIG CUP
  // =========================================================================
  function getFilteredForRows(tk) {
    const q = (state.anacSearch || '').trim().toLowerCase();
    const rg = state.anacReg;
    const filt = (arr, getText, getReg) => arr.filter(x => {
      if (rg && getReg(x) !== rg) return false;
      if (q && !(getText(x) || '').toLowerCase().includes(q)) return false;
      return true;
    });
    if (tk === 'for_surg') return applyAnacSort('for_surg', filt(FOR_CUP.surgicalEnts || [], x => `${x.sa} ${x.cf} ${x.t} ${x.r}`, x => x.r));
    if (tk === 'for_benf') return applyAnacSort('for_benf', filt(FOR_CUP.benfordEnts || [], x => `${x.sa} ${x.cf} ${x.t} ${x.r}`, x => x.r));
    return applyAnacSort('for_cup', filt(FOR_CUP.fragCups || [], x => `${x.cup} ${x.sa} ${x.t} ${x.r} ${x.ogg}`, x => x.r));
  }

  function renderForensicsCupView(slot) {
    const M = FOR_CUP.meta || {};
    if (!M.totValidContracts) {
      slot.innerHTML = `<div style="padding:24px; text-align:center; color:var(--muted);">Dati Benford / Soglia Chirurgica / CUP non caricati.</div>`;
      return;
    }
    const rg = state.anacReg;
    const scope = rg || 'Tutta Italia';
    const tk = state.anacForTbl || 'for_cup';
    const c1m = state.anacForC1Mode || 'benf';
    const c2m = state.anacForC2Mode || 'both';

    const regRow = rg ? (FOR_CUP.regions || []).find(x => x.r === rg) : null;
    const kMad = regRow ? regRow.mad : M.natBenfMad;
    const kMadCls = kMad <= 0.006 ? 'Conforme' : (kMad <= 0.012 ? 'Accettabile' : (kMad <= 0.015 ? 'Marginale' : 'Non conforme'));
    const kSurgCnt = regRow ? regRow.surgCnt : M.surgTotalCnt;
    const kSurgPct = regRow ? regRow.surgPct : M.surgPctNat;
    const kSurgEur = regRow ? regRow.surgEur : M.surgEur;
    const kTopD = regRow ? regRow.topD : M.natBenfTopD;

    const cupRows = getFilteredForRows('for_cup');
    const srgRows = getFilteredForRows('for_surg');
    const bnfRows = getFilteredForRows('for_benf');

    const cigLinks = (arr) => (arr || []).slice(0, 3).map(c =>
      `<a href="https://dati.anticorruzione.it/superset/dashboard/dettaglio_cig/?cig=${encodeURIComponent(c)}" target="_blank" rel="noopener" style="font-weight:700; margin-right:5px;">${escHtml(c)}&nearr;</a>`
    ).join('');

    let tblHtml = '';
    if (tk === 'for_cup') {
      tblHtml = `<div class="table-wrap"><table class="data-tbl">
        <thead><tr>
          ${thS('for_cup', 'cup', 'CUP (OpenCUP ↗)')}${thS('for_cup', 'sa', 'Ente Attuatore')}${thS('for_cup', 'r', 'Regione')}
          ${thS('for_cup', 'nC', 'Tot. CIG', 'num')}${thS('for_cup', 'nSub', 'Dir. Sotto Soglia', 'num')}
          ${thS('for_cup', 'dirE', 'Spesa Diretta Cum.', 'num')}${thS('for_cup', 'totE', 'Costo Totale CUP', 'num')}
          ${thS('for_cup', 'dirP', '% Diretti', 'num')}<th>Oggetto &amp; CIG verificabili</th>
        </tr></thead>
        <tbody>${cupRows.slice(0, 60).map(x => `<tr>
          <td style="white-space:nowrap;"><a href="https://opencup.gov.it/portale/web/opencup/home/progetto/-/cup/${encodeURIComponent(x.cup)}" target="_blank" rel="noopener" style="font-weight:800; color:var(--navy-900);">${escHtml(x.cup)} &nearr;</a><div style="font-size:10px;color:var(--subtle);">${escHtml(x.yrs)}</div></td>
          <td ${x.cid ? `data-open-comune="${escHtml(x.cid)}" style="cursor:pointer;"` : ''}><strong>${escHtml(x.sa)}</strong><div style="font-size:10.5px;color:var(--subtle);">${escHtml(x.t)}</div></td>
          <td>${escHtml(x.r)}</td>
          <td class="num"><strong>${fmtInt(x.nC)}</strong></td>
          <td class="num"><span class="badge b-red">${fmtInt(x.nSub)} dir.</span></td>
          <td class="num" style="color:var(--danger);font-weight:700;">${fmtEur(x.dirE)}</td>
          <td class="num">${fmtEur(x.totE)}</td>
          <td class="num">${x.dirP}%</td>
          <td style="max-width:250px;font-size:11px;">${escHtml(x.ogg)}<div style="margin-top:3px;">${cigLinks(x.cigs)} <button type="button" class="btn btn-outline btn-sm" style="padding:1px 6px;font-size:10px;border-color:#0f766e;color:#0f766e;" data-foia-cup="${escHtml(x.cup)}" title="Prepara istanza FOIA su questo CUP">&#9993; FOIA</button></div></td>
        </tr>`).join('')}</tbody>
      </table></div>`;
    } else if (tk === 'for_surg') {
      tblHtml = `<div class="table-wrap"><table class="data-tbl">
        <thead><tr>
          ${thS('for_surg', 'sa', 'Ente Appaltante')}${thS('for_surg', 't', 'Tipologia')}${thS('for_surg', 'r', 'Regione')}
          ${thS('for_surg', 'dir40', 'Diretti ≥40k', 'num')}${thS('for_surg', 'sCnt', 'In 97–100%', 'num')}
          ${thS('for_surg', 'sPct', '% Chirurgici', 'num')}${thS('for_surg', 'maxP', 'Picco %', 'num')}
          ${thS('for_surg', 'sEur', 'Valore Fascia', 'num')}<th>CIG verificabili</th>
        </tr></thead>
        <tbody>${srgRows.slice(0, 60).map(x => `<tr>
          <td ${x.cid ? `data-open-comune="${escHtml(x.cid)}" style="cursor:pointer;"` : ''}><strong>${escHtml(x.sa)}</strong><div style="font-size:10.5px;color:var(--subtle);">${escHtml(x.cf)}</div></td>
          <td><span class="badge b-gray">${escHtml(x.t)}</span></td>
          <td>${escHtml(x.r)}</td>
          <td class="num">${fmtInt(x.dir40)}</td>
          <td class="num"><strong style="color:var(--danger);">${fmtInt(x.sCnt)}</strong></td>
          <td class="num"><span class="badge ${x.sPct >= 25 ? 'b-red' : 'b-amber'}">${x.sPct}%</span></td>
          <td class="num" style="font-weight:700;">${x.maxP.toFixed(2)}%</td>
          <td class="num">${fmtEur(x.sEur)}</td>
          <td style="font-size:11px;white-space:nowrap;">${cigLinks(x.cigs)}</td>
        </tr>`).join('')}</tbody>
      </table></div>`;
    } else {
      tblHtml = `<div class="table-wrap"><table class="data-tbl">
        <thead><tr>
          ${thS('for_benf', 'sa', 'Ente Appaltante (≥ 150 appalti)')}${thS('for_benf', 't', 'Tipologia')}${thS('for_benf', 'r', 'Regione')}
          ${thS('for_benf', 'n', 'Contratti N', 'num')}${thS('for_benf', 'mad', 'MAD Nigrini', 'num')}
          ${thS('for_benf', 'chi2', 'Chi-Quadro χ²', 'num')}${thS('for_benf', 'topD', 'Cifra Picco', 'num')}
          ${thS('for_benf', 'topDiff', 'Eccesso vs Benford', 'num')}
        </tr></thead>
        <tbody>${bnfRows.slice(0, 60).map(x => `<tr>
          <td ${x.cid ? `data-open-comune="${escHtml(x.cid)}" style="cursor:pointer;"` : ''}><strong>${escHtml(x.sa)}</strong><div style="font-size:10.5px;color:var(--subtle);">${escHtml(x.cf)}</div></td>
          <td><span class="badge b-gray">${escHtml(x.t)}</span></td>
          <td>${escHtml(x.r)}</td>
          <td class="num">${fmtInt(x.n)}</td>
          <td class="num"><span class="badge ${x.mad >= 0.03 ? 'b-red' : 'b-amber'}">${x.mad.toFixed(4)}</span></td>
          <td class="num">${fmtInt(Math.round(x.chi2))}</td>
          <td class="num"><strong>Cifra ${x.topD}</strong></td>
          <td class="num" style="color:var(--danger);font-weight:700;">+${x.topDiff.toFixed(1)} pp</td>
        </tr>`).join('')}</tbody>
      </table></div>`;
    }

    slot.innerHTML = `
      <div class="kpi-grid" style="margin-bottom:14px;">
        <div class="kpi-card"><div class="kpi-label">Benford MAD Nigrini (${escHtml(scope)})</div><div class="kpi-val" style="color:${kMad > 0.015 ? 'var(--danger)' : '#0f766e'};">${kMad.toFixed(4)}</div><div class="kpi-sub">${kMadCls} · Picco su cifra <strong>${kTopD}</strong> · ${fmtInt(M.benfNonConfEnts || 0)} enti &gt; 0,015</div></div>
        <div class="kpi-card"><div class="kpi-label">Soglia Chirurgica 97–100% (${escHtml(scope)})</div><div class="kpi-val" style="color:var(--danger);">${fmtInt(kSurgCnt)}</div><div class="kpi-sub">${fmtEur(kSurgEur)} · Serv.140k: ${fmtInt(M.surgS140 || 0)} · Lav.150k: ${fmtInt(M.surgL150 || 0)}</div></div>
        <div class="kpi-card"><div class="kpi-label">Quota Chirurgica su Diretti &ge;40k</div><div class="kpi-val" style="color:var(--warn);">${kSurgPct}%</div><div class="kpi-sub">Su ${fmtInt(M.surgDir40k || 0)} affidamenti diretti puri &ge; € 40k (no AQ/Consip)</div></div>
        <div class="kpi-card"><div class="kpi-label">Progetti CUP Mappati (ANAC)</div><div class="kpi-val" style="color:var(--navy-900);">${fmtInt(M.totCupsMapped || 0)}</div><div class="kpi-sub">Di cui <strong>${fmtInt(M.totCupsMulti5 || 0)}</strong> CUP divisi in &ge; 5 CIG distinti</div></div>
        <div class="kpi-card"><div class="kpi-label">CUP Frammentati con Diretti</div><div class="kpi-val" style="color:#7c3aed;">${fmtInt(M.totCupsFragDir || 0)}</div><div class="kpi-sub">&ge; 4 affidamenti diretti sotto soglia sullo stesso CUP (&ge; € 300k tot.)</div></div>
      </div>

      <div class="viz-grid-2" style="margin-bottom:14px;">
        <div class="viz-card">
          <div class="viz-head">
            <div>
              <div class="viz-kicker">TEST FORENSE DI BENFORD · ${fmtInt(M.totValidContracts || 0)} CONTRATTI ANAC</div>
              <div class="viz-title" id="for-c1-title">${c1m === 'regSurg' ? '% Affidamenti in Soglia Chirurgica (97–100%) per Regione' : `Legge di Benford (1ª cifra 1–9) — ${escHtml(scope)}`}</div>
              <div class="viz-sub" id="for-c1-sub">${c1m === 'regSurg' ? 'Quota di affidamenti diretti ≥ € 40k posizionati negli ultimi 3% prima del tetto legale.' : 'Barre = frequenza reale degli importi ANAC (esclusi AQ) · Linea tratteggiata = curva teorica Benford.'}</div>
            </div>
            <div class="viz-actions">
              <select id="for-c1-mode" class="viz-mini-sel">
                <option value="benf" ${c1m === 'benf' ? 'selected' : ''}>Benford 1ª Cifra</option>
                <option value="regSurg" ${c1m === 'regSurg' ? 'selected' : ''}>% Chirurgica x Regione</option>
              </select>
              <button type="button" class="btn-png" data-dl-chart="forBenfChart" title="Scarica infografica PNG">&#8595; PNG</button>
              <button type="button" class="btn-add-rep" data-rep-chart="forBenfChart" title="Aggiungi a un tuo Report">+ Report</button>
            </div>
          </div>
          <div class="viz-canvas-wrap" style="height:275px;"><canvas id="for-benf-chart"></canvas></div>
        </div>

        <div class="viz-card">
          <div class="viz-head">
            <div>
              <div class="viz-kicker">ISTROGRAMMA ALTA RISOLUZIONE (€ 1.000 / BARRA) · € 130k – € 155k</div>
              <div class="viz-title" id="for-c2-title">Muro Chirurgico sugli Affidamenti Diretti (€ 139k Servizi · € 149k Lavori)</div>
              <div class="viz-sub" id="for-c2-sub">Ogni barra copre una fascia di € 1.000: nota il picco verticale esatto a € 139k (tetto € 140k) e € 149k (tetto € 150k).</div>
            </div>
            <div class="viz-actions">
              <select id="for-c2-mode" class="viz-mini-sel">
                <option value="both" ${c2m === 'both' ? 'selected' : ''}>Servizi + Lavori</option>
                <option value="serv" ${c2m === 'serv' ? 'selected' : ''}>Solo Servizi (€ 140k)</option>
                <option value="lav" ${c2m === 'lav' ? 'selected' : ''}>Solo Lavori (€ 150k)</option>
              </select>
              <button type="button" class="btn-png" data-dl-chart="forSurgChart" title="Scarica infografica PNG">&#8595; PNG</button>
              <button type="button" class="btn-add-rep" data-rep-chart="forSurgChart" title="Aggiungi a un tuo Report">+ Report</button>
            </div>
          </div>
          <div class="viz-canvas-wrap" style="height:275px;"><canvas id="for-surg-chart"></canvas></div>
        </div>
      </div>

      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
        <div class="seg-control" id="for-tbl-ctrl">
          <button class="seg-btn ${tk === 'for_cup' ? 'active' : ''}" data-fk="for_cup">Opere Frammentate per CUP (${cupRows.length})</button>
          <button class="seg-btn ${tk === 'for_surg' ? 'active' : ''}" data-fk="for_surg">Enti Soglia Chirurgica 97–100% (${srgRows.length})</button>
          <button class="seg-btn ${tk === 'for_benf' ? 'active' : ''}" data-fk="for_benf">Enti Fuori Benford MAD&gt;0,015 (${bnfRows.length})</button>
        </div>
        <span class="card-sub">Clicca qualsiasi CUP per verificarlo su OpenCUP · Clicca CIG &nearr; per l'atto ANAC · Clicca un Comune per la Scheda.</span>
      </div>
      ${tblHtml}
    `;

    const c1s = document.getElementById('for-c1-mode');
    if (c1s) c1s.onchange = () => { state.anacForC1Mode = c1s.value; renderAppaltiTab(); };
    const c2s = document.getElementById('for-c2-mode');
    if (c2s) c2s.onchange = () => { state.anacForC2Mode = c2s.value; renderAppaltiTab(); };
    slot.querySelectorAll('#for-tbl-ctrl .seg-btn').forEach(b => {
      b.onclick = () => { state.anacForTbl = b.dataset.fk; renderAppaltiTab(); };
    });
    slot.querySelectorAll('[data-open-comune]').forEach(el => {
      el.onclick = () => { const cm = COMUNI.find(x => x.id === el.dataset.openComune); if (cm) openDrawer(cm); };
    });
    bindAnacSortHeaders(slot);

    // Chart 1: Benford or Regional Surgical %
    const c1 = document.getElementById('for-benf-chart');
    if (c1) {
      if (forBenfChart) forBenfChart.destroy();
      if (c1m === 'regSurg') {
        const regs = (FOR_CUP.regions || []).filter(x => x.r !== 'NAZIONALE / CENTRALE').slice(0, 15);
        forBenfChart = new Chart(c1.getContext('2d'), {
          type: 'bar',
          data: {
            labels: regs.map(x => x.r.replace('FRIULI-VENEZIA GIULIA', 'FRIULI-VG').replace('TRENTINO-ALTO ADIGE', 'TRENTINO-AA').replace('EMILIA-ROMAGNA', 'EMILIA-ROM.')),
            datasets: [{ label: '% Diretti in Soglia 97–100%', data: regs.map(x => x.surgPct), backgroundColor: regs.map(x => (rg && x.r === rg) ? '#7f1d1d' : '#dc2626'), borderRadius: 4 }]
          },
          options: {
            devicePixelRatio: 3, indexAxis: 'y', animation: false, responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: { x: { beginAtZero: true, grid: { color: '#f1f5f9' }, ticks: { callback: v => v + '%' } }, y: { grid: { display: false }, ticks: { font: { size: 9.5, weight: '600' } } } }
          }
        });
      } else {
        const obs = regRow ? regRow.obs : (M.natBenfObs || []);
        const theo = M.natBenfTheo || [];
        forBenfChart = new Chart(c1.getContext('2d'), {
          type: 'bar',
          data: {
            labels: ['1', '2', '3', '4', '5', '6', '7', '8', '9'],
            datasets: [
              { label: `Osservato (${scope})`, data: obs, backgroundColor: obs.map((v, i) => (v - (theo[i] || 0) >= 1.5) ? '#dc2626' : '#0284c7'), borderRadius: 5, order: 2 },
              { type: 'line', label: 'Benford Teorico log10(1+1/d)', data: theo, borderColor: '#0b1f3a', borderDash: [5, 4], backgroundColor: '#ffffff', borderWidth: 2.5, pointRadius: 4, tension: 0.25, order: 1 }
            ]
          },
          options: {
            devicePixelRatio: 3, animation: false, responsive: true, maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom', labels: { boxWidth: 11, font: { size: 10.5 } } } },
            scales: {
              x: { title: { display: true, text: 'Prima cifra significativa dell\'importo', font: { size: 10, weight: '700' } }, grid: { display: false } },
              y: { beginAtZero: true, title: { display: true, text: 'Frequenza (%)', font: { size: 10, weight: '700' } }, grid: { color: '#f1f5f9' }, ticks: { callback: v => v + '%' } }
            }
          }
        });
      }
    }

    // Chart 2: € 1k Resolution Histogram € 130k..155k
    const c2 = document.getElementById('for-surg-chart');
    if (c2) {
      if (forSurgChart) forSurgChart.destroy();
      const lbls = M.hist1kLabels || [];
      const ds = [];
      if (c2m === 'both' || c2m === 'serv') {
        ds.push({
          label: 'Servizi/Forn. 2023–26 (tetto € 140k)',
          data: M.hist1kServ || [],
          backgroundColor: lbls.map((_, i) => (i >= 6 && i <= 9) ? '#dc2626' : '#93c5fd'),
          borderRadius: 3
        });
      }
      if (c2m === 'both' || c2m === 'lav') {
        ds.push({
          label: 'Lavori 2020–26 (tetto € 150k)',
          data: M.hist1kLav || [],
          backgroundColor: lbls.map((_, i) => (i >= 16 && i <= 19) ? '#d97706' : '#cbd5e1'),
          borderRadius: 3
        });
      }
      forSurgChart = new Chart(c2.getContext('2d'), {
        type: 'bar',
        data: { labels: lbls, datasets: ds },
        options: {
          devicePixelRatio: 3, animation: false, responsive: true, maintainAspectRatio: false,
          plugins: { legend: { position: 'bottom', labels: { boxWidth: 11, font: { size: 10 } } } },
          scales: {
            x: { grid: { display: false }, ticks: { font: { size: 9 }, maxRotation: 45 } },
            y: { beginAtZero: true, title: { display: true, text: 'N° Affidamenti Diretti', font: { size: 10, weight: '700' } }, grid: { color: '#f1f5f9' } }
          }
        }
      });
    }
  }

  // =========================================================================
  // Fondi UE OpenCoesione (2014-2027) & Doppio Flusso Pubblico (UE + ANAC)
  // =========================================================================
  function getFilteredEuRows(tk) {
    const q = (state.anacSearch || '').trim().toLowerCase();
    const rg = state.anacReg;
    const filt = (arr, getText, getReg) => arr.filter(x => {
      if (rg && getReg && getReg(x) !== rg) return false;
      if (q && !(getText(x) || '').toLowerCase().includes(q)) return false;
      return true;
    });
    if (tk === 'eu_stall') return applyAnacSort('eu_stall', filt(EU_COH.stalled || [], x => `${x.tit} ${x.cup} ${x.att} ${x.fnd} ${x.tema} ${x.r}`, x => x.r));
    if (tk === 'eu_att') return applyAnacSort('eu_att', filt(EU_COH.attuatori || [], x => `${x.n} ${x.cf} ${x.r}`, x => x.r));
    return applyAnacSort('eu_double', filt(EU_COH.doubleFlow || [], x => `${x.n} ${x.p} ${x.fnd} ${x.cup}`, null));
  }

  function renderEuCohesionView(slot) {
    const M = EU_COH.meta || {};
    if (!M.totProjects) {
      slot.innerHTML = `<div style="padding:24px; text-align:center; color:var(--muted);">Dati OpenCoesione non caricati.</div>`;
      return;
    }
    const rg = state.anacReg;
    const scope = rg || 'Tutta Italia';
    const tk = state.anacEuTbl || 'eu_double';
    const c1m = state.anacEuC1Mode || 'reg';
    const c2m = state.anacEuC2Mode || 'themes';

    const regRow = rg ? (EU_COH.regions || []).find(x => x.r === rg) : null;
    const kFin14 = regRow ? regRow.f14 : M.fin14;
    const kPct14 = regRow ? regRow.pct14 : M.pct14;
    const kFin21 = regRow ? regRow.f21 : M.fin21;
    const kPct21 = regRow ? regRow.pct21 : M.pct21;
    const kStall = regRow ? regRow.nSt : M.totStalledCnt;
    const kStFin = regRow ? regRow.stFin : M.totStalledFin;

    const dblRows = getFilteredEuRows('eu_double');
    const stlRows = getFilteredEuRows('eu_stall');
    const attRows = getFilteredEuRows('eu_att');

    let tblHtml = '';
    if (tk === 'eu_double') {
      tblHtml = `<div class="table-wrap"><table class="data-tbl">
        <thead><tr>
          ${thS('eu_double', 'n', 'Impresa / P.IVA (Solo Persone Giuridiche)')}
          ${thS('eu_double', 'euEur', 'Fondi UE (OpenCoes.)', 'num')}${thS('eu_double', 'nEu', 'Prog. UE', 'num')}
          ${thS('eu_double', 'fnd', 'Fondi / Cicli')}
          ${thS('eu_double', 'anacEur', 'Appalti ANAC Vinti', 'num')}${thS('eu_double', 'anacCnt', 'CIG ANAC', 'num')}
          ${thS('eu_double', 'dPct', '% Senza Gara', 'num')}${thS('eu_double', 'totFlow', 'Flusso Pubbl. Tot.', 'num')}
          <th>Verifica CUP</th>
        </tr></thead>
        <tbody>${dblRows.slice(0, 60).map(x => `<tr data-open-piva="${escHtml(x.p)}" data-piva-name="${escHtml(x.n)}" style="cursor:pointer;" title="Clicca per aprire il Dossier Unificato Impresa">
          <td><strong style="color:var(--navy-900);text-decoration:underline dotted;">${escHtml(x.n)}</strong><div style="font-size:10.5px;color:var(--subtle);">P.IVA ${escHtml(x.p)} · ${fmtInt(x.nEnt)} enti ANAC · Apri Dossier</div></td>
          <td class="num" style="color:#0284c7;font-weight:700;">${fmtEur(x.euEur)}</td>
          <td class="num">${fmtInt(x.nEu)}</td>
          <td><span class="badge b-teal">${escHtml(x.fnd)}</span> <span style="font-size:10.5px;color:var(--subtle);">${escHtml(x.cycs)}</span></td>
          <td class="num" style="color:var(--navy-900);font-weight:700;">${fmtEur(x.anacEur)}</td>
          <td class="num">${fmtInt(x.anacCnt)}</td>
          <td class="num" style="color:${x.dPct >= 50 ? 'var(--danger)' : 'inherit'};font-weight:${x.dPct >= 50 ? '700' : '400'};">${x.dPct}%</td>
          <td class="num"><strong>${fmtEur(x.totFlow)}</strong></td>
          <td style="white-space:nowrap;font-size:11px;">${x.cup ? `<a href="https://opencup.gov.it/portale/web/opencup/home/progetto/-/cup/${encodeURIComponent(x.cup)}" target="_blank" rel="noopener" style="font-weight:700;">${escHtml(x.cup)} &nearr;</a>` : '—'}</td>
        </tr>`).join('')}</tbody>
      </table></div>`;
    } else if (tk === 'eu_stall') {
      tblHtml = `<div class="table-wrap"><table class="data-tbl">
        <thead><tr>
          ${thS('eu_stall', 'cyc', 'Ciclo')}${thS('eu_stall', 'tit', 'Progetto UE &amp; CUP')}${thS('eu_stall', 'r', 'Regione')}
          ${thS('eu_stall', 'att', 'Soggetto Attuatore')}${thS('eu_stall', 'fin', 'Finanziamento', 'num')}
          ${thS('eu_stall', 'pag', 'Pagamenti Reali', 'num')}${thS('eu_stall', 'pagP', '% Pagato', 'num')}
          ${thS('eu_stall', 'st', 'Stato')}<th>Azioni</th>
        </tr></thead>
        <tbody>${stlRows.slice(0, 60).map((x, idx) => `<tr>
          <td><span class="badge ${x.cyc === '2014-2020' ? 'b-red' : 'b-amber'}">${escHtml(x.cyc)}</span><div style="font-size:10px;color:var(--subtle);">${escHtml(x.fnd)}</div></td>
          <td style="max-width:250px;font-size:11.5px;"><strong>${escHtml(x.tit)}</strong><div style="font-size:10.5px;color:var(--subtle);">${escHtml(x.tema)}${x.cup ? ` · CUP ${escHtml(x.cup)}` : ''}</div></td>
          <td>${escHtml(x.r)}</td>
          <td style="max-width:170px;font-size:11px;">${escHtml(x.att)}</td>
          <td class="num"><strong>${fmtEur(x.fin)}</strong></td>
          <td class="num">${fmtEur(x.pag)}</td>
          <td class="num" style="color:var(--danger);font-weight:700;">${x.pagP}%</td>
          <td style="font-size:11px;">${escHtml(x.st)}${x.endY ? `<div style="font-size:10px;color:var(--subtle);">prev. ${x.endY}</div>` : ''}</td>
          <td style="white-space:nowrap;font-size:11px;">
            ${x.lnk ? `<a href="${escHtml(x.lnk)}" target="_blank" rel="noopener" style="font-weight:700;margin-right:4px;">OC &nearr;</a>` : ''}
            <button type="button" class="btn btn-outline btn-sm" style="padding:1px 6px;font-size:10px;border-color:#0f766e;color:#0f766e;" data-foia-eu="${escHtml(x.cup || String(idx))}" title="Prepara istanza FOIA su questo progetto UE">&#9993; FOIA</button>
          </td>
        </tr>`).join('')}</tbody>
      </table></div>`;
    } else {
      tblHtml = `<div class="table-wrap"><table class="data-tbl">
        <thead><tr>
          ${thS('eu_att', 'n', 'Soggetto Attuatore (PA)')}${thS('eu_att', 'r', 'Regione')}
          ${thS('eu_att', 'nP', 'Progetti UE', 'num')}${thS('eu_att', 'fin', 'Finanziamenti Tot.', 'num')}
          ${thS('eu_att', 'pag', 'Pagamenti Reali', 'num')}${thS('eu_att', 'pagP', '% Speso', 'num')}
          ${thS('eu_att', 'unsp', 'Residuo Non Speso', 'num')}${thS('eu_att', 'nSt', 'Grandi Fermi', 'num')}
        </tr></thead>
        <tbody>${attRows.slice(0, 60).map(x => `<tr ${x.cid ? `data-open-comune="${escHtml(x.cid)}" style="cursor:pointer;"` : ''}>
          <td><strong>${escHtml(x.n)}</strong><div style="font-size:10.5px;color:var(--subtle);">${escHtml(x.cf)}${x.cid ? ' · Clicca per Scheda Comune' : ''}</div></td>
          <td>${escHtml(x.r)}</td>
          <td class="num">${fmtInt(x.nP)}</td>
          <td class="num"><strong>${fmtEur(x.fin)}</strong></td>
          <td class="num">${fmtEur(x.pag)}</td>
          <td class="num" style="color:${x.pagP < 35 ? 'var(--danger)' : '#059669'};font-weight:700;">${x.pagP}%</td>
          <td class="num" style="color:var(--warn);font-weight:700;">${fmtEur(x.unsp)}</td>
          <td class="num">${x.nSt > 0 ? `<span class="badge b-red">${fmtInt(x.nSt)}</span>` : '0'}</td>
        </tr>`).join('')}</tbody>
      </table></div>`;
    }

    slot.innerHTML = `
      <div class="kpi-grid" style="margin-bottom:14px;">
        <div class="kpi-card"><div class="kpi-label">Ciclo UE 2014–2020 (${escHtml(scope)})</div><div class="kpi-val" style="color:var(--navy-900);">${fmtEur(kFin14)}</div><div class="kpi-sub">Pagamenti reali: <strong>${kPct14}%</strong> (${fmtInt(M.totProjects || 0)} progetti 14–27)</div></div>
        <div class="kpi-card"><div class="kpi-label">Ciclo UE 2021–2027 (${escHtml(scope)})</div><div class="kpi-val" style="color:#0284c7;">${fmtEur(kFin21)}</div><div class="kpi-sub">Avanzamento pagamenti 2021–27: <strong>${kPct21}%</strong></div></div>
        <div class="kpi-card"><div class="kpi-label">Grandi Opere UE Ferme / Lente</div><div class="kpi-val" style="color:var(--danger);">${fmtInt(kStall)}</div><div class="kpi-sub">&ge; € 5M con &lt;15% pagato o scadute · Valore: <strong>${fmtEur(kStFin)}</strong></div></div>
        <div class="kpi-card"><div class="kpi-label">Doppio Flusso (UE + ANAC)</div><div class="kpi-val" style="color:#7c3aed;">${fmtInt(M.doubleFlowCount || 0)}</div><div class="kpi-sub">Società (P.IVA) con &ge;€50k fondi UE + &ge;€1M appalti ANAC</div></div>
        <div class="kpi-card"><div class="kpi-label">Volume Doppio Flusso Incrociato</div><div class="kpi-val" style="color:#0f766e;">${fmtEur(M.doubleFlowEuEur || 0)}</div><div class="kpi-sub">In Fondi UE + <strong>${fmtEur(M.doubleFlowAnacEur || 0)}</strong> in Appalti ANAC</div></div>
      </div>

      <div class="viz-grid-2" style="margin-bottom:14px;">
        <div class="viz-card">
          <div class="viz-head">
            <div>
              <div class="viz-kicker">OPENCOESIONE 2014–2027 (AGG. 31/08/2026) · CC BY 4.0</div>
              <div class="viz-title" id="eu-c1-title">${c1m === 'vol' ? 'Finanziamenti UE 2014–2027 per Regione (€ Mld)' : 'Capacità di Spesa Fondi UE per Regione (% Pagamenti Reali)'}</div>
              <div class="viz-sub" id="eu-c1-sub">${c1m === 'vol' ? 'Confronto fondi programmati nei cicli 2014–2020 e 2021–2027.' : 'Confronto % pagamenti effettuati sul Ciclo 2014–2020 (blu) vs nuovo Ciclo 2021–2027 (azzurro).'}</div>
            </div>
            <div class="viz-actions">
              <select id="eu-c1-mode" class="viz-mini-sel">
                <option value="reg" ${c1m === 'reg' ? 'selected' : ''}>% Spesa (14–20 vs 21–27)</option>
                <option value="vol" ${c1m === 'vol' ? 'selected' : ''}>Volume € Mld x Regione</option>
              </select>
              <button type="button" class="btn-png" data-dl-chart="euRegChart" title="Scarica infografica PNG">&#8595; PNG</button>
              <button type="button" class="btn-add-rep" data-rep-chart="euRegChart" title="Aggiungi a un tuo Report">+ Report</button>
            </div>
          </div>
          <div class="viz-canvas-wrap" style="height:275px;"><canvas id="eu-reg-chart"></canvas></div>
        </div>

        <div class="viz-card">
          <div class="viz-head">
            <div>
              <div class="viz-kicker">SETTORI DI INVESTIMENTO &amp; DOPPIO FLUSSO UE + ANAC</div>
              <div class="viz-title" id="eu-c2-title">${c2m === 'double' ? 'Top 12 Imprese Doppio Flusso (Fondi UE vs Appalti ANAC)' : 'Fondi Europei per Tema (Finanziato vs Pagato, € Mld)'}</div>
              <div class="viz-sub" id="eu-c2-sub">${c2m === 'double' ? 'Società (solo P.IVA) che incassano sia fondi europei OpenCoesione sia appalti ANAC.' : 'Confronto tra risorse assegnate e pagamenti effettivamente liquidati per tema.'}</div>
            </div>
            <div class="viz-actions">
              <select id="eu-c2-mode" class="viz-mini-sel">
                <option value="themes" ${c2m === 'themes' ? 'selected' : ''}>Temi UE (Fin. vs Pag.)</option>
                <option value="double" ${c2m === 'double' ? 'selected' : ''}>Top 12 Doppio Flusso</option>
              </select>
              <button type="button" class="btn-png" data-dl-chart="euThemeChart" title="Scarica infografica PNG">&#8595; PNG</button>
              <button type="button" class="btn-add-rep" data-rep-chart="euThemeChart" title="Aggiungi a un tuo Report">+ Report</button>
            </div>
          </div>
          <div class="viz-canvas-wrap" style="height:275px;"><canvas id="eu-theme-chart"></canvas></div>
        </div>
      </div>

      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
        <div class="seg-control" id="eu-tbl-ctrl">
          <button class="seg-btn ${tk === 'eu_double' ? 'active' : ''}" data-ek="eu_double">Doppio Flusso UE + ANAC (${dblRows.length})</button>
          <button class="seg-btn ${tk === 'eu_stall' ? 'active' : ''}" data-ek="eu_stall">Grandi Progetti UE Lenti/Fermi (${stlRows.length})</button>
          <button class="seg-btn ${tk === 'eu_att' ? 'active' : ''}" data-ek="eu_att">Soggetti Attuatori PA (${attRows.length})</button>
        </div>
        <span class="card-sub">OpenCoesione 2014–2027 (CC BY 4.0) + ANAC BDNCP · Solo persone giuridiche P.IVA (GDPR 0 CF).</span>
      </div>
      ${tblHtml}
    `;

    const c1s = document.getElementById('eu-c1-mode');
    if (c1s) c1s.onchange = () => { state.anacEuC1Mode = c1s.value; renderAppaltiTab(); };
    const c2s = document.getElementById('eu-c2-mode');
    if (c2s) c2s.onchange = () => { state.anacEuC2Mode = c2s.value; renderAppaltiTab(); };
    slot.querySelectorAll('#eu-tbl-ctrl .seg-btn').forEach(b => {
      b.onclick = () => { state.anacEuTbl = b.dataset.ek; renderAppaltiTab(); };
    });
    slot.querySelectorAll('tr[data-open-comune]').forEach(tr => {
      tr.onclick = () => { const cm = COMUNI.find(x => x.id === tr.dataset.openComune); if (cm) openDrawer(cm); };
    });
    bindAnacSortHeaders(slot);

    // Chart 1
    const c1 = document.getElementById('eu-reg-chart');
    if (c1) {
      if (euRegChart) euRegChart.destroy();
      const regs = (EU_COH.regions || []).filter(x => x.r !== 'NAZIONALE / MULTI-REGIONE').slice(0, 15);
      const lbls = regs.map(x => x.r.replace('FRIULI-VENEZIA GIULIA', 'FRIULI-VG').replace('TRENTINO-ALTO ADIGE', 'TRENTINO-AA').replace('EMILIA-ROMAGNA', 'EMILIA-ROM.'));
      if (c1m === 'vol') {
        euRegChart = new Chart(c1.getContext('2d'), {
          type: 'bar',
          data: {
            labels: lbls,
            datasets: [
              { label: 'Ciclo 2014–2020 (€ Mld)', data: regs.map(x => +(x.f14 / 1e9).toFixed(2)), backgroundColor: '#1e3a8a', stack: 'v', borderRadius: 3 },
              { label: 'Ciclo 2021–2027 (€ Mld)', data: regs.map(x => +(x.f21 / 1e9).toFixed(2)), backgroundColor: '#0284c7', stack: 'v', borderRadius: 3 }
            ]
          },
          options: {
            devicePixelRatio: 3, animation: false, responsive: true, maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom', labels: { boxWidth: 11, font: { size: 10 } } } },
            scales: { x: { stacked: true, grid: { display: false }, ticks: { font: { size: 9.5 }, maxRotation: 40 } }, y: { stacked: true, beginAtZero: true, title: { display: true, text: '€ Miliardi', font: { size: 10, weight: '700' } }, grid: { color: '#f1f5f9' } } }
          }
        });
      } else {
        euRegChart = new Chart(c1.getContext('2d'), {
          type: 'bar',
          data: {
            labels: lbls,
            datasets: [
              { label: '% Pagato 2014–2020', data: regs.map(x => x.pct14), backgroundColor: regs.map(x => (rg && x.r === rg) ? '#0b1f3a' : '#1e3a8a'), borderRadius: 3 },
              { label: '% Pagato 2021–2027', data: regs.map(x => x.pct21), backgroundColor: '#38bdf8', borderRadius: 3 }
            ]
          },
          options: {
            devicePixelRatio: 3, animation: false, responsive: true, maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom', labels: { boxWidth: 11, font: { size: 10 } } } },
            scales: {
              x: { grid: { display: false }, ticks: { font: { size: 9.5 }, maxRotation: 40 } },
              y: { beginAtZero: true, max: 100, title: { display: true, text: '% Pagamenti Reali', font: { size: 10, weight: '700' } }, grid: { color: '#f1f5f9' }, ticks: { callback: v => v + '%' } }
            }
          }
        });
      }
    }

    // Chart 2
    const c2 = document.getElementById('eu-theme-chart');
    if (c2) {
      if (euThemeChart) euThemeChart.destroy();
      if (c2m === 'double') {
        const topD = dblRows.slice(0, 12);
        euThemeChart = new Chart(c2.getContext('2d'), {
          type: 'bar',
          data: {
            labels: topD.map(x => x.n.slice(0, 24)),
            datasets: [
              { label: 'Fondi UE (€ M)', data: topD.map(x => +(x.euEur / 1e6).toFixed(1)), backgroundColor: '#0284c7', borderRadius: 3 },
              { label: 'Appalti ANAC (€ M)', data: topD.map(x => +(x.anacEur / 1e6).toFixed(1)), backgroundColor: '#7c3aed', borderRadius: 3 }
            ]
          },
          options: {
            devicePixelRatio: 3, indexAxis: 'y', animation: false, responsive: true, maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom', labels: { boxWidth: 11, font: { size: 10 } } } },
            scales: { x: { beginAtZero: true, title: { display: true, text: '€ Milioni', font: { size: 10, weight: '700' } }, grid: { color: '#f1f5f9' } }, y: { grid: { display: false }, ticks: { font: { size: 9.5, weight: '600' } } } }
          }
        });
      } else {
        const th = EU_COH.themes || [];
        euThemeChart = new Chart(c2.getContext('2d'), {
          type: 'bar',
          data: {
            labels: th.map(x => x.t.slice(0, 26)),
            datasets: [
              { label: 'Finanziato (€ Mld)', data: th.map(x => +(x.fin / 1e9).toFixed(2)), backgroundColor: '#cbd5e1', borderRadius: 3 },
              { label: 'Pagato reale (€ Mld)', data: th.map(x => +(x.pag / 1e9).toFixed(2)), backgroundColor: '#059669', borderRadius: 3 }
            ]
          },
          options: {
            devicePixelRatio: 3, indexAxis: 'y', animation: false, responsive: true, maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom', labels: { boxWidth: 11, font: { size: 10 } } } },
            scales: { x: { beginAtZero: true, title: { display: true, text: '€ Miliardi', font: { size: 10, weight: '700' } }, grid: { color: '#f1f5f9' } }, y: { grid: { display: false }, ticks: { font: { size: 9.5, weight: '600' } } } }
          }
        });
      }
    }
  }

  // =========================================================================
  // 10h. Sanità Regionale, ASL/Ospedali & Qualità NSG-LEA (2019–2025)
  // =========================================================================
  function sanRegMatch(itemReg, selReg) {
    if (!selReg) return true;
    if (itemReg === selReg) return true;
    if (selReg === 'TRENTINO-ALTO ADIGE' && (itemReg === 'P.A. BOLZANO' || itemReg === 'P.A. TRENTO')) return true;
    return false;
  }

  function getFilteredSanRows(tk) {
    const rg = state.anacReg;
    const q = (state.anacSearch || '').trim().toLowerCase();
    if (tk === 'san_reg') {
      const base = (SAN_LEA.regions || []).filter(x => {
        if (!sanRegMatch(x.r, rg)) return false;
        if (q && !(`${x.r} ${x.pdr ? 'piano rientro' : ''}`).toLowerCase().includes(q)) return false;
        return true;
      });
      return applyAnacSort('san_reg', base);
    }
    if (tk === 'san_focus') {
      const base = (SAN_LEA.entities || []).filter(x => {
        if (!sanRegMatch(x.r, rg)) return false;
        if (q && !(`${x.n} ${x.cf} ${x.r} ${x.t} ${x.pr}`).toLowerCase().includes(q)) return false;
        return (x.gett >= 1_000_000) || (x.ris >= 1_000_000) || (x.psic >= 5_000_000) || (x.mora >= 500_000);
      }).sort((a, b) => (b.gett + b.ris + b.mora) - (a.gett + a.ris + a.mora));
      return applyAnacSort('san_focus', base);
    }
    const base = (SAN_LEA.entities || []).filter(x => {
      if (!sanRegMatch(x.r, rg)) return false;
      if (q && !(`${x.n} ${x.cf} ${x.r} ${x.t} ${x.pr}`).toLowerCase().includes(q)) return false;
      return true;
    });
    return applyAnacSort('san_asl', base);
  }

  function openSanEntityDrawer(e) {
    if (!e) return;
    state.currentDrawerMuni = null;
    state.currentDrawerAnac = null;
    state.currentDrawerSan = e;
    state.currentDrawerShare = e.cf ? { asl: e.cf } : null;
    ['dr-btn-report', 'dr-btn-star', 'dr-btn-cmp', 'dr-btn-docx', 'dr-btn-pdf'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.display = 'none';
    });
    const foiaBtn = document.getElementById('dr-btn-foia');
    if (foiaBtn) foiaBtn.style.display = '';
    const radMatch = e.cf ? (RADAR.entities || []).find(x => x.cf === e.cf) : null;
    const regObj = (SAN_LEA.regions || []).find(x => x.r === e.r);
    document.getElementById('dr-title').textContent = e.n;
    document.getElementById('dr-meta').textContent = `${e.t} · ${e.r}${e.pr ? ' (' + e.pr + ')' : ''} · CF: ${e.cf || '—'} · SIOPE Sanità 2025 + PCC + ANAC`;

    const badges = [
      `<span class="badge b-navy">Spesa Operativa 2025: ${fmtEur(e.op25)}</span>`,
      e.privP >= 22 ? `<span class="badge b-amber">Privato Accreditato: ${e.privP}%</span>` : `<span class="badge b-slate">Privato Accr.: ${e.privP}%</span>`,
      e.gett >= 3_000_000 ? `<span class="badge b-red">Gettonisti 3136: ${fmtEur(e.gett)}</span>` : '',
      e.ris >= 3_000_000 ? `<span class="badge b-red">Risarcimenti 5597: ${fmtEur(e.ris)}</span>` : '',
      e.tmr != null && e.tmr >= 15 ? `<span class="badge b-red">PCC: +${e.tmr} gg</span>` : '',
      regObj && regObj.pdr ? `<span class="badge b-purple">Regione in Piano di Rientro</span>` : ''
    ].filter(Boolean).join(' ');
    document.getElementById('dr-badges').innerHTML = badges;

    document.getElementById('dr-ext-links').innerHTML = `
      <a class="ext-link" href="https://soldipubblici.gov.it/it/ricerca" target="_blank" rel="noopener">SoldiPubblici SIOPE &nearr;</a>
      ${e.cf ? `<a class="ext-link" href="https://dati.anticorruzione.it/superset/dashboard/appalti/?native_filters_key=&cf=${encodeURIComponent(e.cf)}" target="_blank" rel="noopener">ANAC BDNCP &nearr;</a>` : ''}
      ${radMatch ? `<button type="button" class="btn btn-outline btn-sm" id="dr-san-open-anac" style="padding:2px 8px;font-size:11px;border-color:#0284c7;color:#0284c7;font-weight:700;">Apri Scheda Appalti ANAC &rarr;</button>` : ''}
    `;

    const pct = v => e.op25 > 0 ? (100 * v / e.op25).toFixed(1) + '%' : '0%';
    document.getElementById('dr-body').innerHTML = `
      <div class="section-intro" style="margin-bottom:0;">
        <strong>Radiografia Azienda Sanitaria SSN (SIOPE Banca d'Italia 2025 + MEF PCC + ANAC):</strong> scomposizione reale per cassa di personale, farmaci/dispositivi, sanità privata accreditata, gettonisti (<code>3136</code>), psichiatria privata (<code>3121</code>), risarcimenti autoassicurati (<code>5597</code>) e debiti commerciali.
      </div>
      <div class="diag-grid">
        <div class="diag-card"><div class="diag-title">Personale Dipendente SSN</div><div class="diag-val">${fmtEur(e.pers)}</div><div class="diag-sub">${pct(e.pers)} della spesa operativa (cod. 11xx–15xx)</div></div>
        <div class="diag-card"><div class="diag-title">Farmaci &amp; Dispositivi Medici</div><div class="diag-val">${fmtEur(e.farm)}</div><div class="diag-sub">${pct(e.farm)} della spesa operativa (cod. 2101–2112)</div></div>
        <div class="diag-card ${e.privP >= 25 ? 'alert' : ''}"><div class="diag-title">Sanità Privata Accreditata</div><div class="diag-val">${fmtEur(e.priv)} (${e.privP}%)</div><div class="diag-sub">Ospedaliera, specialistica, riab., socio-san. · Psichiatria priv. 3121: <strong>${fmtEur(e.psic)}</strong></div></div>
        <div class="diag-card ${e.gett >= 3_000_000 ? 'alert' : 'ok'}"><div class="diag-title">Gettonisti &amp; Interinale Sanitario (3136)</div><div class="diag-val">${fmtEur(e.gett)}</div><div class="diag-sub">${e.gettP}% del costo personale${e.gettD21 != null ? ` · Var. vs 2021: <strong>${e.gettD21 >= 0 ? '+' : ''}${e.gettD21}%</strong>` : ''}</div></div>
        <div class="diag-card ${e.ris >= 3_000_000 ? 'alert' : 'ok'}"><div class="diag-title">Risarcimenti Autoassicurati / Malasanità (5597)</div><div class="diag-val">${fmtEur(e.ris)}</div><div class="diag-sub">Interessi mora / anticipazioni (5304+5306): <strong>${fmtEur(e.mora)}</strong></div></div>
        <div class="diag-card ${e.tmr != null && e.tmr >= 15 ? 'alert' : 'ok'}"><div class="diag-title">Pagamenti &amp; Debito Fornitori (PCC 2025)</div><div class="diag-val">${e.tmr != null ? (e.tmr >= 0 ? '+' : '') + e.tmr + ' gg' : 'Dato n/d'}</div><div class="diag-sub">Debito scaduto 31/12/25: <strong>${e.deb != null ? fmtEur(e.deb) : 'n/d'}</strong> · Investimenti 2025: ${fmtEur(e.inv)}</div></div>
        <div class="diag-card" style="grid-column:span 2;"><div class="diag-title">Appalti Pubblici ANAC (2019–2026) &amp; Contesto Regionale LEA 2024</div>
          <div class="diag-val">${e.aEur > 0 ? `${fmtEur(e.aEur)} (${fmtInt(e.aCnt)} CIG · ${e.aDir}% diretti · Score ${e.aSc})` : 'Non presente nei top 1.500 ANAC'}</div>
          <div class="diag-sub">${regObj ? `Regione ${escHtml(regObj.r)}: NSG-LEA 2024 <strong>Prev. ${regObj.l24[0]} · Dist. ${regObj.l24[1]} · Osp. ${regObj.l24[2]}</strong> (${regObj.ok24 ? 'Adempiente' : 'Sotto soglia 60'}) · Mobilità 2023: <strong>${regObj.mobM >= 0 ? '+' : ''}${regObj.mobM} M€ (${regObj.mobPc >= 0 ? '+' : ''}${regObj.mobPc} €/ab.)</strong>` : ''}</div>
        </div>
      </div>
    `;
    const btnA = document.getElementById('dr-san-open-anac');
    if (btnA && radMatch) {
      btnA.onclick = () => openAnacEntityDrawer(radMatch);
    }
    document.getElementById('drawer-backdrop').classList.add('open');
  }

  function renderSanitaLeaView(slot) {
    const M = SAN_LEA.meta || {};
    const rg = state.anacReg;
    const tk = state.anacSanTbl || 'san_reg';
    const c1m = state.anacSanC1Mode || 'lea_mob';
    const c2m = state.anacSanC2Mode || 'trend';

    const matchedRegs = (SAN_LEA.regions || []).filter(x => sanRegMatch(x.r, rg));
    const scopeLbl = rg || 'Tutta Italia (21 Regioni / P.A.)';
    const kLea = matchedRegs.length ? (matchedRegs.reduce((a, x) => a + x.leaAvg, 0) / matchedRegs.length).toFixed(1) : (M.leaAvg24 || 0);
    const kOk = matchedRegs.filter(x => x.ok24 === 1).length;
    const kMob = matchedRegs.reduce((a, x) => a + x.mobM, 0);
    const kPriv = matchedRegs.reduce((a, x) => a + x.privM, 0);
    const kGett = matchedRegs.reduce((a, x) => a + x.gettM, 0);
    const kRis = matchedRegs.reduce((a, x) => a + x.risM, 0);
    const kDeb = matchedRegs.reduce((a, x) => a + x.debM, 0);

    const rows = getFilteredSanRows(tk);
    let tblHtml = '';
    if (tk === 'san_reg') {
      tblHtml = `<div class="table-wrap"><table class="data-tbl">
        <thead><tr>
          ${thS('san_reg', 'r', 'Regione / P.A.')}${thS('san_reg', 'ok24', 'Esito LEA 2024')}
          ${thS('san_reg', 'leaAvg', 'Media LEA', 'num')}<th>Prev / Dist / Osp</th>
          ${thS('san_reg', 'mobM', 'Mobilità 2023 (€M)', 'num')}${thS('san_reg', 'mobPc', 'Mob. €/ab.', 'num')}
          ${thS('san_reg', 'opPc', 'Spesa SSN €/ab.', 'num')}${thS('san_reg', 'privP', 'Priv. Accr. %', 'num')}
          ${thS('san_reg', 'gettM', 'Gettonisti 3136', 'num')}${thS('san_reg', 'risM', 'Risarc. 5597', 'num')}
          ${thS('san_reg', 'debM', 'Deb. PCC 2025', 'num')}
        </tr></thead>
        <tbody>${rows.map(x => {
          const scoreSpan = v => `<span style="color:${v < 60 ? 'var(--danger)' : (v >= 85 ? '#059669' : '#334155')}; font-weight:${v < 60 ? '800' : '600'};">${v}</span>`;
          return `<tr data-san-reg="${escHtml(x.r)}" style="cursor:pointer;" title="Clicca per esplorare le ASL e gli Ospedali di ${escHtml(x.r)}">
            <td><strong>${escHtml(x.r)}</strong>${x.pdr ? ' <span class="badge b-purple" title="Regione in Piano di Rientro sanitario">Piano Rientro</span>' : ''}</td>
            <td><span class="badge ${x.ok24 ? 'b-green' : 'b-red'}">${x.ok24 ? 'Adempiente' : 'Sotto soglia &lt;60'}</span></td>
            <td class="num"><strong>${x.leaAvg.toFixed(1)}</strong> <span style="font-size:10.5px;color:${x.leaDelta >= 0 ? '#059669' : 'var(--danger)'};">(${x.leaDelta >= 0 ? '+' : ''}${x.leaDelta})</span></td>
            <td style="font-size:11.5px; white-space:nowrap;">${scoreSpan(x.l24[0])} · ${scoreSpan(x.l24[1])} · ${scoreSpan(x.l24[2])}</td>
            <td class="num" style="color:${x.mobM >= 0 ? '#059669' : 'var(--danger)'}; font-weight:700;">${x.mobM >= 0 ? '+' : ''}${x.mobM.toFixed(1)} M€</td>
            <td class="num" style="color:${x.mobPc >= 0 ? '#059669' : 'var(--danger)'};">${x.mobPc >= 0 ? '+' : ''}€ ${x.mobPc.toFixed(0)}</td>
            <td class="num">€ ${fmtInt(x.opPc)}</td>
            <td class="num" style="font-weight:${x.privP >= 22 ? '700' : '400'};">${x.privP.toFixed(1)}%</td>
            <td class="num">€ ${x.gettM.toFixed(1)} M</td>
            <td class="num">€ ${x.risM.toFixed(1)} M</td>
            <td class="num" style="color:${x.debM >= 200 ? 'var(--danger)' : 'inherit'}; font-weight:${x.debM >= 200 ? '700' : '400'};">€ ${fmtInt(Math.round(x.debM))} M</td>
          </tr>`;
        }).join('')}</tbody>
      </table></div>`;
    } else if (tk === 'san_focus') {
      tblHtml = `<div class="table-wrap"><table class="data-tbl">
        <thead><tr>
          ${thS('san_focus', 'n', 'Azienda Sanitaria (ASL / Ospedale / IRCCS)')}${thS('san_focus', 'r', 'Regione')}
          ${thS('san_focus', 'gett', 'Gettonisti 3136', 'num')}${thS('san_focus', 'gettD21', 'Var. 21→25', 'num')}
          ${thS('san_focus', 'ris', 'Risarc. Malas. 5597', 'num')}${thS('san_focus', 'mora', 'Inter. Mora', 'num')}
          ${thS('san_focus', 'psic', 'Psichiatria Priv. 3121', 'num')}${thS('san_focus', 'tmr', 'Rit. PCC', 'num')}
          ${thS('san_focus', 'sc', 'Indice Tens.', 'num')}
        </tr></thead>
        <tbody>${rows.slice(0, 80).map((x, i) => `<tr data-san-idx="${i}" style="cursor:pointer;">
          <td><strong>${escHtml(x.n)}</strong><br/><span style="font-size:10.5px;color:var(--subtle);">${escHtml(x.t)} · CF ${escHtml(x.cf || '—')}</span></td>
          <td>${escHtml(x.r)}</td>
          <td class="num" style="color:${x.gett >= 5e6 ? 'var(--danger)' : 'inherit'}; font-weight:${x.gett >= 5e6 ? '700' : '400'};">${fmtEur(x.gett)}</td>
          <td class="num" style="color:${x.gettD21 != null && x.gettD21 > 50 ? 'var(--danger)' : 'var(--muted)'};">${x.gettD21 != null ? (x.gettD21 >= 0 ? '+' : '') + x.gettD21 + '%' : '—'}</td>
          <td class="num" style="color:${x.ris >= 5e6 ? 'var(--danger)' : 'inherit'}; font-weight:${x.ris >= 5e6 ? '700' : '400'};">${fmtEur(x.ris)}</td>
          <td class="num">${x.mora >= 10000 ? fmtEur(x.mora) : '—'}</td>
          <td class="num">${x.psic >= 10000 ? fmtEur(x.psic) : '—'}</td>
          <td class="num" style="color:${x.tmr != null && x.tmr >= 15 ? 'var(--danger)' : 'inherit'};">${x.tmr != null ? (x.tmr >= 0 ? '+' : '') + x.tmr + ' gg' : '—'}</td>
          <td class="num"><span class="badge ${x.sc >= 5 ? 'b-red' : (x.sc >= 2.5 ? 'b-amber' : 'b-slate')}">${x.sc.toFixed(1)}/10</span></td>
        </tr>`).join('')}</tbody>
      </table></div>`;
    } else {
      tblHtml = `<div class="table-wrap"><table class="data-tbl">
        <thead><tr>
          ${thS('san_asl', 'n', 'Azienda Sanitaria (ASL / Ospedale / IRCCS)')}${thS('san_asl', 'r', 'Regione')}
          ${thS('san_asl', 'op25', 'Spesa SIOPE 2025', 'num')}${thS('san_asl', 'pers', 'Personale', 'num')}
          ${thS('san_asl', 'farm', 'Farmaci+Disp.', 'num')}${thS('san_asl', 'privP', 'Priv. Accr. %', 'num')}
          ${thS('san_asl', 'gett', 'Gettonisti 3136', 'num')}${thS('san_asl', 'ris', 'Risarc. 5597', 'num')}
          ${thS('san_asl', 'tmr', 'PCC gg', 'num')}${thS('san_asl', 'deb', 'Debito PCC', 'num')}
          ${thS('san_asl', 'sc', 'Tensione', 'num')}
        </tr></thead>
        <tbody>${rows.slice(0, 100).map((x, i) => `<tr data-san-idx="${i}" style="cursor:pointer;">
          <td><strong>${escHtml(x.n)}</strong><br/><span style="font-size:10.5px;color:var(--subtle);">${escHtml(x.t)} · CF ${escHtml(x.cf || '—')}</span></td>
          <td>${escHtml(x.r)}</td>
          <td class="num"><strong>${fmtEur(x.op25)}</strong></td>
          <td class="num">${fmtEur(x.pers)}</td>
          <td class="num">${fmtEur(x.farm)}</td>
          <td class="num" style="font-weight:${x.privP >= 22 ? '700' : '400'};">${x.privP.toFixed(1)}%</td>
          <td class="num" style="color:${x.gett >= 5e6 ? 'var(--danger)' : 'inherit'};">${x.gett >= 10000 ? fmtEur(x.gett) : '—'}</td>
          <td class="num" style="color:${x.ris >= 5e6 ? 'var(--danger)' : 'inherit'};">${x.ris >= 10000 ? fmtEur(x.ris) : '—'}</td>
          <td class="num" style="color:${x.tmr != null && x.tmr >= 15 ? 'var(--danger)' : 'inherit'};">${x.tmr != null ? (x.tmr >= 0 ? '+' : '') + x.tmr + ' gg' : '—'}</td>
          <td class="num" style="color:${x.deb != null && x.deb >= 50e6 ? 'var(--danger)' : 'inherit'}; font-weight:${x.deb != null && x.deb >= 50e6 ? '700' : '400'};">${x.deb != null ? fmtEur(x.deb) : '—'}</td>
          <td class="num"><span class="badge ${x.sc >= 5 ? 'b-red' : (x.sc >= 2.5 ? 'b-amber' : 'b-slate')}">${x.sc.toFixed(1)}</span></td>
        </tr>`).join('')}</tbody>
      </table></div>`;
    }

    slot.innerHTML = `
      <div class="kpi-grid" style="margin-bottom:14px;">
        <div class="kpi-card"><div class="kpi-label">Qualità NSG-LEA 2024 (${escHtml(scopeLbl)})</div><div class="kpi-val" style="color:var(--navy-900);">${kLea}/100</div><div class="kpi-sub">Adempienti: <strong>${kOk}/${matchedRegs.length}</strong> (soglia &ge;60 su Prev/Dist/Osp · ${M.pdrCount || 7} Piani Rientro)</div></div>
        <div class="kpi-card"><div class="kpi-label">${rg ? 'Saldo Mobilità Sanitaria 2023' : 'Mobilità Sanitaria Interregionale'}</div><div class="kpi-val" style="color:${rg ? (kMob >= 0 ? '#059669' : 'var(--danger)') : '#0284c7'};">${rg ? ((kMob >= 0 ? '+' : '') + kMob.toFixed(1) + ' M€') : ('€ ' + (M.mobTotalMld || 5.15).toFixed(2) + ' Mld')}</div><div class="kpi-sub">95,1% saldo attivo in Lom/ER/Ven · 78,2% passivo in 6 reg. Centro-Sud</div></div>
        <div class="kpi-card"><div class="kpi-label">Sanità Privata Accreditata (2025)</div><div class="kpi-val" style="color:#0f766e;">${kPriv >= 1000 ? '€ ' + (kPriv / 1000).toFixed(2) + ' Mld' : '€ ' + kPriv.toFixed(1) + ' M'}</div><div class="kpi-sub">SIOPE ASL/Ospedali (di cui Psichiatria priv. 3121: € ${(M.psic25Mln || 0).toFixed(0)} M)</div></div>
        <div class="kpi-card"><div class="kpi-label">Gettonisti (3136) &amp; Malasanità (5597)</div><div class="kpi-val" style="color:var(--danger);">€ ${kGett.toFixed(0)} M / € ${kRis.toFixed(0)} M</div><div class="kpi-sub">Interinale sanitario +33% dal 2023 · Risarcimenti quasi raddoppiati dal 2019</div></div>
        <div class="kpi-card"><div class="kpi-label">Debito Fornitori PCC Sanità (2025)</div><div class="kpi-val" style="color:var(--warn);">${kDeb >= 1000 ? '€ ' + (kDeb / 1000).toFixed(2) + ' Mld' : '€ ' + fmtInt(Math.round(kDeb)) + ' M'}</div><div class="kpi-sub">204 ASL/Ospedali/IRCCS · Interessi mora/ant. SIOPE: € ${(M.mora25Mln || 0).toFixed(0)} M</div></div>
      </div>

      <div class="viz-grid-2" style="margin-bottom:14px;">
        <div class="viz-card">
          <div class="viz-head">
            <div>
              <div class="viz-kicker">MINISTERO DELLA SALUTE NSG-LEA 2024 + MOBILITÀ SANITARIA 2023 · 21 REGIONI &amp; P.A.</div>
              <div class="viz-title" id="san-c1-title">${c1m === 'scatter' ? 'Qualità LEA 2024 (Media) vs Fuga Pazienti / Mobilità (€/ab.)' : 'Punteggi NSG-LEA 2024 (Media) & Saldo Mobilità Sanitaria (€/ab.)'}</div>
              <div class="viz-sub" id="san-c1-sub">${c1m === 'scatter' ? 'Correlazione diretta tra punteggi LEA più bassi e saldi passivi di mobilità sanitaria (fuga pazienti).' : 'Barre = Media LEA 2024 (soglia 60/100 in tutte 3 le aree), Linea = Saldo Mobilità €/abitante.'}</div>
            </div>
            <div class="viz-actions">
              <select id="san-c1-mode" class="viz-select" aria-label="Vista grafico LEA">
                <option value="lea_mob" ${c1m === 'lea_mob' ? 'selected' : ''}>LEA &amp; Mobilità (21 Reg.)</option>
                <option value="scatter" ${c1m === 'scatter' ? 'selected' : ''}>Scatter LEA vs Mobilità</option>
              </select>
              <button type="button" class="btn-png" data-dl-chart="sanC1" title="Scarica infografica PNG">&#8595; PNG</button>
              <button type="button" class="btn-add-rep" data-rep-chart="sanC1" title="Aggiungi a un tuo Report">+ Report</button>
            </div>
          </div>
          <div class="viz-canvas-wrap" style="height:270px;"><canvas id="san-c1-chart"></canvas></div>
        </div>

        <div class="viz-card">
          <div class="viz-head">
            <div>
              <div class="viz-kicker">BANCA D'ITALIA SIOPE SANITÀ 2017–2025 (9 ANNI) · 204 ASL, OSPEDALI &amp; IRCCS</div>
              <div class="viz-title" id="san-c2-title">${c2m === 'priv_reg' ? 'Incidenza Sanità Privata Accreditata (%) & Gettonisti (€/ab.) per Regione' : 'Trend 2017–2025: Gettonisti (3136) & Risarcimenti Malasanità (5597)'}</div>
              <div class="viz-sub" id="san-c2-sub">${c2m === 'priv_reg' ? 'Barre = Quota % spesa ASL verso cliniche/strutture private accreditate (2025), Linea = Gettonisti €/ab.' : 'Flussi di cassa nazionali SIOPE su 9 anni (€ Milioni): risarcimenti quasi triplicati dal 2017 e gettonisti +62%.'}</div>
            </div>
            <div class="viz-actions">
              <select id="san-c2-mode" class="viz-select" aria-label="Vista grafico SIOPE Sanità">
                <option value="trend" ${c2m === 'trend' ? 'selected' : ''}>Trend 2017–25 (Gett. &amp; Risarc.)</option>
                <option value="priv_reg" ${c2m === 'priv_reg' ? 'selected' : ''}>Privato Accr. &amp; Gett. per Regione</option>
              </select>
              <button type="button" class="btn-png" data-dl-chart="sanC2" title="Scarica infografica PNG">&#8595; PNG</button>
              <button type="button" class="btn-add-rep" data-rep-chart="sanC2" title="Aggiungi a un tuo Report">+ Report</button>
            </div>
          </div>
          <div class="viz-canvas-wrap" style="height:270px;"><canvas id="san-c2-chart"></canvas></div>
        </div>
      </div>

      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
        <div class="seg-control" id="san-tbl-ctrl">
          <button type="button" class="seg-btn ${tk === 'san_reg' ? 'active' : ''}" data-sk="san_reg">21 Regioni &amp; P.A. — LEA &amp; Mobilità (${getFilteredSanRows('san_reg').length})</button>
          <button type="button" class="seg-btn ${tk === 'san_asl' ? 'active' : ''}" data-sk="san_asl">ASL, Ospedali &amp; IRCCS (${getFilteredSanRows('san_asl').length})</button>
          <button type="button" class="seg-btn ${tk === 'san_focus' ? 'active' : ''}" data-sk="san_focus">Focus Gettonisti, Malasanità &amp; Psichiatria (${getFilteredSanRows('san_focus').length})</button>
        </div>
        <span style="font-size:11.5px; color:var(--muted);">${tk === 'san_reg' ? 'Clicca una Regione per filtrarne le ASL/Ospedali' : 'Clicca un\'Azienda Sanitaria per la radiografia completa + FOIA'}</span>
      </div>

      ${tblHtml}`;

    const c1Sel = document.getElementById('san-c1-mode');
    if (c1Sel) c1Sel.onchange = () => { state.anacSanC1Mode = c1Sel.value; renderAppaltiTab(); };
    const c2Sel = document.getElementById('san-c2-mode');
    if (c2Sel) c2Sel.onchange = () => { state.anacSanC2Mode = c2Sel.value; renderAppaltiTab(); };
    slot.querySelectorAll('#san-tbl-ctrl .seg-btn').forEach(b => {
      b.onclick = () => { state.anacSanTbl = b.dataset.sk; renderAppaltiTab(); };
    });
    slot.querySelectorAll('tbody tr[data-san-reg]').forEach(tr => {
      tr.onclick = () => {
        const picked = tr.dataset.sanReg;
        const ddVal = (picked === 'P.A. BOLZANO' || picked === 'P.A. TRENTO') ? 'TRENTINO-ALTO ADIGE' : picked;
        state.anacReg = ddVal;
        const rSel = document.getElementById('anac-reg');
        if (rSel) rSel.value = ddVal;
        state.anacSanTbl = 'san_asl';
        renderAppaltiTab();
      };
    });
    slot.querySelectorAll('tbody tr[data-san-idx]').forEach(tr => {
      tr.onclick = () => openSanEntityDrawer(rows[Number(tr.dataset.sanIdx)]);
    });
    bindAnacSortHeaders(slot);

    // Chart 1: NSG-LEA vs Mobility
    const c1 = document.getElementById('san-c1-chart');
    if (c1) {
      if (sanC1Chart) sanC1Chart.destroy();
      const regs = (SAN_LEA.regions || []).slice().sort((a, b) => b.leaAvg - a.leaAvg);
      if (c1m === 'scatter') {
        const byA = { N: [], C: [], S: [] };
        for (const r of regs) (byA[r.area] || byA.S).push({ x: r.leaAvg, y: r.mobPc, _r: r });
        sanC1Chart = new Chart(c1.getContext('2d'), {
          type: 'scatter',
          data: {
            datasets: [
              { label: 'Nord', data: byA.N, backgroundColor: '#0284c7', pointRadius: 6 },
              { label: 'Centro', data: byA.C, backgroundColor: '#d97706', pointRadius: 6 },
              { label: 'Sud & Isole', data: byA.S, backgroundColor: '#dc2626', pointRadius: 6 }
            ]
          },
          options: {
            devicePixelRatio: 3, animation: false, responsive: true, maintainAspectRatio: false,
            plugins: {
              legend: { position: 'bottom', labels: { boxWidth: 11, font: { size: 10.5 } } },
              tooltip: { callbacks: { label: ctx => { const r = ctx.raw?._r; return r ? `${r.r}: Media LEA ${r.leaAvg} (${r.l24.join('/')}) · Mobilità ${r.mobPc >= 0 ? '+' : ''}€${r.mobPc}/ab. (${r.mobM >= 0 ? '+' : ''}${r.mobM}M€)` : ''; } } }
            },
            scales: {
              x: { min: 55, max: 100, title: { display: true, text: 'Punteggio Medio NSG-LEA 2024 (0–100)', font: { size: 10, weight: '700' } }, grid: { color: '#f1f5f9' } },
              y: { title: { display: true, text: 'Saldo Mobilità Sanitaria 2023 (€/abitante)', font: { size: 10, weight: '700' } }, grid: { color: '#f1f5f9' } }
            }
          }
        });
      } else {
        sanC1Chart = new Chart(c1.getContext('2d'), {
          type: 'bar',
          data: {
            labels: regs.map(x => x.r.replace('FRIULI-VENEZIA GIULIA', 'FRIULI-VG').replace('EMILIA-ROMAGNA', 'EMILIA-ROM.').replace('VALLE D\'AOSTA', 'V. AOSTA')),
            datasets: [
              { label: 'Media NSG-LEA 2024', data: regs.map(x => x.leaAvg), backgroundColor: regs.map(x => sanRegMatch(x.r, rg) && rg ? '#0b1f3a' : (x.ok24 ? '#0f766e' : '#dc2626')), borderRadius: 4, yAxisID: 'y', order: 2 },
              { type: 'line', label: 'Saldo Mobilità (€/ab.)', data: regs.map(x => x.mobPc), borderColor: '#0284c7', backgroundColor: '#ffffff', borderWidth: 2.3, pointRadius: 3.5, tension: 0.2, yAxisID: 'y1', order: 1 }
            ]
          },
          options: {
            devicePixelRatio: 3, animation: false, responsive: true, maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom', labels: { boxWidth: 11, font: { size: 10 } } } },
            scales: {
              x: { grid: { display: false }, ticks: { font: { size: 8.5 }, maxRotation: 50 } },
              y: { beginAtZero: true, max: 100, position: 'left', title: { display: true, text: 'LEA /100', font: { size: 10, weight: '700' } }, grid: { color: '#f1f5f9' } },
              y1: { position: 'right', title: { display: true, text: 'Mobilità €/ab.', font: { size: 10, weight: '700' } }, grid: { drawOnChartArea: false } }
            }
          }
        });
      }
    }

    // Chart 2: SIOPE 2019–2025 Trend OR Regional Private Share + Gettonisti
    const c2 = document.getElementById('san-c2-chart');
    if (c2) {
      if (sanC2Chart) sanC2Chart.destroy();
      if (c2m === 'priv_reg') {
        const regs = (SAN_LEA.regions || []).slice().sort((a, b) => b.privP - a.privP);
        sanC2Chart = new Chart(c2.getContext('2d'), {
          type: 'bar',
          data: {
            labels: regs.map(x => x.r.replace('FRIULI-VENEZIA GIULIA', 'FRIULI-VG').replace('EMILIA-ROMAGNA', 'EMILIA-ROM.').replace('VALLE D\'AOSTA', 'V. AOSTA')),
            datasets: [
              { label: 'Privato Accreditato (% spesa ASL)', data: regs.map(x => x.privP), backgroundColor: regs.map(x => sanRegMatch(x.r, rg) && rg ? '#0b1f3a' : '#7c3aed'), borderRadius: 4, yAxisID: 'y', order: 2 },
              { type: 'line', label: 'Gettonisti 3136 (€/ab.)', data: regs.map(x => x.gettPc), borderColor: '#dc2626', backgroundColor: '#ffffff', borderWidth: 2.3, pointRadius: 3.5, tension: 0.2, yAxisID: 'y1', order: 1 }
            ]
          },
          options: {
            devicePixelRatio: 3, animation: false, responsive: true, maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom', labels: { boxWidth: 11, font: { size: 10 } } } },
            scales: {
              x: { grid: { display: false }, ticks: { font: { size: 8.5 }, maxRotation: 50 } },
              y: { beginAtZero: true, position: 'left', title: { display: true, text: 'Privato Accr. %', font: { size: 10, weight: '700' } }, grid: { color: '#f1f5f9' } },
              y1: { beginAtZero: true, position: 'right', title: { display: true, text: 'Gettonisti €/ab.', font: { size: 10, weight: '700' } }, grid: { drawOnChartArea: false } }
            }
          }
        });
      } else {
        const yrs = SAN_LEA.yearly || [];
        sanC2Chart = new Chart(c2.getContext('2d'), {
          type: 'bar',
          data: {
            labels: yrs.map(x => String(x.y)),
            datasets: [
              { label: 'Gettonisti / Interinali 3136 (€ M)', data: yrs.map(x => x.gett), backgroundColor: '#dc2626', borderRadius: 4, order: 2 },
              { label: 'Risarcimenti Malasanità 5597 (€ M)', data: yrs.map(x => x.risarc), backgroundColor: '#d97706', borderRadius: 4, order: 2 },
              { type: 'line', label: 'Privato Accreditato (€ Mld)', data: yrs.map(x => x.priv), borderColor: '#0f766e', backgroundColor: '#ffffff', borderWidth: 2.5, pointRadius: 4, tension: 0.25, yAxisID: 'y1', order: 1 }
            ]
          },
          options: {
            devicePixelRatio: 3, animation: false, responsive: true, maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom', labels: { boxWidth: 11, font: { size: 10 } } } },
            scales: {
              x: { grid: { display: false } },
              y: { beginAtZero: true, position: 'left', title: { display: true, text: '€ Milioni (Gett. / Risarc.)', font: { size: 10, weight: '700' } }, grid: { color: '#f1f5f9' } },
              y1: { beginAtZero: true, position: 'right', title: { display: true, text: 'Privato Accr. (€ Mld)', font: { size: 10, weight: '700' } }, grid: { drawOnChartArea: false } }
            }
          }
        });
      }
    }
  }

  let concC1Chart = null, concC2Chart = null;
  const CONC_DOM_LABELS = {
    ALL: 'Tutti i settori', SPORT: 'Sport & Piscine', BAR: 'Bar, Chioschi & Ristoro',
    PARCHEGGI: 'Parcheggi & Trasporti', SPIAGGE: 'Spiagge, Demanio & Porti',
    ENERGIA: 'Energia & Luce', CULTURA: 'Cultura, Musei & Turismo',
    CIMITERI: 'Cimiteri & Funebri', SOCIALE: 'Sociale, Nidi & RSA',
    AMBIENTE: 'Rifiuti, Acqua & Tributi', ALTRO: 'Altre Concessioni'
  };

  function getFilteredConcRows(tk) {
    const q = (state.anacSearch || '').trim().toLowerCase();
    const rg = (state.anacReg || '').trim().toUpperCase();
    const dom = state.anacConcDom || 'ALL';
    const regOk = (r) => !rg || String(r || '').toUpperCase().includes(rg) || rg.includes(String(r || '').toUpperCase());

    if (tk === 'conc_regs') {
      const base = (CONC_DATA.regions || []).filter(x => regOk(x.r) && (!q || x.r.toLowerCase().includes(q)));
      return applyAnacSort('conc_regs', base);
    }
    if (tk === 'conc_ents') {
      const base = (CONC_DATA.entities || []).filter(x => {
        if (!regOk(x.r)) return false;
        if (dom !== 'ALL' && x.dom !== dom) return false;
        if (q && !(`${x.n} ${x.cf} ${x.r}`).toLowerCase().includes(q)) return false;
        return true;
      });
      return applyAnacSort('conc_ents', base);
    }
    if (tk === 'conc_wins') {
      const base = (CONC_DATA.winners || []).filter(x => {
        if (!regOk(x.r)) return false;
        if (dom !== 'ALL' && x.dom !== dom) return false;
        if (q && !(`${x.n} ${x.cf} ${x.r}`).toLowerCase().includes(q)) return false;
        return true;
      });
      return applyAnacSort('conc_wins', base);
    }
    const base = (CONC_DATA.cases || []).filter(x => {
      if (!regOk(x.r)) return false;
      if (dom !== 'ALL' && x.dom !== dom) return false;
      if (q && !(`${x.sa} ${x.cfSa} ${x.w} ${x.cfW} ${x.obj} ${x.cig} ${x.cup} ${x.kind} ${x.r}`).toLowerCase().includes(q)) return false;
      return true;
    });
    return applyAnacSort('conc_cases', base);
  }

  function renderConcessioniView(slot) {
    const M = CONC_DATA.meta || {};
    const doms = CONC_DATA.domains || [];
    const yrs = CONC_DATA.yearly || [];
    const tk = state.anacConcTbl || 'conc_cases';
    const curDom = state.anacConcDom || 'ALL';

    const cCases = getFilteredConcRows('conc_cases');
    const cEnts = getFilteredConcRows('conc_ents');
    const cWins = getFilteredConcRows('conc_wins');
    const cRegs = getFilteredConcRows('conc_regs');

    const domPills = [
      `<button type="button" class="preset-chip ${curDom === 'ALL' ? 'active' : ''}" data-cdom="ALL">Tutti (${fmtInt(M.totCnt || 0)})</button>`,
      ...doms.map(d => `<button type="button" class="preset-chip ${curDom === d.id ? 'active' : ''}" data-cdom="${d.id}">${escHtml(CONC_DOM_LABELS[d.id] || d.name)} (${fmtInt(d.cnt)})</button>`)
    ].join('');

    let tblHtml = '';
    if (tk === 'conc_cases') {
      tblHtml = `
        <div class="tbl-wrap"><table class="data-tbl">
          <thead><tr>
            ${thS('conc_cases', 'dt', 'Data')}
            ${thS('conc_cases', 'sa', 'Ente Concedente')}
            <th>Oggetto, Settore &amp; Tipo</th>
            ${thS('conc_cases', 'w', 'Concessionario (P.IVA)')}
            ${thS('conc_cases', 'eur', 'Valore &amp; Gara', 'num')}
            <th>Verifica &amp; FOIA</th>
          </tr></thead>
          <tbody>${cCases.slice(0, 120).map(x => {
            const wCell = x.cfW && /^\d{8,11}$/.test(x.cfW)
              ? `<a href="#" class="conc-open-piva" data-piva="${escHtml(x.cfW)}" style="font-weight:700; color:var(--navy-900); text-decoration:none;">${escHtml(x.w || x.cfW)}</a><div style="font-size:10.5px; color:var(--subtle);">P.IVA ${escHtml(x.cfW)}</div>`
              : `<span style="color:var(--muted);">${escHtml(x.w || 'In gara / n.d.')}</span>`;
            const flags = [
              `<span class="badge b-slate">${escHtml(x.kind)}</span>`,
              `<span class="badge b-navy">${escHtml(CONC_DOM_LABELS[x.dom] || x.dom)}</span>`,
              x.sb ? '<span class="badge b-red">1-Offerente</span>' : '',
              x.dir ? '<span class="badge b-amber">Senza gara</span>' : '',
              x.var ? '<span class="badge b-purple">Variante</span>' : ''
            ].filter(Boolean).join(' ');
            return `
              <tr>
                <td style="white-space:nowrap; font-size:12px;"><strong>${escHtml(x.dt || x.yr)}</strong><div style="font-size:10.5px; color:var(--subtle);">${escHtml(x.r)}</div></td>
                <td style="max-width:210px;">
                  ${x.cid ? `<a href="#" class="conc-open-cid" data-cid="${escHtml(x.cid)}" style="font-weight:700; color:var(--navy-900); text-decoration:none;">${escHtml(x.sa)}</a>` : `<strong style="color:var(--navy-900);">${escHtml(x.sa)}</strong>`}
                  <div style="font-size:10.5px; color:var(--subtle);">CF ${escHtml(x.cfSa)}</div>
                </td>
                <td style="max-width:340px;">
                  <div style="font-size:12px; line-height:1.36; margin-bottom:4px;">${escHtml(x.obj)}</div>
                  <div style="display:flex; gap:4px; flex-wrap:wrap;">${flags}</div>
                </td>
                <td style="max-width:210px; font-size:12px;">${wCell}</td>
                <td style="text-align:right; white-space:nowrap;">
                  <strong style="color:var(--navy-900);">${fmtEur(x.eur)}</strong>
                  <div style="font-size:10.5px; color:var(--subtle);">${x.off > 0 ? `${x.off} off.` : 'n.d.'}${x.rib != null ? ` · Rib. ${x.rib}%` : ''}</div>
                </td>
                <td style="white-space:nowrap;">
                  <div style="display:flex; flex-direction:column; gap:4px; align-items:flex-start;">
                    <a class="cig-link" href="https://dati.anticorruzione.it/superset/dashboard/dettaglio_cig/?cig=${encodeURIComponent(x.cig)}" target="_blank" rel="noopener">${escHtml(x.cig)} &nearr;</a>
                    ${x.cup ? `<a class="cig-link" style="background:#eef2ff; color:#3730a3; border-color:#c7d2fe;" href="https://opencup.gov.it/portale/web/opencup/home/progetto/-/cup/${encodeURIComponent(x.cup)}" target="_blank" rel="noopener">CUP ${escHtml(x.cup.slice(0, 8))}… &nearr;</a>` : ''}
                    <button type="button" class="btn btn-outline btn-xs conc-foia-btn" data-cig="${escHtml(x.cig)}" style="border-color:#0f766e; color:#0f766e; font-weight:700; font-size:10.5px; padding:2px 6px;">&#9993; FOIA</button>
                  </div>
                </td>
              </tr>`;
          }).join('') || '<tr><td colspan="6" style="text-align:center; padding:24px; color:var(--muted);">Nessuna concessione trovata con i filtri attivi.</td></tr>'}</tbody>
        </table></div>`;
    } else if (tk === 'conc_ents') {
      tblHtml = `
        <div class="tbl-wrap"><table class="data-tbl">
          <thead><tr>
            ${thS('conc_ents', 'n', 'Ente Concedente')}
            ${thS('conc_ents', 'r', 'Regione')}
            ${thS('conc_ents', 'cnt', 'Concessioni', 'num')}
            ${thS('conc_ents', 'eur', 'Valore Totale', 'num')}
            ${thS('conc_ents', 'ppp', 'Lavori / PPP', 'num')}
            ${thS('conc_ents', 'sb', '1-Offerente', 'num')}
            ${thS('conc_ents', 'dir', 'Senza Gara', 'num')}
            <th>Ambito prevalente</th>
          </tr></thead>
          <tbody>${cEnts.slice(0, 120).map(e => `
            <tr ${e.cid ? `class="clickable-row conc-open-cid" data-cid="${escHtml(e.cid)}"` : ''}>
              <td><strong style="color:var(--navy-900);">${escHtml(e.n)}</strong><div style="font-size:10.5px; color:var(--subtle);">CF ${escHtml(e.cf)}</div></td>
              <td>${escHtml(e.r)}</td>
              <td class="num"><strong>${fmtInt(e.cnt)}</strong></td>
              <td class="num"><strong>${fmtEur(e.eur)}</strong></td>
              <td class="num">${fmtInt(e.ppp)}</td>
              <td class="num" style="color:${e.sb >= 5 ? '#b91c1c' : 'inherit'}; font-weight:${e.sb >= 5 ? '700' : '400'};">${fmtInt(e.sb)}</td>
              <td class="num">${fmtInt(e.dir)}</td>
              <td><span class="badge b-slate">${escHtml(CONC_DOM_LABELS[e.dom] || e.dom)}</span></td>
            </tr>`).join('') || '<tr><td colspan="8" style="text-align:center; padding:24px; color:var(--muted);">Nessun ente trovato.</td></tr>'}</tbody>
        </table></div>`;
    } else if (tk === 'conc_wins') {
      tblHtml = `
        <div class="tbl-wrap"><table class="data-tbl">
          <thead><tr>
            ${thS('conc_wins', 'n', 'Concessionario (Persona Giuridica P.IVA)')}
            ${thS('conc_wins', 'r', 'Regione prev.')}
            ${thS('conc_wins', 'cnt', 'Concessioni', 'num')}
            ${thS('conc_wins', 'ents', 'Enti serviti', 'num')}
            ${thS('conc_wins', 'eur', 'Valore Totale', 'num')}
            ${thS('conc_wins', 'sb', '1-Offerente', 'num')}
            ${thS('conc_wins', 'ppp', 'Lavori / PPP', 'num')}
            <th>Ambito prevalente</th>
          </tr></thead>
          <tbody>${cWins.slice(0, 120).map(w => `
            <tr class="clickable-row conc-open-piva" data-piva="${escHtml(w.cf)}">
              <td><strong style="color:var(--navy-900);">${escHtml(w.n)}</strong><div style="font-size:10.5px; color:var(--subtle);">P.IVA ${escHtml(w.cf)} · Clicca per Dossier Impresa</div></td>
              <td>${escHtml(w.r || '—')}</td>
              <td class="num"><strong>${fmtInt(w.cnt)}</strong></td>
              <td class="num">${fmtInt(w.ents)}</td>
              <td class="num"><strong>${fmtEur(w.eur)}</strong></td>
              <td class="num" style="color:${w.sb >= 5 ? '#b91c1c' : 'inherit'}; font-weight:${w.sb >= 5 ? '700' : '400'};">${fmtInt(w.sb)}</td>
              <td class="num">${fmtInt(w.ppp)}</td>
              <td><span class="badge b-slate">${escHtml(CONC_DOM_LABELS[w.dom] || w.dom)}</span></td>
            </tr>`).join('') || '<tr><td colspan="8" style="text-align:center; padding:24px; color:var(--muted);">Nessun concessionario trovato.</td></tr>'}</tbody>
        </table></div>`;
    } else {
      tblHtml = `
        <div class="tbl-wrap"><table class="data-tbl">
          <thead><tr>
            ${thS('conc_regs', 'r', 'Regione / Ambito')}
            ${thS('conc_regs', 'cnt', 'Concessioni', 'num')}
            ${thS('conc_regs', 'eur', 'Valore Totale', 'num')}
            ${thS('conc_regs', 'pppCnt', 'Lavori / PPP', 'num')}
            ${thS('conc_regs', 'sbCnt', 'Gare 1-Off.', 'num')}
            <th>% 1-Offerente</th>
            ${thS('conc_regs', 'dirCnt', 'Senza Gara', 'num')}
            ${thS('conc_regs', 'varCnt', 'Varianti', 'num')}
          </tr></thead>
          <tbody>${cRegs.map(r => {
            const sbP = r.compKn > 0 ? ((r.sbCnt / r.compKn) * 100).toFixed(1) + '%' : '—';
            return `
              <tr class="clickable-row" data-conc-reg="${escHtml(r.r)}">
                <td><strong style="color:var(--navy-900);">${escHtml(r.r)}</strong></td>
                <td class="num"><strong>${fmtInt(r.cnt)}</strong></td>
                <td class="num"><strong>${fmtEur(r.eur)}</strong></td>
                <td class="num">${fmtInt(r.pppCnt)}</td>
                <td class="num">${fmtInt(r.sbCnt)}</td>
                <td style="font-weight:700; color:${r.compKn > 0 && (r.sbCnt / r.compKn) >= 0.6 ? '#b91c1c' : '#0f766e'};">${sbP}</td>
                <td class="num">${fmtInt(r.dirCnt)}</td>
                <td class="num">${fmtInt(r.varCnt)}</td>
              </tr>`;
          }).join('')}</tbody>
        </table></div>`;
    }

    slot.innerHTML = `
      <div class="kpi-grid" style="margin-bottom:14px;">
        <div class="kpi-card">
          <div class="kpi-lbl">CONCESSIONI &amp; PPP (2017–2026)</div>
          <div class="kpi-val">${fmtInt(M.totCnt || 0)}</div>
          <div class="kpi-sub">${fmtInt(M.totEnts || 0)} enti · ${fmtInt(M.totWins || 0)} operatori P.IVA</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-lbl">VALORE COMPLESSIVO</div>
          <div class="kpi-val" style="color:var(--navy-900);">${fmtEur(M.totEur || 0)}</div>
          <div class="kpi-sub">Concessioni servizi, lavori &amp; project financing</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-lbl">LAVORI &amp; FINANZA DI PROGETTO</div>
          <div class="kpi-val" style="color:#0369a1;">${fmtInt(M.totPpp || 0)}</div>
          <div class="kpi-sub">Valore PPP/Lavori: ${fmtEur(M.totPppEur || 0)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-lbl">GARE A 1 SOLO OFFERENTE</div>
          <div class="kpi-val" style="color:#b91c1c;">${M.sbPct || 0}%</div>
          <div class="kpi-sub">${fmtInt(M.totSb || 0)} gare su ${fmtInt(M.totCompKn || 0)} · ${fmtEur(M.totSbEur || 0)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-lbl">SENZA GARA / CON VARIANTI</div>
          <div class="kpi-val" style="color:#b45309;">${fmtInt(M.totDir || 0)} / ${fmtInt(M.totVar || 0)}</div>
          <div class="kpi-sub">Aff. diretti: ${fmtEur(M.totDirEur || 0)} · GDPR 0 CF</div>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:14px; margin-bottom:14px;">
        <div class="card" style="padding:14px 16px;">
          <div class="viz-head">
            <div>
              <div class="viz-kicker">ANAC BDNCP 2017–2026 · 10 AMBITI CIVICI</div>
              <div class="viz-title">Concessioni per Settore: Volume (€ Mld) &amp; % Gare a 1 Offerente</div>
            </div>
            <button type="button" class="btn-png" id="conc-dl-c1">&#8595; PNG</button>
          </div>
          <div style="height:245px; position:relative;"><canvas id="conc-c1"></canvas></div>
        </div>
        <div class="card" style="padding:14px 16px;">
          <div class="viz-head">
            <div>
              <div class="viz-kicker">EVOLUZIONE STORICA 10 ANNI</div>
              <div class="viz-title">Trend 2017–2026: Concessioni (€ Mld) &amp; N° Bandi/PPP</div>
            </div>
            <button type="button" class="btn-png" id="conc-dl-c2">&#8595; PNG</button>
          </div>
          <div style="height:245px; position:relative;"><canvas id="conc-c2"></canvas></div>
        </div>
      </div>

      <div style="background:#f0fdfa; border:1px solid #99f6e4; border-radius:9px; padding:10px 14px; margin-bottom:12px; display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; font-size:12px; color:#134e4a;">
        <div>
          <strong>Vuoi cercare una specifica concessione comunale (es. piscina, parcheggio, chiosco, spiagge, impianto sportivo) tra tutte le ${fmtInt(M.totCnt || 0)}?</strong>
          Usa il motore integrale <em>Cerca CIG 6M</em>. <span style="opacity:0.85;">(MIT-SID Demanio Marittimo in attesa di rientro <code>dati.mit.gov.it</code> da HTTP 503.)</span>
        </div>
        <button type="button" class="btn btn-docx btn-sm" id="conc-jump-6m">Cerca nelle 84k Concessioni (6M CIG) &rarr;</button>
      </div>

      <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center; margin-bottom:12px;" id="conc-dom-bar">
        <span style="font-size:11px; font-weight:800; color:var(--subtle); text-transform:uppercase;">Ambito:</span>
        ${domPills}
      </div>

      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
        <div class="seg-control" id="conc-tbl-ctrl">
          <button class="seg-btn ${tk === 'conc_cases' ? 'active' : ''}" data-ck="conc_cases">Singole Concessioni &amp; PPP (${fmtInt(cCases.length)})</button>
          <button class="seg-btn ${tk === 'conc_ents' ? 'active' : ''}" data-ck="conc_ents">Enti Concedenti (${fmtInt(cEnts.length)})</button>
          <button class="seg-btn ${tk === 'conc_wins' ? 'active' : ''}" data-ck="conc_wins">Grandi Concessionari P.IVA (${fmtInt(cWins.length)})</button>
          <button class="seg-btn ${tk === 'conc_regs' ? 'active' : ''}" data-ck="conc_regs">Per Regione (${fmtInt(cRegs.length)})</button>
        </div>
        <span class="card-sub">Clicca una P.IVA per il Dossier Unificato Impresa · Clicca CIG &nearr; per ANAC o &#9993; FOIA.</span>
      </div>
      ${tblHtml}
    `;

    // Wire controls
    slot.querySelectorAll('#conc-dom-bar [data-cdom]').forEach(b => {
      b.onclick = () => { state.anacConcDom = b.dataset.cdom; renderAppaltiTab(); };
    });
    slot.querySelectorAll('#conc-tbl-ctrl .seg-btn').forEach(b => {
      b.onclick = () => { state.anacConcTbl = b.dataset.ck; renderAppaltiTab(); };
    });
    slot.querySelectorAll('.conc-open-piva').forEach(el => {
      el.onclick = (ev) => { ev.preventDefault(); openUnifiedSupplierDossier(el.dataset.piva); };
    });
    slot.querySelectorAll('.conc-open-cid').forEach(el => {
      el.onclick = (ev) => {
        ev.preventDefault();
        const cm = COMUNI.find(m => m.id === el.dataset.cid);
        if (cm) openDrawer(cm);
      };
    });
    slot.querySelectorAll('tr[data-conc-reg]').forEach(tr => {
      tr.onclick = () => {
        state.anacReg = tr.dataset.concReg;
        const sel = document.getElementById('anac-reg');
        if (sel) sel.value = state.anacReg;
        state.anacConcTbl = 'conc_cases';
        renderAppaltiTab();
      };
    });
    slot.querySelectorAll('.conc-foia-btn').forEach(btn => {
      btn.onclick = (ev) => {
        ev.stopPropagation();
        const x = (CONC_DATA.cases || []).find(c => c.cig === btn.dataset.cig);
        if (x && typeof window.__ospOpenFoia === 'function') {
          window.__ospOpenFoia({
            ente: x.sa, cf: x.cfSa, cig: x.cig, defaultTpl: 'appalti',
            details: `Con riferimento alla ${x.kind.toLowerCase()} CIG ${x.cig} (${x.dt || x.yr}, valore ${fmtEur(x.eur)}) di ${x.sa} avente ad oggetto "${x.obj}"${x.w ? ', affidata a ' + x.w : ''}.`
          });
        }
      };
    });
    const bJ6 = document.getElementById('conc-jump-6m');
    if (bJ6) {
      bJ6.onclick = () => {
        switchTab('cerca');
        if (window.CIG_SEARCH) window.CIG_SEARCH.applyPreset('lazio_concessioni');
      };
    }

    // Charts
    if (concC1Chart) { try { concC1Chart.destroy(); } catch {} }
    if (concC2Chart) { try { concC2Chart.destroy(); } catch {} }
    const c1 = document.getElementById('conc-c1');
    if (c1 && doms.length) {
      const dSorted = doms.filter(d => d.id !== 'ALTRO');
      concC1Chart = new Chart(c1.getContext('2d'), {
        type: 'bar',
        data: {
          labels: dSorted.map(d => (CONC_DOM_LABELS[d.id] || d.id).replace(' & ', '/').slice(0, 18)),
          datasets: [
            { label: 'Valore (€ Mld)', data: dSorted.map(d => +(d.eur / 1e9).toFixed(2)), backgroundColor: '#0f766e', borderRadius: 4, yAxisID: 'y' },
            { type: 'line', label: '% Gare 1-Offerente', data: dSorted.map(d => d.compKn > 0 ? +((d.sbCnt / d.compKn) * 100).toFixed(1) : 0), borderColor: '#dc2626', backgroundColor: '#fff', borderWidth: 2.5, pointRadius: 4, yAxisID: 'y1' }
          ]
        },
        options: {
          devicePixelRatio: 3, animation: false, responsive: true, maintainAspectRatio: false,
          plugins: { legend: { position: 'bottom', labels: { boxWidth: 11, font: { size: 10 } } } },
          scales: {
            x: { grid: { display: false }, ticks: { font: { size: 9 }, maxRotation: 35 } },
            y: { beginAtZero: true, title: { display: true, text: '€ Miliardi', font: { size: 10, weight: '700' } } },
            y1: { beginAtZero: true, max: 100, position: 'right', grid: { drawOnChartArea: false }, title: { display: true, text: '% 1-Offerente', font: { size: 10, weight: '700' } } }
          }
        }
      });
    }
    const c2 = document.getElementById('conc-c2');
    if (c2 && yrs.length) {
      concC2Chart = new Chart(c2.getContext('2d'), {
        type: 'bar',
        data: {
          labels: yrs.map(y => String(y.yr)),
          datasets: [
            { label: 'Valore Concessioni (€ Mld)', data: yrs.map(y => +(y.eur / 1e9).toFixed(2)), backgroundColor: '#1d4ed8', borderRadius: 4, yAxisID: 'y' },
            { type: 'line', label: 'N° Concessioni & PPP', data: yrs.map(y => y.cnt), borderColor: '#d97706', backgroundColor: '#fff', borderWidth: 2.5, pointRadius: 4, yAxisID: 'y1' }
          ]
        },
        options: {
          devicePixelRatio: 3, animation: false, responsive: true, maintainAspectRatio: false,
          plugins: { legend: { position: 'bottom', labels: { boxWidth: 11, font: { size: 10 } } } },
          scales: {
            x: { grid: { display: false } },
            y: { beginAtZero: true, title: { display: true, text: '€ Miliardi', font: { size: 10, weight: '700' } } },
            y1: { beginAtZero: true, position: 'right', grid: { drawOnChartArea: false }, title: { display: true, text: 'N° CIG', font: { size: 10, weight: '700' } } }
          }
        }
      });
    }
    const dl1 = document.getElementById('conc-dl-c1');
    if (dl1) dl1.onclick = () => downloadChartPng('conc-c1', 'Concessioni_PPP_Settori.png', 'Concessioni & PPP per Settore Civico (2017-2026)', 'ANAC BDNCP CC BY 4.0');
    const dl2 = document.getElementById('conc-dl-c2');
    if (dl2) dl2.onclick = () => downloadChartPng('conc-c2', 'Concessioni_PPP_Trend_2017_2026.png', 'Evoluzione Concessioni & PPP (2017-2026)', 'ANAC BDNCP CC BY 4.0');
  }

  function renderAppaltiTab() {
    populateAnacRegDropdown();
    renderAnacKPIs();
    const sv = state.anacSubView;
    document.getElementById('anac-f-type-wrap').style.display = (sv === 'suppliers' || sv === 'sectors' || sv === 'econ' || sv === 'network' || sv === 'pnrr' || sv === 'rigging' || sv === 'partecipate' || sv === 'forensics' || sv === 'eurna' || sv === 'sanita' || sv === 'concessioni' || sv === 'patrimonio' || sv === 'municipi' || sv === 'politica') ? 'none' : '';
    document.getElementById('anac-f-reg-wrap').style.display = (sv === 'suppliers' || sv === 'patrimonio' || sv === 'municipi' || sv === 'politica') ? 'none' : '';
    document.getElementById('anac-f-rf-wrap').style.display = sv === 'entities' ? '' : 'none';
    const spWrap = document.getElementById('anac-f-split-wrap');
    if (spWrap) spWrap.style.display = sv === 'splits' ? '' : 'none';
    const chipsEl = document.getElementById('anac-active-chips');
    if (sv === 'sectors' || sv === 'econ' || sv === 'network' || sv === 'pnrr' || sv === 'rigging' || sv === 'partecipate' || sv === 'forensics' || sv === 'eurna' || sv === 'sanita' || sv === 'patrimonio' || sv === 'municipi' || sv === 'politica') {
      if (chipsEl) { chipsEl.innerHTML = ''; chipsEl.classList.remove('has-chips'); }
    } else {
      renderAnacTaxonomyUI();
    }

    // Sync active highlight on the 6 Red Flag mini-cards
    document.querySelectorAll('#rf-legend-grid .rf-card-mini').forEach(c => {
      c.classList.toggle('active', sv === 'entities' && state.anacRfFilter === c.dataset.rfPick);
    });

    // Dynamic plain-Italian sub-view hint
    const hints = {
      entities: '<strong>Vista Appalti Enti (1.500):</strong> classifica i 1.500 enti pubblici italiani (Comuni, ASL, Regioni, Ricostruzione, Ministeri, Partecipate) per punteggio degli indicatori statistici ANAC. <strong>Clicca una riga</strong> per aprire la scheda con Top 3 fornitori, affidamenti diretti ripetuti e tempi/debiti PCC.',
      macro: `<strong>Vista Bilanci &amp; Debiti ASL, Regioni, Province e Ministeri (${fmtInt((PUBFIN.macro || []).length)} enti):</strong> unisce i flussi di cassa SIOPE 2025 (Banca d'Italia), i ritardi e debiti fornitori PCC (MEF-RGS: <strong>${fmtEur((PUBFIN.meta || {}).macroDeb25Tot || 0)}</strong> scaduti, di cui <strong>${fmtEur((PUBFIN.meta || {}).sanitaDeb25Tot || 0)}</strong> nella sola Sanità/ASL) e gli appalti ANAC. <strong>Clicca una riga</strong> per la scheda completa.`,
      splits: `<strong>Vista Affidamenti Diretti Ripetuti (RF1 — filtrati):</strong> esclude automaticamente <strong>${fmtInt((RADAR.meta || {}).aqExcludedCigs || 0)}</strong> ordini discendenti da Accordi Quadro/Convenzioni ANAC, corregge <strong>${fmtInt((RADAR.meta || {}).multilotFixedCigs || 0)}</strong> duplicazioni multi-lotto BDNCP e richiede <strong>&ge; 3 procedure distinte</strong> nello stesso anno allo stesso fornitore. <strong>Alta priorità</strong> = affidamenti schiacciati a ridosso soglia (&ge; 80% di € 140k/150k) o raffiche ravvicinate, esclusi farmaci/carburanti/utenze. Usa i menu sopra per filtrare solo <strong>Comuni</strong>, solo <strong>Lavori</strong> o <strong>Alta priorità</strong>.`,
      sectors: `<strong>Vista Settori &amp; Materie (12 ambiti civici su ${fmtInt((SECTORS_DATA.meta || {}).classifiedCigs || 0)} appalti ANAC):</strong> clicca un settore qui sotto (es. <em>Psicologia &amp; Salute Mentale</em>, <em>Sanità</em>, <em>Sociale</em>, <em>Edilizia</em>, <em>Rifiuti</em>, <em>Informatica</em>) per vedere spesa totale, quota senza gara, gare a 1 offerente, affidamenti diretti ripetuti RF1, principali enti/cooperative e singoli CIG verificabili. Puoi filtrare anche per <strong>Regione</strong> o <strong>parola chiave</strong>.`,
      suppliers: '<strong>Vista Imprese / P.IVA (solo persone giuridiche):</strong> riepilogo statistico dei contratti pubblici aggiudicati in tutta Italia da società e cooperative (fonti ANAC BDNCP CC BY 4.0; ditte individuali e persone fisiche escluse per tutela GDPR). <strong>Clicca una riga</strong> per i principali enti committenti.',
      cases: `<strong>Vista Singoli Bandi con Indicatori Atipici (${fmtInt((RADAR.cases || []).length)} CIG · ${anacRangeLabel()}):</strong> raccoglie i singoli appalti più macroscopici (1-offerente con ribasso &le; 1%, somma urgenza o bandi lampo &le; 10 gg) con copertura bilanciata su tutte le Regioni e sulla Sanità/ASL. <strong>Clicca CIG ↗</strong> per verificare l'atto su ANAC.`,
      econ: `<strong>Analisi Econometrica — Effetto Soglia (Bunching) &amp; Sforamenti Esecuzione (ANAC BDNCP 2019–2026):</strong> misura l'addensamento statistico dei contratti subito sotto le soglie di affidamento diretto (€ 140k servizi, € 150k lavori, confronto storico € 40k del 2019) e incrocia gli archivi ufficiali <em>avvio-contratto</em>, <em>fine-contratto</em>, <em>SAL</em>, <em>collaudo</em> e <em>sospensioni</em> per quantificare ritardi effettivi ed extracosti. Filtra per <strong>Regione</strong> o <strong>cerca un ente</strong> qui sopra.`,
      network: `<strong>Grafo Relazionale Enti Pubblici &harr; Imprese (Network Analysis · solo persone giuridiche P.IVA):</strong> visualizza le relazioni a 2 livelli tra stazioni appaltanti e operatori economici (<em>Ente &harr; Fornitori principali &harr; Altri enti pubblici serviti dagli stessi fornitori</em>) e classifica gli <strong>Operatori Mono-Ente (&ge; 75% del volume su 1 solo ente)</strong> e i <strong>Fornitori Ponte Multi-Ente</strong>. <strong>Clicca qualsiasi nodo sul grafo</strong> per esplorarne la rete.`,
      pnrr: `<strong>Monitoraggio Subappalti &amp; Avanzamento PNRR/PNC (ANAC BDNCP + BDAP-MOP):</strong> incrocia gli appalti <strong>PNRR/PNC 2021–2026</strong> con gli archivi di esecuzione (<em>avvio</em>, <em>SAL</em>, <em>fine-contratto</em>, <em>sospensioni</em>) e tutte le <strong>334.301 autorizzazioni di subappalto</strong> per individuare cantieri in ritardo, senza avanzamento registrato o con subappalti multipli (&ge; 5). Filtra per <strong>Regione</strong> o <strong>cerca</strong> qui sopra.`,
      rigging: `<strong>Screen Concorrenza &amp; Offerenti (Standard OCSE / AGCM su ANAC Partecipanti 2019–2026):</strong> analizza esclusivamente <strong>gare competitive multi-offerente (&ge; 2 offerenti indipendenti, &ge; € 40k)</strong> escludendo affidamenti diretti, Convenzioni/AQ e partner RTI/ausiliari. Evidenzia <strong>co-partecipazioni asimmetriche</strong> (<em>cover bidding</em>), <strong>rotazione tra concorrenti</strong> e <strong>tassi di vittoria statisticamente anomali</strong> (confronto con attesa <code>1/k</code>, <code>p &lt; 0,001</code>). <em>Sono indicatori statistici descrittivi, non accertamenti di intese o illeciti.</em>`,
      partecipate: `<strong>Galassia Partecipate (MEF Dipartimento dell'Economia / Tesoro · Censimento 2023 + incrocio ANAC):</strong> mappa <strong>53.656 partecipazioni</strong> di <strong>8.360 PA</strong> (7.085 Comuni) in <strong>7.979 società</strong> e applica i parametri di legge <strong>TUSP (D.Lgs. 175/2016 art. 20 co. 2)</strong>: perdite in &ge; 4 esercizi su 5 (lett. e), patrimonio netto negativo, società attive con 0 dipendenti o più amministratori che dipendenti (lett. b), liquidazioni e incrocio diretto con gli appalti ANAC.`,
      forensics: `<strong>Audit Forense — Legge di Benford, Soglia Chirurgica (97–100%) &amp; Aggregazione CUP (ANAC 2019–2026):</strong> applica il test matematico di <strong>Benford (MAD Nigrini)</strong> sulla 1ª cifra degli importi, isola gli affidamenti diretti negli ultimi 3% prima del tetto legale (<em>€ 135,8–140k</em> servizi, <em>€ 145,5–150k</em> lavori) e ricompone l'<strong>intero costo di un'opera tramite il CUP</strong> per scovare progetti spezzettati in molteplici affidamenti diretti.`,
      eurna: `<strong>Fondi Europei OpenCoesione (2014–2027) &amp; Doppio Flusso Pubblico (UE + ANAC):</strong> monitora l'assorbimento reale (pagamenti/finanziamenti) dei fondi FESR, FSE, FSC e JTF per Regione, Tema e Soggetto Attuatore, evidenzia i <strong>grandi progetti UE (&ge; € 5M) lenti o fermi</strong> e incrocia per <strong>P.IVA</strong> (solo persone giuridiche, GDPR 0 CF) le imprese che ricevono <strong>sia fondi UE sia appalti pubblici ANAC</strong>.`,
      sanita: `<strong>Sanità Regionale, ASL &amp; Qualità LEA (Ministero della Salute NSG-LEA 2023–2024 + Mobilità € 5,15 Mld + SIOPE Sanità 2019–2025 + PCC):</strong> confronta le <strong>21 Regioni/P.A.</strong> (punteggi Prevenzione, Distrettuale, Ospedaliera, Piani di Rientro e saldi di fuga pazienti) e radiografa <strong>204 ASL, Ospedali e IRCCS</strong> voce per voce: personale, farmaci, <strong>sanità privata accreditata</strong>, <strong>gettonisti/interinali (cod. 3136)</strong>, <strong>risarcimenti malasanità (cod. 5597)</strong>, <strong>psichiatria privata (3121)</strong> e debiti fornitori PCC.`,
      concessioni: `<strong>Concessioni Pubbliche &amp; Partenariato Pubblico-Privato (ANAC BDNCP 2017–2026 · ${fmtInt((CONC_DATA.meta || {}).totCnt || 0)} concessioni per ${fmtEur((CONC_DATA.meta || {}).totEur || 0)}):</strong> analizza tutte le concessioni di lavori, concessioni di servizi, finanza di progetto (project financing) e società miste su 10 ambiti civici (impianti sportivi, bar/chioschi, parcheggi, spiagge/porti, energia, cultura, cimiteri, sociale, rifiuti/acqua) — escludendo gli ordini Consip/farmaci. <em>Nota: il dataset MIT-SID Demanio Marittimo è pronto per l'aggancio automatico appena <code>dati.mit.gov.it</code> rientra da manutenzione HTTP 503.</em>`,
      patrimonio: `<strong>Patrimonio Immobiliare PA, Concessioni a Terzi &amp; Audit 7.896 Portali Comunali (MEF "Patrimonio della PA" 2024 + Pilota Roma/Bologna/Napoli + Censimento &amp; Harvester Amministrazione Trasparente art. 30):</strong> centralizza <strong>3,36 milioni di beni immobili pubblici</strong>, oltre <strong>600.000 concessioni/locazioni/comodati</strong> ricercabili full-text su Firebase (SQLite FTS5), il catalogo dei documenti ufficiali <code>art. 30</code> e lo stato reale di trasparenza e conformità dei <strong>7.896 Comuni italiani</strong> (GDPR 0-CF verificato).`,
      municipi: `<strong>Radar Municipi, Quartieri, Circoscrizioni &amp; Atti delle 10 Città Metropolitane (81 enti sub-comunali):</strong> esplora per singolo <strong>Municipio, Municipalità, Circoscrizione o Quartiere</strong> appalti ANAC 2017–2026, delibere di Giunta/Consiglio (Bologna, Firenze), concessioni patrimoniali, beni confiscati, litorale di Ostia, impianti sportivi, edicole/chioschi e occupazioni di suolo pubblico (Roma, Milano, Napoli, Torino, Genova, Bari, Palermo, Venezia) con link diretti agli Albi Pretori e istanza FOIA 1-clic.`,
      politica: `<strong>Leggi di Bilancio (2019–2026), Allineamento Politico-Territoriale &amp; Lobbying Parlamento (analisi oggettiva e bipartisan su 4 governi · GDPR 0-CF):</strong> incrocia gli <strong>~8.000 commi di Art. 1</strong> delle ultime 8 Manovre (Conte I, Conte II, Draghi, Meloni) da Normattiva, il test econometrico <em>Difference-in-Differences</em> su <strong>7.771 Sindaci Viminale DAIT × SIOPE 2017–2025</strong> e il <strong>Registro Rappresentanti di Interessi Camera (369 PG)</strong> contro l'intero archivio nazionale da 6 milioni di appalti ANAC.`
    };
    const hintEl = document.getElementById('anac-subview-hint');
    if (hintEl) hintEl.innerHTML = hints[sv] || '';
    if (window.OSS_SHELL && window.OSS_SHELL.sync) window.OSS_SHELL.sync();

    const slot = document.getElementById('anac-table-slot');
    if (sv === 'sectors') {
      renderSectorsView(slot);
      renderAnacVisuals([]);
      return;
    }
    if (sv === 'econ') {
      renderEconometricsView(slot);
      renderAnacVisuals([]);
      return;
    }
    if (sv === 'network') {
      renderNetworkView(slot);
      renderAnacVisuals([]);
      return;
    }
    if (sv === 'pnrr') {
      renderPnrrSubView(slot);
      renderAnacVisuals([]);
      return;
    }
    if (sv === 'rigging') {
      renderBidRiggingView(slot);
      renderAnacVisuals([]);
      return;
    }
    if (sv === 'partecipate') {
      renderPartecipateView(slot);
      renderAnacVisuals([]);
      return;
    }
    if (sv === 'forensics') {
      renderForensicsCupView(slot);
      renderAnacVisuals([]);
      return;
    }
    if (sv === 'eurna') {
      renderEuCohesionView(slot);
      renderAnacVisuals([]);
      return;
    }
    if (sv === 'sanita') {
      renderSanitaLeaView(slot);
      renderAnacVisuals([]);
      return;
    }
    if (sv === 'concessioni') {
      renderConcessioniView(slot);
      renderAnacVisuals([]);
      return;
    }
    if (sv === 'politica') {
      if (window.POLITICA_UI) {
        window.POLITICA_UI.renderView(slot, {
          openDrawerById,
          jumpToCigSearch: (queryStr, isWinner) => {
            switchTab('cerca');
            if (window.CIG_SEARCH && window.CIG_SEARCH.init) {
              window.CIG_SEARCH.init(isWinner ? { swin: queryStr } : { sq: queryStr });
            }
          },
          jumpToPatrimonio: (enteName, regName) => {
            if (window.PATRIMONIO_UI && window.PATRIMONIO_UI.jumpToComune) {
              const sl = (regName || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]+/g, '_').replace(/^_|_$/g, '');
              window.PATRIMONIO_UI.jumpToComune(enteName, sl || 'lazio');
            }
            state.anacSubView = 'patrimonio';
            if (window.syncAnacMacroGroup) window.syncAnacMacroGroup('pa');
            document.querySelectorAll('#anac-subview-ctrl .seg-btn').forEach(b => b.classList.toggle('active', b.dataset.sv === 'patrimonio'));
            renderAppaltiTab();
          },
          addToReport: (pkg) => window._ossOpenReport && window._ossOpenReport({
            type: pkg.imageDataUrl ? 'chart+table' : 'table',
            badge: pkg.badge || 'POLITICA & SPESA PUBBLICA',
            title: pkg.title,
            subtitle: pkg.subtitle,
            filtersDesc: pkg.subtitle || '',
            imageDataUrl: pkg.imageDataUrl || '',
            source: 'Normattiva Leggi di Bilancio 2019–2026 + Parlamento L. 3/2019 (PG) + Sovvenzioni Regionali + RNA + Registro Lobbying Camera × ANAC',
            headers: pkg.headers,
            rows: pkg.rows,
          }),
        });
      }
      renderAnacVisuals([]);
      return;
    }
    if (sv === 'municipi') {
      if (window.MUNICIPI_UI) {
        window.MUNICIPI_UI.renderView(slot, {
          openFoia: (o) => window._ossOpenFoia && window._ossOpenFoia({
            cf: o.cf, ente: o.ente,
            customSubject: o.subject,
            customBody: `Spett.le ${o.ente}\n\nOGGETTO: ${o.subject}\n\n${o.reason}\n\nDistinti saluti.\n[Nome Cognome — Email/PEC]`,
          }),
          addToReport: (pkg) => window._ossOpenReport && window._ossOpenReport({
            type: 'table',
            title: pkg.title,
            subtitle: pkg.subtitle,
            source: 'Osservatorio Municipi & Atti Città Metropolitane (ANAC + Open Data CC-BY)',
            headers: pkg.headers,
            rows: pkg.rows,
          }),
        });
      }
      renderAnacVisuals([]);
      return;
    }
    if (sv === 'patrimonio') {
      if (window.PATRIMONIO_UI) {
        window.PATRIMONIO_UI.renderView(slot, {
          region: state.anacReg,
          openDrawerById,
          openFoia: (o) => window._ossOpenFoia && window._ossOpenFoia({
            cf: o.cf, ente: o.ente,
            customSubject: o.subject,
            customBody: `Spett.le ${o.ente}\n\nOGGETTO: ${o.subject}\n\n${o.reason}\n\nDistinti saluti.\n[Nome Cognome — Email/PEC]`,
          }),
          addToReport: (pkg) => window._ossOpenReport && window._ossOpenReport({
            type: 'table',
            title: pkg.title,
            subtitle: pkg.subtitle,
            source: 'MEF Patrimonio PA 2024 + Portali Amministrazione Trasparente art. 30',
            headers: pkg.headers,
            rows: pkg.rows,
          }),
        });
      }
      renderAnacVisuals([]);
      return;
    }

    const rows = getFilteredAnacData();
    renderAnacVisuals(rows);
    const total = rows.length;
    const perPage = 40;
    const pages = Math.max(1, Math.ceil(total / perPage));
    if (state.anacPage > pages) state.anacPage = 1;
    const start = (state.anacPage - 1) * perPage;
    const slice = rows.slice(start, start + perPage);

    let tblHtml = '';
    if (sv === 'entities') {
      tblHtml = `<div class="table-wrap"><table class="data-tbl">
        <thead><tr>
          ${thS('entities', 'n', 'Ente Pubblico')}${thS('entities', 't', 'Tipologia')}${thS('entities', 'r', 'Regione')}
          ${thS('entities', 'sc', 'Score', 'num')}${thS('entities', 'eur', 'Tot. Appalti', 'num')}${thS('entities', 'dPct', 'Senza gara', 'num')}
          ${thS('entities', 'sbC', '1-Offerente', 'num')}${thS('entities', 'spE', 'Diretti rip.', 'num')}${thS('entities', 'uE', 'Somma Urg.', 'num')}${thS('entities', 'mask', 'Indicatori attivi')}
        </tr></thead>
        <tbody>${slice.map((e, i) => `<tr data-aidx="${start + i}">
          <td><strong>${escHtml(e.n)}</strong><br/><span style="font-size:10.5px;color:var(--subtle);">CF ${escHtml(e.cf)}${e.p ? ' · ' + escHtml(e.p) : ''}</span></td>
          <td><span class="badge b-slate">${escHtml(e.t)}</span></td>
          <td>${escHtml(e.r)}</td>
          <td class="num"><strong style="color:${e.sc >= 6 ? 'var(--danger)' : (e.sc >= 3 ? 'var(--orange)' : 'var(--navy-700)')};">${e.sc}</strong></td>
          <td class="num">${fmtEur(e.eur)}<br/><span style="font-size:10.5px;color:var(--subtle);">${fmtInt(e.cnt)} CIG</span></td>
          <td class="num">${e.dPct >= 75 ? `<strong style="color:var(--danger);">${e.dPct}%</strong>` : e.dPct + '%'}</td>
          <td class="num">${e.sbC ? `<strong>${e.sbC}</strong> (${e.sbP}%)` : '—'}</td>
          <td class="num">${e.spC ? `<strong style="color:var(--danger);">${e.spC} (${fmtEur(e.spE)})</strong>` : '—'}</td>
          <td class="num">${e.uE ? `<strong style="color:var(--warn);">${fmtEur(e.uE)}</strong>` : '—'}</td>
          <td>${rfBadgesHtml(e.mask) || '<span style="color:#94a3b8;">—</span>'}</td>
        </tr>`).join('')}</tbody>
      </table></div>`;
    } else if (sv === 'macro') {
      tblHtml = `<div class="table-wrap"><table class="data-tbl">
        <thead><tr>
          ${thS('macro', 'n', 'Ente Pubblico (ASL / Regione / Provincia / Ministero)')}${thS('macro', 't', 'Tipologia')}${thS('macro', 'r', 'Regione')}
          ${thS('macro', 'risk', 'Rischio', 'num', 'Punteggio di rischio combinato su ritardi PCC, debiti scaduti, fido SIOPE, opacità e red flag ANAC')}
          ${thS('macro', 'totU', 'Spesa SIOPE 2025', 'num', "Uscite totali SIOPE 2025 (Banca d'Italia)")}
          ${thS('macro', 'tmr25', 'Ritardo PCC', 'num', 'Tempo Medio di Ritardo 2025 (MEF-RGS PCC): giorni oltre la scadenza di legge')}
          ${thS('macro', 'deb25', 'Debito Scaduto PCC', 'num', 'Debito commerciale scaduto ai fornitori al 31/12/2025 (MEF-RGS PCC)')}
          ${thS('macro', 'l1', 'Fido L1 / Opac.', 'num', 'Anticipazioni tesoreria scoperte (L1) o Opacità SIOPE n.a.c. %')}
          ${thS('macro', 'anacMask', 'Appalti ANAC', '', 'Red flag appalti ANAC BDNCP 2019-2026')}
        </tr></thead>
        <tbody>${slice.map((x, i) => {
          const tmrH = x.tmr25 == null ? '—' : (x.tmr25 >= 15 ? `<strong style="color:var(--danger);">+${x.tmr25.toFixed(0)} gg</strong>` : (x.tmr25 > 0 ? `<span style="color:var(--warn);">+${x.tmr25.toFixed(0)} gg</span>` : `<span style="color:var(--ok);">${x.tmr25.toFixed(0)} gg</span>`));
          const debH = (x.deb25 == null || x.deb25 <= 0) ? '—' : (x.deb25 >= 10000000 ? `<strong style="color:var(--danger);">${fmtEur(x.deb25)}</strong>` : fmtEur(x.deb25));
          return `<tr data-midx="${start + i}">
            <td><strong>${escHtml(x.n)}</strong><br/><span style="font-size:10.5px;color:var(--subtle);">CF ${escHtml(x.cf)}${x.p ? ' · ' + escHtml(x.p) : ''}</span></td>
            <td><span class="badge b-slate">${escHtml(x.t)}</span></td>
            <td>${escHtml(x.r)}</td>
            <td class="num"><strong style="color:${x.risk >= 5 ? 'var(--danger)' : (x.risk >= 3 ? 'var(--orange)' : 'var(--navy-700)')};">${x.risk}</strong></td>
            <td class="num">${x.totU > 0 ? fmtEur(x.totU) : '—'}</td>
            <td class="num">${tmrH}</td>
            <td class="num">${debH}</td>
            <td class="num">${x.l1 > 0 ? `<strong style="color:var(--danger);">${fmtEur(x.l1)}</strong>` : (x.nacPct > 0 ? x.nacPct.toFixed(1) + '%' : '—')}</td>
            <td>${x.anacMask ? rfBadgesHtml(x.anacMask) : '<span style="color:#94a3b8;">—</span>'}</td>
          </tr>`;
        }).join('')}</tbody>
      </table></div>`;
    } else if (sv === 'splits') {
      const tierBadge = (s) => {
        const spanTxt = (s.span != null && s.span >= 0) ? ` · in ${s.span} gg` : '';
        const nearTxt = s.near ? ` · ${s.near}× &ge;80% soglia` : '';
        if (s.tier === 'H') return `<span class="badge b-red">ALTA</span><br/><span style="font-size:10.5px;color:var(--subtle);">${nearTxt.replace(/^ · /, '')}${spanTxt}</span>`;
        if (s.tier === 'R') return `<span class="badge b-amber">Ricorrente</span><br/><span style="font-size:10.5px;color:var(--subtle);">Farmaci/Carb./Utenze${spanTxt}</span>`;
        return `<span class="badge b-slate">MEDIA</span><br/><span style="font-size:10.5px;color:var(--subtle);">${s.ng || s.cnt} proc. distinte${spanTxt}</span>`;
      };
      tblHtml = `<div class="table-wrap"><table class="data-tbl">
        <thead><tr>
          ${thS('splits', 'tier', 'Priorità &amp; Timing')}${thS('splits', 'sa', 'Ente Pubblico')}${thS('splits', 'r', 'Tipologia / Regione')}${thS('splits', 'w', 'Impresa Fornitrice (P.IVA)')}
          ${thS('splits', 'yr', 'Anno', 'num')}${thS('splits', 'og', 'Settore')}${thS('splits', 'cnt', 'N° Affid.', 'num')}${thS('splits', 'tot', 'Totale Sforato', 'num')}${thS('splits', 'max', 'Max Singolo', 'num')}${thS('splits', 'ogg', 'Esempio Oggetto &amp; CIG')}
        </tr></thead>
        <tbody>${slice.map(s => `<tr data-cid="${escHtml(s.cid || '')}">
          <td>${tierBadge(s)}</td>
          <td><strong>${escHtml(s.sa)}</strong></td>
          <td><span class="badge b-slate">${escHtml(s.t)}</span><br/><span style="font-size:10.5px;color:var(--subtle);">${escHtml(s.r)}</span></td>
          <td><strong>${escHtml(s.w)}</strong><br/><span style="font-size:10.5px;color:var(--subtle);">${escHtml(s.cfW)}</span></td>
          <td class="num">${s.yr}</td>
          <td>${escHtml(s.og)}</td>
          <td class="num"><strong style="color:var(--danger);">${s.cnt}×</strong>${s.ng && s.ng !== s.cnt ? `<br/><span style="font-size:10px;color:var(--subtle);">${s.ng} gare</span>` : ''}</td>
          <td class="num"><strong style="color:var(--danger);">${fmtEur(s.tot)}</strong></td>
          <td class="num">${fmtEur(s.max)}</td>
          <td style="max-width:250px; font-size:11.5px;">${escHtml(s.ogg)} <a href="https://dati.anticorruzione.it/superset/dashboard/dettaglio_cig/?cig=${encodeURIComponent(s.cig)}" target="_blank" rel="noopener" onclick="event.stopPropagation();" style="color:var(--navy-700); font-weight:700;">[${escHtml(s.cig)} &nearr;]</a></td>
        </tr>`).join('')}</tbody>
      </table></div>`;
    } else if (sv === 'suppliers') {
      tblHtml = `<div class="table-wrap"><table class="data-tbl">
        <thead><tr>
          ${thS('suppliers', 'n', 'Impresa / Operatore Economico (P.IVA)')}${thS('suppliers', 'cnt', 'Appalti', 'num')}${thS('suppliers', 'ents', 'Enti Clienti', 'num')}
          ${thS('suppliers', 'eur', 'Totale Vinto', 'num')}${thS('suppliers', 'dPct', '% Senza gara', 'num')}${thS('suppliers', 'sp', 'Fraz. RF1', 'num')}
          ${thS('suppliers', 'sbC', '1-Offerente', 'num')}${thS('suppliers', 'uE', 'Somma Urg.', 'num')}${thS('suppliers', 'topE', 'Principale Ente Cliente')}
        </tr></thead>
        <tbody>${slice.map((s, i) => `<tr data-sidx="${start + i}">
          <td><strong>${escHtml(s.n)}</strong><br/><span style="font-size:10.5px;color:var(--subtle);">${escHtml(s.cf)}</span></td>
          <td class="num">${fmtInt(s.cnt)}</td>
          <td class="num">${fmtInt(s.ents)}</td>
          <td class="num"><strong>${fmtEur(s.eur)}</strong></td>
          <td class="num">${s.dPct >= 75 ? `<strong style="color:var(--danger);">${s.dPct}%</strong>` : s.dPct + '%'}</td>
          <td class="num">${s.sp ? `<strong style="color:var(--danger);">${s.sp}</strong>` : '—'}</td>
          <td class="num">${s.sbC ? `<strong>${s.sbC}</strong> (${fmtEur(s.sbE)})` : '—'}</td>
          <td class="num">${s.uE ? fmtEur(s.uE) : '—'}</td>
          <td style="font-size:11.5px;">${s.topE[0] ? `<strong>${escHtml(s.topE[0][1])}</strong> (${fmtEur(s.topE[0][5])})` : '—'}</td>
        </tr>`).join('')}</tbody>
      </table></div>`;
    } else {
      const catLbl = { SINGLE_BID_ZERO_RIB: '1-Offerente & Ribasso ≤1%', SOMMA_URGENZA: 'Somma / Estrema Urgenza', BANDO_LAMPO: 'Bando Lampo ≤10gg' };
      tblHtml = `<div class="table-wrap"><table class="data-tbl">
        <thead><tr>
          ${thS('cases', 'cat', 'Categoria')}${thS('cases', 'yr', 'Anno', 'num')}${thS('cases', 'sa', 'Ente Appaltante')}${thS('cases', 'r', 'Regione')}${thS('cases', 'w', 'Impresa Vincitrice')}
          ${thS('cases', 'imp', 'Importo', 'num')}${thS('cases', 'ogg', 'Motivo &amp; Oggetto')}${thS('cases', 'cig', 'CIG ANAC')}
        </tr></thead>
        <tbody>${slice.map(c => `<tr data-cid="${escHtml(c.cid || '')}">
          <td><span class="badge ${c.cat === 'SOMMA_URGENZA' ? 'b-amber' : (c.cat === 'BANDO_LAMPO' ? 'b-purple' : 'b-red')}">${catLbl[c.cat] || c.cat}</span></td>
          <td class="num">${c.yr || '—'}</td>
          <td><strong>${escHtml(c.sa)}</strong><br/><span style="font-size:10.5px;color:var(--subtle);">${escHtml(c.t)}</span></td>
          <td>${escHtml(c.r)}</td>
          <td>${escHtml(c.w)}</td>
          <td class="num"><strong style="color:var(--danger);">${fmtEur(c.imp)}</strong></td>
          <td style="max-width:300px; font-size:11.5px;"><strong>${escHtml(c.why)}</strong><br/><span style="color:var(--muted);">${escHtml(c.ogg)}</span></td>
          <td style="white-space:nowrap;"><a class="ext-link" href="https://dati.anticorruzione.it/superset/dashboard/dettaglio_cig/?cig=${encodeURIComponent(c.cig)}" target="_blank" rel="noopener" onclick="event.stopPropagation();">${escHtml(c.cig)} &nearr;</a> <button type="button" class="btn btn-outline btn-sm" style="padding:2px 6px;font-size:10px;border-color:#0f766e;color:#0f766e;margin-left:4px;" data-foia-cig="${escHtml(c.cig)}" title="Prepara istanza FOIA su questo CIG">&#9993; FOIA</button></td>
        </tr>`).join('')}</tbody>
      </table></div>`;
    }

    slot.innerHTML = (total ? tblHtml : '<div class="empty-state">Nessun risultato con i filtri correnti.</div>') + `
      <div class="pager">
        <div>Mostrati <strong>${fmtInt(total ? start + 1 : 0)}–${fmtInt(Math.min(start + perPage, total))}</strong> di <strong>${fmtInt(total)}</strong> record</div>
        <div style="display:flex; gap:6px; align-items:center;">
          <button class="btn btn-outline btn-sm" id="anac-prev" ${state.anacPage <= 1 ? 'disabled' : ''}>&larr; Prec</button>
          <span>Pagina <strong>${state.anacPage}</strong> / ${pages}</span>
          <button class="btn btn-outline btn-sm" id="anac-next" ${state.anacPage >= pages ? 'disabled' : ''}>Succ &rarr;</button>
        </div>
      </div>`;

    bindAnacSortHeaders(slot);

    document.getElementById('anac-prev').onclick = () => { if (state.anacPage > 1) { state.anacPage--; renderAppaltiTab(); } };
    document.getElementById('anac-next').onclick = () => { if (state.anacPage < pages) { state.anacPage++; renderAppaltiTab(); } };
    slot.querySelectorAll('tr[data-aidx]').forEach(tr => { tr.onclick = () => openAnacEntityDrawer(rows[Number(tr.dataset.aidx)]); });
    slot.querySelectorAll('tr[data-midx]').forEach(tr => { tr.onclick = () => openMacroEntityDrawer(rows[Number(tr.dataset.midx)]); });
    slot.querySelectorAll('tr[data-sidx]').forEach(tr => { tr.onclick = () => openAnacSupplierDrawer(rows[Number(tr.dataset.sidx)]); });
    slot.querySelectorAll('tr[data-cid]').forEach(tr => { if (tr.dataset.cid) tr.onclick = () => openDrawerById(tr.dataset.cid); });
  }

  function openMacroEntityDrawer(x) {
    // If also present in ANAC_RADAR.entities, reuse full ANAC+PCC drawer and enrich!
    const anacEnt = RADAR.entities.find(e => e.cf === x.cf);
    state.currentDrawerMuni = null;
    state.currentDrawerSan = null;
    state.currentDrawerShare = x.cf ? { ente: x.cf } : null;
    ['dr-btn-star', 'dr-btn-cmp', 'dr-btn-docx', 'dr-btn-pdf'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.display = 'none';
    });
    document.getElementById('dr-title').textContent = x.n;
    document.getElementById('dr-meta').textContent = `${x.t} · ${x.r}${x.p ? ' (' + x.p + ')' : ''} · CF: ${x.cf}`;
    document.getElementById('dr-badges').innerHTML = `
      <span class="badge ${x.risk >= 5 ? 'b-red' : 'b-slate'}">Rischio composito: ${x.risk}</span>
      ${x.tmr25 != null && x.tmr25 >= 15 ? `<span class="badge b-red">Ritardo PCC: +${x.tmr25.toFixed(0)} gg</span>` : ''}
      ${x.anacMask ? rfBadgesHtml(x.anacMask) : ''}
    `;
    const q = encodeURIComponent(`"${x.n}" "Corte dei Conti" OR "debiti" OR "appalti"`);
    document.getElementById('dr-ext-links').innerHTML = `
      <a class="ext-link" href="https://dati.anticorruzione.it/superset/dashboard/appalti/?cf=${encodeURIComponent(x.cf)}" target="_blank" rel="noopener">Portale ANAC BDNCP &nearr;</a>
      <a class="ext-link" href="https://soldipubblici.gov.it/it/ricerca" target="_blank" rel="noopener">SoldiPubblici SIOPE &nearr;</a>
      <a class="ext-link" href="https://www.google.com/search?q=${q}" target="_blank" rel="noopener">Cerca Corte dei Conti &nearr;</a>
    `;

    const anacBlock = anacEnt ? `<div>
      <div class="card-title" style="margin-bottom:6px;">Appalti ANAC BDNCP 2025–2026 (${fmtInt(anacEnt.cnt)} CIG · ${fmtEur(anacEnt.eur)})</div>
      <table class="bench-tbl">
        <thead><tr><th>Top 3 Fornitori (CF / P.IVA)</th><th class="num">Contratti</th><th class="num">Importo</th><th class="num">Quota ente</th></tr></thead>
        <tbody>${(anacEnt.top3 || []).map(s => `<tr><td><strong>${escHtml(s[1])}</strong><br/><span style="font-size:10.5px;color:var(--subtle);">${escHtml(s[0])}</span></td><td class="num">${s[2]}</td><td class="num"><strong>${fmtEur(s[3])}</strong></td><td class="num">${s[4]}%</td></tr>`).join('')}</tbody>
      </table>
    </div>` : '';

    document.getElementById('dr-body').innerHTML = `
      <div class="section-intro" style="margin-bottom:0;">
        <strong>Scheda Ente Pubblico (SIOPE 2025 + MEF-RGS PCC + ANAC):</strong> combina i flussi di cassa SIOPE di Banca d'Italia con i tempi di pagamento e i debiti scaduti verso i fornitori certificati dal MEF (PCC) e gli appalti ANAC.
      </div>
      <div class="diag-grid">
        <div class="diag-card ${x.deb25 >= 10000000 ? 'alert' : 'ok'}">
          <div class="diag-title">Debito fornitori scaduto 31/12/2025 (PCC)</div>
          <div class="diag-val">${x.deb25 != null ? fmtEur(x.deb25) : 'n/d'}</div>
          <div class="diag-sub">Al 31/12/2024: ${x.deb24 != null ? fmtEur(x.deb24) : 'n/d'} (${x.debNote === 2 ? 'calcolato PCC' : 'comunicato ente'})</div>
          <div class="diag-explain">Totale fatture commerciali scadute e non pagate dall'ente ai fornitori a fine 2025.</div>
        </div>
        <div class="diag-card ${x.tmr25 >= 15 ? 'alert' : 'ok'}">
          <div class="diag-title">Tempi pagamento fornitori (PCC 2025)</div>
          <div class="diag-val">${x.tmr25 != null ? `TMR ${x.tmr25 >= 0 ? '+' : ''}${x.tmr25.toFixed(1)} gg` : 'n/d'}</div>
          <div class="diag-sub">TMP: ${x.tmp25 != null ? x.tmp25.toFixed(1) + ' gg' : 'n/d'} · Pagato: ${x.pct25 != null ? x.pct25.toFixed(1) + '%' : 'n/d'} · 2024: ${x.tmr24 != null ? (x.tmr24 >= 0 ? '+' : '') + x.tmr24.toFixed(0) + ' gg' : 'n/d'}</div>
          <div class="diag-explain">Giorni medi di ritardo (+) o anticipo (-) rispetto alla scadenza di legge delle fatture.</div>
        </div>
        <div class="diag-card ${x.l1 > 0 ? 'alert' : 'ok'}">
          <div class="diag-title">Flussi di cassa SIOPE 2025 (Banca d'Italia)</div>
          <div class="diag-val">${x.totU > 0 ? 'Uscite ' + fmtEur(x.totU) : 'Dati SIOPE non applicabili'}</div>
          <div class="diag-sub">Entrate: ${fmtEur(x.totE)} · Anticipazioni L1 scoperte: ${fmtEur(x.l1)}</div>
          <div class="diag-explain">Volume reale di incassi e pagamenti transitati in tesoreria nell'intero 2025.</div>
        </div>
        <div class="diag-card ${x.nacPct >= 20 ? 'purple' : 'ok'}">
          <div class="diag-title">Opacità SIOPE &amp; Contenziosi 2025</div>
          <div class="diag-val">n.a.c. ${x.nacPct.toFixed(1)}% · Contenz. ${fmtEur(x.cont)}</div>
          <div class="diag-sub">Score ANAC RF1–RF6: ${x.anacSc}</div>
          <div class="diag-explain">Quota di spesa corrente in codici generici "n.a.c." e pagamenti per cause/risarcimenti.</div>
        </div>
      </div>
      ${anacBlock}
    `;
    document.getElementById('drawer-backdrop').classList.add('open');
  }

  function buildAnacExportSpec() {
    const sv = state.anacSubView;
    const rows = getFilteredAnacData();
    const fDesc = [
      `Sezione: ${sv}`,
      `Periodo: ${anacRangeLabel()}`,
      state.anacSelectedCfs.size
        ? `Enti specifici: ${state.anacSelectedCfs.size}`
        : (state.anacSubtypes.size ? `Tipologie: ${Array.from(state.anacSubtypes).map(id => SUBTYPE_LABEL_MAP[id] || id).join(', ')}` : 'Tutti gli enti pubblici'),
      state.anacReg ? `Regione: ${state.anacReg}` : 'Tutta Italia',
      state.anacSearch ? `Ricerca: "${state.anacSearch}"` : null
    ].filter(Boolean).join(' | ');

    if (sv === 'entities') {
      return {
        title: 'Radar Appalti Italia — Enti Pubblici con Red Flag ANAC (2025–2026)',
        filtersDesc: fDesc, filename: 'Radar_Appalti_Enti_ANAC',
        headers: ['Ente Pubblico', 'Tipo', 'Regione', 'Sc.', 'Tot. Appalti', 'Senza gara', '1-Off.', 'Frazionam.', 'Red Flag'],
        widths: [3100, 1500, 1300, 600, 1700, 1000, 1100, 1800, 2900],
        rows: rows.map(e => [e.n, e.t, e.r, String(e.sc), fmtEur(e.eur), e.dPct + '%', `${e.sbC} (${e.sbP}%)`, e.spC ? `${e.spC} (${fmtEur(e.spE)})` : '—', rfLabelsText(e.mask)])
      };
    }
    if (sv === 'macro') {
      return {
        title: 'Osservatorio Spesa Pubblica — Bilanci SIOPE & Debiti PCC (ASL, Regioni, Province, Ministeri)',
        filtersDesc: fDesc, filename: 'Bilanci_Debiti_ASL_Regioni_Enti',
        headers: ['Ente Pubblico', 'Tipologia', 'Regione', 'Rischio', 'Spesa SIOPE 2025', 'Ritardo PCC', 'Debito Scaduto PCC', 'Fido L1 / Opac.', 'Appalti ANAC'],
        widths: [3100, 1600, 1300, 700, 1800, 1100, 2000, 1500, 1900],
        rows: rows.map(x => [
          `${x.n} (${x.cf})`, x.t, x.r, String(x.risk),
          x.totU > 0 ? fmtEur(x.totU) : '—',
          x.tmr25 != null ? `${x.tmr25 >= 0 ? '+' : ''}${x.tmr25.toFixed(0)} gg` : '—',
          x.deb25 != null ? fmtEur(x.deb25) : '—',
          x.l1 > 0 ? fmtEur(x.l1) : (x.nacPct > 0 ? x.nacPct.toFixed(1) + '%' : '—'),
          x.anacMask ? rfLabelsText(x.anacMask) : '—'
        ])
      };
    }
    if (sv === 'sanita') {
      const tk = state.anacSanTbl || 'san_reg';
      const srows = getFilteredSanRows(tk);
      const fd = `Sezione: Sanità Regionale & LEA (${tk})` + (state.anacReg ? ` | Regione: ${state.anacReg}` : ' | 21 Regioni & P.A.') + (state.anacSearch ? ` | Ricerca: "${state.anacSearch}"` : '');
      if (tk === 'san_reg') {
        return {
          title: 'Sanità Regionale & Qualità NSG-LEA 2024 — 21 Regioni & P.A. (Mobilità, SIOPE, PCC)',
          filtersDesc: fd, filename: 'Sanita_Regionale_LEA_Mobilita',
          headers: ['Regione / P.A.', 'Esito LEA 2024', 'Media LEA', 'Prev/Dist/Osp', 'Mobilità 2023 (€M)', 'Spesa SSN €/ab.', 'Priv. Accr. %', 'Gettonisti 3136', 'Risarc. 5597', 'Deb. PCC 2025'],
          widths: [2000, 1200, 900, 1300, 1300, 1200, 1000, 1200, 1200, 1200],
          rows: srows.map(x => [`${x.r}${x.pdr ? ' (PdR)' : ''}`, x.ok24 ? 'Adempiente' : 'Sotto soglia <60', x.leaAvg.toFixed(1), x.l24.join(' / '), `${x.mobM >= 0 ? '+' : ''}${x.mobM.toFixed(1)} M€`, `€ ${fmtInt(x.opPc)}`, `${x.privP.toFixed(1)}%`, `€ ${x.gettM.toFixed(1)} M`, `€ ${x.risM.toFixed(1)} M`, `€ ${fmtInt(Math.round(x.debM))} M`])
        };
      }
      return {
        title: tk === 'san_focus' ? 'Aziende Sanitarie SSN — Focus Gettonisti (3136), Malasanità (5597) & Psichiatria Privata' : 'Aziende Sanitarie SSN (ASL, Ospedali, IRCCS) — Bilanci SIOPE 2025 & Debiti PCC',
        filtersDesc: fd, filename: tk === 'san_focus' ? 'Sanita_Focus_Gettonisti_Risarcimenti' : 'Sanita_ASL_Ospedali_SIOPE_PCC',
        headers: ['Azienda Sanitaria', 'Regione', 'Spesa SIOPE 2025', 'Priv. Accr. %', 'Gettonisti 3136', 'Risarc. 5597', 'Psichiatria 3121', 'PCC gg', 'Debito PCC'],
        widths: [3100, 1200, 1500, 1000, 1300, 1300, 1300, 900, 1500],
        rows: srows.slice(0, 100).map(x => [x.n, x.r, fmtEur(x.op25), `${x.privP.toFixed(1)}%`, fmtEur(x.gett), fmtEur(x.ris), fmtEur(x.psic), x.tmr != null ? `${x.tmr >= 0 ? '+' : ''}${x.tmr} gg` : '—', x.deb != null ? fmtEur(x.deb) : '—'])
      };
    }
    if (sv === 'eurna') {
      const tk = state.anacEuTbl || 'eu_double';
      const erows = getFilteredEuRows(tk);
      const fd = `Sezione: Fondi UE OpenCoesione & Doppio Flusso (${tk})` + (state.anacReg ? ` | Regione: ${state.anacReg}` : ' | Tutta Italia') + (state.anacSearch ? ` | Ricerca: "${state.anacSearch}"` : '');
      if (tk === 'eu_stall') {
        return {
          title: 'OpenCoesione 2014–2027 — Grandi Progetti UE Lenti o Fermi (≥ € 5M)',
          filtersDesc: fd, filename: 'OpenCoesione_Progetti_UE_Fermi',
          headers: ['Ciclo', 'CUP', 'Progetto UE', 'Regione', 'Attuatore', 'Finanziamento', 'Pagato', '% Pag.', 'Stato'],
          widths: [1000, 1500, 3100, 1100, 2100, 1500, 1400, 800, 1200],
          rows: erows.map(x => [x.cyc, x.cup || '—', x.tit, x.r, x.att, fmtEur(x.fin), fmtEur(x.pag), x.pagP + '%', x.st])
        };
      }
      if (tk === 'eu_att') {
        return {
          title: 'OpenCoesione 2014–2027 — Principali Soggetti Attuatori PA per Residuo Non Speso',
          filtersDesc: fd, filename: 'OpenCoesione_Soggetti_Attuatori',
          headers: ['Soggetto Attuatore', 'Regione', 'Progetti', 'Finanziato', 'Pagato Reale', '% Speso', 'Residuo Non Speso', 'Grandi Fermi'],
          widths: [3200, 1200, 1000, 1700, 1700, 900, 1700, 1000],
          rows: erows.map(x => [x.n, x.r, fmtInt(x.nP), fmtEur(x.fin), fmtEur(x.pag), x.pagP + '%', fmtEur(x.unsp), String(x.nSt)])
        };
      }
      return {
        title: 'Doppio Flusso Pubblico — Società con Fondi UE OpenCoesione + Appalti ANAC (P.IVA)',
        filtersDesc: fd, filename: 'Doppio_Flusso_UE_ANAC',
        headers: ['Impresa (P.IVA)', 'Fondi UE', 'Prog. UE', 'Fondi', 'Appalti ANAC', 'CIG', '% Senza Gara', 'Flusso Tot.'],
        widths: [3100, 1700, 900, 1500, 1700, 900, 1000, 1800],
        rows: erows.map(x => [`${x.n} (${x.p})`, fmtEur(x.euEur), String(x.nEu), x.fnd, fmtEur(x.anacEur), fmtInt(x.anacCnt), x.dPct + '%', fmtEur(x.totFlow)])
      };
    }
    if (sv === 'forensics') {
      const tk = state.anacForTbl || 'for_cup';
      const frows = getFilteredForRows(tk);
      const fd = `Sezione: Benford, Soglia Chirurgica & CUP (${tk})` + (state.anacReg ? ` | Regione: ${state.anacReg}` : ' | Tutta Italia') + (state.anacSearch ? ` | Ricerca: "${state.anacSearch}"` : '');
      if (tk === 'for_surg') {
        return {
          title: 'Audit Forense — Enti con Affidamenti Diretti in Soglia Chirurgica (97–100%)',
          filtersDesc: fd, filename: 'Forense_Soglia_Chirurgica',
          headers: ['Ente Appaltante', 'Tipologia', 'Regione', 'Diretti ≥40k', 'In 97–100%', '% Chirurgici', 'Picco %', 'Valore Fascia'],
          widths: [3200, 1500, 1300, 1100, 1100, 1100, 1000, 1800],
          rows: frows.map(x => [x.sa, x.t, x.r, fmtInt(x.dir40), fmtInt(x.sCnt), x.sPct + '%', x.maxP.toFixed(2) + '%', fmtEur(x.sEur)])
        };
      }
      if (tk === 'for_benf') {
        return {
          title: 'Audit Forense — Enti Fuori Conformità Legge di Benford (MAD Nigrini > 0,015)',
          filtersDesc: fd, filename: 'Forense_Benford_Nigrini',
          headers: ['Ente Appaltante', 'Tipologia', 'Regione', 'Contratti N', 'MAD Nigrini', 'Chi-Quadro', 'Cifra Picco', 'Eccesso'],
          widths: [3200, 1500, 1300, 1100, 1200, 1100, 1000, 1200],
          rows: frows.map(x => [x.sa, x.t, x.r, fmtInt(x.n), x.mad.toFixed(4), fmtInt(Math.round(x.chi2)), 'Cifra ' + x.topD, '+' + x.topDiff.toFixed(1) + ' pp'])
        };
      }
      return {
        title: 'Audit Forense — Opere Pubbliche Frammentate su più CIG (Aggregazione per CUP)',
        filtersDesc: fd, filename: 'Forense_CUP_Frammentati',
        headers: ['CUP', 'Ente Attuatore', 'Regione', 'Tot. CIG', 'Dir. Sotto Soglia', 'Spesa Diretta Cum.', 'Costo Totale CUP', '% Diretti'],
        widths: [1800, 3000, 1200, 900, 1200, 1800, 1800, 1000],
        rows: frows.map(x => [x.cup, x.sa, x.r, fmtInt(x.nC), fmtInt(x.nSub), fmtEur(x.dirE), fmtEur(x.totE), x.dirP + '%'])
      };
    }
    if (sv === 'partecipate') {
      const tk = state.anacPartTbl || 'part_pa';
      const prows = getFilteredPartRows(tk);
      const fd = `Sezione: Galassia Partecipate MEF 2023 (${tk})` + (state.anacReg ? ` | Regione: ${state.anacReg}` : ' | Tutta Italia') + (state.anacSearch ? ` | Ricerca: "${state.anacSearch}"` : '');
      if (tk === 'part_loss') {
        return {
          title: 'Galassia Partecipate MEF — Società in Perdita Cronica (TUSP lett. e) & Patrimonio Negativo',
          filtersDesc: fd, filename: 'Partecipate_Perdite_Croniche',
          headers: ['Società Partecipata (P.IVA)', 'Regione', 'Anni Perd./5', 'Risultato 2023', 'Patrimonio Netto', 'Add./Amm.', 'Soci PA', 'Principale Socio'],
          widths: [3000, 1200, 1000, 1600, 1600, 1000, 800, 2600],
          rows: prows.map(x => [`${x.n} (${x.cf})`, x.r, `${x.lYrs}/5`, x.r23 != null ? fmtEur(x.r23) : '—', x.pn != null ? fmtEur(x.pn) : '—', `${x.add ?? '—'}/${x.amm ?? '—'}`, String(x.soci), x.topS])
        };
      }
      if (tk === 'part_shell') {
        return {
          title: 'Galassia Partecipate MEF — Società Attive TUSP art. 20 lett. b (0 Dipendenti o Amm. > Dipendenti)',
          filtersDesc: fd, filename: 'Partecipate_Scatole_Vuote_TUSP',
          headers: ['Società (P.IVA)', 'Regione', 'Dipendenti', 'Amministratori', 'Fatt. Medio 3a', 'Risultato 2023', 'Soci PA', 'Principale Socio'],
          widths: [3000, 1200, 1000, 1100, 1500, 1500, 800, 2700],
          rows: prows.map(x => [`${x.n} (${x.cf})`, x.r, String(x.add ?? 0), String(x.amm ?? 0), x.fat != null ? fmtEur(x.fat) : '—', x.r23 != null ? fmtEur(x.r23) : '—', String(x.soci), x.topS])
        };
      }
      if (tk === 'part_anac') {
        return {
          title: 'Galassia Partecipate MEF — Società Partecipate presenti nel Radar Appalti ANAC',
          filtersDesc: fd, filename: 'Partecipate_Incrocio_ANAC',
          headers: ['Società (P.IVA)', 'Regione', 'Ruolo ANAC', 'Score ANAC', 'Appalti Banditi', 'Appalti Vinti', 'Perd./5a', 'Principale Socio'],
          widths: [3000, 1200, 1300, 900, 1600, 1600, 900, 2500],
          rows: prows.map(x => [`${x.n} (${x.cf})`, x.r, x.role, String(x.aSc || '—'), x.saEur > 0 ? fmtEur(x.saEur) : '—', x.spEur > 0 ? fmtEur(x.spEur) : '—', `${x.lYrs}/5`, x.topS])
        };
      }
      return {
        title: 'Galassia Partecipate MEF 2023 — Principali Enti Pubblici Soci per Segnali TUSP / ANAC',
        filtersDesc: fd, filename: 'Partecipate_Enti_Soci',
        headers: ['Ente Pubblico', 'Categoria', 'Regione', 'Partecipate', 'Perd. ≥4/5a', 'TUSP b', 'In Liq.', 'In ANAC', 'Oneri Dich.'],
        widths: [3000, 1400, 1200, 1000, 1000, 900, 900, 900, 1700],
        rows: prows.map(x => [x.n, x.cat, x.r, String(x.nP), String(x.nL), String(x.nSh), String(x.nLq), String(x.nA), x.on > 0 ? fmtEur(x.on) : '—'])
      };
    }
    if (sv === 'rigging') {
      const tk = state.anacRigTbl || 'rig_cover';
      const rrows = getFilteredRigRows(tk);
      const fd = `Sezione: Concorrenza & Offerenti OCSE (${tk})` + (state.anacReg ? ` | Regione: ${state.anacReg}` : ' | Tutta Italia') + (state.anacSearch ? ` | Ricerca: "${state.anacSearch}"` : '');
      if (tk === 'rig_rot') {
        return {
          title: 'Screen Concorrenza OCSE — Rotazione tra Concorrenti (ANAC Partecipanti)',
          filtersDesc: fd, filename: 'Concorrenza_Rotazione_Offerenti',
          headers: ['Ente Appaltante', 'Regione', 'Impresa A (vitt.)', 'Impresa B (vitt.)', 'Sfide', 'Quota %', 'Ribasso', 'Valore'],
          widths: [2800, 1200, 2600, 2600, 800, 1000, 1000, 1600],
          rows: rrows.map(x => [x.sa, x.r, `${x.aN} (${x.aW})`, `${x.bN} (${x.bW})`, String(x.co), x.shPct + '%', x.rib != null ? x.rib + '%' : '—', fmtEur(x.eur)])
        };
      }
      if (tk === 'rig_win') {
        return {
          title: 'Screen Concorrenza OCSE — Imprese con Tasso di Vittoria Anomalo (p < 0,001)',
          filtersDesc: fd, filename: 'Concorrenza_Tasso_Vittoria_Anomalo',
          headers: ['Impresa (P.IVA)', 'Gare Comp.', 'Vittorie', 'Tasso %', 'Atteso 1/k', 'Rapporto', 'Ribasso', 'Ente Principale', 'Valore'],
          widths: [2800, 900, 900, 900, 900, 900, 900, 2800, 1600],
          rows: rrows.map(x => [`${x.n} (${x.p})`, String(x.bids), String(x.wins), x.wr + '%', x.exp + '%', x.rat + '×', x.rib != null ? x.rib + '%' : '—', `${x.topSa} (${x.topPct}%)`, fmtEur(x.eur)])
        };
      }
      if (tk === 'rig_ents') {
        return {
          title: 'Screen Concorrenza OCSE — Enti Appaltanti per Intensità Segnali',
          filtersDesc: fd, filename: 'Concorrenza_Enti_Segnali',
          headers: ['Ente Appaltante', 'Tipologia', 'Regione', 'Gare Comp.', 'Media Off.', 'Ribasso Med.', 'Coppie Asimm.', 'Rotazione', 'Valore'],
          widths: [3000, 1500, 1200, 1000, 900, 1000, 1100, 1000, 1700],
          rows: rrows.map(e => [e.sa, e.t, e.r, fmtInt(e.n), String(e.avgK), e.avgRib != null ? e.avgRib + '%' : '—', fmtInt(e.cv), fmtInt(e.rt), fmtEur(e.eur)])
        };
      }
      return {
        title: 'Screen Concorrenza OCSE — Coppie Co-Partecipazione Asimmetrica (Cover Bidding)',
        filtersDesc: fd, filename: 'Concorrenza_Coppie_Asimmetriche',
        headers: ['Ente Appaltante', 'Regione', 'Aggiudicatario Ricorrente', 'Concorrente Ricorrente', 'Sfide', 'Vittorie %', 'Ribasso', 'Valore'],
        widths: [2800, 1200, 2600, 2600, 800, 1000, 1000, 1600],
        rows: rrows.map(x => [x.sa, x.r, `${x.wN} (${x.wW}/${x.co})`, `${x.lN} (${x.lW}/${x.co})`, String(x.co), x.wPct + '%', x.rib != null ? x.rib + '%' : '—', fmtEur(x.eur)])
      };
    }
    if (sv === 'pnrr') {
      const tk = state.anacPnrrTbl || 'pnrr_ents';
      const prows = getFilteredPnrrRows(tk);
      const fd = `Sezione: Subappalti & PNRR (${tk})` + (state.anacReg ? ` | Regione: ${state.anacReg}` : ' | Tutta Italia') + (state.anacSearch ? ` | Ricerca: "${state.anacSearch}"` : '');
      if (tk === 'pnrr_cases') {
        return {
          title: 'Monitoraggio PNRR/PNC — Singoli Bandi Critici o in Ritardo (ANAC BDNCP)',
          filtersDesc: fd, filename: 'PNRR_Bandi_Critici',
          headers: ['Anno', 'Ente Attuatore', 'Regione', 'Importo', 'Stato BDNCP', 'Ritardo', 'Subapp.', 'CIG / Oggetto'],
          widths: [700, 2600, 1200, 1500, 1800, 1000, 900, 4100],
          rows: prows.map(c => [String(c.yr), c.sa, c.r, fmtEur(c.imp), c.stato, c.delay > 0 ? `+${c.delay} gg` : '—', String(c.subs || 0), `${c.ogg} [${c.cig}]`])
        };
      }
      if (tk === 'sub_ents') {
        return {
          title: 'Archivio Subappalti ANAC — Enti per Intensità di Subappalto',
          filtersDesc: fd, filename: 'Subappalti_Enti',
          headers: ['Ente Appaltante', 'Tipologia', 'Regione', 'Tot. Subappalti', 'CIG subapp.', 'Media/CIG', 'Max 1 CIG', 'Valore CIG'],
          widths: [3200, 1600, 1300, 1200, 1100, 1000, 1000, 1800],
          rows: prows.map(e => [e.n, e.t, e.r, fmtInt(e.subs), fmtInt(e.cigs), e.avg.toFixed(1), fmtInt(e.maxOne), fmtEur(e.eur)])
        };
      }
      if (tk === 'sub_cases') {
        return {
          title: 'Archivio Subappalti ANAC — Cantieri con ≥ 5 Subappalti Autorizzati',
          filtersDesc: fd, filename: 'Subappalti_Cascata_CIG',
          headers: ['Anno', 'Ente Appaltante', 'Regione', 'Importo', 'N° Subappalti', 'Categoria', 'CIG / Oggetto'],
          widths: [700, 2600, 1200, 1500, 1100, 2200, 3900],
          rows: prows.map(c => [String(c.yr), c.sa, c.r, fmtEur(c.imp), fmtInt(c.subs), c.cat, `${c.ogg} [${c.cig}]`])
        };
      }
      return {
        title: 'Monitoraggio PNRR/PNC — Principali Enti Attuatori (2021–2026)',
        filtersDesc: fd, filename: 'PNRR_Enti_Attuatori',
        headers: ['Ente Attuatore', 'Tipologia', 'Regione', 'Appalti PNRR', 'CIG', '% Avviati', '% Conclusi', '% Rit. >30gg', 'Subapp.'],
        widths: [3000, 1500, 1200, 1700, 800, 1000, 1000, 1100, 900],
        rows: prows.map(e => [e.n, e.t, e.r, fmtEur(e.eur), fmtInt(e.cigs), e.execPct + '%', e.finePct + '%', e.latePct + '%', fmtInt(e.subs)])
      };
    }
    if (sv === 'network') {
      const tk = state.netTbl || 'mono';
      const nrows = getFilteredNetRows(tk);
      const fd = `Sezione: Grafo Relazioni (${tk})` + (state.anacReg ? ` | Regione: ${state.anacReg}` : ' | Tutta Italia') + (state.anacSearch ? ` | Ricerca: "${state.anacSearch}"` : '');
      if (tk === 'bridges') {
        return {
          title: 'Network Analysis ANAC — Fornitori Ponte Multi-Ente (solo P.IVA)',
          filtersDesc: fd, filename: 'Network_Fornitori_Ponte',
          headers: ['Fornitore Ponte (P.IVA)', 'Enti collegati', 'Volume Totale', '1° Ente Committente', '% su 1° Ente', '% Senza gara'],
          widths: [3600, 1400, 1900, 3400, 1300, 1300],
          rows: nrows.map(s => [`${s.n} (${s.cf})`, fmtInt(s.deg), fmtEur(s.eur), `${s.top1Ent} (${s.top1Reg})`, s.depPct + '%', s.dPct + '%'])
        };
      }
      if (tk === 'ents') {
        return {
          title: 'Network Analysis ANAC — Enti Pubblici più Connessi / Concentrati',
          filtersDesc: fd, filename: 'Network_Enti_Connessi',
          headers: ['Ente Pubblico', 'Tipologia', 'Regione', 'Fornitori grafo', 'Fornitori ponte', 'Concentr. 1° forn.', 'Volume'],
          widths: [3400, 1600, 1300, 1200, 1200, 1400, 1900],
          rows: nrows.map(e => [e.n, e.t, e.r, fmtInt(e.deg), fmtInt(e.sharedSups), e.top1Pct ? e.top1Pct + '%' : '—', fmtEur(e.eur)])
        };
      }
      return {
        title: 'Network Analysis ANAC — Operatori Mono-Ente (dipendenza ≥ 75%, solo P.IVA)',
        filtersDesc: fd, filename: 'Network_Operatori_Mono_Ente',
        headers: ['Operatore Economico (P.IVA)', 'Principale Ente Committente', 'Regione', 'Volume Totale', '% su 1° Ente', 'Enti serviti', '% Senza gara'],
        widths: [3200, 3200, 1300, 1700, 1200, 1000, 1200],
        rows: nrows.map(s => [`${s.n} (${s.cf})`, s.top1Ent, s.top1Reg, fmtEur(s.eur), s.depPct + '%', fmtInt(s.entsCnt || s.deg), s.dPct + '%'])
      };
    }
    if (sv === 'econ') {
      const tk = state.anacEconTbl || 'bunch';
      const erows = getFilteredEconRows(tk);
      const fd = `Sezione: Econometria (${tk})` + (state.anacReg ? ` | Regione: ${state.anacReg}` : ' | Tutta Italia') + (state.anacSearch ? ` | Ricerca: "${state.anacSearch}"` : '');
      if (tk === 'over_ents') {
        return {
          title: 'Econometria ANAC — Enti per Ritardi Effettivi & Sforamenti Costi SAL',
          filtersDesc: fd, filename: 'Econometria_Enti_Ritardi_Sforamenti',
          headers: ['Ente Pubblico', 'Tipologia', 'Regione', 'Chiusi', '% Rit.>30gg', 'Ritardo medio', 'SAL', 'Sforam. medio', 'Extracosto SAL'],
          widths: [3100, 1500, 1300, 800, 1100, 1200, 800, 1200, 1800],
          rows: erows.map(e => [e.n, e.t, e.r, fmtInt(e.nDel), e.latePct + '%', e.avgDel > 0 ? `+${e.avgDel} gg` : '—', fmtInt(e.nSal), e.avgOver > 0 ? `+${e.avgOver}%` : '—', e.extraEur > 0 ? fmtEur(e.extraEur) : '—'])
        };
      }
      if (tk === 'over_cases') {
        return {
          title: 'Econometria ANAC — Singoli Contratti con Ritardi o Sforamenti SAL',
          filtersDesc: fd, filename: 'Econometria_Contratti_Ritardi_Sforamenti',
          headers: ['Anno', 'Ente Appaltante', 'Regione', 'Tipo', 'Aggiudicaz.', 'Liquidato SAL', 'Sforam.', 'Ritardo', 'CIG / Oggetto'],
          widths: [700, 2600, 1200, 1100, 1400, 1400, 900, 1000, 3900],
          rows: erows.map(c => [String(c.yr), c.sa, c.r, c.og, fmtEur(c.base), c.sal > 0 ? fmtEur(c.sal) : '—', c.overPct != null && c.overPct > 0 ? `+${c.overPct}%` : '—', c.delay != null && c.delay > 0 ? `+${c.delay} gg` : '—', `${c.ogg} [${c.cig}]`])
        };
      }
      return {
        title: 'Econometria ANAC — Classifica Enti per Effetto Soglia (Bunching)',
        filtersDesc: fd, filename: 'Econometria_Enti_Effetto_Soglia',
        headers: ['Ente Pubblico', 'Tipologia', 'Regione', 'Diretti sotto', 'Appena sopra', 'Indice (×)', '% sotto', 'Valore sotto soglia'],
        widths: [3300, 1600, 1300, 1200, 1200, 1100, 1000, 1800],
        rows: erows.map(e => [e.n, e.t, e.r, fmtInt(e.below), fmtInt(e.above), `${e.ratio.toFixed(2)}×`, e.share + '%', fmtEur(e.eur)])
      };
    }
    if (sv === 'sectors') {
      const sec = getActiveSector();
      const sub = state.anacSectorSub || 'cigs';
      const srows = getFilteredSectorRows(sec);
      const secName = sec ? sec.name : 'Settore';
      const fd = `Settore: ${secName} | Vista: ${sub}` + (state.anacReg ? ` | Regione: ${state.anacReg}` : '') + (state.anacSearch ? ` | Ricerca: "${state.anacSearch}"` : '');
      if (sub === 'splits') {
        return {
          title: `Settore ${secName} — Affidamenti Diretti Ripetuti RF1 (ANAC 2025–2026)`,
          filtersDesc: fd, filename: `Settore_${sec ? sec.id : 'ANAC'}_DirettiRipetuti`,
          headers: ['Ente Pubblico', 'Regione', 'Fornitore', 'Anno', 'Proc.', 'Totale', 'Max', 'Oggetto / CIG'],
          widths: [2600, 1200, 2600, 700, 700, 1500, 1300, 4400],
          rows: srows.map(s => [s.sa, s.r, `${s.w} (${s.cfW})`, String(s.yr), `${s.ng}x`, fmtEur(s.tot), fmtEur(s.max), `${s.ogg} [${s.cig}]`])
        };
      }
      if (sub === 'ents') {
        return {
          title: `Settore ${secName} — Principali Enti Appaltanti (ANAC 2025–2026)`,
          filtersDesc: fd, filename: `Settore_${sec ? sec.id : 'ANAC'}_Enti`,
          headers: ['Ente Pubblico', 'Tipologia', 'Regione', 'CIG', 'Spesa 2025–26', '% Senza gara', '1-Offerente'],
          widths: [3600, 2100, 1600, 900, 2200, 1400, 1800],
          rows: srows.map(e => [`${e.n} (${e.cf})`, e.t, e.r, fmtInt(e.cnt), fmtEur(e.eur), e.dPct + '%', e.sbC ? `${e.sbC} (${e.sbP}%)` : '—'])
        };
      }
      if (sub === 'sups') {
        return {
          title: `Settore ${secName} — Principali Imprese / Cooperative (ANAC 2025–2026)`,
          filtersDesc: fd, filename: `Settore_${sec ? sec.id : 'ANAC'}_Imprese`,
          headers: ['Impresa / Cooperativa (P.IVA)', 'Principale Ente / Regioni', 'Contratti', 'Totale Vinto', '% Senza gara', '1-Offerente'],
          widths: [3800, 3200, 1000, 2000, 1300, 1300],
          rows: srows.map(s => [`${s.n} (${s.cf})`, `${s.topE || '—'} (${(s.regs || [s.r]).filter(Boolean).join(', ')})`, fmtInt(s.cnt), fmtEur(s.eur), s.dPct + '%', fmtInt(s.sbC)])
        };
      }
      if (sub === 'regs') {
        return {
          title: `Settore ${secName} — Spesa per Regione (ANAC 2025–2026)`,
          filtersDesc: fd, filename: `Settore_${sec ? sec.id : 'ANAC'}_Regioni`,
          headers: ['Regione', 'N° CIG', 'Spesa 2025–26', '% Senza gara', '% 1-Offerente'],
          widths: [3400, 1400, 2600, 1800, 1800],
          rows: srows.map(r => [r.r, fmtInt(r.cnt), fmtEur(r.eur), r.dPct + '%', r.sbPct + '%'])
        };
      }
      return {
        title: `Settore ${secName} — Appalti & Anomalie (ANAC 2025–2026)`,
        filtersDesc: fd, filename: `Settore_${sec ? sec.id : 'ANAC'}_Appalti`,
        headers: ['Segnale', 'Ente Appaltante', 'Regione', 'Fornitore', 'Importo', 'Oggetto / CIG'],
        widths: [1800, 2600, 1200, 2300, 1500, 4600],
        rows: srows.map(c => [c.tag, c.sa, c.r, c.w, fmtEur(c.imp), `${c.ogg} [${c.cig}]`])
      };
    }
    if (sv === 'splits') {
      return {
        title: 'Radar Appalti Italia — Affidamenti Diretti Ripetuti RF1 (ANAC 2025–2026, depurati)',
        filtersDesc: fDesc + ` | Filtro RF1: ${state.anacSplitTier}`, filename: 'Radar_Appalti_Diretti_Ripetuti_RF1',
        headers: ['Priorità', 'Ente Pubblico', 'Regione', 'Fornitore (P.IVA)', 'Anno', 'N°', 'Totale', 'Max Singolo', 'Oggetto / CIG'],
        widths: [1100, 2400, 1100, 2400, 700, 650, 1500, 1350, 3800],
        rows: rows.map(s => [s.tier === 'H' ? `ALTA (${s.near || 0}x>=80%)` : (s.tier === 'R' ? 'Ricorrente' : 'MEDIA'), `${s.sa} (${s.t})`, s.r, `${s.w} (${s.cfW})`, String(s.yr), `${s.cnt}x`, fmtEur(s.tot), fmtEur(s.max), `${s.ogg} [${s.cig}]`])
      };
    }
    if (sv === 'suppliers') {
      return {
        title: 'Radar Appalti Italia — Imprese / P.IVA Aggiudicatarie (ANAC 2025–2026)',
        filtersDesc: fDesc, filename: 'Radar_Appalti_Imprese_ANAC',
        headers: ['Impresa (P.IVA)', 'Appalti', 'Enti', 'Totale Vinto', '% Dir.', 'Fraz.', '1-Off.', 'Top Ente Cliente'],
        widths: [3500, 900, 800, 1800, 950, 850, 1600, 4600],
        rows: rows.map(s => [`${s.n} (${s.cf})`, fmtInt(s.cnt), fmtInt(s.ents), fmtEur(s.eur), s.dPct + '%', String(s.sp), `${s.sbC} (${fmtEur(s.sbE)})`, s.topE[0] ? `${s.topE[0][1]} (${fmtEur(s.topE[0][5])})` : '—'])
      };
    }
    return {
      title: 'Radar Appalti Italia — Singoli Bandi con Indicatori Atipici CIG (ANAC 2025–2026)',
      filtersDesc: fDesc, filename: 'Radar_Appalti_CIG_Atipici',
      headers: ['Categoria', 'Ente Appaltante', 'Regione', 'Fornitore', 'Importo', 'CIG', 'Motivo & Oggetto'],
      widths: [1800, 2500, 1200, 2200, 1500, 1300, 4500],
      rows: rows.map(c => [c.cat, `${c.sa} (${c.t})`, c.r, c.w, fmtEur(c.imp), c.cig, `${c.why} — ${c.ogg}`])
    };
  }

  function exportAnacDocx() {
    const sp = buildAnacExportSpec();
    window.DocxExport.downloadProcurementReport({ ...sp, dateStr: new Date().toLocaleDateString('it-IT'), filename: sp.filename + '.docx' });
    showToast('Report Radar Appalti Word (.docx) scaricato!');
  }

  function exportAnacPdf() {
    const { jsPDF } = window.jspdf;
    const sp = buildAnacExportSpec();
    const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
    doc.setFillColor(11, 31, 58);
    doc.rect(0, 0, doc.internal.pageSize.getWidth(), 58, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(15); doc.setFont('helvetica', 'bold');
    doc.text(sp.title, 36, 30);
    doc.setFontSize(9); doc.setFont('helvetica', 'normal');
    doc.text(`Generato il ${new Date().toLocaleDateString('it-IT')} | ${sp.filtersDesc}`, 36, 46);
    doc.autoTable({
      startY: 72, head: [sp.headers], body: sp.rows.slice(0, 120), theme: 'striped',
      headStyles: { fillColor: [11, 31, 58], fontSize: 7.5 },
      bodyStyles: { fontSize: 7.2 }, margin: { left: 32, right: 32 }
    });
    doc.save(sp.filename + '.pdf');
    showToast('Report Radar Appalti PDF scaricato!');
  }

  // =========================================================================
  // 10. Exports: DOCX, PDF (with 2017-2025 History!) & CSV
  // =========================================================================
  function buildCurrentExportPayload() {
    const rows = (state.activeTab === 'explorer'
      ? getSortedExplorerRows()
      : getGeoFilteredComuni().map(m => ({ m, sev: computeSev(m) })).filter(x => x.sev.score > 0).sort((a, b) => b.sev.score - a.sev.score || b.sev.yv.l1 - a.sev.yv.l1));
    const activeNames = [...state.selectedProxies].map(id => PROXY_MAP[id].short).join(', ');
    const filters = [
      `Anno fiscale: ${state.year} (serie 2017–2025)`,
      `Ambito: ${state.geoProvince ? 'Provincia di ' + state.geoProvince : (state.geoRegion || 'Tutta Italia (7.896 comuni)')}`,
      `Proxy attivi: ${activeNames}`,
      state.expFascia ? `Fascia: ${state.expFascia}` : null,
      state.expVerdict ? `Filtro verifica: ${state.expVerdict}` : null,
      state.expMinPop ? `Popolazione ≥ ${fmtInt(state.expMinPop)}` : null,
      state.expSearch ? `Ricerca: "${state.expSearch}"` : null
    ].filter(Boolean).join(' | ');

    const totL1 = rows.reduce((s, x) => s + x.sev.yv.l1, 0);
    const opCnt = rows.filter(x => x.sev.yv.op).length;
    const recCnt = rows.filter(x => x.m.recAny >= 4).length;

    return {
      title: `Osservatorio Spesa Pubblica Italia — Report ${state.year}`,
      subtitle: `Generato il ${new Date().toLocaleDateString('it-IT')} · Serie storica SIOPE 2017–2025 (Banca d'Italia), ANAC BDNCP, BDAP-MOP, Lean 4`,
      filtersDesc: filters,
      kpis: [
        { label: `Comuni estratti (${state.year})`, value: fmtInt(rows.length), note: 'Ordinati per gravità / metrica attiva' },
        { label: `Anticipazioni non restituite (${state.year})`, value: fmtEurExact(totL1), note: `${fmtInt(rows.filter(x => x.sev.yv.l1 > 0).length)} comuni con residuo > € 1.000` },
        { label: `Comuni con opacità SIOPE (${state.year})`, value: fmtInt(opCnt), note: 'U103 n.a.c. ≥ 20% U1 o buchi core a € 0' },
        { label: 'Recidivi cronici (≥ 4/9 anni)', value: fmtInt(recCnt), note: 'Anomalie gravi ripetute su serie 2017–2025' }
      ],
      rows: rows.map(({ m, sev }) => ({
        ente: m.ente, prov: m.sigla || m.prov, reg: m.reg, pop: m.pop,
        sevScore: sev.score, recAny: m.recAny,
        l1: sev.yv.l1, intPct: sev.yv.intPct, nacPct: sev.yv.nacPct,
        cont25: sev.yv.cont, anacAnomImp: sev.yv.anacAnomImp,
        flagsLabel: [
          m.l2b ? `[${m.l2b.cat.toUpperCase()}]` : '',
          ...sev.matched.map(p => p.short)
        ].filter(Boolean).join(', ')
      }))
    };
  }

  function exportCurrentDocx() {
    const payload = buildCurrentExportPayload();
    window.DocxExport.downloadSearchReport({
      ...payload,
      maxRows: 120,
      filename: `Report_Bilanci_Comuni_${state.year}.docx`
    });
    showToast(`Report Word (.docx) anno ${state.year} scaricato!`);
  }

  function exportCurrentPdf() {
    const { jsPDF } = window.jspdf;
    const payload = buildCurrentExportPayload();
    const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });

    doc.setFillColor(11, 31, 58);
    doc.rect(0, 0, doc.internal.pageSize.getWidth(), 64, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text(payload.title, 36, 30);
    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'normal');
    doc.text(payload.subtitle, 36, 48);

    doc.setTextColor(30, 41, 59);
    doc.setFontSize(9);
    const filterLines = doc.splitTextToSize('Filtri: ' + payload.filtersDesc, 760);
    doc.text(filterLines, 36, 84);

    doc.autoTable({
      startY: 88 + filterLines.length * 12,
      head: [['Indicatore', 'Valore', 'Dettaglio']],
      body: payload.kpis.map(k => [k.label, k.value, k.note]),
      theme: 'grid',
      headStyles: { fillColor: [29, 78, 137], fontSize: 8.5 },
      bodyStyles: { fontSize: 8.5 },
      margin: { left: 36, right: 36 }
    });

    const cap = Math.min(payload.rows.length, 150);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(`Comuni estratti (primi ${cap} su ${fmtInt(payload.rows.length)})`, 36, doc.lastAutoTable.finalY + 22);

    doc.autoTable({
      startY: doc.lastAutoTable.finalY + 30,
      head: [['Comune', 'Regione', 'Abitanti', 'Grav.', 'Recid.', 'Anticip. non rest.', 'Int. %', 'Opac. %', 'Contenziosi', 'Proxy / Note']],
      body: payload.rows.slice(0, cap).map(r => [
        `${r.ente} (${r.prov})`, r.reg, fmtInt(r.pop), String(r.sevScore), `${r.recAny}/9`,
        r.l1 > 0 ? fmtEur(r.l1) : '-', r.intPct.toFixed(1) + '%', r.nacPct.toFixed(1) + '%',
        r.cont25 > 0 ? fmtEur(r.cont25) : '-', r.flagsLabel || '-'
      ]),
      theme: 'striped',
      headStyles: { fillColor: [11, 31, 58], fontSize: 7.8 },
      bodyStyles: { fontSize: 7.3 },
      columnStyles: { 2: { halign: 'right' }, 3: { halign: 'right' }, 4: { halign: 'center' }, 5: { halign: 'right' }, 6: { halign: 'right' }, 7: { halign: 'right' }, 8: { halign: 'right' } },
      margin: { left: 36, right: 36 }
    });

    doc.save(`Report_Bilanci_Comuni_${state.year}.pdf`);
    showToast(`Report PDF anno ${state.year} scaricato!`);
  }

  function exportMunicipalityPdf(m) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
    doc.setFillColor(11, 31, 58);
    doc.rect(0, 0, doc.internal.pageSize.getWidth(), 72, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(17);
    doc.setFont('helvetica', 'bold');
    doc.text(`Scheda Audit: ${m.ente} (${m.prov})`, 36, 32);
    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'normal');
    doc.text(`${m.reg} | Abitanti: ${fmtInt(m.pop)} | CF: ${m.cf || '-'} | Recidiva 2017-25: ${m.recAny}/9 anni`, 36, 52);

    let y = 92;
    doc.setTextColor(15, 23, 42);
    if (m.l2b) {
      doc.setFillColor(248, 250, 252);
      const lines = doc.splitTextToSize(`${m.l2b.badge}: ${m.l2b.summary}`, 510);
      doc.rect(36, y - 12, 523, lines.length * 12 + 16, 'F');
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.text(lines, 44, y);
      y += lines.length * 12 + 22;
    }

    if (m.shockText) {
      doc.setFillColor(240, 249, 255);
      const sl = doc.splitTextToSize(`Salto improvviso 2024–2025: ${m.shockText}`, 510);
      doc.rect(36, y - 12, 523, sl.length * 12 + 14, 'F');
      doc.setFontSize(8.5);
      doc.setFont('helvetica', 'bold');
      doc.text(sl, 44, y);
      y += sl.length * 12 + 20;
    }
    const userNote = state.watchlist[m.id]?.note || '';
    if (userNote) {
      doc.setFillColor(255, 251, 235);
      const nl = doc.splitTextToSize(`Note operative: ${userNote}`, 510);
      doc.rect(36, y - 12, 523, nl.length * 12 + 14, 'F');
      doc.setFontSize(8.5);
      doc.setFont('helvetica', 'normal');
      doc.text(nl, 44, y);
      y += nl.length * 12 + 20;
    }

    const pccTmrTxt = m.tmr25 != null ? `TMR ${m.tmr25 >= 0 ? '+' : ''}${m.tmr25.toFixed(1)} gg (TMP ${m.tmp25.toFixed(1)} gg)` : 'n/d';
    const pccDebTxt = m.deb25 != null ? `${fmtEur(m.deb25)} (€ ${(m.deb25 / Math.max(m.pop, 1)).toFixed(0)}/ab.)` : 'n/d';

    doc.autoTable({
      startY: y,
      head: [['Indicatore (2025 / PCC / Livello 2A)', 'Valore', 'Dettaglio']],
      body: [
        ['Entrate / Uscite totali 2025', `${fmtEur(m.totE)} / ${fmtEur(m.totU)}`, `Saldo cassa: ${fmtEur(m.saldo)}`],
        ['Anticipazioni tesoreria (art. 222)', m.l1 > 0 ? fmtEurExact(m.l1) + ' NON rest.' : 'Regolari', `Recidiva L1: ${m.recL1}/9 anni`],
        ['Tempi pagamento fornitori (PCC 2025)', pccTmrTxt, `Pagato ${m.pagPct25 != null ? m.pagPct25.toFixed(1) + '%' : 'n/d'} | 2024: ${m.tmr24 != null ? (m.tmr24 >= 0 ? '+' : '') + m.tmr24.toFixed(0) + ' gg' : 'n/d'}`],
        ['Debito fornitori scaduto 31/12/25', pccDebTxt, `31/12/2024: ${m.deb24 != null ? fmtEur(m.deb24) : 'n/d'} (${m.debNote === 2 ? 'calcolato PCC' : 'comunicato ente'})`],
        ['Interessi passivi (art. 204 proxy)', `${m.intPct.toFixed(2)}% E. corr.`, `Pagati: ${fmtEur(m.interessi)} (Recidiva: ${m.recL4}/9)`],
        ['Partite di giro (E9 vs U7)', `Scarto ${m.pgPct.toFixed(1)}%`, `E9: ${fmtEur(m.ePg)} | U7: ${fmtEur(m.uPg)}`],
        ['Opacità contabile U103 n.a.c.', `${m.nacPct.toFixed(1)}% U1 (${fmtEur(m.nac)})`, `Recidiva opacità: ${m.recOp}/9 anni`],
        ['Contenziosi e risarcimenti', `2025: ${fmtEur(m.cont25)} (€ ${m.contPc.toFixed(1)}/ab.)`, `2026: ${fmtEur(m.cont26)} | Recidiva: ${m.recCont}/9`],
        ['ANAC BDNCP (12 mesi)', `${fmtInt(m.anacCnt)} CIG (${fmtEur(m.anacImp)})`, m.anacF ? `ANOMALIA: ${fmtEur(m.anacAnomImp)}` : `Servizi legali: ${fmtEur(m.anacLeg)}`],
        ['BDAP-MOP Opere Pubbliche', `${fmtInt(m.bdapCnt)} opere (${fmtInt(m.bdapOpen)} aperte)`, `Finanziamenti pubblici: ${fmtEur(m.bdapFin)}`]
      ],
      theme: 'grid',
      headStyles: { fillColor: [11, 31, 58], fontSize: 8.5 },
      bodyStyles: { fontSize: 7.8 },
      margin: { left: 36, right: 36 }
    });

    const spendRows = buildSpendRowsForExport(m);
    if (spendRows.length) {
      doc.setFontSize(10); doc.setFont('helvetica', 'bold');
      doc.text(`Dove vanno i soldi — Spesa SIOPE 2025 vs pari (${m.fa}):`, 36, doc.lastAutoTable.finalY + 18);
      doc.autoTable({
        startY: doc.lastAutoTable.finalY + 24,
        head: [['Categoria spesa', 'Totale 2025', '€/ab.', 'vs Italia', 'vs Regione']],
        body: spendRows,
        theme: 'striped',
        headStyles: { fillColor: [15, 118, 110], fontSize: 7.5 },
        bodyStyles: { fontSize: 7.4 },
        margin: { left: 36, right: 36 }
      });
    }
    const revRows = buildRevRowsForExport(m);
    if (revRows.length) {
      doc.setFontSize(10); doc.setFont('helvetica', 'bold');
      doc.text(`Da dove arrivano i soldi — Entrate SIOPE 2025 (Autonomia: ${m.autonPct.toFixed(1)}% | Dicembre: ${m.decPct.toFixed(1)}%):`, 36, doc.lastAutoTable.finalY + 18);
      doc.autoTable({
        startY: doc.lastAutoTable.finalY + 24,
        head: [['Fonte di entrata', 'Totale 2025', '€/ab.', 'vs Italia', 'vs Regione']],
        body: revRows,
        theme: 'striped',
        headStyles: { fillColor: [29, 78, 137], fontSize: 7.5 },
        bodyStyles: { fontSize: 7.4 },
        margin: { left: 36, right: 36 }
      });
    }

    const hRows = buildHistoryRows(m);
    doc.setFontSize(10.5);
    doc.setFont('helvetica', 'bold');
    doc.text('Serie storica SIOPE 2017–2025 (9 anni chiusi):', 36, doc.lastAutoTable.finalY + 20);
    doc.autoTable({
      startY: doc.lastAutoTable.finalY + 26,
      head: [['Anno', 'Entrate', 'Uscite', 'Anticip. scoperte', 'Int. %', 'Opac. %', 'Contenziosi', 'Patrocinio']],
      body: hRows.map(r => r.has ? [
        String(r.y), fmtEur(r.totE), fmtEur(r.totU), r.l1 > 0 ? fmtEur(r.l1) : '€ 0',
        r.intPct.toFixed(1) + '%', r.nacPct.toFixed(1) + '%',
        r.cont > 0 ? fmtEur(r.cont) : '€ 0', r.pat > 0 ? fmtEur(r.pat) : '€ 0'
      ] : [String(r.y), 'n/d', 'n/d', '-', '-', '-', '-', '-']),
      theme: 'striped',
      headStyles: { fillColor: [29, 78, 137], fontSize: 7.5 },
      bodyStyles: { fontSize: 7.5 },
      margin: { left: 36, right: 36 }
    });

    if (m.lean && m.lean.length) {
      let ly = doc.lastAutoTable.finalY + 18;
      if (ly > 740) { doc.addPage(); ly = 40; }
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text('Certificati formali Lean 4 (v4.24.0, zero sorry):', 36, ly);
      ly += 13;
      doc.setFont('courier', 'normal');
      doc.setFontSize(7.5);
      for (const th of m.lean) {
        const ls = doc.splitTextToSize(`theorem ${th.name} : ${th.stmt}`, 520);
        doc.text(ls, 36, ly);
        ly += ls.length * 9 + 5;
      }
    }

    const safe = m.ente.replace(/[^a-zA-Z0-9]+/g, '_');
    doc.save(`Scheda_Audit_${safe}_2017_2025.pdf`);
    showToast(`Scheda PDF storica di ${m.ente} scaricata!`);
  }

  function exportCurrentCsv() {
    const rows = getSortedExplorerRows();
    const header = ['Anno', 'Comune', 'Provincia', 'Regione', 'CF', 'ISTAT', 'Popolazione', 'Gravita', 'Recidiva_Anni_Su_9', 'Recidiva_L1_Anni', 'Anticipazioni_Non_Rest_EUR', 'PCC_TMP_2025_gg', 'PCC_TMR_2025_gg', 'PCC_Debito_Scaduto_2025_EUR', 'Shock_2024_2025', 'Interessi_Pct', 'Opacita_NAC_Pct', 'Contenziosi_EUR', 'Patrocinio_EUR', 'Anomalia_ANAC_EUR', 'Lean4_Teoremi', 'Esito_L2B'];
    const lines = [header.join(';')];
    for (const { m, sev } of rows) {
      lines.push([
        state.year, `"${m.ente.replace(/"/g, '""')}"`, `"${m.prov}"`, `"${m.reg}"`, m.cf, m.ist, m.pop,
        sev.score, m.recAny, m.recL1, sev.yv.l1,
        m.tmp25 != null ? m.tmp25 : '', m.tmr25 != null ? m.tmr25 : '', m.deb25 != null ? m.deb25 : '',
        m.shockText ? `"${m.shockText.replace(/"/g, '""')}"` : '',
        sev.yv.intPct, sev.yv.nacPct,
        sev.yv.cont, sev.yv.pat, sev.yv.anacAnomImp, m.lean.length,
        m.l2b ? `"${m.l2b.badge}"` : ''
      ].join(';'));
    }
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `Bilanci_Comuni_${state.year}.csv`;
    a.click();
    showToast(`CSV anno ${state.year} scaricato (${fmtInt(rows.length)} comuni)!`);
  }

  // =========================================================================
  // 11. Global Search, Presets & Event Wiring
  // =========================================================================
  function syncMapModeButtons() {
    document.querySelectorAll('#map-mode-ctrl .seg-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.mode === state.mapMode);
    });
  }

  const TUTORIAL_VIDEOS = [
    // ==================== PARTE 1: CASI D'USO PRATICI ====================
    {
      id: 'sanita',
      group: 'usecase',
      audience: 'Caso d\'Uso · Commissione Sanità & Regioni',
      title: 'Sanità Regionale, 17 ASL del Lazio, LEA & Appalti',
      duration: '3:05',
      src: 'videos/tutorial_sanita_lazio.mp4',
      poster: 'videos/poster_sanita.jpg',
      downloadName: 'Tutorial_Commissione_Sanita_Lazio.mp4',
      desc: 'Come confrontare qualità NSG-LEA e fuga pazienti tra le 21 Regioni, radiografare ASL e Ospedali (gettonisti, malasanità, debiti PCC), filtrare appalti Sanità e Psicologia e generare istanze FOIA con PEC ufficiale.',
      tags: ['NSG-LEA 2022–24', '204 ASL/AO', 'Gettonisti 3136', 'Appalti Sanità & Psicologia', 'FOIA + PEC'],
      useCaseTip: 'Ideale per gruppi sanità, consiglieri regionali, comitati ospedalieri e professionisti sociosanitari. Mostra un percorso completo sul Lazio replicabile in 1 clic su qualsiasi altra Regione.',
      jumpLabel: 'Apri Sanità Regionale & ASL Lazio →',
      jumpAction: () => {
        populateAnacRegDropdown();
        state.anacReg = 'LAZIO';
        const arSel = document.getElementById('anac-reg');
        if (arSel) arSel.value = 'LAZIO';
        state.anacSubView = 'sanita';
        if (typeof window.syncAnacMacroGroup === 'function') window.syncAnacMacroGroup('pa');
        switchTab('appalti');
      },
      chapters: [
        { t: 0, lbl: 'Introduzione e fonti ufficiali' },
        { t: 14.9, lbl: 'Accesso e Ricerca Universale' },
        { t: 39.2, lbl: 'Quadro Regionale LEA e Mobilità' },
        { t: 77.8, lbl: 'Radiografia 17 ASL Lazio, Gettonisti e Malasanità' },
        { t: 120.7, lbl: 'Appalti Sanità e Salute Mentale nel Lazio' },
        { t: 150.8, lbl: 'FOIA con PEC IndicePA, Link diretto e Report' }
      ]
    },
    {
      id: 'comuni',
      group: 'usecase',
      audience: 'Caso d\'Uso · Consiglieri Comunali & Circoli Territoriali',
      title: 'Bilanci Comunali, Tasse IRPEF & Qualità Servizi',
      duration: '2:23',
      src: 'videos/tutorial_comuni_tasse_servizi.mp4',
      poster: 'videos/poster_comuni.jpg',
      downloadName: 'Tutorial_Comuni_Tasse_Servizi.mp4',
      desc: 'Come esaminare qualsiasi dei 7.896 Comuni dal 2017 al 2026: attivare i 14 indicatori contabili, aprire la Scheda Comune, incrociare IRPEF e tributi con ISPRA Rifiuti e SOSE OpenCivitas, confrontare i Gemelli Statistici e preparare dossier per il Consiglio.',
      tags: ['7.896 Comuni', '14 Indicatori SIOPE/PCC', 'ISPRA + SOSE', 'Gemelli Statistici', 'Ciclo Elettorale'],
      useCaseTip: 'Pensato per consiglieri comunali, circoli locali, comitati di quartiere e cittadini attivi che vogliono verificare se i tributi pagati nel proprio Comune corrispondono a servizi adeguati.',
      jumpLabel: 'Apri Tasse & Servizi (7.896 Comuni) →',
      jumpAction: () => {
        state.expSubView = 'fiscal';
        document.querySelectorAll('#exp-subview-ctrl .seg-btn').forEach(x => x.classList.toggle('active', x.dataset.esv === 'fiscal'));
        switchTab('explorer');
      },
      chapters: [
        { t: 0, lbl: 'Introduzione: controllo sui 7.896 Comuni' },
        { t: 19.9, lbl: 'Mappa Storica 2017–2026 e 14 Indicatori' },
        { t: 49.4, lbl: 'Scheda Comune (Roma Capitale) e Confronto Pari' },
        { t: 80.2, lbl: 'Tasse IRPEF vs Qualità Servizi (ISPRA & SOSE)' },
        { t: 112.5, lbl: 'Gemelli Statistici, Ciclo Elettorale, FOIA e Report' }
      ]
    },
    {
      id: 'appalti',
      group: 'usecase',
      audience: 'Caso d\'Uso · Lavori Pubblici, Economia & Vigilanza Civica',
      title: 'Appalti ANAC, Analisi Forense, Fondi UE & Imprese',
      duration: '2:40',
      src: 'videos/tutorial_appalti_ue_imprese.mp4',
      poster: 'videos/poster_appalti.jpg',
      downloadName: 'Tutorial_Appalti_UE_Imprese.mp4',
      desc: 'Come investigare 6 milioni di appalti ANAC (2017–2026) con i 6 indicatori europei, scoprire le soglie chirurgiche 97–100% e la Legge di Benford, monitorare opere PNRR/OpenCoesione e il Doppio Flusso fino al Dossier Unificato Impresa (P.IVA).',
      tags: ['6M CIG ANAC', 'Soglie 97–100%', 'Concorrenza OCSE', 'OpenCoesione UE', 'Dossier P.IVA'],
      useCaseTip: 'Perfetto per dipartimenti Lavori Pubblici ed Economia, giornalisti d\'inchiesta, ricercatori e osservatori anticorruzione che monitorano bandi, PNRR, fondi europei e grandi fornitori.',
      jumpLabel: 'Apri Radar Forense (Benford & Soglie) →',
      jumpAction: () => {
        state.anacSubView = 'forensics';
        if (typeof window.syncAnacMacroGroup === 'function') window.syncAnacMacroGroup('forensic');
        switchTab('appalti');
      },
      chapters: [
        { t: 0, lbl: 'Introduzione: 10 anni di appalti e fondi UE' },
        { t: 19.8, lbl: 'Radar ANAC e i 6 Indicatori Europei (RF1–RF6)' },
        { t: 55.1, lbl: 'Forense: Muro Chirurgico 97–100%, Benford e OCSE' },
        { t: 90.6, lbl: 'Fondi UE OpenCoesione, PNRR e Doppio Flusso' },
        { t: 127.1, lbl: 'Dossier Unificato Impresa (P.IVA), Link e Report' }
      ]
    },

    // ==================== PARTE 2: SINGOLE SEZIONI & FUNZIONALITÀ (DEEP-DIVE) ====================
    {
      id: 'dd01',
      group: 'feature',
      audience: 'Feature 01 · Sezione Mappa & Bilanci',
      title: 'Mappa Interattiva 2017–2026, Time-Lapse & 14 Indicatori',
      duration: '1:37',
      src: 'videos/dd01_mappa_indicatori.mp4',
      poster: 'videos/poster_dd01.jpg',
      downloadName: 'DeepDive_01_Mappa_14_Indicatori.mp4',
      desc: 'Guida completa alla schermata principale: il menu compatto dei 14 indicatori divisi in 3 categorie, cambio metrica sulla mappa (gravità, debiti PCC, spesa corrente), vista Comuni/Province/Regioni, Time-Lapse Play ed export PNG 3×.',
      tags: ['14 Indicatori', 'Time-Lapse Play', 'Comuni/Prov/Reg', 'Export PNG 3×'],
      useCaseTip: 'Spiega come combinare gli indicatori contabili e usare i filtri geografici direttamente sulla mappa per creare infografiche pronte per presentazioni.',
      jumpLabel: 'Apri Mappa & Bilanci →',
      jumpAction: () => switchTab('overview'),
      chapters: [
        { t: 0, lbl: 'Panoramica Mappa 2017–2026 e 14 Indicatori' },
        { t: 20.0, lbl: 'Il menu compatto dei 14 indicatori (3 gruppi)' },
        { t: 45.6, lbl: 'Viste metriche, Comuni/Province/Regioni e Time-Lapse' },
        { t: 69.3, lbl: 'Grafici dinamici, Export PNG 3× e + Report' }
      ]
    },
    {
      id: 'dd02',
      group: 'feature',
      audience: 'Feature 02 · Sezione Comuni (7.896)',
      title: 'Esploratore Comuni: Piste Rapide, Gemelli, Elezioni & Servizi',
      duration: '1:52',
      src: 'videos/dd02_esploratore_comuni.mp4',
      poster: 'videos/poster_dd02.jpg',
      downloadName: 'DeepDive_02_Esploratore_Comuni.mp4',
      desc: 'Tutte e 4 le sotto-viste dell\'Esploratore: filtri multipli, Piste Rapide in 1 clic ed export CSV, Gemelli Statistici (Z-score robusto MAD su 15 cluster), Ciclo Elettorale Viminale (7.770 enti, 94 commissariati) e Tasse IRPEF vs ISPRA/SOSE.',
      tags: ['Piste Rapide', 'Z-score Gemelli', 'Viminale DAIT', 'ISPRA + SOSE'],
      useCaseTip: 'Indispensabile per chi vuole padroneggiare ordinamenti, filtri demografici e benchmarking rigoroso tra Comuni omogenei.',
      jumpLabel: 'Apri Esploratore Comuni →',
      jumpAction: () => {
        state.expSubView = 'table';
        document.querySelectorAll('#exp-subview-ctrl .seg-btn').forEach(x => x.classList.toggle('active', x.dataset.esv === 'table'));
        switchTab('explorer');
      },
      chapters: [
        { t: 0, lbl: 'Panoramica Esploratore 7.896 Comuni' },
        { t: 18.3, lbl: 'Filtri multipli, Piste Rapide e ordinamento colonne' },
        { t: 47.2, lbl: 'Gemelli Statistici (Z-score) e Ciclo Elettorale' },
        { t: 76.7, lbl: 'Tasse IRPEF vs Servizi ISPRA e SOSE OpenCivitas' }
      ]
    },
    {
      id: 'dd03',
      group: 'feature',
      audience: 'Feature 03 · Radar Appalti (Core)',
      title: 'Radar Appalti ANAC: Tassonomia Enti, RF1–RF6 & 12 Settori',
      duration: '1:43',
      src: 'videos/dd03_radar_tassonomia.mp4',
      poster: 'videos/poster_dd03.jpg',
      downloadName: 'DeepDive_03_Radar_Appalti_Tassonomia.mp4',
      desc: 'Come navigare i 6 milioni di appalti ANAC (2017–2026): selettore gerarchico ad albero su 28 sottotipi fino al singolo ente, i 6 riquadri RF1–RF6, Diretti Ripetuti ripuliti da Consip, 12 Settori Civici e Singoli Bandi con link ANAC.',
      tags: ['Albero 28 Sottotipi', 'RF1–RF6 Opentender', '12 Settori Civici', 'Singoli CIG ANAC'],
      useCaseTip: 'Mostra come isolare con precisione chirurgica una singola categoria di enti (es. solo Ospedali, solo Commissari Ricostruzione o singoli enti specifici).',
      jumpLabel: 'Apri Radar Appalti (Enti & Settori) →',
      jumpAction: () => {
        state.anacSubView = 'entities';
        if (typeof window.syncAnacMacroGroup === 'function') window.syncAnacMacroGroup('core');
        switchTab('appalti');
      },
      chapters: [
        { t: 0, lbl: 'Panoramica Radar ANAC (6M CIG · 2017–2026)' },
        { t: 18.6, lbl: 'Selettore granulare Tipologie e Singoli Enti' },
        { t: 41.9, lbl: 'I 6 Indicatori Europei (RF1–RF6) e Diretti Ripetuti' },
        { t: 74.1, lbl: '12 Settori Civici e verifica Singoli Bandi CIG' }
      ]
    },
    {
      id: 'dd04',
      group: 'feature',
      audience: 'Feature 04 · Area Forense & Concorrenza',
      title: 'Forense & Concorrenza: Soglie, Benford, OCSE & Grafo',
      duration: '1:34',
      src: 'videos/dd04_forense_grafo.mp4',
      poster: 'videos/poster_dd04.jpg',
      downloadName: 'DeepDive_04_Forense_OCSE_Grafo.mp4',
      desc: 'I 4 moduli econometrici e visuali: Effetto Soglia e ritardi di esecuzione (1,77M contratti), Legge di Benford e Muro Chirurgico 97–100% (€ 139k / € 149k) con CUP OpenCUP, screen Concorrenza OCSE/AGCM e Grafo Relazioni Ente↔Impresa.',
      tags: ['Effetto Soglia', 'Benford & 139k/149k', 'Screen OCSE/AGCM', 'Grafo Relazioni'],
      useCaseTip: 'Spiega come leggere correttamente gli indicatori econometrici (e come ruotare il Grafo Relazioni su qualsiasi ente o impresa) evitando falsi positivi.',
      jumpLabel: 'Apri Area Forense & Concorrenza →',
      jumpAction: () => {
        state.anacSubView = 'forensics';
        if (typeof window.syncAnacMacroGroup === 'function') window.syncAnacMacroGroup('forensic');
        switchTab('appalti');
      },
      chapters: [
        { t: 0, lbl: 'Panoramica Area Forense, Concorrenza e Grafo' },
        { t: 18.0, lbl: 'Effetto Soglia e ritardi di esecuzione lavori' },
        { t: 40.5, lbl: 'Legge di Benford, Muro 97–100% e CUP Frammentati' },
        { t: 65.7, lbl: 'Concorrenza OCSE e Grafo Relazioni Ente–Impresa' }
      ]
    },
    {
      id: 'dd05',
      group: 'feature',
      audience: 'Feature 05 · Galassia PA, Partecipate & UE',
      title: 'Sanità & LEA, Partecipate TUSP, PNRR & Fondi UE',
      duration: '1:56',
      src: 'videos/dd05_galassia_pa.mp4',
      poster: 'videos/poster_dd05.jpg',
      downloadName: 'DeepDive_05_Galassia_PA_Partecipate_UE.mp4',
      desc: 'Le grandi dorsali nazionali integrate: 21 Regioni e 204 ASL/Ospedali (€ 123 Mld SIOPE + NSG-LEA), Galassia Partecipate MEF TUSP (7.979 società, 250 perdite croniche, 1.127 scatole vuote), 313k CIG PNRR e 1,39M progetti OpenCoesione UE.',
      tags: ['204 ASL & LEA', 'MEF Partecipate TUSP', '313k CIG PNRR', 'OpenCoesione UE'],
      useCaseTip: 'Perfetto per chi vuole uscire dai soli bilanci comunali e controllare società partecipate, sanità regionale e stato reale dei cantieri PNRR ed europei.',
      jumpLabel: 'Apri Galassia Partecipate (MEF TUSP) →',
      jumpAction: () => {
        state.anacSubView = 'partecipate';
        if (typeof window.syncAnacMacroGroup === 'function') window.syncAnacMacroGroup('pa');
        switchTab('appalti');
      },
      chapters: [
        { t: 0, lbl: 'Panoramica Galassia PA, Sanità, Partecipate e UE' },
        { t: 17.3, lbl: 'Sanità Regionale, 204 ASL e Focus Gettonisti/Malasanità' },
        { t: 46.9, lbl: 'Galassia Partecipate PA (MEF Tesoro TUSP)' },
        { t: 82.5, lbl: 'Subappalti, PNRR e Fondi UE OpenCoesione' }
      ]
    },
    {
      id: 'dd06',
      group: 'feature',
      audience: 'Feature 06 · Strumenti Operativi & Azione',
      title: 'Dossier Impresa (BYOK), Confronto, FOIA PEC & Report',
      duration: '1:46',
      src: 'videos/dd06_strumenti_azione.mp4',
      poster: 'videos/poster_dd06.jpg',
      downloadName: 'DeepDive_06_Strumenti_FOIA_Report.mp4',
      desc: 'Tutti gli strumenti operativi trasversali: Ricerca Universale, Dossier Unificato Impresa con modulo Registro Imprese on-demand (BYOK), Confronto fino a 4 Comuni e Watchlist, Dossier Corte dei Conti / Lean 4, FOIA PEC IndicePA, Deep-Link e Studio Report.',
      tags: ['Ricerca Unica', 'Registro Imprese BYOK', 'FOIA + PEC IndicePA', 'Studio Report DOCX/PDF'],
      useCaseTip: 'Il tutorial definitivo per produrre atti concreti: visure aziendali private, istanze FOIA gratuite ex D.Lgs. 33/2013, link condivisibili e report componibili.',
      jumpLabel: 'Apri Studio Editoriale I tuoi Report →',
      jumpAction: () => switchTab('reports'),
      chapters: [
        { t: 0, lbl: 'Panoramica Strumenti Operativi, FOIA e Report' },
        { t: 17.7, lbl: 'Ricerca Universale e Dossier Impresa (con BYOK)' },
        { t: 47.7, lbl: 'Confronto Comuni, Watchlist e Dossier Corte dei Conti' },
        { t: 75.1, lbl: 'Generatore FOIA PEC, Link diretto e I tuoi Report' }
      ]
    }
  ];

  function fmtTutTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }

  function renderTutorialsTab() {
    const ucGrid = document.getElementById('tut-usecases-grid');
    const ftGrid = document.getElementById('tut-features-grid');
    const slot = document.getElementById('tut-theater-slot');
    if (!ucGrid || !ftGrid || !slot) return;

    const cur = TUTORIAL_VIDEOS.find(v => v.id === state.activeTutorial) || TUTORIAL_VIDEOS[0];
    state.activeTutorial = cur.id;

    const renderCard = (v) => {
      const isAct = v.id === cur.id;
      return `
        <article class="tut-card ${isAct ? 'active' : ''}" data-tut-id="${v.id}" role="button" tabindex="0">
          <div class="tut-thumb-wrap">
            <img src="${v.poster}" alt="${escHtml(v.title)}" loading="lazy" />
            <div class="tut-play-pill"><div class="tut-play-circle">&#9654;</div></div>
            ${isAct ? '<span class="tut-active-tag">In riproduzione</span>' : ''}
            <span class="tut-dur-tag">${v.duration} · HD</span>
          </div>
          <div class="tut-card-body">
            <div class="tut-audience">${escHtml(v.audience)}</div>
            <div class="tut-card-title">${escHtml(v.title)}</div>
            <p class="tut-card-desc">${escHtml(v.desc)}</p>
            <div class="tut-card-tags">${v.tags.map(t => `<span>${escHtml(t)}</span>`).join('')}</div>
          </div>
        </article>
      `;
    };

    ucGrid.innerHTML = TUTORIAL_VIDEOS.filter(v => v.group === 'usecase').map(renderCard).join('');
    ftGrid.innerHTML = TUTORIAL_VIDEOS.filter(v => v.group === 'feature').map(renderCard).join('');

    [ucGrid, ftGrid].forEach(container => {
      container.querySelectorAll('.tut-card').forEach(card => {
        const activate = () => {
          const vidId = card.dataset.tutId;
          if (state.activeTutorial !== vidId) {
            state.activeTutorial = vidId;
            renderTutorialsTab();
          }
          const theater = document.getElementById('tut-theater-slot');
          if (theater) theater.scrollIntoView({ behavior: 'smooth', block: 'start' });
        };
        card.onclick = activate;
        card.onkeydown = (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); activate(); } };
      });
    });

    const grpBadge = cur.group === 'usecase'
      ? '<span class="tut-group-kicker tut-k-blue">CASO D\'USO PRATICO</span>'
      : '<span class="tut-group-kicker tut-k-teal">DEEP-DIVE SEZIONE &amp; FEATURE</span>';

    slot.innerHTML = `
      <div class="tut-theater-layout">
        <div>
          <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:10px;">
            <div>
              <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:3px;">
                ${grpBadge}
                <span class="tut-audience">${escHtml(cur.audience)}</span>
              </div>
              <h3 style="margin:2px 0 0; font-size:18px; color:var(--navy-900);">${escHtml(cur.title)}</h3>
            </div>
            <span class="badge b-navy">Full HD 1080p · ${cur.duration}</span>
          </div>
          <div class="tut-video-frame">
            <video id="tut-player" class="tut-video-el" controls preload="metadata" playsinline poster="${cur.poster}">
              <source src="${cur.src}" type="video/mp4" />
              Il tuo browser non supporta la riproduzione video HTML5. <a href="${cur.src}" download="${cur.downloadName}">Scarica il video MP4</a>.
            </video>
          </div>
          <div class="tut-actions-bar">
            <button type="button" class="btn btn-docx" id="tut-btn-jump">${escHtml(cur.jumpLabel)}</button>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn btn-outline btn-sm" id="tut-btn-share" style="border-color:#0284c7; color:#0284c7; font-weight:700;">&#128279; Copia link a questo tutorial</button>
              <a class="btn btn-outline btn-sm" href="${cur.src}" download="${cur.downloadName}">&#11015; Scarica .MP4</a>
            </div>
          </div>
        </div>

        <aside class="tut-chapters-box">
          <div class="tut-chapters-head">
            <span>Indice Capitoli (clicca per saltare)</span>
            <span style="font-size:11px; color:var(--subtle); font-weight:600;">${cur.chapters.length} tappe</span>
          </div>
          <div class="tut-chapters-list" id="tut-chapters-list">
            ${cur.chapters.map((ch, idx) => `
              <button type="button" class="tut-ch-btn ${idx === 0 ? 'playing' : ''}" data-seek="${ch.t}">
                <span class="tut-ch-time">${fmtTutTime(ch.t)}</span>
                <span>${escHtml(ch.lbl)}</span>
              </button>
            `).join('')}
          </div>
          <div class="tut-usecase-note">
            <strong>Cosa impari:</strong> ${escHtml(cur.useCaseTip)}
          </div>
        </aside>
      </div>
    `;

    const player = document.getElementById('tut-player');
    const chBtns = Array.from(slot.querySelectorAll('.tut-ch-btn'));
    chBtns.forEach(btn => {
      btn.onclick = () => {
        if (!player) return;
        const sec = Number(btn.dataset.seek || 0);
        try { player.currentTime = sec; } catch {}
        player.play().catch(() => {});
        chBtns.forEach(b => b.classList.toggle('playing', b === btn));
      };
    });
    if (player) {
      player.addEventListener('timeupdate', () => {
        const t = player.currentTime || 0;
        let activeIdx = 0;
        cur.chapters.forEach((ch, idx) => { if (t >= ch.t - 0.3) activeIdx = idx; });
        chBtns.forEach((b, idx) => b.classList.toggle('playing', idx === activeIdx));
      });
    }

    const bJump = document.getElementById('tut-btn-jump');
    if (bJump) bJump.onclick = () => { if (player) player.pause(); cur.jumpAction(); };

    const bShare = document.getElementById('tut-btn-share');
    if (bShare) {
      bShare.onclick = () => copyShareLink(buildShareUrl({ tab: 'tutorials', vid: cur.id }), `Video Tutorial (${cur.title})`);
    }
  }

  function switchTab(tab) {
    if (state.activeTab === 'tutorials' && tab !== 'tutorials') {
      const vp = document.getElementById('tut-player');
      if (vp && !vp.paused) vp.pause();
    }
    state.activeTab = tab;
    document.querySelectorAll('.nav-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    const repNavBtn = document.getElementById('btn-nav-reports');
    if (repNavBtn) repNavBtn.classList.toggle('active', tab === 'reports');
    document.querySelectorAll('.view-section').forEach(s => s.classList.toggle('active', s.id === 'tab-' + tab));
    const pp = document.querySelector('.proxy-panel');
    if (pp) pp.style.display = (tab === 'overview' || tab === 'explorer') ? '' : 'none';
    const qsEl = document.getElementById('quickstart-banner');
    if (qsEl) {
      if (tab === 'tutorials' || tab === 'cerca') qsEl.style.display = 'none';
      else if (localStorage.getItem('obc_qs_hidden_v1') !== '1') qsEl.style.display = '';
    }
    if (tab === 'overview') { renderMap(); renderRegionChart(); renderOverviewVisuals(); }
    if (tab === 'explorer') renderExplorerTable();
    if (tab === 'appalti') renderAppaltiTab();
    if (tab === 'cerca') {
      if (window.ALEPH_SEARCH && window.ALEPH_SEARCH.mountArchiveShell) window.ALEPH_SEARCH.mountArchiveShell();
      else if (window.CIG_SEARCH) window.CIG_SEARCH.init();
    }
    if (tab === 'workspace') renderWorkspace();
    if (tab === 'dossiers') renderDossiers();
    if (tab === 'reports') renderReportsStudio();
    if (tab === 'tutorials') renderTutorialsTab();
    if (window.OSS_SHELL && window.OSS_SHELL.sync) window.OSS_SHELL.sync();
  }

  function refreshAll() {
    renderYearPills();
    renderProxyPills();
    renderKPIs();
    renderTopList();
    updateWorkspaceBadge();
    if (state.activeTab === 'overview') {
      renderMap();
      renderRegionChart();
      renderOverviewVisuals();
    } else if (state.activeTab === 'explorer') {
      renderExplorerTable();
    } else if (state.activeTab === 'appalti') {
      renderAppaltiTab();
    } else if (state.activeTab === 'workspace') {
      renderWorkspace();
    } else if (state.activeTab === 'dossiers') {
      renderDossiers();
    }
  }

  function initEvents() {
    document.querySelectorAll('.nav-tab').forEach(b => { b.onclick = () => switchTab(b.dataset.tab); });
    document.getElementById('btn-timelapse').onclick = toggleTimelapse;
    document.getElementById('btn-go-explorer').onclick = () => {
      state.expVerdict = 'flagged';
      document.getElementById('exp-verdict').value = 'flagged';
      switchTab('explorer');
    };

    const gSearch = document.getElementById('global-search');
    const gDrop = document.getElementById('global-dropdown');
    let lastUniversalHits = [];

    function activateUniversalHit(hit) {
      if (!hit) return;
      gDrop.classList.remove('open');
      gSearch.value = '';
      if (hit.kind === 'comune') {
        openDrawerById(hit.id);
      } else if (hit.kind === 'entity') {
        openAnacEntityDrawer(hit.obj);
      } else if (hit.kind === 'supplier') {
        openUnifiedSupplierDossier(hit.piva, hit.name);
      } else if (hit.kind === 'cup') {
        state.anacSubView = 'forensics';
        state.anacForTbl = 'for_cup';
        state.anacSearch = hit.code;
        const asEl = document.getElementById('anac-search');
        if (asEl) asEl.value = hit.code;
        window.syncAnacMacroGroup('forensic');
        switchTab('appalti');
      } else if (hit.kind === 'cig') {
        state.anacSubView = 'cases';
        state.anacSearch = hit.code;
        const asEl = document.getElementById('anac-search');
        if (asEl) asEl.value = hit.code;
        window.syncAnacMacroGroup('core');
        switchTab('appalti');
      } else if (hit.kind === 'politica') {
        state.anacSubView = 'politica';
        if (window.POLITICA_UI && window.POLITICA_UI.jumpToSubtab) {
          window.POLITICA_UI.jumpToSubtab(hit.ptab, hit.q, hit.sec);
        }
        window.syncAnacMacroGroup('politica');
        switchTab('appalti');
        renderAppaltiTab();
      }
    }

    gSearch.addEventListener('input', () => {
      const raw = gSearch.value.trim();
      const q = normTxt(raw);
      const qLow = raw.toLowerCase();
      if (q.length < 2) { lastUniversalHits = []; gDrop.classList.remove('open'); return; }

      const hits = [];

      // 1. Comuni (7.896)
      const scoredCom = [];
      for (const m of COMUNI) {
        const rank = comuneMatchRank(m, q);
        if (rank < 99) scoredCom.push({ m, rank });
      }
      scoredCom.sort((a, b) => a.rank - b.rank || (a.rank <= 3 ? b.m.pop - a.m.pop : 0));
      for (const { m } of scoredCom.slice(0, 7)) {
        const s = computeSev(m);
        hits.push({
          kind: 'comune', id: m.id,
          title: `${m.ente} (${m.sigla || m.prov})`,
          sub: `${m.reg} · ${fmtInt(m.pop)} ab. · Recid. ${m.recAny}/9a`,
          badgeCls: s.score > 0 ? 'b-red' : 'b-green',
          badgeTxt: s.score > 0 ? `COMUNE · Grav. ${s.score}` : 'COMUNE · OK'
        });
      }

      // 2. Enti PA ANAC non comunali (ASL, Regioni, Ministeri, Università, Partecipate SA)
      const entHits = [];
      for (const e of (RADAR.entities || [])) {
        if (e.cid) continue; // già tra i comuni
        if (`${e.n} ${e.cf || ''} ${e.t || ''} ${e.r || ''}`.toLowerCase().includes(qLow)) {
          entHits.push(e);
          if (entHits.length >= 5) break;
        }
      }
      for (const e of entHits) {
        hits.push({
          kind: 'entity', obj: e,
          title: e.n,
          sub: `${e.t} · ${e.r} · ${fmtEur(e.eur)} (${fmtInt(e.cnt)} CIG)`,
          badgeCls: 'b-navy',
          badgeTxt: 'ENTE PA'
        });
      }

      // 3. Imprese / P.IVA (ANAC Suppliers + Double-Flow UE)
      const seenSup = new Set();
      const supHits = [];
      for (const s of (RADAR.suppliers || [])) {
        if (`${s.n} ${s.cf || ''}`.toLowerCase().includes(qLow)) {
          seenSup.add(s.cf);
          supHits.push({ piva: s.cf, name: s.n, sub: `P.IVA ${s.cf} · ${fmtEur(s.eur)} (${fmtInt(s.cnt)} appalti · ${s.dPct}% dir.)` });
          if (supHits.length >= 5) break;
        }
      }
      if (supHits.length < 5) {
        for (const d of (EU_COH.doubleFlow || [])) {
          if (seenSup.has(d.p)) continue;
          if (`${d.n} ${d.p}`.toLowerCase().includes(qLow)) {
            seenSup.add(d.p);
            supHits.push({ piva: d.p, name: d.n, sub: `P.IVA ${d.p} · UE ${fmtEur(d.euEur)} + ANAC ${fmtEur(d.anacEur)}` });
            if (supHits.length >= 5) break;
          }
        }
      }
      for (const s of supHits) {
        hits.push({
          kind: 'supplier', piva: s.piva, name: s.name,
          title: s.name,
          sub: s.sub,
          badgeCls: 'b-teal',
          badgeTxt: 'IMPRESA P.IVA'
        });
      }

      // 4. Codici CUP / CIG
      const codeHits = [];
      for (const c of (FOR_CUP.fragCups || [])) {
        if (c.cup.toLowerCase().includes(qLow) || (c.sa || '').toLowerCase().includes(qLow)) {
          if (raw.length >= 5 || c.cup.toLowerCase().startsWith(qLow)) {
            codeHits.push({ kind: 'cup', code: c.cup, title: `CUP ${c.cup}`, sub: `${c.sa} (${c.r}) · ${c.nC} CIG · ${fmtEur(c.totE)}`, badgeCls: 'b-purple', badgeTxt: 'CUP' });
            if (codeHits.length >= 3) break;
          }
        }
      }
      for (const c of (RADAR.cases || [])) {
        if (c.cig && c.cig.toLowerCase().includes(qLow)) {
          codeHits.push({ kind: 'cig', code: c.cig, title: `CIG ${c.cig}`, sub: `${c.sa} · ${fmtEur(c.imp)} · ${c.w}`, badgeCls: 'b-amber', badgeTxt: 'CIG' });
          if (codeHits.length >= 4) break;
        }
      }
      hits.push(...codeHits.slice(0, 3));

      // 5. Politica, Donazioni Partiti, AGCM Cartelli, 5x1000, Sovvenzioni 20 Regioni, PAC FEASR & Demanio
      const polHits = [];
      if (window.DONAZIONI_PARTITI_DATA) {
        const dList = (window.DONAZIONI_PARTITI_DATA.anacCross || []).concat(window.DONAZIONI_PARTITI_DATA.topDonors || []);
        const seenD = new Set();
        for (const r of dList) {
          if (seenD.has(r.nome)) continue;
          if (`${r.nome} ${r.anacCf || ''}`.toLowerCase().includes(qLow)) {
            seenD.add(r.nome);
            polHits.push({ kind: 'politica', ptab: 'donazioni', q: r.nome.slice(0, 30), sec: r.anacCnt ? 'anac' : 'top', title: r.nome, sub: `Donato ${fmtEur(r.donEur)} (${(r.families || []).map(f => f[0]).slice(0, 2).join(', ')})${r.anacCnt ? ' · ANAC ' + fmtEur(r.anacEur) : ''}`, badgeCls: 'b-navy', badgeTxt: 'DONATORE PG' });
            if (polHits.length >= 3) break;
          }
        }
      }
      if (window.AGCM_CDC_DATA) {
        for (const r of (window.AGCM_CDC_DATA.entityCross || [])) {
          if (`${r.nome} ${(r.casesRif || []).join(' ')}`.toLowerCase().includes(qLow)) {
            polHits.push({ kind: 'politica', ptab: 'agcm', q: r.nome.split(' ')[0], sec: 'entities', title: r.nome, sub: `Sanzione AGCM ${fmtEur(r.totSanzEur)} (${(r.casesRif || []).slice(0, 3).join(', ')})${r.anacCnt ? ' · ANAC ' + fmtEur(r.anacEur) : ''}`, badgeCls: 'b-red', badgeTxt: 'ANTITRUST AGCM' });
            if (polHits.length >= 5) break;
          }
        }
        if (polHits.length < 5) {
          for (const c of (window.AGCM_CDC_DATA.cases || [])) {
            if (`${c.rif} ${c.caso}`.toLowerCase().includes(qLow)) {
              polHits.push({ kind: 'politica', ptab: 'agcm', q: c.rif, sec: 'cases', title: `${c.rif} — ${c.caso.slice(0, 58)}`, sub: `${c.yr} · ${c.fs} · Multa ${fmtEur(c.sanzEur)}`, badgeCls: 'b-red', badgeTxt: 'CASO AGCM' });
              if (polHits.length >= 6) break;
            }
          }
        }
      }
      if (window.CINQUE_PER_MILLE_DATA) {
        const c5Pool = (window.CINQUE_PER_MILLE_DATA.ldbMatches || []).map(x => ({ n: x.nome5, s: `5×1000 ${fmtEur(x.eur5)} (${fmtInt(x.scelte)} firme) · Manovra ${x.ratio}×`, sec: 'ldb' }))
          .concat((window.CINQUE_PER_MILLE_DATA.topFondazioni || []).map(x => ({ n: x.nome, s: `5×1000 ${fmtEur(x.eur)} (${fmtInt(x.scelte)} firme) · ${x.reg}`, sec: 'fond' })));
        for (const r of c5Pool) {
          if (r.n && r.n.toLowerCase().includes(qLow)) {
            polHits.push({ kind: 'politica', ptab: 'cinquemille', q: r.n.slice(0, 26), sec: r.sec, title: r.n, sub: r.s, badgeCls: 'b-purple', badgeTxt: '5×1000' });
            if (polHits.length >= 8) break;
          }
        }
      }
      if (window.POLITICA_BILANCIO_DATA) {
        for (const a of (window.POLITICA_BILANCIO_DATA.allocations || [])) {
          if (`${a.ben} ${a.law}`.toLowerCase().includes(qLow)) {
            polHits.push({ kind: 'politica', ptab: 'allocs', q: a.ben.slice(0, 28), title: a.ben, sub: `L. Bilancio ${a.yr} (${a.law} c.${a.c}) · ${fmtEur(a.eur)}`, badgeCls: 'b-amber', badgeTxt: 'MANOVRA' });
            if (polHits.length >= 10) break;
          }
        }
      }
      if (window.MANCETTE_REGIONALI_DATA) {
        for (const r of (window.MANCETTE_REGIONALI_DATA.topRecurring || [])) {
          if (`${r.nome} ${r.reg}`.toLowerCase().includes(qLow)) {
            polHits.push({ kind: 'politica', ptab: 'regionali', q: r.nome.slice(0, 26), sec: 'recurring', title: r.nome, sub: `Sovvenzioni ${r.reg} · ${fmtEur(r.eur)} (${r.cnt} atti)`, badgeCls: 'b-purple', badgeTxt: 'ART. 26 REG.' });
            if (polHits.length >= 12) break;
          }
        }
      }
      if (window.AGEA_DEMANIO_DATA && window.AGEA_DEMANIO_DATA.feasr) {
        for (const r of (window.AGEA_DEMANIO_DATA.feasr.topPriv || [])) {
          if (`${r.nome} ${r.cf || ''}`.toLowerCase().includes(qLow)) {
            polHits.push({ kind: 'politica', ptab: 'pacdemanio', q: r.nome.slice(0, 26), sec: 'priv', title: r.nome, sub: `PAC FEASR ${r.reg} · ${fmtEur(r.finEur)} (${r.cnt} prog.)`, badgeCls: 'b-teal', badgeTxt: 'PAC FEASR' });
            if (polHits.length >= 14) break;
          }
        }
        for (const r of (window.AGEA_DEMANIO_DATA.demanio?.records || [])) {
          if (`${r.nome} ${r.comune}`.toLowerCase().includes(qLow)) {
            polHits.push({ kind: 'politica', ptab: 'pacdemanio', q: r.nome.slice(0, 24), sec: 'demanio', title: r.nome, sub: `Demanio ${r.reg} (${r.comune})${r.canoneEur ? ' · Canone ' + fmtEur(r.canoneEur) : ''}`, badgeCls: 'b-teal', badgeTxt: 'DEMANIO' });
            if (polHits.length >= 15) break;
          }
        }
      }
      if (window.GIURISPRUDENZA_DATA) {
        for (const r of (window.GIURISPRUDENZA_DATA.rulings || [])) {
          if (`${r.court} ${r.num} ${r.ogg} ${r.comune || ''} ${r.cig || ''}`.toLowerCase().includes(qLow)) {
            polHits.push({ kind: 'politica', ptab: 'giurisprudenza', q: raw.slice(0, 28), title: `${r.court} n. ${r.num} (${r.dt})`, sub: `${r.cat} · ${r.esito} — ${r.ogg.slice(0, 70)}`, badgeCls: 'b-navy', badgeTxt: 'TAR / CdS' });
            if (polHits.length >= 17) break;
          }
        }
      }
      if (window.OPENSANCTIONS_DATA) {
        const osPool = (window.OPENSANCTIONS_DATA.crossMatches || []).concat(window.OPENSANCTIONS_DATA.italyEntities || []);
        for (const x of osPool) {
          if (`${x.name} ${x.itName || ''} ${x.dataset}`.toLowerCase().includes(qLow)) {
            polHits.push({ kind: 'politica', ptab: 'tedsanctions', q: x.name.slice(0, 24), sec: x.itName ? 'cross' : 'italy', title: x.name, sub: `${x.dataset} · ${x.sanctions ? x.sanctions.slice(0, 65) : x.countries}`, badgeCls: 'b-red', badgeTxt: 'OPENSANCTIONS' });
            if (polHits.length >= 19) break;
          }
        }
      }
      if (window.TED_BANDI_APERTI_DATA) {
        for (const t of (window.TED_BANDI_APERTI_DATA.tenders || [])) {
          if (`${t.id} ${t.buyer} ${t.city} ${t.title}`.toLowerCase().includes(qLow)) {
            polHits.push({ kind: 'politica', ptab: 'tedsanctions', q: t.id, sec: 'tenders', title: `Bando UE ${t.id} — ${t.buyer.slice(0, 48)}`, sub: `Scad. ${t.deadDt} · ${t.eur ? fmtEur(t.eur) : '—'} · ${t.title.slice(0, 60)}`, badgeCls: 'b-teal', badgeTxt: 'BANDO TED UE' });
            if (polHits.length >= 21) break;
          }
        }
      }
      hits.push(...polHits.slice(0, 10));

      lastUniversalHits = hits;
      if (!hits.length) {
        gDrop.innerHTML = '<div class="search-item"><span>Nessun Comune, Ente PA, Impresa, CUP o CIG trovato</span></div>';
      } else {
        gDrop.innerHTML = hits.map((h, i) => `
          <div class="search-item" data-uhit="${i}">
            <div><strong>${escHtml(h.title)}</strong><br/><span>${escHtml(h.sub)}</span></div>
            <span class="badge ${h.badgeCls}">${escHtml(h.badgeTxt)}</span>
          </div>`).join('');
        gDrop.querySelectorAll('.search-item[data-uhit]').forEach(el => {
          el.onclick = () => activateUniversalHit(lastUniversalHits[Number(el.dataset.uhit)]);
        });
      }
      gDrop.classList.add('open');
    });
    gSearch.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && lastUniversalHits.length) {
        activateUniversalHit(lastUniversalHits[0]);
      }
    });
    document.addEventListener('click', (e) => { if (!e.target.closest('.global-search-wrap')) gDrop.classList.remove('open'); });

    document.getElementById('btn-proxy-all').onclick = () => { state.selectedProxies = new Set(PROXIES.map(p => p.id)); refreshAll(); };
    document.getElementById('btn-proxy-default').onclick = () => { state.selectedProxies = new Set(['l1', 'l4', 'op', 'cont', 'anac']); refreshAll(); };
    const btnProxyPop = document.getElementById('btn-proxy-popover');
    if (btnProxyPop) btnProxyPop.onclick = (e) => { e.stopPropagation(); toggleProxyPopover(); };
    const btnProxyCls = document.getElementById('btn-proxy-close');
    if (btnProxyCls) btnProxyCls.onclick = () => toggleProxyPopover(false);
    document.addEventListener('click', (e) => {
      const pop = document.getElementById('proxy-popover');
      if (pop && !pop.hidden && !e.target.closest('.proxy-panel')) toggleProxyPopover(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') toggleProxyPopover(false);
    });
    document.getElementById('btn-reset-all').onclick = () => {
      stopTimelapse();
      state.year = 2025;
      state.mapMetric = 'proxy';
      const msel = document.getElementById('map-metric-sel');
      if (msel) msel.value = 'proxy';
      state.selectedProxies = new Set(['l1', 'l4', 'op', 'cont', 'anac']);
      state.geoRegion = ''; state.geoProvince = '';
      state.expSearch = ''; state.expFascia = ''; state.expVerdict = ''; state.expMinPop = 0;
      state.expSortCol = 'sev'; state.expSortDir = 'desc'; state.expPage = 1;
      document.getElementById('exp-search').value = '';
      document.getElementById('exp-fascia').value = '';
      document.getElementById('exp-verdict').value = '';
      document.getElementById('exp-min-pop').value = '';
      syncGeoDropdowns(); resetMapView(); refreshAll();
    };

    document.getElementById('map-metric-sel').onchange = (e) => {
      state.mapMetric = e.target.value;
      renderTopList();
      renderMap();
    };
    document.querySelectorAll('#map-mode-ctrl .seg-btn').forEach(b => {
      b.onclick = () => { state.mapMode = b.dataset.mode; syncMapModeButtons(); renderMap(); };
    });
    document.getElementById('chk-only-flagged').onchange = (e) => { state.onlyFlaggedHighlight = e.target.checked; renderMap(); };
    document.getElementById('zoom-in').onclick = () => { state.zoom = Math.min(12, state.zoom * 1.4); renderMap(); };
    document.getElementById('zoom-out').onclick = () => { state.zoom = Math.max(1, state.zoom / 1.4); renderMap(); };
    document.getElementById('zoom-reset').onclick = () => {
      if (state.geoRegion || state.geoProvince) clearGeoFilter();
      else { resetMapView(); renderMap(); }
    };
    window.addEventListener('resize', () => { if (state.activeTab === 'overview') renderMap(); });

    document.querySelectorAll('#exp-subview-ctrl .seg-btn').forEach(b => {
      b.onclick = () => {
        state.expSubView = b.dataset.esv;
        document.querySelectorAll('#exp-subview-ctrl .seg-btn').forEach(x => x.classList.toggle('active', x === b));
        renderExplorerTable();
      };
    });
    document.getElementById('exp-search').oninput = (e) => { state.expSearch = e.target.value; state.expManualSort = false; state.expPage = 1; renderExplorerTable(); };
    document.getElementById('exp-reg').onchange = (e) => { state.geoRegion = e.target.value; state.geoProvince = ''; state.expPage = 1; updateProvDropdown(); refreshAll(); };
    document.getElementById('exp-prov').onchange = (e) => { state.geoProvince = e.target.value; state.expPage = 1; refreshAll(); };
    document.getElementById('exp-fascia').onchange = (e) => { state.expFascia = e.target.value; state.expPage = 1; renderExplorerTable(); };
    document.getElementById('exp-verdict').onchange = (e) => { state.expVerdict = e.target.value; state.expPage = 1; renderExplorerTable(); };
    document.getElementById('exp-min-pop').oninput = (e) => { state.expMinPop = Number(e.target.value) || 0; state.expPage = 1; renderExplorerTable(); };

    document.querySelectorAll('table.data-tbl th[data-sort]').forEach(th => {
      th.onclick = () => {
        const col = th.dataset.sort;
        state.expManualSort = true;
        if (state.expSortCol === col) state.expSortDir = state.expSortDir === 'desc' ? 'asc' : 'desc';
        else { state.expSortCol = col; state.expSortDir = col === 'ente' || col === 'reg' ? 'asc' : 'desc'; }
        state.expPage = 1;
        renderExplorerTable();
      };
    });

    document.querySelectorAll('#preset-bar .preset-chip').forEach(btn => {
      btn.onclick = () => {
        const pr = btn.dataset.preset;
        state.expSearch = ''; state.expFascia = ''; state.expMinPop = 0; state.expVerdict = 'flagged'; state.expPage = 1;
        if (pr === 'top_risk') { state.selectedProxies = new Set(PROXIES.map(p => p.id)); state.expSortCol = 'sev'; }
        else if (pr === 'pcc') { state.year = 2025; state.selectedProxies = new Set(['pcc']); state.expSortCol = 'tmr25'; }
        else if (pr === 'shock') { state.year = 2025; state.selectedProxies = new Set(['shock']); state.expSortCol = 'shockScore'; }
        else if (pr === 'dec') { state.year = 2025; state.selectedProxies = new Set(['dec']); state.expSortCol = 'sev'; }
        else if (pr === 'recidiva') { state.selectedProxies = new Set(['rec']); state.expSortCol = 'recAny'; }
        else if (pr === 'l1') { state.selectedProxies = new Set(['l1']); state.expSortCol = 'l1'; }
        else if (pr === 'l4') { state.selectedProxies = new Set(['l4']); state.expSortCol = 'intPct'; }
        else if (pr === 'opacity') { state.selectedProxies = new Set(['op']); state.expSortCol = 'nacPct'; }
        else if (pr === 'all3zero') { state.selectedProxies = new Set(['op']); state.expVerdict = 'all3zero'; state.expSortCol = 'nacPct'; }
        else if (pr === 'anac_rf') { state.year = 2025; state.selectedProxies = new Set(['anac_rf']); state.expSortCol = 'sev'; }
        else if (pr === 'osl') { state.year = 2025; state.selectedProxies = new Set(['osl']); state.expSortCol = 'sev'; }
        else if (pr === 'anac') { state.year = 2025; state.selectedProxies = new Set(['anac']); state.expSortCol = 'anacAnomImp'; }
        else if (pr === 'contenziosi') { state.selectedProxies = new Set(['cont']); state.expMinPop = 10000; state.expSortCol = 'cont25'; }
        else if (pr === 'sommersi') { state.selectedProxies = new Set(PROXIES.map(p => p.id)); state.expVerdict = 'sommerso'; state.expSortCol = 'sev'; }
        else if (pr === 'confermati') { state.selectedProxies = new Set(PROXIES.map(p => p.id)); state.expVerdict = 'confermato'; state.expSortCol = 'sev'; }
        state.expSortDir = 'desc';
        document.getElementById('exp-search').value = '';
        document.getElementById('exp-fascia').value = '';
        document.getElementById('exp-verdict').value = state.expVerdict;
        document.getElementById('exp-min-pop').value = state.expMinPop || '';
        refreshAll();
      };
    });

    // Comparison autocomplete & presets
    const cmpSearch = document.getElementById('cmp-add-search');
    const cmpDrop = document.getElementById('cmp-add-dropdown');
    cmpSearch.addEventListener('input', () => {
      const q = normTxt(cmpSearch.value.trim());
      if (q.length < 2) { cmpDrop.classList.remove('open'); return; }
      const scored = [];
      for (const m of COMUNI) {
        const rank = comuneMatchRank(m, q);
        if (rank < 99) scored.push({ m, rank });
      }
      scored.sort((a, b) => a.rank - b.rank || (a.rank <= 3 ? b.m.pop - a.m.pop : 0));
      const hits = scored.slice(0, 12).map(x => x.m);
      cmpDrop.innerHTML = hits.length
        ? hits.map(m => `<div class="search-item" data-id="${m.id}"><div><strong>${escHtml(m.ente)} (${escHtml(m.sigla || m.prov)})</strong><br/><span>${escHtml(m.reg)} · ${fmtInt(m.pop)} ab.</span></div><span class="badge b-slate">${isCompared(m.id) ? 'Già nel confronto' : '+ Aggiungi'}</span></div>`).join('')
        : '<div class="search-item"><span>Nessun comune trovato</span></div>';
      cmpDrop.querySelectorAll('.search-item[data-id]').forEach(el => {
        el.onclick = () => {
          if (!isCompared(el.dataset.id)) toggleCompare(el.dataset.id);
          cmpDrop.classList.remove('open');
          cmpSearch.value = '';
        };
      });
      cmpDrop.classList.add('open');
    });
    document.addEventListener('click', (e) => { if (!e.target.closest('.cmp-search-wrap')) cmpDrop.classList.remove('open'); });

    function findIdsByNames(names) {
      return names.map(nm => {
        const target = normTxt(nm);
        const exact = COMUNI.find(m => normTxt(m.ente) === target) || COMUNI.find(m => normTxt(m.ente).startsWith(target));
        return exact ? exact.id : null;
      }).filter(Boolean);
    }
    document.querySelectorAll('[data-cmp-preset]').forEach(btn => {
      btn.onclick = () => {
        const k = btn.dataset.cmpPreset;
        const map = {
          sicilia_cap: ['PALERMO', 'CATANIA', 'AGRIGENTO', 'SIRACUSA'],
          top_pcc: ['MAZARA DEL VALLO', 'NOTO', 'MODICA', 'CAPACCIO PAESTUM'],
          grandi: ['ROMA CAPITALE', 'MILANO', 'NAPOLI', 'TORINO'],
          lazio_nord: ['PRIVERNO', 'PALOMBARA SABINA', 'CIVITA CASTELLANA', 'JENNE']
        };
        state.compareIds = findIdsByNames(map[k] || []);
        saveLocalJson('obc_compare_v1', state.compareIds);
        renderWorkspace();
      };
    });
    const _bCmpDocx = document.getElementById('btn-cmp-docx');
    if (_bCmpDocx) _bCmpDocx.onclick = exportComparisonDocx;
    const _bCmpPdf = document.getElementById('btn-cmp-pdf');
    if (_bCmpPdf) _bCmpPdf.onclick = exportComparisonPdf;
    document.getElementById('btn-cmp-clear').onclick = () => {
      state.compareIds = [];
      saveLocalJson('obc_compare_v1', []);
      renderWorkspace();
    };
    const _bWlDocx = document.getElementById('btn-wl-docx');
    if (_bWlDocx) _bWlDocx.onclick = exportWatchlistDocx;
    const _bWlPdf = document.getElementById('btn-wl-pdf');
    if (_bWlPdf) _bWlPdf.onclick = exportWatchlistPdf;
    document.getElementById('btn-wl-export-json').onclick = () => {
      const title = (document.getElementById('wl-dossier-title')?.value || 'Dossier Indagine Bilanci Comunali').trim();
      const payload = {
        app: 'OsservatorioSpesaPubblicaItalia',
        version: 1,
        exportedAt: new Date().toISOString(),
        title,
        watchlist: state.watchlist,
        compareIds: state.compareIds
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${title.replace(/[^a-zA-Z0-9]+/g, '_').slice(0, 40)}_Watchlist.json`;
      a.click();
      showToast(`Watchlist esportata in .JSON (${Object.keys(state.watchlist).length} comuni, ${state.compareIds.length} in confronto)!`);
    };
    document.getElementById('btn-wl-import-json').onclick = () => {
      document.getElementById('wl-import-file').click();
    };
    document.getElementById('wl-import-file').onchange = (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const obj = JSON.parse(String(reader.result || '{}'));
          if (!obj || (typeof obj.watchlist !== 'object' && !Array.isArray(obj.compareIds))) {
            throw new Error('Formato non valido');
          }
          const validIdSet = new Set(COMUNI.map(m => m.id));
          if (obj.watchlist && typeof obj.watchlist === 'object') {
            const cleanWl = {};
            for (const [k, v] of Object.entries(obj.watchlist)) {
              if (validIdSet.has(k)) cleanWl[k] = { note: String(v?.note || ''), addedAt: v?.addedAt || Date.now() };
            }
            state.watchlist = { ...state.watchlist, ...cleanWl };
            saveLocalJson('obc_watchlist_v1', state.watchlist);
          }
          if (Array.isArray(obj.compareIds)) {
            const cleanCmp = obj.compareIds.filter(id => validIdSet.has(id)).slice(0, 4);
            if (cleanCmp.length) {
              state.compareIds = cleanCmp;
              saveLocalJson('obc_compare_v1', state.compareIds);
            }
          }
          if (obj.title && document.getElementById('wl-dossier-title')) {
            document.getElementById('wl-dossier-title').value = String(obj.title);
          }
          renderWorkspace();
          showToast(`Importati ${Object.keys(state.watchlist).length} comuni nella Watchlist!`);
        } catch (err) {
          showToast('File JSON non valido o danneggiato.');
        }
        e.target.value = '';
      };
      reader.readAsText(file, 'utf-8');
    };
    document.getElementById('btn-wl-clear').onclick = () => {
      state.watchlist = {};
      saveLocalJson('obc_watchlist_v1', {});
      renderWorkspace();
      showToast('Watchlist svuotata');
    };

    document.querySelectorAll('#dossier-filter-ctrl .seg-btn').forEach(b => {
      b.onclick = () => {
        state.dossierCat = b.dataset.cat;
        document.querySelectorAll('#dossier-filter-ctrl .seg-btn').forEach(x => x.classList.toggle('active', x === b));
        renderDossiers();
      };
    });

    document.getElementById('dr-close').onclick = closeDrawer;
    document.getElementById('drawer-backdrop').onclick = (e) => { if (e.target.id === 'drawer-backdrop') closeDrawer(); };
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDrawer(); });
    document.getElementById('dr-btn-star').onclick = () => { if (state.currentDrawerMuni) toggleWatchlist(state.currentDrawerMuni.id); };
    document.getElementById('dr-btn-cmp').onclick = () => { if (state.currentDrawerMuni) toggleCompare(state.currentDrawerMuni.id); };
    document.getElementById('dr-btn-docx').onclick = () => {
      if (!state.currentDrawerMuni) return;
      const m = state.currentDrawerMuni;
      const pccSummary = m.pcc ? {
        tempi: m.tmr25 != null ? `TMR ${m.tmr25 >= 0 ? '+' : ''}${m.tmr25.toFixed(1)} gg (TMP ${m.tmp25.toFixed(1)} gg)` : 'n/d',
        tempiDet: `Pagato ${m.pagPct25 != null ? m.pagPct25.toFixed(1) + '%' : 'n/d'} | 2024: ${m.tmr24 != null ? (m.tmr24 >= 0 ? '+' : '') + m.tmr24.toFixed(0) + ' gg' : 'n/d'}`,
        debito: m.deb25 != null ? `${fmtEur(m.deb25)} (€ ${(m.deb25 / Math.max(m.pop, 1)).toFixed(0)}/ab.)` : 'n/d',
        debitoDet: `Al 31/12/2024: ${m.deb24 != null ? fmtEur(m.deb24) : 'n/d'} (${m.debNote === 2 ? 'calcolato PCC' : 'comunicato ente'})`
      } : null;
      window.DocxExport.downloadMunicipalityCard(
        {
          ...m,
          istat: m.ist,
          leanTheorems: m.lean,
          historyRows: buildHistoryRows(m).filter(r => r.has),
          pccSummary,
          spendRows: buildSpendRowsForExport(m),
          revRows: buildRevRowsForExport(m),
          autonText: `Autonomia finanziaria: ${m.autonPct.toFixed(1)}%`,
          decSummary: buildDecSummary(m),
          shockText: m.shockText || '',
          userNote: state.watchlist[m.id]?.note || ''
        },
        { dateStr: new Date().toLocaleDateString('it-IT') }
      );
      showToast(`Scheda Word (.docx) completa di ${m.ente} scaricata!`);
    };
    document.getElementById('dr-btn-pdf').onclick = () => {
      if (state.currentDrawerMuni) exportMunicipalityPdf(state.currentDrawerMuni);
    };

    const _bExDocx = document.getElementById('btn-export-docx');
    if (_bExDocx) _bExDocx.onclick = exportCurrentDocx;
    const _bExPdf = document.getElementById('btn-export-pdf');
    if (_bExPdf) _bExPdf.onclick = exportCurrentPdf;
    const _bExpDocx = document.getElementById('btn-exp-docx');
    if (_bExpDocx) _bExpDocx.onclick = exportCurrentDocx;
    const _bExpPdf = document.getElementById('btn-exp-pdf');
    if (_bExpPdf) _bExpPdf.onclick = exportCurrentPdf;
    const _bExpCsv = document.getElementById('btn-exp-csv');
    if (_bExpCsv) _bExpCsv.onclick = exportCurrentCsv;

    // Quick-Start 30-second orientation banner toggle & step jumps
    const qsEl = document.getElementById('quickstart-banner');
    if (qsEl && loadLocalJson('obc_qs_hidden_v1', false)) {
      qsEl.style.display = 'none';
    }
    const toggleQs = (forceShow) => {
      if (!qsEl) return;
      const show = forceShow !== undefined ? forceShow : (qsEl.style.display === 'none');
      qsEl.style.display = show ? '' : 'none';
      saveLocalJson('obc_qs_hidden_v1', !show);
    };
    const btnTQs = document.getElementById('btn-toggle-qs');
    const btnCQs = document.getElementById('btn-close-qs');
    const btnQsTut = document.getElementById('btn-qs-tutorials');
    if (btnTQs) btnTQs.onclick = () => toggleQs();
    if (btnCQs) btnCQs.onclick = () => toggleQs(false);
    if (btnQsTut) btnQsTut.onclick = () => switchTab('tutorials');

    // ANAC Radar 4-macro-group visibility helper
    const ANAC_SV_TO_MGRP = {
      entities: 'core', splits: 'core', sectors: 'core', suppliers: 'core', cases: 'core',
      econ: 'forensic', network: 'forensic', rigging: 'forensic', forensics: 'forensic',
      pnrr: 'eu', eurna: 'eu',
      sanita: 'pa', concessioni: 'pa', patrimonio: 'pa', municipi: 'pa', politica: 'pa', partecipate: 'pa', macro: 'pa'
    };
    window.syncAnacMacroGroup = function syncAnacMacroGroup(forcedGrp) {
      const grp = forcedGrp || ANAC_SV_TO_MGRP[state.anacSubView] || 'core';
      state.anacMacroGrp = grp;
      document.querySelectorAll('#anac-macro-bar .preset-chip').forEach(b => {
        b.classList.toggle('active', b.dataset.amgrp === grp);
      });
      document.querySelectorAll('#anac-subview-ctrl .seg-btn').forEach(btn => {
        const show = (grp === 'all') || (btn.dataset.mgrp === grp);
        btn.style.display = show ? '' : 'none';
        btn.classList.toggle('active', btn.dataset.sv === state.anacSubView);
      });
    };
    document.querySelectorAll('#anac-macro-bar .preset-chip').forEach(chip => {
      chip.onclick = () => {
        const grp = chip.dataset.amgrp;
        if (grp !== 'all' && ANAC_SV_TO_MGRP[state.anacSubView] !== grp) {
          const firstBtn = document.querySelector(`#anac-subview-ctrl .seg-btn[data-mgrp="${grp}"]`);
          if (firstBtn) {
            state.anacSubView = firstBtn.dataset.sv;
            state.anacPage = 1;
          }
        }
        window.syncAnacMacroGroup(grp);
        renderAppaltiTab();
      };
    });
    window.syncAnacMacroGroup('core');

    document.querySelectorAll('.qs-step[data-jump]').forEach(el => {
      el.onclick = () => {
        const targetTab = el.dataset.jump;
        if (el.dataset.jumpEsv) {
          state.expSubView = el.dataset.jumpEsv;
          document.querySelectorAll('#exp-subview-ctrl .seg-btn').forEach(x => x.classList.toggle('active', x.dataset.esv === state.expSubView));
        }
        if (el.dataset.jumpSv) {
          state.anacSubView = el.dataset.jumpSv;
          state.anacPage = 1;
          window.syncAnacMacroGroup();
        }
        switchTab(targetTab);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      };
    });

    // Radar Appalti (ANAC) tab events + clickable 6 Red Flag cards
    document.querySelectorAll('#rf-legend-grid .rf-card-mini').forEach(card => {
      card.onclick = () => {
        const pick = card.dataset.rfPick;
        state.anacSubView = 'entities';
        state.anacRfFilter = (state.anacRfFilter === pick) ? '' : pick;
        state.anacPage = 1;
        document.getElementById('anac-rf').value = state.anacRfFilter;
        window.syncAnacMacroGroup('core');
        renderAppaltiTab();
      };
    });
    document.querySelectorAll('#anac-subview-ctrl .seg-btn').forEach(b => {
      b.onclick = () => {
        state.anacSubView = b.dataset.sv;
        state.anacPage = 1;
        if (state.anacMacroGrp !== 'all') window.syncAnacMacroGroup();
        else document.querySelectorAll('#anac-subview-ctrl .seg-btn').forEach(x => x.classList.toggle('active', x === b));
        renderAppaltiTab();
      };
    });
    document.getElementById('anac-search').oninput = (e) => { state.anacSearch = e.target.value; state.anacPage = 1; renderAppaltiTab(); };
    // Hierarchical Taxonomy + Specific Entities picker events
    const taxBtn = document.getElementById('anac-tax-btn');
    const taxPanel = document.getElementById('anac-tax-panel');
    if (taxBtn && taxPanel) {
      taxBtn.onclick = (e) => {
        e.stopPropagation();
        taxPanel.classList.toggle('open');
        if (taxPanel.classList.contains('open')) renderAnacTaxonomyUI();
      };
      document.getElementById('tax-close-btn').onclick = () => taxPanel.classList.remove('open');
      document.getElementById('tax-expand-all').onclick = () => {
        ANAC_TAXONOMY.forEach(g => state.anacTaxExpanded.add(g.id));
        renderAnacTaxonomyUI();
      };
      document.getElementById('tax-collapse-all').onclick = () => {
        state.anacTaxExpanded.clear();
        renderAnacTaxonomyUI();
      };
      document.getElementById('tax-clear-all').onclick = () => {
        state.anacSubtypes.clear();
        state.anacSelectedCfs.clear();
        state.anacTaxEntSearch = '';
        const es = document.getElementById('tax-ent-search');
        if (es) es.value = '';
        state.anacPage = 1;
        renderAppaltiTab();
      };
      const entSearch = document.getElementById('tax-ent-search');
      if (entSearch) {
        entSearch.oninput = (e) => { state.anacTaxEntSearch = e.target.value; renderAnacTaxonomyUI(); };
      }
      document.addEventListener('click', (e) => {
        if (!e.target.closest('#anac-f-type-wrap')) taxPanel.classList.remove('open');
      });
    }
    document.getElementById('anac-reg').onchange = (e) => { state.anacReg = e.target.value; state.anacPage = 1; renderAppaltiTab(); };
    document.getElementById('anac-rf').onchange = (e) => { state.anacRfFilter = e.target.value; state.anacPage = 1; renderAppaltiTab(); };
    const spSel = document.getElementById('anac-split-tier');
    if (spSel) spSel.onchange = (e) => { state.anacSplitTier = e.target.value; state.anacPage = 1; renderAppaltiTab(); };
    // ANAC Year Range picker (From -> To + quick presets)
    const yrFromSel = document.getElementById('anac-yr-from');
    const yrToSel = document.getElementById('anac-yr-to');
    function syncAnacRangeUI() {
      if (yrFromSel) yrFromSel.value = String(state.anacYrFrom);
      if (yrToSel) yrToSel.value = String(state.anacYrTo);
      const curKey = `${state.anacYrFrom}-${state.anacYrTo}`;
      document.querySelectorAll('#anac-range-bar .preset-chip[data-yr-preset]').forEach(b => {
        b.classList.toggle('active', b.dataset.yrPreset === curKey);
      });
    }
    if (yrFromSel && yrToSel) {
      yrFromSel.onchange = () => {
        state.anacYrFrom = Number(yrFromSel.value);
        if (state.anacYrFrom > state.anacYrTo) state.anacYrTo = state.anacYrFrom;
        state.anacPage = 1; syncAnacRangeUI(); renderAppaltiTab();
      };
      yrToSel.onchange = () => {
        state.anacYrTo = Number(yrToSel.value);
        if (state.anacYrTo < state.anacYrFrom) state.anacYrFrom = state.anacYrTo;
        state.anacPage = 1; syncAnacRangeUI(); renderAppaltiTab();
      };
      document.querySelectorAll('#anac-range-bar .preset-chip[data-yr-preset]').forEach(b => {
        b.onclick = () => {
          const [a, z] = b.dataset.yrPreset.split('-').map(Number);
          state.anacYrFrom = a; state.anacYrTo = z;
          state.anacPage = 1; syncAnacRangeUI(); renderAppaltiTab();
        };
      });
    }
    const _bAnDocx = document.getElementById('btn-anac-docx');
    if (_bAnDocx) _bAnDocx.onclick = exportAnacDocx;
    const _bAnPdf = document.getElementById('btn-anac-pdf');
    if (_bAnPdf) _bAnPdf.onclick = exportAnacPdf;

    // Editorial visuals controls & 2x Retina PNG download wiring
    const btnMapPng = document.getElementById('btn-dl-map-png');
    if (btnMapPng) btnMapPng.onclick = downloadMapPng;
    const ovPccSel = document.getElementById('ov-pcc-mode');
    if (ovPccSel) ovPccSel.onchange = () => renderOverviewVisuals();
    const anacYrSel = document.getElementById('anac-yr-metric');
    if (anacYrSel) anacYrSel.onchange = () => renderAnacVisuals(state.anacSubView === 'sectors' ? [] : getFilteredAnacData());
    const expDistSel = document.getElementById('exp-dist-mode');
    if (expDistSel) expDistSel.onchange = () => renderExplorerVisuals(getSortedExplorerRows());
    const expTopSel = document.getElementById('exp-top-metric');
    if (expTopSel) expTopSel.onchange = () => renderExplorerVisuals(getSortedExplorerRows());

    document.addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-dl-chart], #btn-dl-dr-hist, #btn-dl-dr-spend, #btn-dl-cmp-spend, #btn-dl-cmp-hist');
      if (!btn) return;
      const key = btn.dataset.dlChart || btn.id;
      const scope = state.geoProvince ? `Provincia di ${state.geoProvince}` : (state.geoRegion || 'Tutta Italia');
      const rng = anacRangeLabel();
      if (key === 'region') {
        downloadEditorialPng(document.getElementById('region-chart'), {
          kicker: `BILANCI COMUNALI SIOPE · ANNO ${state.year === 2026 ? '2026*' : state.year}`,
          title: 'Incidenza regionale dei comuni con proxy attivi',
          subtitle: `${state.selectedProxies.size} proxy selezionati · Percentuale di comuni segnalati per regione`,
          source: 'Fonte: Banca d\'Italia SIOPE · MEF-RGS PCC · ANAC BDNCP',
          filename: `Osservatorio_Incidenza_Regionale_${state.year}`
        });
      } else if (key === 'ovTrend') {
        downloadEditorialPng(document.getElementById('ov-trend-chart'), {
          kicker: 'SERIE STORICA 2017–2026* · BANCA D\'ITALIA SIOPE',
          title: document.getElementById('ov-trend-title')?.textContent || 'Trend pluriennale bilanci comunali',
          subtitle: document.getElementById('ov-trend-sub')?.textContent || scope,
          source: 'Fonte: Banca d\'Italia SIOPE (2017–2025 chiusi, 2026* in corso)',
          filename: `Osservatorio_Trend_Comuni_${scope.replace(/\s+/g, '_')}`
        });
      } else if (key === 'ovPcc') {
        downloadEditorialPng(document.getElementById('ov-pcc-chart'), {
          kicker: 'PIATTAFORMA CREDITI COMMERCIALI · MEF-RGS',
          title: document.getElementById('ov-pcc-title')?.textContent || 'Debito scaduto ai fornitori PCC',
          subtitle: document.getElementById('ov-pcc-sub')?.textContent || scope,
          source: 'Fonte: MEF-RGS Piattaforma Crediti Commerciali (PCC)',
          filename: `Osservatorio_Debiti_PCC_${scope.replace(/\s+/g, '_')}_${state.year}`
        });
      } else if (key === 'anacYr') {
        downloadEditorialPng(document.getElementById('anac-yr-chart'), {
          kicker: `RADAR APPALTI ITALIA · ANAC BDNCP (${rng})`,
          title: document.getElementById('anac-yr-title')?.textContent || 'Volume appalti & diretti ripetuti (RF1)',
          subtitle: `Serie storica 2019–2026 (5,44M CIG ≥ € 5k) · Periodo evidenziato: ${rng}`,
          source: 'Fonte: ANAC BDNCP Open Data (2019–2026, esclusi Accordi Quadro da RF1 e % senza gara)',
          filename: `Osservatorio_Trend_Appalti_${rng}`
        });
      } else if (key === 'anacBubble') {
        downloadEditorialPng(document.getElementById('anac-bubble-chart'), {
          kicker: `MAPPA DI RISCHIO · 12 SETTORI CIVICI (${rng})`,
          title: 'Senza gara vs Offerente unico nei 12 settori pubblici',
          subtitle: document.getElementById('anac-bubble-sub')?.textContent || `Periodo ${rng}`,
          source: 'Fonte: ANAC BDNCP Open Data (CPV europeo + oggetto pulito)',
          filename: `Osservatorio_Mappa_Rischio_Settori_${rng}`
        });
      } else if (key === 'anacTop') {
        downloadEditorialPng(document.getElementById('anac-top-chart'), {
          kicker: `RADAR APPALTI ITALIA · ${rng}`,
          title: document.getElementById('anac-top-title')?.textContent || 'Top 10 selezione corrente',
          subtitle: document.getElementById('anac-top-sub')?.textContent || '',
          source: 'Fonte: ANAC BDNCP Open Data · MEF-RGS PCC · Banca d\'Italia SIOPE',
          filename: `Osservatorio_Top10_${state.anacSubView}_${rng}`
        });
      } else if (key === 'econBunch') {
        downloadEditorialPng(document.getElementById('econ-bunch-chart'), {
          kicker: 'ANALISI ECONOMETRICA · EFFETTO SOGLIA (BUNCHING)',
          title: document.getElementById('econ-bunch-title')?.textContent || 'Effetto Soglia (Bunching)',
          subtitle: document.getElementById('econ-bunch-sub')?.textContent || '',
          source: 'Fonte: ANAC BDNCP Open Data (2019–2026, CC BY 4.0 · esclusi Accordi Quadro)',
          filename: `Osservatorio_Bunching_${state.anacEconRegime}_${(state.anacReg || 'Italia').replace(/\s+/g, '_')}`
        });
      } else if (key === 'econBunchReg') {
        downloadEditorialPng(document.getElementById('econ-bunch-reg-chart'), {
          kicker: 'ANALISI ECONOMETRICA · CONFRONTO REGIONALE BUNCHING',
          title: document.getElementById('econ-bunch-reg-title')?.textContent || 'Indice di Bunching per Regione',
          subtitle: document.getElementById('econ-bunch-reg-sub')?.textContent || '',
          source: 'Fonte: ANAC BDNCP Open Data (2019–2026, CC BY 4.0)',
          filename: `Osservatorio_Bunching_Regioni_${state.anacEconRegime}`
        });
      } else if (key === 'econOver') {
        downloadEditorialPng(document.getElementById('econ-over-chart'), {
          kicker: 'ESECUZIONE CONTRATTI ANAC · RITARDI & SFORAMENTI SAL',
          title: document.getElementById('econ-over-title')?.textContent || 'Ritardi e sforamenti costi',
          subtitle: document.getElementById('econ-over-sub')?.textContent || '',
          source: 'Fonte: ANAC BDNCP (Avvio/Fine Contratto, SAL, Collaudo, Sospensioni — CC BY 4.0)',
          filename: `Osservatorio_Ritardi_Sforamenti_${state.anacEconOverMode}`
        });
      } else if (key === 'netGraph') {
        downloadEditorialPng(document.getElementById('net-canvas'), {
          kicker: 'NETWORK ANALYSIS · GRAFO RELAZIONALE ENTI ↔ IMPRESE (P.IVA)',
          title: document.getElementById('net-graph-title')?.textContent || 'Grafo Relazionale Enti ↔ Imprese',
          subtitle: document.getElementById('net-graph-sub')?.textContent || '',
          source: 'Fonte: ANAC BDNCP Open Data (2019–2026, CC BY 4.0 · solo persone giuridiche P.IVA)',
          filename: `Osservatorio_Grafo_Relazioni_${(state.netFocusCf || 'Italia').replace(/\s+/g, '_')}`
        });
      } else if (key === 'peerDist') {
        downloadEditorialPng(document.getElementById('peer-dist-chart'), {
          kicker: 'MOTORE "GEMELLI STATISTICI" · Z-SCORE ROBUSTO (MAD)',
          title: document.getElementById('peer-dist-title')?.textContent || 'Comuni outlier rispetto ai Gemelli Statistici',
          subtitle: document.getElementById('peer-dist-sub')?.textContent || '',
          source: 'Fonte: Banca d\'Italia SIOPE · MEF-RGS PCC (15 cluster omogenei Macro-Area × Popolazione)',
          filename: `Osservatorio_Gemelli_Statistici_${scope.replace(/\s+/g, '_')}`
        });
      } else if (key === 'elecCycle') {
        downloadEditorialPng(document.getElementById('elec-cycle-chart'), {
          kicker: 'ECONOMETRIA POLITICA · VIMINALE DAIT + SIOPE 2017–2025',
          title: document.getElementById('elec-cycle-title')?.textContent || 'Ciclo elettorale della spesa comunale',
          subtitle: document.getElementById('elec-cycle-sub')?.textContent || '',
          source: 'Fonte: Ministero dell\'Interno DAIT (7.770 comuni) · Banca d\'Italia SIOPE 2017–2025',
          filename: 'Osservatorio_Ciclo_Elettorale_Spesa'
        });
      } else if (key === 'pnrrChart') {
        downloadEditorialPng(document.getElementById('pnrr-main-chart'), {
          kicker: 'MONITORAGGIO PNRR / PNC · ANAC BDNCP 2021–2026',
          title: document.getElementById('pnrr-chart-title')?.textContent || 'Avanzamento Appalti PNRR/PNC',
          subtitle: document.getElementById('pnrr-chart-sub')?.textContent || '',
          source: 'Fonte: ANAC BDNCP Open Data (CIG PNRR/PNC, Avvio/Fine/SAL — CC BY 4.0)',
          filename: `Osservatorio_PNRR_${state.anacPnrrMode}`
        });
      } else if (key === 'subChart') {
        downloadEditorialPng(document.getElementById('sub-main-chart'), {
          kicker: 'ARCHIVIO SUBAPPALTI ANAC BDNCP · 2019–2026',
          title: document.getElementById('sub-chart-title')?.textContent || 'Subappalti autorizzati ANAC',
          subtitle: document.getElementById('sub-chart-sub')?.textContent || '',
          source: 'Fonte: ANAC BDNCP Open Data (Archivio Subappalti — CC BY 4.0)',
          filename: `Osservatorio_Subappalti_${state.anacSubMode}`
        });
      } else if (key === 'rigRegChart') {
        downloadEditorialPng(document.getElementById('rig-reg-chart'), {
          kicker: 'SCREEN CONCORRENZA OCSE / AGCM · ANAC PARTECIPANTI',
          title: document.getElementById('rig-chart1-title')?.textContent || 'Segnali di co-partecipazione e rotazione',
          subtitle: document.getElementById('rig-chart1-sub')?.textContent || '',
          source: 'Fonte: ANAC BDNCP Open Data (Partecipanti, Aggiudicatari, CIG 2019–2026 — CC BY 4.0)',
          filename: `Osservatorio_Concorrenza_${state.anacRigChart1Mode}`
        });
      } else if (key === 'rigScatterChart') {
        downloadEditorialPng(document.getElementById('rig-scatter-chart'), {
          kicker: 'ANALISI STATISTICA OFFERENTI · SOLO PERSONE GIURIDICHE (P.IVA)',
          title: document.getElementById('rig-chart2-title')?.textContent || 'Tasso di vittoria reale vs atteso 1/k',
          subtitle: document.getElementById('rig-chart2-sub')?.textContent || '',
          source: 'Fonte: ANAC BDNCP Open Data (Partecipanti & Aggiudicatari 2019–2026 — CC BY 4.0)',
          filename: `Osservatorio_Offerenti_${state.anacRigChart2Mode}`
        });
      } else if (key === 'partRegChart') {
        downloadEditorialPng(document.getElementById('part-reg-chart'), {
          kicker: 'GALASSIA PARTECIPATE · MEF TESORO 2023 (TUSP D.LGS. 175/2016)',
          title: document.getElementById('part-c1-title')?.textContent || 'Società partecipate con segnali TUSP per Regione',
          subtitle: document.getElementById('part-c1-sub')?.textContent || '',
          source: 'Fonte: MEF Dipartimento dell\'Economia — Open Data Partecipazioni PA 2023',
          filename: `Osservatorio_Partecipate_${state.anacPartC1Mode}`
        });
      } else if (key === 'partAtecoChart') {
        downloadEditorialPng(document.getElementById('part-ateco-chart'), {
          kicker: 'GALASSIA PARTECIPATE · SETTORI ATECO & ENTI SOCI',
          title: document.getElementById('part-c2-title')?.textContent || 'Settori ATECO delle società partecipate',
          subtitle: document.getElementById('part-c2-sub')?.textContent || '',
          source: 'Fonte: MEF Dipartimento dell\'Economia — Open Data Partecipazioni PA 2023',
          filename: `Osservatorio_Partecipate_${state.anacPartC2Mode}`
        });
      } else if (key === 'forBenfChart') {
        downloadEditorialPng(document.getElementById('for-benf-chart'), {
          kicker: 'AUDIT FORENSE · LEGGE DI BENFORD & SOGLIA CHIRURGICA',
          title: document.getElementById('for-c1-title')?.textContent || 'Test di Benford sugli appalti ANAC',
          subtitle: document.getElementById('for-c1-sub')?.textContent || '',
          source: 'Fonte: ANAC BDNCP Open Data 2019–2026 (93 archivi CIG — CC BY 4.0)',
          filename: `Osservatorio_Benford_${state.anacForC1Mode}`
        });
      } else if (key === 'forSurgChart') {
        downloadEditorialPng(document.getElementById('for-surg-chart'), {
          kicker: 'AUDIT FORENSE · ISTOGRAMMA € 1.000 (€ 130k – € 155k)',
          title: document.getElementById('for-c2-title')?.textContent || 'Muro Chirurgico Affidamenti Diretti',
          subtitle: document.getElementById('for-c2-sub')?.textContent || '',
          source: 'Fonte: ANAC BDNCP Open Data 2019–2026 (Affidamenti Diretti puri — CC BY 4.0)',
          filename: `Osservatorio_Soglia_Chirurgica_${state.anacForC2Mode}`
        });
      } else if (key === 'euRegChart') {
        downloadEditorialPng(document.getElementById('eu-reg-chart'), {
          kicker: 'OPENCOESIONE 2014–2027 · CAPACITÀ DI SPESA FONDI UE',
          title: document.getElementById('eu-c1-title')?.textContent || 'Fondi UE per Regione',
          subtitle: document.getElementById('eu-c1-sub')?.textContent || '',
          source: 'Fonte: OpenCoesione (Dip. Politiche di Coesione — CC BY 4.0)',
          filename: `Osservatorio_FondiUE_${state.anacEuC1Mode}`
        });
      } else if (key === 'euThemeChart') {
        downloadEditorialPng(document.getElementById('eu-theme-chart'), {
          kicker: 'OPENCOESIONE & ANAC · TEMI UE E DOPPIO FLUSSO PUBBLICO',
          title: document.getElementById('eu-c2-title')?.textContent || 'Fondi UE per Tema / Doppio Flusso',
          subtitle: document.getElementById('eu-c2-sub')?.textContent || '',
          source: 'Fonte: OpenCoesione 2014–2027 + ANAC BDNCP (CC BY 4.0)',
          filename: `Osservatorio_FondiUE_${state.anacEuC2Mode}`
        });
      } else if (key === 'fiscalScatter') {
        downloadEditorialPng(document.getElementById('fiscal-scatter-chart'), {
          kicker: 'MEF FINANZE IRPEF 2024 + SIOPE 2025 + PCC',
          title: document.getElementById('fisc-scat-title')?.textContent || 'Pressione Fiscale Locale vs Criticità Spesa',
          subtitle: document.getElementById('fisc-scat-sub')?.textContent || '',
          source: 'Fonte: MEF Dipartimento Finanze (IRPEF 2024) · Banca d\'Italia SIOPE · MEF-RGS PCC',
          filename: 'Osservatorio_Tasse_vs_Efficienza_Scatter'
        });
      } else if (key === 'fiscalReg') {
        downloadEditorialPng(document.getElementById('fiscal-reg-chart'), {
          kicker: 'CONFRONTO REGIONALE · SFORZO FISCALE VS CRITICITÀ',
          title: document.getElementById('fisc-reg-title')?.textContent || 'Sforzo Fiscale Locale per Regione',
          subtitle: document.getElementById('fisc-reg-sub')?.textContent || '',
          source: 'Fonte: MEF Dipartimento Finanze (IRPEF 2024) · Banca d\'Italia SIOPE · MEF-RGS PCC',
          filename: 'Osservatorio_Tasse_vs_Efficienza_Regioni'
        });
      } else if (key === 'sanC1') {
        downloadEditorialPng(document.getElementById('san-c1-chart'), {
          kicker: 'MINISTERO DELLA SALUTE NSG-LEA 2024 + MOBILITÀ SANITARIA 2023',
          title: document.getElementById('san-c1-title')?.textContent || 'Qualità NSG-LEA 2024 & Mobilità Sanitaria',
          subtitle: document.getElementById('san-c1-sub')?.textContent || '',
          source: 'Fonte: Ministero della Salute (NSG-LEA 2023–2024 & Mobilità 2023) · Banca d\'Italia SIOPE',
          filename: `Osservatorio_Sanita_LEA_${state.anacSanC1Mode}`
        });
      } else if (key === 'sanC2') {
        downloadEditorialPng(document.getElementById('san-c2-chart'), {
          kicker: 'BANCA D\'ITALIA SIOPE SANITÀ 2019–2025 · 204 ASL & OSPEDALI',
          title: document.getElementById('san-c2-title')?.textContent || 'SIOPE Sanità: Gettonisti, Risarcimenti & Privato Accreditato',
          subtitle: document.getElementById('san-c2-sub')?.textContent || '',
          source: 'Fonte: Banca d\'Italia SIOPE (2019–2025) · MEF-RGS PCC',
          filename: `Osservatorio_Sanita_SIOPE_${state.anacSanC2Mode}`
        });
      } else if (key === 'expDist') {
        downloadEditorialPng(document.getElementById('exp-dist-chart'), {
          kicker: `ESPLORATORE COMUNI · ANNO ${state.year === 2026 ? '2026*' : state.year}`,
          title: document.getElementById('exp-dist-title')?.textContent || 'Distribuzione comuni filtrati',
          subtitle: document.getElementById('exp-dist-sub')?.textContent || scope,
          source: 'Fonte: Banca d\'Italia SIOPE (2017–2026*) · MEF-RGS PCC · ANAC BDNCP',
          filename: `Osservatorio_Comuni_Distribuzione_${scope.replace(/\s+/g, '_')}_${state.year}`
        });
      } else if (key === 'expTop') {
        downloadEditorialPng(document.getElementById('exp-top-chart'), {
          kicker: `ESPLORATORE COMUNI · ANNO ${state.year === 2026 ? '2026*' : state.year}`,
          title: document.getElementById('exp-top-title')?.textContent || 'Top 10 comuni nella selezione',
          subtitle: document.getElementById('exp-top-sub')?.textContent || scope,
          source: 'Fonte: Banca d\'Italia SIOPE (2017–2026*) · MEF-RGS PCC · ANAC BDNCP',
          filename: `Osservatorio_Comuni_Top10_${scope.replace(/\s+/g, '_')}_${state.year}`
        });
      } else if (key === 'btn-dl-dr-hist') {
        const m = state.currentDrawerMuni;
        downloadEditorialPng(document.getElementById('dr-hist-chart'), {
          kicker: 'SCHEDA COMUNE · SERIE STORICA 2017–2026*',
          title: m ? `${m.ente} (${m.sigla || m.prov}) — Andamento storico` : 'Andamento storico comune',
          subtitle: m ? `${m.reg} · ${fmtInt(m.pop)} abitanti · Metrica: ${state.drawerHistMetric}` : '',
          source: 'Fonte: Banca d\'Italia SIOPE (2017–2026*)',
          filename: `Osservatorio_Storico_${(m ? m.ente : 'Comune').replace(/\s+/g, '_')}`
        });
      } else if (key === 'btn-dl-dr-spend') {
        const m = state.currentDrawerMuni;
        downloadEditorialPng(document.getElementById('dr-spend-chart'), {
          kicker: 'SCHEDA COMUNE · BILANCIO SIOPE 2025',
          title: m ? `${m.ente} (${m.sigla || m.prov}) — Composizione bilancio 2025` : 'Composizione bilancio',
          subtitle: m ? `${m.reg} · ${fmtInt(m.pop)} abitanti · Confronto vs mediana nazionale e regionale` : '',
          source: 'Fonte: Banca d\'Italia SIOPE 2025',
          filename: `Osservatorio_Bilancio_${(m ? m.ente : 'Comune').replace(/\s+/g, '_')}`
        });
      } else if (key === 'btn-dl-cmp-spend') {
        downloadEditorialPng(document.getElementById('cmp-spend-chart'), {
          kicker: 'CONFRONTO AFFIANCATO COMUNI · SIOPE 2025',
          title: 'Scomposizione spesa pro-capite (€/abitante)',
          subtitle: 'Confronto tra i comuni selezionati nelle 9 categorie di spesa SIOPE 2025',
          source: 'Fonte: Banca d\'Italia SIOPE 2025',
          filename: 'Osservatorio_Confronto_Spesa_2025'
        });
      } else if (key === 'btn-dl-cmp-hist') {
        downloadEditorialPng(document.getElementById('cmp-hist-chart'), {
          kicker: 'CONFRONTO AFFIANCATO COMUNI · 2017–2026*',
          title: `Trend pluriennale a confronto (${state.cmpHistMetric})`,
          subtitle: 'Confronto serie storica SIOPE tra i comuni selezionati',
          source: 'Fonte: Banca d\'Italia SIOPE (2017–2026*)',
          filename: `Osservatorio_Confronto_Storico_${state.cmpHistMetric}`
        });
      }
    });

    initReportStudioEvents();
  }

  // =========================================================================
  // 12. Report Studio ("I tuoi Report") — Composable Custom Dossiers
  // =========================================================================
  const REPORT_STORE_KEY = 'osp_custom_reports_v1';
  const DEFAULT_REPORT_FOOTER = 'Nota metodologica: i dati provengono da fonti pubbliche ufficiali (Banca d\'Italia SIOPE 2017–2026*, MEF-RGS PCC, ANAC BDNCP 2019–2026, ISTAT, Corte dei Conti). Gli indicatori e i red flag segnalano anomalie statistiche di rischio e non costituiscono di per sé prova di illecito: ogni evidenza va riscontrata sugli atti amministrativi e sulle determine ufficiali dell\'ente.';
  let customReports = loadLocalJson(REPORT_STORE_KEY, []);
  if (!Array.isArray(customReports)) customReports = [];
  let activeReportId = customReports[0]?.id || '';
  let pendingReportPkg = null;

  function genRepId(prefix = 'rep') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function saveCustomReports() {
    try {
      localStorage.setItem(REPORT_STORE_KEY, JSON.stringify(customReports));
    } catch (err) {
      showToast('Spazio browser quasi pieno: esporta un backup .JSON o rimuovi qualche immagine dai report.');
      return false;
    }
    updateReportsBadge();
    return true;
  }

  function updateReportsBadge() {
    const badge = document.getElementById('reports-nav-badge');
    if (!badge) return;
    const totalBlocks = customReports.reduce((s, r) => s + (r.blocks?.length || 0), 0);
    badge.textContent = customReports.length ? `${customReports.length} · ${totalBlocks}` : '0';
  }

  let repToastTimer = null;
  function showReportToast(msg, repId) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.innerHTML = `${escHtml(msg)} <button type="button" class="toast-action-btn" id="toast-go-rep">Apri Report &rarr;</button>`;
    el.classList.add('show');
    const b = document.getElementById('toast-go-rep');
    if (b) {
      b.onclick = () => {
        if (repId) activeReportId = repId;
        el.classList.remove('show');
        switchTab('reports');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      };
    }
    clearTimeout(repToastTimer);
    repToastTimer = setTimeout(() => el.classList.remove('show'), 4800);
  }

  function createCustomReport(title) {
    const now = new Date();
    const rep = {
      id: genRepId('rep'),
      title: (title || '').trim() || `Report Indagine ${now.toLocaleDateString('it-IT')}`,
      subtitle: 'Dossier analitico personalizzato — Osservatorio Spesa Pubblica Italia',
      author: '',
      dateStr: now.toLocaleDateString('it-IT'),
      orientation: 'portrait',
      summary: '',
      footerNote: DEFAULT_REPORT_FOOTER,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
      blocks: []
    };
    customReports.unshift(rep);
    activeReportId = rep.id;
    saveCustomReports();
    return rep;
  }

  function getActiveReport() {
    if (!customReports.length) return null;
    let rep = customReports.find(r => r.id === activeReportId);
    if (!rep) {
      rep = customReports[0];
      activeReportId = rep.id;
    }
    return rep;
  }

  function getChartCaptureSpec(key) {
    const scope = state.geoProvince ? `Provincia di ${state.geoProvince}` : (state.geoRegion || 'Tutta Italia');
    const yr = state.year === 2026 ? '2026*' : String(state.year);
    const rng = anacRangeLabel();
    if (key === 'region') {
      return {
        canvas: document.getElementById('region-chart'),
        badge: 'Grafico · Comuni',
        kicker: `BILANCI COMUNALI SIOPE · ANNO ${yr}`,
        title: `Incidenza regionale dei comuni con proxy attivi (${yr})`,
        subtitle: `${state.selectedProxies.size} proxy selezionati · Ambito: ${scope}`,
        source: 'Banca d\'Italia SIOPE · MEF-RGS PCC · ANAC BDNCP'
      };
    }
    if (key === 'ovTrend') {
      return {
        canvas: document.getElementById('ov-trend-chart'),
        badge: 'Grafico · Serie Storica',
        kicker: 'SERIE STORICA 2017–2026* · BANCA D\'ITALIA SIOPE',
        title: document.getElementById('ov-trend-title')?.textContent || 'Andamento anticipazioni & opacità 2017–2026*',
        subtitle: document.getElementById('ov-trend-sub')?.textContent || scope,
        source: 'Banca d\'Italia SIOPE (2017–2026*)'
      };
    }
    if (key === 'ovPcc') {
      return {
        canvas: document.getElementById('ov-pcc-chart'),
        badge: 'Grafico · Debiti PCC',
        kicker: 'PIATTAFORMA CREDITI COMMERCIALI · MEF-RGS',
        title: document.getElementById('ov-pcc-title')?.textContent || 'Debito commerciale scaduto ai fornitori PCC',
        subtitle: document.getElementById('ov-pcc-sub')?.textContent || scope,
        source: 'MEF-RGS Piattaforma Crediti Commerciali (PCC)'
      };
    }
    if (key === 'expDist') {
      return {
        canvas: document.getElementById('exp-dist-chart'),
        badge: 'Grafico · Esploratore',
        kicker: `ESPLORATORE COMUNI · ANNO ${yr}`,
        title: document.getElementById('exp-dist-title')?.textContent || 'Distribuzione comuni filtrati',
        subtitle: document.getElementById('exp-dist-sub')?.textContent || scope,
        source: 'Banca d\'Italia SIOPE · MEF-RGS PCC · ANAC BDNCP'
      };
    }
    if (key === 'expTop') {
      return {
        canvas: document.getElementById('exp-top-chart'),
        badge: 'Grafico · Esploratore',
        kicker: `ESPLORATORE COMUNI · ANNO ${yr}`,
        title: document.getElementById('exp-top-title')?.textContent || 'Top 10 comuni nella selezione',
        subtitle: document.getElementById('exp-top-sub')?.textContent || scope,
        source: 'Banca d\'Italia SIOPE · MEF-RGS PCC · ANAC BDNCP'
      };
    }
    if (key === 'anacYr') {
      return {
        canvas: document.getElementById('anac-yr-chart'),
        badge: 'Grafico · Radar Appalti',
        kicker: `RADAR APPALTI ITALIA · ANAC BDNCP (${rng})`,
        title: document.getElementById('anac-yr-title')?.textContent || 'Volume appalti & diretti ripetuti (RF1)',
        subtitle: `Serie storica 2019–2026 · Periodo evidenziato: ${rng}` + (state.anacReg ? ` · Regione: ${state.anacReg}` : ''),
        source: 'ANAC BDNCP Open Data (2019–2026)'
      };
    }
    if (key === 'anacBubble') {
      return {
        canvas: document.getElementById('anac-bubble-chart'),
        badge: 'Grafico · 12 Settori',
        kicker: `MAPPA DI RISCHIO · 12 SETTORI CIVICI (${rng})`,
        title: `Senza gara vs Offerente unico nei 12 settori (${rng})`,
        subtitle: document.getElementById('anac-bubble-sub')?.textContent || `Periodo ${rng}`,
        source: 'ANAC BDNCP Open Data (CPV europeo + oggetto pulito)'
      };
    }
    if (key === 'anacTop') {
      return {
        canvas: document.getElementById('anac-top-chart'),
        badge: 'Grafico · Radar Appalti',
        kicker: `RADAR APPALTI ITALIA · ${rng}`,
        title: document.getElementById('anac-top-title')?.textContent || 'Top 10 nella selezione corrente',
        subtitle: document.getElementById('anac-top-sub')?.textContent || `Periodo ${rng}`,
        source: 'ANAC BDNCP Open Data · MEF-RGS PCC · SIOPE'
      };
    }
    if (key === 'econBunch') {
      return {
        canvas: document.getElementById('econ-bunch-chart'),
        badge: 'Econometria · Effetto Soglia',
        kicker: 'ANALISI ECONOMETRICA · EFFETTO SOGLIA (BUNCHING)',
        title: document.getElementById('econ-bunch-title')?.textContent || 'Effetto Soglia (Bunching)',
        subtitle: document.getElementById('econ-bunch-sub')?.textContent || '',
        source: 'ANAC BDNCP Open Data (2019–2026, CC BY 4.0)'
      };
    }
    if (key === 'econBunchReg') {
      return {
        canvas: document.getElementById('econ-bunch-reg-chart'),
        badge: 'Econometria · Regioni',
        kicker: 'ANALISI ECONOMETRICA · CONFRONTO REGIONALE',
        title: document.getElementById('econ-bunch-reg-title')?.textContent || 'Indice di Bunching per Regione',
        subtitle: document.getElementById('econ-bunch-reg-sub')?.textContent || '',
        source: 'ANAC BDNCP Open Data (2019–2026, CC BY 4.0)'
      };
    }
    if (key === 'econOver') {
      return {
        canvas: document.getElementById('econ-over-chart'),
        badge: 'Econometria · Ritardi & Costi',
        kicker: 'ESECUZIONE CONTRATTI ANAC · RITARDI & SFORAMENTI SAL',
        title: document.getElementById('econ-over-title')?.textContent || 'Ritardi e sforamenti costi SAL',
        subtitle: document.getElementById('econ-over-sub')?.textContent || '',
        source: 'ANAC BDNCP (Avvio/Fine Contratto, SAL, Collaudo, Sospensioni — CC BY 4.0)'
      };
    }
    if (key === 'netGraph') {
      return {
        canvas: document.getElementById('net-canvas'),
        badge: 'Network · Grafo Relazionale',
        kicker: 'NETWORK ANALYSIS · GRAFO RELAZIONALE ENTI ↔ IMPRESE',
        title: document.getElementById('net-graph-title')?.textContent || 'Grafo Relazionale Enti ↔ Imprese',
        subtitle: document.getElementById('net-graph-sub')?.textContent || '',
        source: 'ANAC BDNCP Open Data (2019–2026, CC BY 4.0 · solo persone giuridiche P.IVA)'
      };
    }
    if (key === 'peerDist') {
      return {
        canvas: document.getElementById('peer-dist-chart'),
        badge: 'Gemelli Statistici · Z-score',
        kicker: 'MOTORE "GEMELLI STATISTICI" · Z-SCORE ROBUSTO (MAD)',
        title: document.getElementById('peer-dist-title')?.textContent || 'Comuni outlier rispetto ai Gemelli Statistici',
        subtitle: document.getElementById('peer-dist-sub')?.textContent || '',
        source: 'Banca d\'Italia SIOPE · MEF-RGS PCC'
      };
    }
    if (key === 'elecCycle') {
      return {
        canvas: document.getElementById('elec-cycle-chart'),
        badge: 'Econometria · Ciclo Elettorale',
        kicker: 'ECONOMETRIA POLITICA · VIMINALE DAIT + SIOPE 2017–2025',
        title: document.getElementById('elec-cycle-title')?.textContent || 'Ciclo elettorale della spesa comunale',
        subtitle: document.getElementById('elec-cycle-sub')?.textContent || '',
        source: 'Ministero dell\'Interno DAIT · Banca d\'Italia SIOPE 2017–2025'
      };
    }
    if (key === 'pnrrChart') {
      return {
        canvas: document.getElementById('pnrr-main-chart'),
        badge: 'PNRR / PNC · Avanzamento',
        kicker: 'MONITORAGGIO PNRR / PNC · ANAC BDNCP 2021–2026',
        title: document.getElementById('pnrr-chart-title')?.textContent || 'Avanzamento Appalti PNRR/PNC',
        subtitle: document.getElementById('pnrr-chart-sub')?.textContent || '',
        source: 'ANAC BDNCP Open Data (CIG PNRR/PNC — CC BY 4.0)'
      };
    }
    if (key === 'subChart') {
      return {
        canvas: document.getElementById('sub-main-chart'),
        badge: 'Subappalti · ANAC BDNCP',
        kicker: 'ARCHIVIO SUBAPPALTI ANAC BDNCP · 2019–2026',
        title: document.getElementById('sub-chart-title')?.textContent || 'Subappalti autorizzati ANAC',
        subtitle: document.getElementById('sub-chart-sub')?.textContent || '',
        source: 'ANAC BDNCP Open Data (Subappalti — CC BY 4.0)'
      };
    }
    if (key === 'rigRegChart') {
      return {
        canvas: document.getElementById('rig-reg-chart'),
        badge: 'Concorrenza · Screen OCSE',
        kicker: 'SCREEN CONCORRENZA OCSE / AGCM · ANAC PARTECIPANTI',
        title: document.getElementById('rig-chart1-title')?.textContent || 'Segnali di co-partecipazione e rotazione',
        subtitle: document.getElementById('rig-chart1-sub')?.textContent || '',
        source: 'ANAC BDNCP Open Data (Partecipanti & Aggiudicatari — CC BY 4.0)'
      };
    }
    if (key === 'rigScatterChart') {
      return {
        canvas: document.getElementById('rig-scatter-chart'),
        badge: 'Offerenti · Tasso Vittoria',
        kicker: 'ANALISI STATISTICA OFFERENTI · SOLO PERSONE GIURIDICHE',
        title: document.getElementById('rig-chart2-title')?.textContent || 'Tasso di vittoria reale vs atteso 1/k',
        subtitle: document.getElementById('rig-chart2-sub')?.textContent || '',
        source: 'ANAC BDNCP Open Data (Partecipanti & Aggiudicatari — CC BY 4.0)'
      };
    }
    if (key === 'partRegChart') {
      return {
        canvas: document.getElementById('part-reg-chart'),
        badge: 'Partecipate · MEF TUSP',
        kicker: 'GALASSIA PARTECIPATE · MEF TESORO 2023 (TUSP)',
        title: document.getElementById('part-c1-title')?.textContent || 'Società partecipate con segnali TUSP per Regione',
        subtitle: document.getElementById('part-c1-sub')?.textContent || '',
        source: 'MEF Dipartimento dell\'Economia — Open Data Partecipazioni PA 2023'
      };
    }
    if (key === 'partAtecoChart') {
      return {
        canvas: document.getElementById('part-ateco-chart'),
        badge: 'Partecipate · ATECO / Soci',
        kicker: 'GALASSIA PARTECIPATE · SETTORI ATECO & ENTI SOCI',
        title: document.getElementById('part-c2-title')?.textContent || 'Settori ATECO delle società partecipate',
        subtitle: document.getElementById('part-c2-sub')?.textContent || '',
        source: 'MEF Dipartimento dell\'Economia — Open Data Partecipazioni PA 2023'
      };
    }
    if (key === 'forBenfChart') {
      return {
        canvas: document.getElementById('for-benf-chart'),
        badge: 'Forense · Benford',
        kicker: 'AUDIT FORENSE · LEGGE DI BENFORD & SOGLIA CHIRURGICA',
        title: document.getElementById('for-c1-title')?.textContent || 'Test di Benford sugli appalti ANAC',
        subtitle: document.getElementById('for-c1-sub')?.textContent || '',
        source: 'ANAC BDNCP Open Data 2019–2026 (CC BY 4.0)'
      };
    }
    if (key === 'forSurgChart') {
      return {
        canvas: document.getElementById('for-surg-chart'),
        badge: 'Forense · Soglia 97–100%',
        kicker: 'AUDIT FORENSE · ISTOGRAMMA € 1.000 (€ 130k – € 155k)',
        title: document.getElementById('for-c2-title')?.textContent || 'Muro Chirurgico Affidamenti Diretti',
        subtitle: document.getElementById('for-c2-sub')?.textContent || '',
        source: 'ANAC BDNCP Open Data 2019–2026 (CC BY 4.0)'
      };
    }
    if (key === 'euRegChart') {
      return {
        canvas: document.getElementById('eu-reg-chart'),
        badge: 'Fondi UE · OpenCoesione',
        kicker: 'OPENCOESIONE 2014–2027 · CAPACITÀ DI SPESA FONDI UE',
        title: document.getElementById('eu-c1-title')?.textContent || 'Fondi UE per Regione',
        subtitle: document.getElementById('eu-c1-sub')?.textContent || '',
        source: 'OpenCoesione (Dip. Politiche di Coesione — CC BY 4.0)'
      };
    }
    if (key === 'euThemeChart') {
      return {
        canvas: document.getElementById('eu-theme-chart'),
        badge: 'Fondi UE · Doppio Flusso',
        kicker: 'OPENCOESIONE & ANAC · TEMI UE E DOPPIO FLUSSO PUBBLICO',
        title: document.getElementById('eu-c2-title')?.textContent || 'Fondi UE per Tema / Doppio Flusso',
        subtitle: document.getElementById('eu-c2-sub')?.textContent || '',
        source: 'OpenCoesione 2014–2027 + ANAC BDNCP (CC BY 4.0)'
      };
    }
    if (key === 'fiscalScatter') {
      return {
        canvas: document.getElementById('fiscal-scatter-chart'),
        badge: 'Tasse vs Efficienza',
        kicker: 'MEF FINANZE IRPEF 2024 + SIOPE 2025 + PCC',
        title: document.getElementById('fisc-scat-title')?.textContent || 'Pressione Fiscale Locale vs Criticità Spesa',
        subtitle: document.getElementById('fisc-scat-sub')?.textContent || '',
        source: 'MEF Dipartimento Finanze (IRPEF 2024) · SIOPE · MEF-RGS PCC'
      };
    }
    if (key === 'fiscalReg') {
      return {
        canvas: document.getElementById('fiscal-reg-chart'),
        badge: 'Tasse vs Efficienza · Regioni',
        kicker: 'CONFRONTO REGIONALE · SFORZO FISCALE VS CRITICITÀ',
        title: document.getElementById('fisc-reg-title')?.textContent || 'Sforzo Fiscale Locale per Regione',
        subtitle: document.getElementById('fisc-reg-sub')?.textContent || '',
        source: 'MEF Dipartimento Finanze (IRPEF 2024) · SIOPE · MEF-RGS PCC'
      };
    }
    if (key === 'sanC1') {
      return {
        canvas: document.getElementById('san-c1-chart'),
        badge: 'Sanità Regionale · NSG-LEA',
        kicker: 'MINISTERO DELLA SALUTE NSG-LEA 2024 + MOBILITÀ SANITARIA 2023',
        title: document.getElementById('san-c1-title')?.textContent || 'Qualità NSG-LEA 2024 & Mobilità Sanitaria',
        subtitle: document.getElementById('san-c1-sub')?.textContent || '',
        source: 'Ministero della Salute (NSG-LEA 2023–2024 & Mobilità 2023) · SIOPE'
      };
    }
    if (key === 'sanC2') {
      return {
        canvas: document.getElementById('san-c2-chart'),
        badge: 'Sanità SSN · SIOPE 2019–25',
        kicker: 'BANCA D\'ITALIA SIOPE SANITÀ 2019–2025 · 204 ASL & OSPEDALI',
        title: document.getElementById('san-c2-title')?.textContent || 'SIOPE Sanità: Gettonisti, Risarcimenti & Privato Accreditato',
        subtitle: document.getElementById('san-c2-sub')?.textContent || '',
        source: 'Banca d\'Italia SIOPE (2019–2025) · MEF-RGS PCC'
      };
    }
    if (key === 'drHist') {
      const m = state.currentDrawerMuni;
      return {
        canvas: document.getElementById('dr-hist-chart'),
        badge: 'Grafico · Scheda Comune',
        kicker: 'SCHEDA COMUNE · SERIE STORICA 2017–2026*',
        title: m ? `${m.ente} (${m.sigla || m.prov}) — Andamento storico` : 'Andamento storico comune',
        subtitle: m ? `${m.reg} · ${fmtInt(m.pop)} ab. · Metrica: ${state.drawerHistMetric}` : '',
        source: 'Banca d\'Italia SIOPE (2017–2026*)'
      };
    }
    if (key === 'drSpend') {
      const m = state.currentDrawerMuni;
      return {
        canvas: document.getElementById('dr-spend-chart'),
        badge: 'Grafico · Scheda Comune',
        kicker: 'SCHEDA COMUNE · COMPOSIZIONE BILANCIO',
        title: m ? `${m.ente} (${m.sigla || m.prov}) — Composizione spesa` : 'Composizione bilancio',
        subtitle: m ? `${m.reg} · ${fmtInt(m.pop)} ab. · Confronto vs mediana pari` : '',
        source: 'Banca d\'Italia SIOPE 2025'
      };
    }
    if (key === 'cmpSpend') {
      return {
        canvas: document.getElementById('cmp-spend-chart'),
        badge: 'Grafico · Confronto',
        kicker: 'CONFRONTO AFFIANCATO COMUNI · SIOPE 2025',
        title: 'Confronto spesa pro-capite (€/abitante)',
        subtitle: 'Scomposizione per 9 categorie SIOPE sui comuni confrontati',
        source: 'Banca d\'Italia SIOPE 2025'
      };
    }
    if (key === 'cmpHist') {
      return {
        canvas: document.getElementById('cmp-hist-chart'),
        badge: 'Grafico · Confronto',
        kicker: 'CONFRONTO AFFIANCATO COMUNI · 2017–2026*',
        title: `Trend pluriennale a confronto (${state.cmpHistMetric})`,
        subtitle: 'Confronto serie storica SIOPE tra i comuni selezionati',
        source: 'Banca d\'Italia SIOPE (2017–2026*)'
      };
    }
    return null;
  }

  function captureChartPackage(key) {
    const spec = getChartCaptureSpec(key);
    if (!spec || !spec.canvas) { showToast('Grafico non disponibile in questo momento.'); return null; }
    const img = captureEditorialImage(spec.canvas, {
      kicker: spec.kicker,
      title: spec.title,
      subtitle: spec.subtitle,
      source: 'Fonte: ' + spec.source
    });
    if (!img) { showToast('Impossibile catturare il grafico.'); return null; }
    return {
      kind: 'chart',
      badge: spec.badge,
      title: spec.title,
      filtersDesc: spec.subtitle,
      source: spec.source,
      note: '',
      imageDataUrl: img.dataUrl,
      imgAspect: img.aspect,
      kpis: [], headers: [], rows: [], maxRows: 20
    };
  }

  function captureMapPackage() {
    const mapOpts = getMapPngOpts();
    const img = captureEditorialImage(document.getElementById('map-canvas'), mapOpts);
    if (!img) { showToast('Mappa non ancora caricata.'); return null; }
    const pool = getGeoFilteredComuni();
    const flagged = pool.map(m => ({ m, sev: computeSev(m) })).filter(x => x.sev.score > 0)
      .sort((a, b) => b.sev.score - a.sev.score || b.sev.yv.l1 - a.sev.yv.l1);
    const scope = state.geoProvince ? `Provincia di ${state.geoProvince}` : (state.geoRegion || 'Tutta Italia');
    const yr = state.year === 2026 ? '2026*' : String(state.year);
    const l1Tot = pool.reduce((s, m) => s + (computeSev(m).yv.l1 || 0), 0);
    const debTot = pool.reduce((s, m) => s + ((state.year === 2026 ? m.deb26 : (state.year === 2024 ? m.deb24 : m.deb25)) || 0), 0);
    return {
      kind: 'map',
      badge: 'Mappa & Quadro Territoriale',
      title: `Mappa di gravità ${yr} — ${scope}`,
      filtersDesc: `${scope} · Anno ${yr} · Vista: ${state.mapMode} · ${state.selectedProxies.size} proxy attivi`,
      source: 'Banca d\'Italia SIOPE (2017–2026*) · MEF-RGS PCC · ANAC BDNCP · ISTAT',
      note: '',
      imageDataUrl: img.dataUrl,
      imgAspect: img.aspect,
      kpis: [
        { label: 'Comuni nel perimetro', value: fmtInt(pool.length) },
        { label: 'Comuni segnalati', value: `${fmtInt(flagged.length)} (${(flagged.length / Math.max(pool.length, 1) * 100).toFixed(1)}%)` },
        { label: 'Fido scoperto (L1)', value: fmtEur(l1Tot) },
        { label: 'Debito scaduto PCC', value: fmtEur(debTot) }
      ],
      headers: ['Comune', 'Regione', 'Abitanti', 'Grav.', 'Fido scoperto', 'Debito PCC', 'Spesa opaca'],
      rows: flagged.slice(0, 20).map(({ m, sev }) => {
        const deb = state.year === 2026 ? m.deb26 : (state.year === 2024 ? m.deb24 : m.deb25);
        return [`${m.ente} (${m.sigla || m.prov})`, m.reg, fmtInt(m.pop), String(sev.score), sev.yv.l1 > 0 ? fmtEur(sev.yv.l1) : '—', deb > 0 ? fmtEur(deb) : '—', sev.yv.nacPct.toFixed(1) + '%'];
      }),
      maxRows: 10
    };
  }

  function captureExplorerPackage() {
    const scope = state.geoProvince ? `Provincia di ${state.geoProvince}` : (state.geoRegion || 'Tutta Italia');
    if (state.expSubView === 'peers') {
      const prows = getFilteredPeerRows();
      const mm = PEERS_EL.meta?.metrics || [];
      return {
        kind: 'table',
        badge: 'Gemelli Statistici · Z-score MAD',
        title: `Comuni Outlier rispetto ai Gemelli Statistici — ${scope}`,
        filtersDesc: `${scope} · ${fmtInt(prows.length)} comuni con scostamento Z ≥ +3,0 rispetto alla mediana dei pari (Macro-Area × Popolazione)`,
        source: 'Banca d\'Italia SIOPE · MEF-RGS PCC · Ministero dell\'Interno DAIT',
        note: '', imageDataUrl: null, imgAspect: null,
        kpis: [{ label: 'Comuni outlier filtrati', value: fmtInt(prows.length) }],
        headers: ['Comune', 'Regione', 'Abitanti', 'Cluster Gemelli', 'Voce anomala', 'Valore', 'Mediana', 'Z-score', 'Outlier /7'],
        rows: prows.slice(0, 60).map(o => {
          const m = mm[o.topIdx] || { lbl: 'Spesa', unit: '' };
          return [`${o.ente} (${o.sigla})`, o.reg, fmtInt(o.pop), o.ck.replace('|', ' · '), m.lbl, m.unit === '%' ? o.val.toFixed(1) + '%' : '€ ' + fmtInt(Math.round(o.val)), m.unit === '%' ? o.med.toFixed(1) + '%' : '€ ' + fmtInt(Math.round(o.med)), `+${o.maxZ.toFixed(1)}σ`, `${o.anomCnt}/7`];
        }),
        maxRows: 25
      };
    }
    if (state.expSubView === 'fiscal') {
      const rg = state.geoRegion;
      if (state.expFiscalTbl === 'srv') {
        const sRows = (SRV_OUT.topIneff || []).filter(x => (!rg || x.r === rg) && (!state.geoProvince || x.pr === state.geoProvince));
        return {
          kind: 'table',
          badge: 'ISPRA 2025 + SOSE OpenCivitas · Servizi vs Spesa',
          title: `Comuni con Bassa Qualità Servizi rispetto alla Spesa (ISPRA + SOSE) — ${scope}`,
          filtersDesc: `${scope} · ${fmtInt(sRows.length)} comuni ≥ 3.000 ab. con bassa raccolta differenziata / voto SOSE o quadrante Spende+/Servizi−`,
          source: 'ISPRA Catasto Rifiuti 2025 · MEF/SOSE OpenCivitas 2023 · Banca d\'Italia SIOPE 2025',
          note: '', imageDataUrl: null, imgAspect: null,
          kpis: [
            { label: 'Diff. ISPRA med. Italia', value: (SRV_OUT.meta?.natRdMed || 0).toFixed(1) + '%' },
            { label: 'Voto SOSE medio Italia', value: (SRV_OUT.meta?.natSoseOut || 0).toFixed(2) + '/10' },
            { label: 'Comuni segnalati', value: fmtInt(sRows.length) }
          ],
          headers: ['Comune', 'Regione', 'Abitanti', 'Diff. ISPRA 2025', 'Spesa Rifiuti €/ab.', 'Voto SOSE /10', 'Spende+/Serv−', 'Score'],
          rows: sRows.slice(0, 60).map(x => [`${x.e} (${x.pr})`, x.r, fmtInt(x.pop), x.rd != null ? x.rd.toFixed(1) + '%' : '—', x.rif != null ? '€ ' + fmtInt(x.rif) : '—', x.sOut != null ? x.sOut.toFixed(2) + '/10' : '—', x.badQ ? `${x.badQ}/${x.nF}` : '—', x.sc.toFixed(1)]),
          maxRows: 30
        };
      }
      const fRows = (FISCAL_BENCH.topQuad || []).filter(x => (!rg || x.r === rg) && (!state.geoProvince || x.pr === state.geoProvince));
      return {
        kind: 'table',
        badge: 'MEF Finanze · Tasse vs Efficienza',
        title: `Comuni Quadrante "Alte Tasse & Criticità" (IRPEF 2024 + SIOPE + PCC) — ${scope}`,
        filtersDesc: `${scope} · ${fmtInt(fRows.length)} comuni ≥ 2.000 ab. con alta pressione fiscale locale e criticità elevate`,
        source: 'MEF Dipartimento Finanze (IRPEF 2024) · Banca d\'Italia SIOPE 2025 · MEF-RGS PCC',
        note: '', imageDataUrl: null, imgAspect: null,
        kpis: [
          { label: 'Reddito IRPEF mediano', value: '€ ' + fmtInt(FISCAL_BENCH.meta?.natIncMed || 0) },
          { label: 'Comuni nel quadrante', value: fmtInt(fRows.length) }
        ],
        headers: ['Comune', 'Regione', 'Abitanti', 'Reddito IRPEF', 'Add. IRPEF', 'Tributi €/ab.', 'Sforzo %', 'Ritardo PCC', 'Indice Crit.'],
        rows: fRows.slice(0, 60).map(x => [`${x.e} (${x.pr})`, x.r, fmtInt(x.pop), '€ ' + fmtInt(x.inc), x.add.toFixed(2) + '%', '€ ' + fmtInt(x.trib), x.eff.toFixed(2) + '%', `${x.tmr >= 0 ? '+' : ''}${x.tmr} gg`, `${x.crit}/100`]),
        maxRows: 30
      };
    }
    if (state.expSubView === 'elections') {
      const crows = getFilteredCommRows();
      return {
        kind: 'table',
        badge: 'Viminale DAIT · Commissariati',
        title: `Comuni Commissariati (Organi Straordinari Viminale) — ${scope}`,
        filtersDesc: `${scope} · ${fmtInt(crows.length)} comuni commissariati (aggiornati al ${PEERS_EL.meta?.viminaleDate || '2026'})`,
        source: 'Ministero dell\'Interno DAIT · Banca d\'Italia SIOPE',
        note: '', imageDataUrl: null, imgAspect: null,
        kpis: [{ label: 'Comuni commissariati', value: fmtInt(crows.length) }],
        headers: ['Comune', 'Regione', 'Abitanti', 'Organo Straordinario', 'Dal', 'Fido L1', 'Opacità', 'Max Z'],
        rows: crows.slice(0, 60).map(c => [`${c.ente} (${c.sigla})`, c.reg, fmtInt(c.pop), c.car, c.dt || '—', c.l1 > 0 ? fmtEur(c.l1) : '—', c.nacPct.toFixed(1) + '%', `+${c.maxZ.toFixed(1)}σ`]),
        maxRows: 30
      };
    }
    const rows = getSortedExplorerRows();
    const yr = state.year === 2026 ? '2026*' : String(state.year);
    const parts = [
      `Ambito: ${scope}`,
      `Anno: ${yr}`,
      state.expSearch ? `Ricerca: "${state.expSearch}"` : null,
      state.expFascia ? `Fascia: ${state.expFascia}` : null,
      state.expVerdict ? `Verifica: ${state.expVerdict}` : null,
      state.expMinPop ? `Pop. ≥ ${fmtInt(state.expMinPop)}` : null,
      `Ordinamento: ${state.expSortCol} (${state.expSortDir})`
    ].filter(Boolean);
    const l1Tot = rows.reduce((s, r) => s + (r.sev.yv.l1 || 0), 0);
    const debTot = rows.reduce((s, r) => s + ((state.year === 2026 ? r.m.deb26 : (state.year === 2024 ? r.m.deb24 : r.m.deb25)) || 0), 0);
    const contTot = rows.reduce((s, r) => s + (r.sev.yv.cont || 0), 0);
    return {
      kind: 'table',
      badge: 'Tabella · Comuni Filtrati',
      title: `Estrazione Comuni (${yr}) — ${scope}` + (state.expSearch ? ` · "${state.expSearch}"` : ''),
      filtersDesc: `${parts.join(' · ')} (${fmtInt(rows.length)} comuni trovati)`,
      source: 'Banca d\'Italia SIOPE · MEF-RGS PCC · ANAC BDNCP · Lean 4',
      note: '',
      imageDataUrl: null,
      imgAspect: null,
      kpis: [
        { label: 'Comuni filtrati', value: fmtInt(rows.length) },
        { label: 'Anticipazioni L1', value: fmtEur(l1Tot) },
        { label: 'Debito scaduto PCC', value: fmtEur(debTot) },
        { label: 'Contenziosi', value: fmtEur(contTot) }
      ],
      headers: ['Comune', 'Regione', 'Abitanti', 'Grav.', 'Recid.', 'Fido L1', 'Ritardo PCC', 'Debito PCC', 'Opacità'],
      rows: rows.slice(0, 60).map(({ m, sev }) => {
        const tmr = state.year === 2026 ? m.tmr26 : (state.year === 2024 ? m.tmr24 : m.tmr25);
        const deb = state.year === 2026 ? m.deb26 : (state.year === 2024 ? m.deb24 : m.deb25);
        return [
          `${m.ente} (${m.sigla || m.prov})`, m.reg, fmtInt(m.pop), String(sev.score), `${m.recAny}/9`,
          sev.yv.l1 > 0 ? fmtEur(sev.yv.l1) : '—',
          tmr != null ? `${tmr >= 0 ? '+' : ''}${tmr.toFixed(0)} gg` : '—',
          deb > 0 ? fmtEur(deb) : '—',
          sev.yv.nacPct.toFixed(1) + '%'
        ];
      }),
      maxRows: 25
    };
  }

  function captureAnacPackage() {
    const spec = buildAnacExportSpec();
    const rng = anacRangeLabel();
    const svLabels = {
      entities: 'Radar Appalti · Enti Pubblici',
      macro: 'Bilanci & Debiti ASL/Regioni/Enti',
      splits: 'Radar Appalti · Diretti Ripetuti RF1',
      sectors: 'Settori & Materie · ANAC',
      suppliers: 'Radar Appalti · Imprese / P.IVA',
      cases: 'Radar Appalti · Singoli Bandi CIG',
      econ: 'Econometria · Effetto Soglia & Ritardi',
      network: 'Network Analysis · Grafo Relazioni',
      pnrr: 'Subappalti & Avanzamento PNRR',
      rigging: 'Screen OCSE · Concorrenza & Offerenti',
      partecipate: 'MEF Tesoro · Galassia Partecipate',
      forensics: 'Audit Forense · Benford, Soglie & CUP',
      eurna: 'OpenCoesione · Fondi UE & Doppio Flusso',
      sanita: 'Sanità Regionale & Qualità NSG-LEA'
    };
    const kpis = [];
    if (state.anacSubView === 'sectors') {
      const sec = projectSectorForRange(getActiveSector());
      if (sec) {
        kpis.push({ label: `Spesa ${rng}`, value: fmtEur(sec.eur) });
        kpis.push({ label: 'Appalti CIG', value: fmtInt(sec.cigs) });
        kpis.push({ label: '% Senza gara (escl. AQ)', value: `${sec.dirPct}%` });
        kpis.push({ label: 'Diretti ripetuti RF1', value: fmtInt(sec.spCnt) });
      }
    } else {
      kpis.push({ label: 'Periodo ANAC', value: rng });
      kpis.push({ label: 'Record filtrati', value: fmtInt(spec.rows.length) });
      if (state.anacReg) kpis.push({ label: 'Regione', value: state.anacReg });
    }
    const cleanTitle = (spec.title || 'Radar Appalti Italia').replace(/2025–2026/g, rng);
    return {
      kind: 'table',
      badge: svLabels[state.anacSubView] || 'Radar Appalti',
      title: cleanTitle,
      filtersDesc: `${spec.filtersDesc} (${fmtInt(spec.rows.length)} record totali)`,
      source: 'ANAC BDNCP Open Data (2019–2026) · MEF-RGS PCC · Banca d\'Italia SIOPE',
      note: '',
      imageDataUrl: null,
      imgAspect: null,
      kpis,
      headers: spec.headers,
      rows: spec.rows.slice(0, 60),
      maxRows: 25
    };
  }

  function captureMunicipalityPackage(m) {
    if (!m) return null;
    const sev = computeSev(m);
    const histCanvas = document.getElementById('dr-hist-chart');
    const img = histCanvas ? captureEditorialImage(histCanvas, {
      kicker: 'SCHEDA COMUNE · SERIE STORICA 2017–2026*',
      title: `${m.ente} (${m.sigla || m.prov}) — Andamento storico`,
      subtitle: `${m.reg} · ${fmtInt(m.pop)} abitanti · Recidiva ${m.recAny}/9 anni`,
      source: 'Fonte: Banca d\'Italia SIOPE (2017–2026*)'
    }) : null;
    const tmrTxt = m.tmr25 != null ? `${m.tmr25 >= 0 ? '+' : ''}${m.tmr25.toFixed(1)} gg` : 'n/d';
    const debTxt = m.deb25 != null ? fmtEur(m.deb25) : 'n/d';
    const noteParts = [];
    if (m.l2b) noteParts.push(`Verifica Livello 2B (${m.l2b.badge}): ${m.l2b.summary}`);
    if (m.shockText) noteParts.push(`Salto 2024–25: ${m.shockText}`);
    if (state.watchlist[m.id]?.note) noteParts.push(`Nota personale: ${state.watchlist[m.id].note}`);
    return {
      kind: 'municipality',
      badge: 'Scheda Comune',
      title: `Scheda Comune: ${m.ente} (${m.sigla || m.prov}) — ${m.reg}`,
      filtersDesc: `CF: ${m.cf || '—'} · ISTAT: ${m.ist} · Popolazione: ${fmtInt(m.pop)} ab. · Gravità ${state.year}: ${sev.score} · Recidiva: ${m.recAny}/9 anni`,
      source: 'Banca d\'Italia SIOPE · MEF-RGS PCC · ANAC BDNCP · BDAP-MOP · Corte dei Conti',
      note: noteParts.join('\n'),
      imageDataUrl: img ? img.dataUrl : null,
      imgAspect: img ? img.aspect : null,
      kpis: [
        { label: 'Popolazione', value: fmtInt(m.pop) },
        { label: 'Fido scoperto L1', value: m.l1 > 0 ? fmtEur(m.l1) : '€ 0' },
        { label: 'Debito scaduto PCC', value: debTxt },
        { label: 'Ritardo PCC', value: tmrTxt }
      ],
      headers: ['Indicatore', 'Valore', 'Dettaglio'],
      rows: [
        ['Entrate / Uscite totali 2025', `${fmtEur(m.totE)} / ${fmtEur(m.totU)}`, `Saldo cassa: ${fmtEur(m.saldo)}`],
        ['Anticipazioni tesoreria (art. 222)', m.l1 > 0 ? fmtEur(m.l1) : 'Regolari', `Recidiva L1: ${m.recL1}/9 anni`],
        ['Tempi pagamento fornitori (PCC 2025)', tmrTxt, `Pagato ${m.pagPct25 != null ? m.pagPct25.toFixed(1) + '%' : 'n/d'}`],
        ['Debito fornitori scaduto 31/12/25', debTxt, `2024: ${m.deb24 != null ? fmtEur(m.deb24) : 'n/d'}`],
        ['Interessi passivi (art. 204)', `${m.intPct.toFixed(2)}% E. corr.`, `Pagati: ${fmtEur(m.interessi)}`],
        ['Opacità contabile U103 n.a.c.', `${m.nacPct.toFixed(1)}% U1`, `${fmtEur(m.nac)} · Recidiva: ${m.recOp}/9`],
        ['Contenziosi & risarcimenti', fmtEur(m.cont25), `€ ${m.contPc.toFixed(1)}/ab. · 2026: ${fmtEur(m.cont26)}`],
        ['Appalti ANAC & Opere BDAP', `${fmtInt(m.anacCnt)} CIG (${fmtEur(m.anacImp)})`, `BDAP: ${fmtInt(m.bdapCnt)} opere (${fmtInt(m.bdapOpen)} aperte)`]
      ],
      maxRows: 12
    };
  }

  function captureComparePackage() {
    const ms = state.compareIds.map(id => COMUNI_BY_ID.get(id)).filter(Boolean);
    if (ms.length < 2) { showToast('Seleziona almeno 2 comuni nel Confronto prima di aggiungerlo al Report.'); return null; }
    const spendCanvas = document.getElementById('cmp-spend-chart');
    const img = spendCanvas ? captureEditorialImage(spendCanvas, {
      kicker: 'CONFRONTO AFFIANCATO COMUNI · SIOPE 2025',
      title: `Confronto: ${ms.map(m => m.ente).join(' vs ')}`,
      subtitle: 'Scomposizione spesa pro-capite (€/abitante) nelle 9 categorie SIOPE',
      source: 'Fonte: Banca d\'Italia SIOPE 2025'
    }) : null;
    return {
      kind: 'compare',
      badge: 'Confronto Comuni',
      title: `Confronto affiancato: ${ms.map(m => m.ente).join(' · ')}`,
      filtersDesc: `${ms.length} comuni messi a confronto su bilanci SIOPE 2025, debiti PCC e recidiva 2017–2025`,
      source: 'Banca d\'Italia SIOPE · MEF-RGS PCC · ANAC BDNCP',
      note: '',
      imageDataUrl: img ? img.dataUrl : null,
      imgAspect: img ? img.aspect : null,
      kpis: ms.map(m => ({ label: m.ente, value: `${fmtInt(m.pop)} ab. · Recid. ${m.recAny}/9` })),
      headers: ['Indicatore', ...ms.map(m => `${m.ente} (${m.sigla})`)],
      rows: [
        ['Popolazione', ...ms.map(m => fmtInt(m.pop))],
        ['Recidiva (2017–2025)', ...ms.map(m => `${m.recAny}/9 anni`)],
        ['Anticipazioni non rest. (L1)', ...ms.map(m => m.l1 > 0 ? fmtEur(m.l1) : '€ 0')],
        ['Ritardo fornitori PCC (TMR)', ...ms.map(m => m.tmr25 != null ? `${m.tmr25 >= 0 ? '+' : ''}${m.tmr25.toFixed(0)} gg` : '—')],
        ['Debito scaduto PCC', ...ms.map(m => m.deb25 != null ? fmtEur(m.deb25) : '—')],
        ['Opacità SIOPE (% n.a.c.)', ...ms.map(m => m.nacPct.toFixed(1) + '%')],
        ['Contenziosi 2025', ...ms.map(m => fmtEur(m.cont25))],
        ['Autonomia finanziaria', ...ms.map(m => m.autonPct.toFixed(1) + '%')]
      ],
      maxRows: 12
    };
  }

  function captureWatchlistPackage() {
    const ids = Object.keys(state.watchlist);
    const items = ids.map(id => ({ m: COMUNI_BY_ID.get(id), note: state.watchlist[id]?.note || '' })).filter(x => x.m);
    if (!items.length) { showToast('La Watchlist è vuota: aggiungi prima qualche comune con ★.'); return null; }
    const title = (document.getElementById('wl-dossier-title')?.value || 'Selezione Watchlist Comuni').trim();
    return {
      kind: 'table',
      badge: 'Watchlist & Note',
      title,
      filtersDesc: `${items.length} comuni salvati nella Watchlist con note operative`,
      source: 'Banca d\'Italia SIOPE · MEF-RGS PCC · ANAC BDNCP',
      note: '',
      imageDataUrl: null,
      imgAspect: null,
      kpis: [{ label: 'Comuni in Watchlist', value: fmtInt(items.length) }],
      headers: ['Comune', 'Regione', 'Abitanti', 'Recid.', 'Fido L1', 'Debito PCC', 'Nota operativa'],
      rows: items.map(({ m, note }) => [
        `${m.ente} (${m.sigla})`, m.reg, fmtInt(m.pop), `${m.recAny}/9`,
        m.l1 > 0 ? fmtEur(m.l1) : '€ 0',
        m.deb25 != null ? fmtEur(m.deb25) : '—',
        note || '—'
      ]),
      maxRows: 50
    };
  }

  function openReportPicker(pkg) {
    if (!pkg) return;
    pendingReportPkg = pkg;
    const bd = document.getElementById('rep-modal-backdrop');
    if (!bd) return;
    document.getElementById('rep-modal-badge').textContent = (pkg.badge || 'PACCHETTO DATI').toUpperCase();
    document.getElementById('rep-modal-title-in').value = pkg.title || '';
    document.getElementById('rep-modal-note-in').value = pkg.note || '';
    document.getElementById('rep-modal-new-name').value = '';

    const prev = document.getElementById('rep-modal-preview');
    const rowInfo = pkg.rows?.length ? ` · ${fmtInt(pkg.rows.length)} righe catturate` : '';
    prev.innerHTML = (pkg.imageDataUrl ? `<img src="${pkg.imageDataUrl}" alt="Anteprima" />` : '') +
      `<div><strong>${escHtml(pkg.badge || 'Pacchetto')}</strong>${rowInfo}<div style="margin-top:3px; color:#334155;">${escHtml(pkg.filtersDesc || '')}</div></div>`;

    const listEl = document.getElementById('rep-picker-list');
    if (!customReports.length) {
      listEl.innerHTML = `<div style="font-size:12.5px; color:var(--muted); padding:8px 10px; background:#f8fafc; border-radius:7px;">Non hai ancora creato nessun report: dagli un nome qui sotto e clicca <strong>+ Crea e aggiungi</strong>.</div>`;
    } else {
      listEl.innerHTML = customReports.map(r => `
        <button type="button" class="rep-picker-btn" data-pick-rep="${escHtml(r.id)}">
          <div>
            <strong>${escHtml(r.title)}</strong>
            <div><span>${r.blocks.length} ${r.blocks.length === 1 ? 'blocco' : 'blocchi'} · Agg. ${escHtml(r.dateStr || '')}</span></div>
          </div>
          <span style="font-weight:800; color:#0f766e;">+ Aggiungi</span>
        </button>`).join('');
      listEl.querySelectorAll('[data-pick-rep]').forEach(btn => {
        btn.onclick = () => addPendingPackageToReport(btn.dataset.pickRep);
      });
    }
    bd.style.display = 'flex';
  }

  function closeReportPicker() {
    const bd = document.getElementById('rep-modal-backdrop');
    if (bd) bd.style.display = 'none';
    pendingReportPkg = null;
  }

  function capturePlatformProvenance(extra) {
    const out = {
      tab: state.activeTab || '',
      subView: state.activeTab === 'appalti' ? (state.anacSubView || '') : (state.activeTab === 'explorer' ? (state.expSubView || '') : ''),
      year: state.year || '',
      proxy: state.proxy || '',
      region: state.region || '',
      query: (state.search || '').trim(),
      capturedAt: new Date().toISOString(),
    };
    if (extra && typeof extra === 'object') Object.assign(out, extra);
    return out;
  }

  function formatProvenanceSummary(prov) {
    if (!prov || typeof prov !== 'object') return '';
    const bits = [];
    if (prov.tab) bits.push(`Vista: ${prov.tab}${prov.subView ? '/' + prov.subView : ''}`);
    if (prov.year) bits.push(`Anno: ${prov.year}`);
    if (prov.region) bits.push(`Regione: ${prov.region}`);
    if (prov.proxy) bits.push(`Indicatore: ${prov.proxy}`);
    if (prov.query) bits.push(`Ricerca: "${prov.query}"`);
    return bits.join(' · ');
  }

  function addPendingPackageToReport(repId) {
    if (!pendingReportPkg) return;
    const rep = customReports.find(r => r.id === repId);
    if (!rep) return;
    const customTitle = (document.getElementById('rep-modal-title-in')?.value || '').trim();
    const customNote = (document.getElementById('rep-modal-note-in')?.value || '').trim();
    const prov = pendingReportPkg.provenance || capturePlatformProvenance();
    const block = {
      ...pendingReportPkg,
      id: genRepId('blk'),
      title: customTitle || pendingReportPkg.title || 'Sezione dati',
      note: customNote,
      filtersDesc: pendingReportPkg.filtersDesc || formatProvenanceSummary(prov),
      source: pendingReportPkg.source || 'Osservatorio Spesa Pubblica Italia (Open Data ufficiali)',
      provenance: prov,
    };
    rep.blocks.push(block);
    rep.updatedAt = new Date().toISOString();
    rep.dateStr = new Date().toLocaleDateString('it-IT');
    activeReportId = rep.id;
    const ok = saveCustomReports();
    closeReportPicker();
    if (ok) {
      if (state.activeTab === 'reports') renderReportsStudio();
      if (window.OSS_AGENT && window.OSS_AGENT.refreshReportContext) window.OSS_AGENT.refreshReportContext();
      showReportToast(`Aggiunto a "${rep.title}" (${rep.blocks.length} parti)!`, rep.id);
    }
  }

  function hexToRgbTuple(hex, fallback) {
    const m = String(hex || '').trim().match(/^#?([0-9a-f]{6})$/i);
    if (!m) return fallback;
    const n = parseInt(m[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function exportCustomReportPdf(rep) {
    if (!rep) return;
    const { jsPDF } = window.jspdf;
    const isLand = rep.orientation === 'landscape';
    const doc = new jsPDF({ orientation: isLand ? 'landscape' : 'portrait', unit: 'pt', format: 'a4' });
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const margin = 38;
    const usableW = pageW - margin * 2;
    const st = rep.style || {};
    const bannerRgb = hexToRgbTuple(st.titleColor || st.accentColor, [11, 31, 58]);
    const h2Rgb = hexToRgbTuple(st.headingColor || st.accentColor, [15, 41, 66]);

    // Header banner
    doc.setFillColor(...bannerRgb);
    doc.rect(0, 0, pageW, 64, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(15);
    doc.text(doc.splitTextToSize(rep.title || 'Report Personalizzato', usableW)[0], margin, 29);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    const metaStr = [
      rep.subtitle || '',
      rep.author ? `Autore: ${rep.author}` : '',
      rep.dateStr ? `Data: ${rep.dateStr}` : ''
    ].filter(Boolean).join('  ·  ');
    doc.text(doc.splitTextToSize(metaStr, usableW)[0] || 'Osservatorio Spesa Pubblica Italia', margin, 48);

    let y = 84;
    const ensureSpace = (needed) => {
      if (y + needed > pageH - 46) {
        doc.addPage();
        y = 44;
      }
    };

    if (rep.summary && rep.summary.trim()) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      const lines = doc.splitTextToSize(rep.summary.trim(), usableW - 18);
      const boxH = lines.length * 13 + 22;
      ensureSpace(boxH + 10);
      doc.setFillColor(241, 245, 249);
      doc.setDrawColor(30, 78, 121);
      doc.rect(margin, y, usableW, boxH, 'F');
      doc.rect(margin, y, 3.5, boxH, 'F');
      doc.setTextColor(15, 41, 66);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.text('SINTESI INTRODUTTIVA', margin + 10, y + 13);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(30, 41, 59);
      doc.setFontSize(9.5);
      doc.text(lines, margin + 10, y + 26);
      y += boxH + 14;
    }

    for (let bi = 0; bi < (rep.blocks || []).length; bi++) {
      const b = rep.blocks[bi];
      ensureSpace(64);
      const secRgb = hexToRgbTuple((b.style && b.style.titleColor) || st.headingColor || st.accentColor, h2Rgb);
      doc.setTextColor(...secRgb);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      const tLines = doc.splitTextToSize(`${bi + 1}. ${b.title || 'Sezione'}`, usableW);
      doc.text(tLines, margin, y);
      y += tLines.length * 15 + 2;

      if (b.badge || b.filtersDesc) {
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8.5);
        doc.setTextColor(71, 85, 105);
        const fLines = doc.splitTextToSize([b.badge ? `[${b.badge}]` : '', b.filtersDesc || ''].filter(Boolean).join(' · '), usableW);
        doc.text(fLines, margin, y);
        y += fLines.length * 11 + 6;
      }

      if (b.kpis && b.kpis.length) {
        const kTxt = b.kpis.map(k => `${k.label}: ${k.value}`).join('   |   ');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        const kLines = doc.splitTextToSize(kTxt, usableW - 16);
        const kh = kLines.length * 12 + 12;
        ensureSpace(kh + 6);
        doc.setFillColor(240, 249, 255);
        doc.rect(margin, y, usableW, kh, 'F');
        doc.setTextColor(12, 74, 110);
        doc.text(kLines, margin + 8, y + 14);
        y += kh + 8;
      }

      if (b.imageDataUrl) {
        const aspect = b.imgAspect && b.imgAspect > 0.3 && b.imgAspect < 4 ? b.imgAspect : (1600 / 1040);
        let imgW = Math.min(usableW, b.kind === 'map' ? 400 : usableW);
        let imgH = imgW / aspect;
        const maxH = isLand ? 330 : 380;
        if (imgH > maxH) { imgH = maxH; imgW = imgH * aspect; }
        ensureSpace(imgH + 14);
        const fmt = b.imageDataUrl.startsWith('data:image/png') ? 'PNG' : 'JPEG';
        const ix = margin + (usableW - imgW) / 2;
        doc.addImage(b.imageDataUrl, fmt, ix, y, imgW, imgH);
        y += imgH + 10;
      }

      if (b.headers && b.headers.length && b.rows && b.rows.length) {
        ensureSpace(70);
        const cap = Math.min(b.rows.length, b.maxRows || 25);
        const bodyRows = b.rows.slice(0, cap).map(r => b.headers.map((_, idx) => String(r[idx] == null ? '' : r[idx])));
        doc.autoTable({
          startY: y,
          head: [b.headers.map(String)],
          body: bodyRows,
          theme: 'striped',
          headStyles: { fillColor: [15, 41, 66], fontSize: 7.5 },
          bodyStyles: { fontSize: 7.2, cellPadding: 3.5 },
          margin: { left: margin, right: margin }
        });
        y = doc.lastAutoTable.finalY + 10;
      }

      if (b.note && b.note.trim()) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        const nLines = doc.splitTextToSize(b.note.trim(), usableW - 18);
        const nh = nLines.length * 12 + (b.kind === 'text' ? 6 : 18);
        ensureSpace(nh + 8);
        if (b.kind === 'text') {
          doc.setTextColor(30, 41, 59);
          doc.text(nLines, margin, y + 10);
          y += nh + 8;
        } else {
          doc.setFillColor(255, 251, 235);
          doc.rect(margin, y, usableW, nh, 'F');
          doc.setTextColor(146, 64, 14);
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(8);
          doc.text('COMMENTO / ANALISI', margin + 9, y + 12);
          doc.setFont('helvetica', 'normal');
          doc.setTextColor(30, 41, 59);
          doc.setFontSize(9);
          doc.text(nLines, margin + 9, y + 24);
          y += nh + 10;
        }
      }

      if (b.source) {
        ensureSpace(24);
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(7.5);
        doc.setTextColor(100, 116, 139);
        const sTxt = `Fonte: ${b.source}` + (b.filtersDesc ? `  |  Filtri: ${b.filtersDesc}` : '');
        const sLines = doc.splitTextToSize(sTxt, usableW);
        doc.text(sLines, margin, y);
        y += sLines.length * 10 + 8;
      } else {
        y += 8;
      }
    }

    if (rep.blocks && rep.blocks.length) {
      ensureSpace(72);
      doc.setTextColor(15, 41, 66);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.text('Verifica Redazionale & Fonti Primarie (GDPR 0-PF)', margin, y);
      y += 10;
      const vRows = rep.blocks.map((b, i) => [
        `Parte ${i + 1}`,
        (b.title || 'Sezione').slice(0, 46),
        (b.source || 'Open Data ufficiali PA').slice(0, 52),
        (b.filtersDesc || '—').slice(0, 58)
      ]);
      doc.autoTable({
        startY: y,
        head: [['Parte', 'Sezione', 'Fonte Ufficiale', 'Filtri / Perimetro']],
        body: vRows,
        theme: 'grid',
        headStyles: { fillColor: [15, 118, 110], fontSize: 7.2 },
        bodyStyles: { fontSize: 6.8, cellPadding: 3 },
        margin: { left: margin, right: margin }
      });
      y = doc.lastAutoTable.finalY + 10;
    }

    if (rep.footerNote && rep.footerNote.trim()) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8);
      const fLines = doc.splitTextToSize(rep.footerNote.trim(), usableW);
      ensureSpace(fLines.length * 11 + 24);
      doc.setTextColor(15, 41, 66);
      doc.setFont('helvetica', 'bold');
      doc.text('Nota metodologica e fonti', margin, y);
      y += 12;
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(71, 85, 105);
      doc.text(fLines, margin, y);
    }

    const totalPages = doc.internal.getNumberOfPages();
    for (let p = 1; p <= totalPages; p++) {
      doc.setPage(p);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text(`Osservatorio Spesa Pubblica Italia · ${rep.dateStr || ''}`, margin, pageH - 18);
      doc.text(`Pagina ${p} di ${totalPages}`, pageW - margin, pageH - 18, { align: 'right' });
    }

    const safeTitle = (rep.title || 'Report_Osservatorio').replace(/[^a-zA-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 48) || 'Report_Osservatorio';
    doc.save(`${safeTitle}.pdf`);
    showToast(`Report PDF "${rep.title}" scaricato!`);
  }

  function openReportPrintPreview(rep) {
    if (!rep) return;
    const w = window.open('', '_blank');
    if (!w) { showToast('Consenti i popup per aprire l\'anteprima di stampa.'); return; }
    const blocksHtml = (rep.blocks || []).map((b, i) => {
      const kpisHtml = (b.kpis && b.kpis.length)
        ? `<div class="kpis">${b.kpis.map(k => `<div class="kpi"><span>${escHtml(k.label)}</span><strong>${escHtml(k.value)}</strong></div>`).join('')}</div>` : '';
      const imgHtml = b.imageDataUrl ? `<div class="img-box"><img src="${b.imageDataUrl}" /></div>` : '';
      const cap = Math.min((b.rows || []).length, b.maxRows || 25);
      const tblHtml = (b.headers && b.headers.length && b.rows && b.rows.length)
        ? `<table><thead><tr>${b.headers.map(h => `<th>${escHtml(h)}</th>`).join('')}</tr></thead><tbody>${b.rows.slice(0, cap).map(r => `<tr>${b.headers.map((_, idx) => `<td>${escHtml(r[idx] == null ? '' : r[idx])}</td>`).join('')}</tr>`).join('')}</tbody></table>` : '';
      const noteHtml = (b.note && b.note.trim())
        ? (b.kind === 'text' ? `<p class="free-text">${escHtml(b.note).replace(/\n/g, '<br/>')}</p>` : `<div class="note"><strong>Commento / Analisi:</strong> ${escHtml(b.note).replace(/\n/g, '<br/>')}</div>`) : '';
      return `<section class="blk">
        <h2>${i + 1}. ${escHtml(b.title || 'Sezione')}</h2>
        ${b.filtersDesc ? `<div class="meta">${escHtml(b.badge ? `[${b.badge}] ` : '')}${escHtml(b.filtersDesc)}</div>` : ''}
        ${kpisHtml}${imgHtml}${tblHtml}${noteHtml}
        ${b.source ? `<div class="src">Fonte: ${escHtml(b.source)}</div>` : ''}
      </section>`;
    }).join('');
    w.document.write(`<!DOCTYPE html><html lang="it"><head><meta charset="UTF-8"/><title>${escHtml(rep.title)}</title>
      <style>
        body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0f172a;max-width:920px;margin:24px auto;padding:0 24px 48px;line-height:1.5;}
        .bar{display:flex;justify-content:flex-end;gap:8px;margin-bottom:16px;}
        .bar button{padding:7px 14px;border-radius:7px;border:1px solid #cbd5e1;background:#0b1f3a;color:#fff;font-weight:700;cursor:pointer;}
        h1{margin:0 0 6px;color:#0b1f3a;font-size:24px;border-bottom:3px solid #0d9488;padding-bottom:8px;}
        .sub{color:#475569;font-size:13px;margin-bottom:14px;}
        .summary{background:#f1f5f9;border-left:4px solid #1e4e79;padding:12px 14px;margin:14px 0 22px;font-size:13.5px;}
        .blk{margin-bottom:26px;page-break-inside:avoid;}
        h2{font-size:17px;color:#1e3a8a;margin:0 0 4px;}
        .meta{font-size:12px;color:#64748b;font-style:italic;margin-bottom:8px;}
        .kpis{display:flex;gap:10px;flex-wrap:wrap;margin:8px 0 12px;}
        .kpi{background:#f0f9ff;border:1px solid #bae6fd;border-radius:7px;padding:6px 10px;font-size:11.5px;}
        .kpi strong{display:block;font-size:14px;color:#0b1f3a;}
        .img-box{text-align:center;margin:10px 0;}
        .img-box img{max-width:100%;max-height:460px;border:1px solid #e2e8f0;border-radius:6px;}
        table{width:100%;border-collapse:collapse;font-size:11.5px;margin:8px 0;}
        th{background:#0b1f3a;color:#fff;text-align:left;padding:6px 7px;}
        td{padding:5px 7px;border-bottom:1px solid #e2e8f0;}
        tr:nth-child(even) td{background:#f8fafc;}
        .note{background:#fffbeb;border-left:4px solid #d97706;padding:9px 12px;margin-top:8px;font-size:12.5px;}
        .free-text{font-size:13.5px;margin:8px 0;}
        .src{font-size:11px;color:#64748b;font-style:italic;margin-top:6px;}
        .foot{margin-top:28px;padding-top:12px;border-top:1px solid #cbd5e1;font-size:11.5px;color:#475569;font-style:italic;}
        @media print{.bar{display:none;} body{margin:0;padding:12px;max-width:none;}}
      </style></head><body>
      <div class="bar"><button onclick="window.print()">Stampa / Salva PDF</button></div>
      <h1>${escHtml(rep.title)}</h1>
      <div class="sub">${escHtml([rep.subtitle, rep.author ? 'Autore: ' + rep.author : '', rep.dateStr ? 'Data: ' + rep.dateStr : ''].filter(Boolean).join(' · '))}</div>
      ${rep.summary ? `<div class="summary">${escHtml(rep.summary).replace(/\n/g, '<br/>')}</div>` : ''}
      ${blocksHtml}
      ${rep.footerNote ? `<div class="foot">${escHtml(rep.footerNote)}</div>` : ''}
      </body></html>`);
    w.document.close();
  }

  let aiFocusedReportTarget = null; // null | 'summary' | number (section index)

  function autoSizeRepTextarea(ta) {
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = Math.max(ta.scrollHeight, 34) + 'px';
  }

  function applyAiFocusVisual() {
    const mainEl = document.getElementById('rep-main');
    if (!mainEl) return;
    mainEl.querySelectorAll('.rep-ai-focused').forEach(el => el.classList.remove('rep-ai-focused'));
    if (aiFocusedReportTarget === 'summary') {
      const s = mainEl.querySelector('.rep-doc-summary-wrap');
      if (s) s.classList.add('rep-ai-focused');
    } else if (typeof aiFocusedReportTarget === 'number') {
      const sec = mainEl.querySelector(`.rep-doc-section[data-blk-idx="${aiFocusedReportTarget}"]`);
      if (sec) sec.classList.add('rep-ai-focused');
    }
  }

  function highlightReportPart(target) {
    const mainEl = document.getElementById('rep-main');
    if (!mainEl) return;
    let el = null;
    if (target === 'summary') el = mainEl.querySelector('.rep-doc-summary-wrap');
    else if (typeof target === 'number') el = mainEl.querySelector(`.rep-doc-section[data-blk-idx="${target}"]`);
    if (!el) return;
    el.classList.remove('rep-ai-updated');
    void el.offsetWidth;
    el.classList.add('rep-ai-updated');
    try { el.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (_) {}
    setTimeout(() => el.classList.remove('rep-ai-updated'), 1800);
  }

  function renderReportsStudio() {
    updateReportsBadge();
    const listEl = document.getElementById('rep-list');
    const mainEl = document.getElementById('rep-main');
    if (!listEl || !mainEl) return;

    if (!customReports.length) {
      listEl.innerHTML = `<div style="font-size:12px; color:var(--muted); padding:10px 4px;">Nessun report ancora creato.</div>`;
      mainEl.innerHTML = `
        <div class="card rep-empty-state">
          <h3>Componi i tuoi Report in un documento unico</h3>
          <p style="max-width:580px; margin:0 auto 18px; font-size:13.5px; line-height:1.6;">
            In ogni sezione dell'Osservatorio trovi il pulsante <strong>+ Report</strong> per inserire grafici e tabelle con i filtri esatti e la fonte ufficiale.
            Il report cresce come un <strong>unico documento continuo</strong>: clicca su qualsiasi parte per modificarla direttamente o chiedi all'<strong>Assistente AI</strong> di rielaborarla con il contesto completo del documento.
          </p>
          <button type="button" class="btn-add-rep btn-add-rep-lg" id="btn-rep-empty-new">+ Crea il tuo primo Report</button>
        </div>`;
      const bn = document.getElementById('btn-rep-empty-new');
      if (bn) bn.onclick = () => { createCustomReport('Nuovo Report di Indagine'); renderReportsStudio(); };
      return;
    }

    const rep = getActiveReport();
    const STATUS_LABELS = {
      bozza: { label: 'Bozza', bg: '#f1f5f9', fg: '#334155' },
      verifica: { label: 'In Verifica Legale', bg: '#fef3c7', fg: '#92400e' },
      pronto: { label: 'Pronto Pubblicazione', bg: '#dcfce7', fg: '#166534' },
    };
    const repStatusKey = STATUS_LABELS[rep.status] ? rep.status : 'bozza';

    listEl.innerHTML = customReports.map(r => {
      const stInfo = STATUS_LABELS[r.status] || STATUS_LABELS.bozza;
      return `
      <div class="rep-list-item ${r.id === rep.id ? 'active' : ''}" data-open-rep="${escHtml(r.id)}">
        <div style="min-width:0;">
          <div class="rep-list-title">${escHtml(r.title)}</div>
          <div class="rep-list-meta">
            <span style="display:inline-block;padding:0 5px;border-radius:4px;font-size:9.5px;font-weight:700;background:${stInfo.bg};color:${stInfo.fg};margin-right:4px;">${stInfo.label}</span>
            ${r.blocks.length} ${r.blocks.length === 1 ? 'parte' : 'parti'} · ${escHtml(r.dateStr || '')}
          </div>
        </div>
        <button type="button" class="rep-row-del" data-del-rep="${escHtml(r.id)}" title="Elimina report">&times;</button>
      </div>`;
    }).join('');

    listEl.querySelectorAll('[data-open-rep]').forEach(el => {
      el.onclick = (e) => {
        if (e.target.closest('[data-del-rep]')) return;
        activeReportId = el.dataset.openRep;
        aiFocusedReportTarget = null;
        renderReportsStudio();
        if (window.OSS_AGENT && window.OSS_AGENT.refreshReportContext) window.OSS_AGENT.refreshReportContext();
      };
    });
    listEl.querySelectorAll('[data-del-rep]').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const id = btn.dataset.delRep;
        const target = customReports.find(r => r.id === id);
        if (!target || !confirm(`Eliminare il report "${target.title}"?`)) return;
        customReports = customReports.filter(r => r.id !== id);
        if (activeReportId === id) activeReportId = customReports[0]?.id || '';
        aiFocusedReportTarget = null;
        saveCustomReports();
        renderReportsStudio();
        if (window.OSS_AGENT && window.OSS_AGENT.refreshReportContext) window.OSS_AGENT.refreshReportContext();
      };
    });

    const AI_SPARK = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5 C12.6 8.2 15.8 11.4 20.5 12 C15.8 12.6 12.6 15.8 12 20.5 C11.4 15.8 8.2 12.6 3.5 12 C8.2 11.4 11.4 8.2 12 3.5 Z"/></svg>';

    const sectionsHtml = rep.blocks.length ? rep.blocks.map((b, idx) => {
      const numStr = String(idx + 1).padStart(2, '0');
      const kpisHtml = (b.kpis && b.kpis.length)
        ? `<div class="rep-doc-kpis">${b.kpis.map(k => `<div class="rep-doc-kpi"><span>${escHtml(k.label)}</span><strong>${escHtml(k.value)}</strong></div>`).join('')}</div>` : '';
      const imgHtml = b.imageDataUrl
        ? `<figure class="rep-doc-figure"><img src="${b.imageDataUrl}" alt="${escHtml(b.title)}" /><figcaption><button type="button" class="rep-doc-subtle-btn" data-blk-act="rm-img" data-blk="${idx}">Rimuovi immagine</button></figcaption></figure>` : '';
      let tblHtml = '';
      if (b.headers && b.headers.length && b.rows && b.rows.length) {
        const cap = Math.min(b.rows.length, b.maxRows || 25);
        tblHtml = `
          <div class="rep-doc-tbl-box">
            <div class="rep-doc-tbl-meta">
              <span><strong>${fmtInt(b.rows.length)}</strong> righe · visualizzate <strong>${cap}</strong></span>
              <label>Esporta max:
                <select data-blk-max="${idx}" class="viz-mini-sel">
                  ${[10, 20, 25, 40, 60].map(n => `<option value="${n}" ${(b.maxRows || 25) === n ? 'selected' : ''}>${n} righe</option>`).join('')}
                </select>
              </label>
            </div>
            <div class="rep-doc-tbl-wrap">
              <table>
                <thead><tr><th class="rep-tbl-del-col"></th>${b.headers.map(h => `<th>${escHtml(h)}</th>`).join('')}</tr></thead>
                <tbody>${b.rows.slice(0, cap).map((r, rIdx) => `<tr><td class="rep-tbl-del-col"><button type="button" class="rep-row-del" data-blk-rmrow="${idx}:${rIdx}" title="Escludi questa riga">&times;</button></td>${b.headers.map((_, cIdx) => `<td>${escHtml(r[cIdx] == null ? '' : r[cIdx])}</td>`).join('')}</tr>`).join('')}</tbody>
              </table>
            </div>
          </div>`;
      }
      const provBits = [];
      if (b.source) provBits.push(`<span class="rep-prov-chip" title="Fonte dati ufficiale"><strong>Fonte:</strong> ${escHtml(b.source)}</span>`);
      if (b.filtersDesc) provBits.push(`<span class="rep-prov-chip rep-prov-filters" title="Filtri e contesto con cui sono stati estratti i dati"><strong>Filtri:</strong> ${escHtml(b.filtersDesc)}</span>`);
      else if (b.provenance) {
        const ps = formatProvenanceSummary(b.provenance);
        if (ps) provBits.push(`<span class="rep-prov-chip rep-prov-filters"><strong>Contesto:</strong> ${escHtml(ps)}</span>`);
      }

      const bSt = b.style || {};
      const secInlineStyle = [
        bSt.bgTint ? `background:${escHtml(bSt.bgTint)};` : '',
        bSt.accentColor ? `--ed-accent:${escHtml(bSt.accentColor)};` : '',
      ].filter(Boolean).join('');
      const h2InlineStyle = bSt.titleColor ? ` style="color:${escHtml(bSt.titleColor)};"` : '';

      return `
        <section class="rep-doc-section ${aiFocusedReportTarget === idx ? 'rep-ai-focused' : ''}" data-blk-idx="${idx}"${secInlineStyle ? ` style="${secInlineStyle}"` : ''}>
          <div class="rep-sec-head">
            <div class="rep-sec-title-row">
              <span class="rep-sec-num">${numStr}</span>
              <textarea rows="1" class="rep-doc-h2" data-blk-title="${idx}"${h2InlineStyle} placeholder="Titolo della parte..." aria-label="Titolo parte ${idx + 1}">${escHtml(b.title || '')}</textarea>
            </div>
            <div class="rep-sec-tools" role="toolbar" aria-label="Azioni parte ${idx + 1}">
              <button type="button" class="rep-sec-ai-btn" data-ai-focus="${idx}" title="Modifica questa parte con l'AI (ha il contesto di tutto il report, fonte e filtri)">${AI_SPARK} <span>Modifica con AI</span></button>
              <button type="button" class="rep-sec-ico-btn" data-blk-act="up" data-blk="${idx}" ${idx === 0 ? 'disabled' : ''} title="Sposta su">&uarr;</button>
              <button type="button" class="rep-sec-ico-btn" data-blk-act="down" data-blk="${idx}" ${idx === rep.blocks.length - 1 ? 'disabled' : ''} title="Sposta giù">&darr;</button>
              <button type="button" class="rep-sec-ico-btn" data-blk-act="insert-after" data-blk="${idx}" title="Inserisci paragrafo di testo dopo questa parte">+T</button>
              <button type="button" class="rep-sec-ico-btn" data-blk-act="dup" data-blk="${idx}" title="Duplica parte">⧉</button>
              <button type="button" class="rep-sec-ico-btn del-btn" data-blk-act="del" data-blk="${idx}" title="Elimina parte">&times;</button>
            </div>
          </div>
          ${provBits.length ? `<div class="rep-sec-prov">${b.badge ? `<span class="rep-prov-badge">${escHtml(b.badge)}</span>` : ''}${provBits.join('')}</div>` : (b.badge ? `<div class="rep-sec-prov"><span class="rep-prov-badge">${escHtml(b.badge)}</span></div>` : '')}
          ${kpisHtml}
          ${imgHtml}
          ${tblHtml}
          <div class="rep-doc-prose-wrap">
            <textarea class="rep-doc-prose" rows="${b.kind === 'text' ? 3 : 2}" data-blk-note="${idx}" placeholder="${b.kind === 'text' ? 'Clicca per scrivere il testo del paragrafo...' : 'Clicca per aggiungere analisi, raccordo narrativo o commento integrato nel documento...'}">${escHtml(b.note || '')}</textarea>
          </div>
        </section>`;
    }).join('') : `
      <div class="rep-doc-empty-body">
        <p>Questo documento è pronto per essere scritto. Aggiungi dati con <strong>+ Report</strong> da qualsiasi vista dell'Osservatorio, chiedi all'<strong>Assistente AI</strong> di costruire i capitoli, oppure inizia a scrivere un paragrafo qui sotto.</p>
      </div>`;

    const rSt = rep.style || {};
    const fontCssMap = {
      serif: 'Georgia, "Times New Roman", serif',
      sans: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
      mono: 'ui-monospace, Consolas, monospace',
    };
    const fsScaleMap = { compact: '13.5px', normal: '14.5px', large: '16px' };
    const sheetStyle = [
      rSt.accentColor ? `--ed-accent:${escHtml(rSt.accentColor)};` : '',
      rSt.fontFamily && fontCssMap[rSt.fontFamily] ? `--rep-doc-font:${fontCssMap[rSt.fontFamily]};` : '',
      rSt.fontSize && fsScaleMap[rSt.fontSize] ? `--rep-prose-fs:${fsScaleMap[rSt.fontSize]};` : '',
      rSt.headingColor ? `--rep-h2-col:${escHtml(rSt.headingColor)};` : '',
    ].filter(Boolean).join('');
    const titleInlineStyle = [
      rSt.titleColor ? `color:${escHtml(rSt.titleColor)};` : '',
      rSt.titleAlign ? `text-align:${escHtml(rSt.titleAlign)};` : '',
      rSt.fontFamily && fontCssMap[rSt.fontFamily] ? `font-family:${fontCssMap[rSt.fontFamily]};` : '',
    ].filter(Boolean).join('');
    const subInlineStyle = rSt.titleAlign ? ` style="text-align:${escHtml(rSt.titleAlign)};"` : '';
    const mastInlineStyle = rSt.accentColor ? ` style="border-bottom-color:${escHtml(rSt.accentColor)};"` : '';

    mainEl.innerHTML = `
      <div class="rep-doc-toolbar">
        <div class="rep-doc-tb-left">
          <span class="rep-doc-status-dot"></span>
          <span><strong>${rep.blocks.length}</strong> ${rep.blocks.length === 1 ? 'parte' : 'parti'} · clicca per modificare</span>
        </div>
        <div class="rep-export-bar">
          <button type="button" class="btn btn-sm rep-tb-ai-btn" id="btn-rep-ai-doc" title="Apri Assistente AI con il contesto completo di questo documento">${AI_SPARK} Chiedi all'AI</button>
          <button type="button" class="btn btn-outline btn-sm" id="btn-rep-legal-check" style="border-color:#b45309;color:#92400e;font-weight:700;" title="Revisione critica pre-pubblicazione: verifica tono prudente, fonti, filtri e rischi legali">&#9878; Check Legale</button>
          <button type="button" class="btn btn-docx btn-sm" id="btn-rep-dl-docx">Word .DOCX</button>
          <button type="button" class="btn btn-pdf btn-sm" id="btn-rep-dl-pdf">PDF</button>
          <button type="button" class="btn btn-outline btn-sm" id="btn-rep-share-one" title="Esporta solo questo dossier in .json modificabile da inviare a un collega o caporedattore">Passa .JSON</button>
          <button type="button" class="btn btn-outline btn-sm" id="btn-rep-print">Stampa</button>
          <button type="button" class="btn btn-outline btn-sm" id="btn-rep-dup-doc">Duplica</button>
        </div>
      </div>

      <article class="rep-doc-sheet" id="rep-doc-sheet"${sheetStyle ? ` style="${sheetStyle}"` : ''}>
        <header class="rep-doc-masthead"${mastInlineStyle}>
          <div class="rep-doc-kicker-row">
            <span class="rep-doc-kicker">OSSERVATORIO SPESA PUBBLICA ITALIA · DOSSIER INVESTIGATIVO</span>
            <span class="rep-doc-date">${escHtml(rep.dateStr || new Date().toLocaleDateString('it-IT'))}</span>
          </div>
          <textarea rows="1" id="rep-ed-title" class="rep-doc-title"${titleInlineStyle ? ` style="${titleInlineStyle}"` : ''} placeholder="Titolo del documento..." aria-label="Titolo del Report">${escHtml(rep.title)}</textarea>
          <textarea rows="1" id="rep-ed-sub" class="rep-doc-sub"${subInlineStyle} placeholder="Clicca per inserire sottotitolo o oggetto dell'inchiesta..." aria-label="Sottotitolo del Report">${escHtml(rep.subtitle || '')}</textarea>
          <div class="rep-doc-meta-line">
            <label class="rep-meta-inline">
              <span>Stato</span>
              <select id="rep-ed-status" style="background:${STATUS_LABELS[repStatusKey].bg}; color:${STATUS_LABELS[repStatusKey].fg}; border-radius:999px; padding:3px 9px;">
                <option value="bozza" ${repStatusKey === 'bozza' ? 'selected' : ''}>Bozza</option>
                <option value="verifica" ${repStatusKey === 'verifica' ? 'selected' : ''}>In Verifica Legale</option>
                <option value="pronto" ${repStatusKey === 'pronto' ? 'selected' : ''}>Pronto Pubblicazione</option>
              </select>
            </label>
            <label class="rep-meta-inline rep-meta-author">
              <span>Autore</span>
              <input type="text" id="rep-ed-author" value="${escHtml(rep.author || '')}" placeholder="Redazione / Gruppo di ricerca" />
            </label>
            <label class="rep-meta-inline">
              <span>Export</span>
              <select id="rep-ed-orient">
                <option value="portrait" ${rep.orientation !== 'landscape' ? 'selected' : ''}>A4 Verticale</option>
                <option value="landscape" ${rep.orientation === 'landscape' ? 'selected' : ''}>A4 Orizzontale</option>
              </select>
            </label>
          </div>
        </header>

        <section class="rep-doc-summary-wrap ${aiFocusedReportTarget === 'summary' ? 'rep-ai-focused' : ''}">
          <div class="rep-doc-sum-head">
            <span class="rep-doc-sum-label">Sintesi introduttiva</span>
            <button type="button" class="rep-sec-ai-btn" data-ai-focus="summary" title="Chiedi all'AI di riscrivere o aggiornare la sintesi leggendo tutto il documento">${AI_SPARK} <span>Modifica con AI</span></button>
          </div>
          <textarea id="rep-ed-summary" class="rep-doc-summary" rows="2" placeholder="Clicca per scrivere l'introduzione e le conclusioni chiave del report (oppure clicca 'Modifica con AI' per generarla automaticamente da tutte le parti)...">${escHtml(rep.summary || '')}</textarea>
        </section>

        <div class="rep-doc-body">
          ${sectionsHtml}
        </div>

        <div class="rep-doc-add-bar">
          <button type="button" class="rep-doc-add-btn" id="btn-rep-add-text">+ Aggiungi paragrafo di testo</button>
        </div>

        <footer class="rep-doc-footer">
          <div class="rep-doc-foot-label">Nota metodologica e fonti</div>
          <textarea id="rep-ed-footer" class="rep-doc-foot-ta" rows="2" placeholder="Nota metodologica e fonti ufficiali open-data...">${escHtml(rep.footerNote || '')}</textarea>
        </footer>
      </article>
    `;

    // Auto-size all seamless editorial textareas so the document extends smoothly as one block
    mainEl.querySelectorAll('textarea').forEach(ta => autoSizeRepTextarea(ta));

    // Bind live metadata editing
    const bindMeta = (id, prop) => {
      const el = document.getElementById(id);
      if (!el) return;
      if (prop === 'title' || prop === 'subtitle') {
        el.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); el.blur(); } };
      }
      el.oninput = el.onchange = () => {
        if (el.tagName === 'TEXTAREA') autoSizeRepTextarea(el);
        rep[prop] = (prop === 'title' || prop === 'subtitle') ? el.value.replace(/\r?\n/g, ' ') : el.value;
        rep.updatedAt = new Date().toISOString();
        saveCustomReports();
        if (prop === 'title') {
          const item = listEl.querySelector(`[data-open-rep="${rep.id}"] .rep-list-title`);
          if (item) item.textContent = rep.title || 'Senza titolo';
          if (window.OSS_AGENT && window.OSS_AGENT.refreshReportContext) window.OSS_AGENT.refreshReportContext();
        }
      };
    };
    bindMeta('rep-ed-title', 'title');
    bindMeta('rep-ed-sub', 'subtitle');
    bindMeta('rep-ed-author', 'author');
    bindMeta('rep-ed-orient', 'orientation');
    bindMeta('rep-ed-summary', 'summary');
    bindMeta('rep-ed-footer', 'footerNote');
    const stSel = document.getElementById('rep-ed-status');
    if (stSel) {
      stSel.onchange = () => {
        rep.status = stSel.value;
        rep.updatedAt = new Date().toISOString();
        saveCustomReports();
        if (window.OSS_NEWSROOM && window.OSS_NEWSROOM.isEnabled()) {
          window.OSS_NEWSROOM.pushDossier(rep).catch(() => {});
        }
        renderReportsStudio();
      };
    }

    const aiDocBtn = document.getElementById('btn-rep-ai-doc');
    if (aiDocBtn) {
      aiDocBtn.onclick = () => {
        aiFocusedReportTarget = null;
        applyAiFocusVisual();
        if (window.OSS_AGENT && window.OSS_AGENT.focusReportSection) window.OSS_AGENT.focusReportSection(null);
        else if (window.OSS_AGENT && window.OSS_AGENT.toggle) window.OSS_AGENT.toggle(true);
      };
    }
    const legalChkBtn = document.getElementById('btn-rep-legal-check');
    if (legalChkBtn) {
      legalChkBtn.onclick = () => {
        aiFocusedReportTarget = null;
        applyAiFocusVisual();
        if (window.OSS_AGENT && window.OSS_AGENT.runLegalReview) window.OSS_AGENT.runLegalReview();
        else if (window.OSS_AGENT && window.OSS_AGENT.toggle) { window.OSS_AGENT.toggle(true); window.OSS_AGENT.submitPrompt('Fai un check redazionale e rischio legale completo di questo report'); }
      };
    }

    mainEl.querySelectorAll('[data-ai-focus]').forEach(btn => {
      btn.onclick = () => {
        const raw = btn.dataset.aiFocus;
        const target = raw === 'summary' ? 'summary' : Number(raw);
        aiFocusedReportTarget = target;
        applyAiFocusVisual();
        if (window.OSS_AGENT && window.OSS_AGENT.focusReportSection) {
          window.OSS_AGENT.focusReportSection(target);
        } else if (window.OSS_AGENT && window.OSS_AGENT.toggle) {
          window.OSS_AGENT.toggle(true);
        }
      };
    });

    document.getElementById('btn-rep-add-text').onclick = () => {
      rep.blocks.push({
        id: genRepId('blk'),
        kind: 'text',
        badge: 'Testo',
        title: 'Analisi e conclusioni',
        filtersDesc: '',
        source: '',
        note: '',
        imageDataUrl: null,
        imgAspect: null,
        kpis: [], headers: [], rows: [], maxRows: 20
      });
      rep.updatedAt = new Date().toISOString();
      saveCustomReports();
      renderReportsStudio();
      const lastTa = mainEl.querySelector(`[data-blk-note="${rep.blocks.length - 1}"]`);
      if (lastTa) lastTa.focus();
      if (window.OSS_AGENT && window.OSS_AGENT.refreshReportContext) window.OSS_AGENT.refreshReportContext();
    };

    document.getElementById('btn-rep-dup-doc').onclick = () => {
      const copy = JSON.parse(JSON.stringify(rep));
      copy.id = genRepId('rep');
      copy.title = `${rep.title} (Copia)`;
      copy.updatedAt = new Date().toISOString();
      customReports.unshift(copy);
      activeReportId = copy.id;
      aiFocusedReportTarget = null;
      saveCustomReports();
      renderReportsStudio();
      showToast('Report duplicato!');
    };

    document.getElementById('btn-rep-dl-docx').onclick = () => {
      if (!rep.blocks.length && !rep.summary.trim()) {
        showToast('Aggiungi almeno una parte o una sintesi prima di scaricare il report.');
        return;
      }
      window.DocxExport.downloadCustomReport(rep);
      showToast(`Report Word (.docx) "${rep.title}" scaricato!`);
    };
    document.getElementById('btn-rep-dl-pdf').onclick = () => {
      if (!rep.blocks.length && !rep.summary.trim()) {
        showToast('Aggiungi almeno una parte o una sintesi prima di scaricare il report.');
        return;
      }
      exportCustomReportPdf(rep);
    };
    document.getElementById('btn-rep-print').onclick = () => openReportPrintPreview(rep);
    const bShareOne = document.getElementById('btn-rep-share-one');
    if (bShareOne) {
      bShareOne.onclick = () => {
        const safe = (rep.title || 'Dossier_Osservatorio').replace(/[^a-zA-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 44) || 'Dossier_Osservatorio';
        const payload = {
          app: 'OsservatorioSpesaPubblicaItalia_Dossier',
          version: 2,
          exportedAt: new Date().toISOString(),
          reports: [rep],
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `${safe}.ossp.json`;
        a.click();
        showToast(`Dossier "${rep.title}" esportato (.ossp.json): un collega può importarlo con "Importa .JSON"!`);
      };
    }

    // Inline editing events on every part
    mainEl.querySelectorAll('[data-blk-title]').forEach(inp => {
      inp.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); } };
      inp.oninput = () => {
        if (inp.tagName === 'TEXTAREA') autoSizeRepTextarea(inp);
        const i = Number(inp.dataset.blkTitle);
        if (rep.blocks[i]) {
          rep.blocks[i].title = inp.value.replace(/\r?\n/g, ' ');
          rep.updatedAt = new Date().toISOString();
          saveCustomReports();
          if (aiFocusedReportTarget === i && window.OSS_AGENT && window.OSS_AGENT.refreshReportContext) {
            window.OSS_AGENT.refreshReportContext();
          }
        }
      };
    });
    mainEl.querySelectorAll('[data-blk-note]').forEach(ta => {
      ta.oninput = () => {
        autoSizeRepTextarea(ta);
        const i = Number(ta.dataset.blkNote);
        if (rep.blocks[i]) {
          rep.blocks[i].note = ta.value;
          rep.updatedAt = new Date().toISOString();
          saveCustomReports();
        }
      };
    });
    mainEl.querySelectorAll('[data-blk-max]').forEach(sel => {
      sel.onchange = () => {
        const i = Number(sel.dataset.blkMax);
        if (rep.blocks[i]) { rep.blocks[i].maxRows = Number(sel.value); saveCustomReports(); renderReportsStudio(); }
      };
    });
    mainEl.querySelectorAll('[data-blk-rmrow]').forEach(btn => {
      btn.onclick = () => {
        const [bi, ri] = btn.dataset.blkRmrow.split(':').map(Number);
        if (rep.blocks[bi] && rep.blocks[bi].rows) {
          rep.blocks[bi].rows.splice(ri, 1);
          saveCustomReports();
          renderReportsStudio();
        }
      };
    });
    mainEl.querySelectorAll('[data-blk-act]').forEach(btn => {
      btn.onclick = () => {
        const i = Number(btn.dataset.blk);
        const act = btn.dataset.blkAct;
        if (act === 'up' && i > 0) {
          [rep.blocks[i - 1], rep.blocks[i]] = [rep.blocks[i], rep.blocks[i - 1]];
          if (aiFocusedReportTarget === i) aiFocusedReportTarget = i - 1;
        } else if (act === 'down' && i < rep.blocks.length - 1) {
          [rep.blocks[i + 1], rep.blocks[i]] = [rep.blocks[i], rep.blocks[i + 1]];
          if (aiFocusedReportTarget === i) aiFocusedReportTarget = i + 1;
        } else if (act === 'insert-after') {
          rep.blocks.splice(i + 1, 0, {
            id: genRepId('blk'),
            kind: 'text',
            badge: 'Testo',
            title: 'Approfondimento',
            filtersDesc: '',
            source: '',
            note: '',
            imageDataUrl: null, imgAspect: null, kpis: [], headers: [], rows: [], maxRows: 20
          });
        } else if (act === 'dup') {
          const copy = JSON.parse(JSON.stringify(rep.blocks[i]));
          copy.id = genRepId('blk');
          copy.title = `${copy.title} (copia)`;
          rep.blocks.splice(i + 1, 0, copy);
        } else if (act === 'del') {
          rep.blocks.splice(i, 1);
          if (aiFocusedReportTarget === i) aiFocusedReportTarget = null;
          else if (typeof aiFocusedReportTarget === 'number' && aiFocusedReportTarget > i) aiFocusedReportTarget -= 1;
        } else if (act === 'rm-img') {
          rep.blocks[i].imageDataUrl = null;
        }
        rep.updatedAt = new Date().toISOString();
        saveCustomReports();
        renderReportsStudio();
        if (window.OSS_AGENT && window.OSS_AGENT.refreshReportContext) window.OSS_AGENT.refreshReportContext();
      };
    });
  }

  function initReportStudioEvents() {
    updateReportsBadge();
    const navRepBtn = document.getElementById('btn-nav-reports');
    if (navRepBtn) navRepBtn.onclick = () => { switchTab('reports'); window.scrollTo({ top: 0, behavior: 'smooth' }); };

    const bNew = document.getElementById('btn-rep-new');
    if (bNew) bNew.onclick = () => { createCustomReport(`Report Indagine #${customReports.length + 1}`); renderReportsStudio(); };

    const bMap = document.getElementById('btn-rep-map');
    if (bMap) bMap.onclick = () => openReportPicker(captureMapPackage());
    const bExp = document.getElementById('btn-rep-explorer');
    if (bExp) bExp.onclick = () => openReportPicker(captureExplorerPackage());
    const bAnac = document.getElementById('btn-rep-anac');
    if (bAnac) bAnac.onclick = () => openReportPicker(captureAnacPackage());
    const bCmp = document.getElementById('btn-rep-compare');
    if (bCmp) bCmp.onclick = () => openReportPicker(captureComparePackage());
    const bWl = document.getElementById('btn-rep-watchlist');
    if (bWl) bWl.onclick = () => openReportPicker(captureWatchlistPackage());
    const bDr = document.getElementById('dr-btn-report');
    if (bDr) bDr.onclick = () => openReportPicker(captureMunicipalityPackage(state.currentDrawerMuni));

    // Delegated click for all [data-rep-chart] buttons
    document.addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-rep-chart]');
      if (!btn) return;
      openReportPicker(captureChartPackage(btn.dataset.repChart));
    });

    // Modal controls
    const bd = document.getElementById('rep-modal-backdrop');
    const bClose = document.getElementById('rep-modal-close');
    if (bClose) bClose.onclick = closeReportPicker;
    if (bd) bd.onclick = (e) => { if (e.target === bd) closeReportPicker(); };
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && bd && bd.style.display === 'flex') closeReportPicker();
      const lbd = document.getElementById('legal-modal-backdrop');
      if (e.key === 'Escape' && lbd && lbd.style.display === 'flex') lbd.style.display = 'none';
      const fbd = document.getElementById('foia-modal-backdrop');
      if (e.key === 'Escape' && fbd && fbd.style.display === 'flex') fbd.style.display = 'none';
    });

    // =========================================================================
    // FOIA Generator (Accesso Civico Generalizzato — art. 5 co. 2 D.Lgs. 33/2013)
    // =========================================================================
    function lookupEntityPec(cf, muniId) {
      let c = String(cf || '').trim().toUpperCase();
      if (/^\d+$/.test(c) && c.length < 11) c = c.padStart(11, '0');
      if (c && IPA_PEC.byCf && IPA_PEC.byCf[c]) {
        const [pec, codIpa, addr] = IPA_PEC.byCf[c];
        return { pec, codIpa, addr };
      }
      if (muniId && EXTRAS.ipa && EXTRAS.ipa[muniId]) {
        const code = String(EXTRAS.ipa[muniId]).toLowerCase();
        if (IPA_PEC.byIpa && IPA_PEC.byIpa[code]) {
          const [pec, addr] = IPA_PEC.byIpa[code];
          return { pec, codIpa: code, addr };
        }
        return { pec: '', codIpa: code, addr: '' };
      }
      return { pec: '', codIpa: '', addr: '' };
    }

    function buildFoiaDraft(tpl, ctx) {
      const oggi = new Date().toLocaleDateString('it-IT');
      const ente = ctx.ente || 'Amministrazione Pubblica';
      const cfTxt = ctx.cf ? ` (C.F. ${ctx.cf})` : '';
      let subject = '';
      let docs = [];
      let premessa = '';

      if (tpl === 'bilancio') {
        subject = `Istanza di accesso civico generalizzato (art. 5 co. 2 D.Lgs. 33/2013) — Documentazione contabile, debiti PCC e spese ${ente}`;
        premessa = ctx.details || `Con riferimento ai dati pubblici ufficiali di finanza locale (SIOPE Banca d'Italia e Piattaforma Crediti Commerciali MEF-RGS) relativi a ${ente}${cfTxt}:`;
        docs = [
          '1. Copia dell\'ultimo Rendiconto di gestione approvato con relativa Relazione dell\'Organo di Revisione (ex art. 239 TUEL) e prospetto del risultato di amministrazione;',
          '2. Elenco analitico delle voci di spesa classificate nei capitoli residuali/generici ("n.a.c.") e dei principali contenziosi/debiti fuori bilancio riconosciuti nell\'ultimo esercizio;',
          '3. Relazione sullo stato di restituzione di eventuali anticipazioni di tesoreria (art. 222 TUEL) e sulle misure adottate per il rispetto dei tempi di pagamento ai fornitori (PCC MEF-RGS).'
        ];
      } else if (tpl === 'partecipate') {
        subject = `Istanza di accesso civico generalizzato (art. 5 co. 2 D.Lgs. 33/2013) — Revisione periodica società partecipate (TUSP) ${ente}`;
        premessa = ctx.details || `Con riferimento al censimento ufficiale MEF Dipartimento dell'Economia (D.Lgs. 175/2016 — TUSP) delle partecipazioni societarie detenute da ${ente}${cfTxt}:`;
        docs = [
          '1. Copia dell\'ultima delibera di revisione periodica delle partecipazioni pubbliche (art. 20 D.Lgs. 175/2016) e della relazione tecnica allegata;',
          '2. Eventuali piani di razionalizzazione, contenimento dei costi di funzionamento o ripiano perdite relativi alle società partecipate in perdita o con parametri ex art. 20 co. 2 TUSP;',
          '3. Elenco dei corrispettivi e contratti di servizio in essere tra l\'Amministrazione e le società controllate/partecipate nell\'ultimo biennio.'
        ];
      } else {
        const refTag = ctx.cig ? `CIG ${ctx.cig}` : (ctx.cup ? `CUP ${ctx.cup}` : ente);
        subject = `Istanza di accesso civico generalizzato (art. 5 co. 2 D.Lgs. 33/2013) — Atti di affidamento ${refTag}`;
        premessa = ctx.details || `Con riferimento ai dati pubblici ANAC BDNCP relativi a ${ente}${cfTxt}:`;
        docs = [
          `1. Copia integrale della determina a contrarre e del provvedimento di aggiudicazione/affidamento${ctx.cig ? ` relativi al CIG ${ctx.cig}` : (ctx.cup ? ` relativi ai CIG collegati al CUP ${ctx.cup}` : '')}, comprensivi della motivazione della procedura adottata;`,
          '2. Eventuali verbali di gara, elenco delle offerte pervenute, perizie di variante in corso d\'opera o atti di somma urgenza/proroga tecnica;',
          '3. Stato di avanzamento lavori/servizi (SAL), certificato di regolare esecuzione o collaudo e prospetto finale delle somme liquidate.'
        ];
      }

      const body = [
        `Spett.le ${ente}${cfTxt}`,
        `Alla c.a. del Responsabile della Prevenzione della Corruzione e della Trasparenza (RPCT)`,
        `e dell'Ufficio Relazioni con il Pubblico / Protocollo Generale`,
        ctx.pec ? `Trasmessa via PEC a: ${ctx.pec}` : `Trasmessa via PEC istituzionale`,
        '',
        `Il/La sottoscritto/a [NOME E COGNOME], nato/a a [LUOGO] il [GG/MM/AAAA], residente in [INDIRIZZO], recapito PEC/email per le comunicazioni: [TUA_PEC_O_EMAIL],`,
        '',
        `PREMESSO CHE`,
        premessa,
        '',
        `CHIEDE`,
        `ai sensi e per gli effetti dell'art. 5, comma 2, del D.Lgs. 14 marzo 2013, n. 33 (Accesso Civico Generalizzato — FOIA), il rilascio in formato elettronico aperto (PDF/CSV) della seguente documentazione:`,
        ...docs,
        '',
        `MODALITÀ DI RISPOSTA E TERMINI`,
        `Si richiede l'invio dei documenti in formato digitale all'indirizzo sopra indicato, senza alcun onere a carico del richiedente (art. 5 co. 4 D.Lgs. 33/2013). Si ricorda che il procedimento deve concludersi con provvedimento espresso e motivato entro 30 giorni dalla presentazione dell'istanza (art. 5 co. 6 D.Lgs. 33/2013; Circolare Funzione Pubblica n. 2/2017).`,
        '',
        `Luogo e data: [CITTÀ], ${oggi}`,
        `Firma: [NOME E COGNOME]`
      ].join('\n');

      return { subject, body };
    }

    function syncFoiaMailto() {
      const a = document.getElementById('foia-btn-mailto');
      if (!a || !currentFoiaCtx) return;
      const pec = currentFoiaCtx.pec || '';
      const subj = encodeURIComponent(document.getElementById('foia-subject')?.value || '');
      const body = encodeURIComponent((document.getElementById('foia-body')?.value || '').slice(0, 1750));
      a.href = `mailto:${encodeURIComponent(pec)}?subject=${subj}&body=${body}`;
    }

    function openFoiaModal(ctx) {
      const fbd = document.getElementById('foia-modal-backdrop');
      if (!fbd) return;
      const info = lookupEntityPec(ctx.cf, ctx.muniId);
      currentFoiaCtx = { ...ctx, pec: info.pec, codIpa: info.codIpa, addr: info.addr };
      const destBox = document.getElementById('foia-dest-box');
      if (destBox) {
        destBox.innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
            <div>
              <strong style="color:var(--navy-900); font-size:13.5px;">${escHtml(ctx.ente)}</strong>
              ${ctx.cf ? `<span style="color:var(--subtle); margin-left:6px;">CF: ${escHtml(ctx.cf)}</span>` : ''}
              ${info.addr ? `<div style="font-size:11.5px; color:var(--muted); margin-top:2px;">Sede IndicePA: ${escHtml(info.addr)}</div>` : ''}
            </div>
            <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
              ${info.pec
                ? `<span class="badge b-teal" style="font-size:11.5px; padding:4px 8px;">PEC: ${escHtml(info.pec)}</span>
                   <button type="button" class="btn btn-outline btn-sm" id="foia-copy-pec" style="padding:3px 8px; font-size:11px;">Copia PEC</button>`
                : `<span class="badge b-amber">PEC non in cache — verifica su indicepa.gov.it</span>`}
            </div>
          </div>`;
        const bcp = document.getElementById('foia-copy-pec');
        if (bcp && info.pec) {
          bcp.onclick = () => {
            navigator.clipboard?.writeText(info.pec).catch(() => {});
            showToast(`PEC copiata: ${info.pec}`);
          };
        }
      }
      const sel = document.getElementById('foia-tpl-sel');
      const tpl = ctx.defaultTpl || 'appalti';
      if (sel) sel.value = tpl;
      const draft = buildFoiaDraft(tpl, currentFoiaCtx);
      const sEl = document.getElementById('foia-subject');
      const bEl = document.getElementById('foia-body');
      if (sEl) sEl.value = ctx.customSubject || draft.subject;
      if (bEl) bEl.value = ctx.customBody || draft.body;
      syncFoiaMailto();
      fbd.style.display = 'flex';
    }
    window._ossOpenFoia = openFoiaModal;
    window._ossOpenReport = openReportPicker;

    const fbd = document.getElementById('foia-modal-backdrop');
    const fClose = document.getElementById('foia-modal-close');
    if (fClose && fbd) fClose.onclick = () => { fbd.style.display = 'none'; };
    if (fbd) fbd.onclick = (e) => { if (e.target === fbd) fbd.style.display = 'none'; };
    const fTpl = document.getElementById('foia-tpl-sel');
    if (fTpl) {
      fTpl.onchange = () => {
        if (!currentFoiaCtx) return;
        const d = buildFoiaDraft(fTpl.value, currentFoiaCtx);
        document.getElementById('foia-subject').value = d.subject;
        document.getElementById('foia-body').value = d.body;
        syncFoiaMailto();
      };
    }
    const fSubj = document.getElementById('foia-subject');
    const fBody = document.getElementById('foia-body');
    if (fSubj) fSubj.oninput = syncFoiaMailto;
    if (fBody) fBody.oninput = syncFoiaMailto;

    const fCopy = document.getElementById('foia-btn-copy');
    if (fCopy) {
      fCopy.onclick = () => {
        const txt = `OGGETTO: ${document.getElementById('foia-subject')?.value || ''}\n\n${document.getElementById('foia-body')?.value || ''}`;
        navigator.clipboard?.writeText(txt).catch(() => {});
        showToast('Testo istanza FOIA copiato negli appunti!');
      };
    }
    const fTxt = document.getElementById('foia-btn-txt');
    if (fTxt) {
      fTxt.onclick = () => {
        const txt = `OGGETTO: ${document.getElementById('foia-subject')?.value || ''}\n\n${document.getElementById('foia-body')?.value || ''}`;
        const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        const safe = (currentFoiaCtx?.ente || 'Ente').replace(/[^a-zA-Z0-9]+/g, '_').slice(0, 36);
        a.download = `Istanza_FOIA_${safe}.txt`;
        a.click();
        showToast('Istanza FOIA scaricata in .TXT!');
      };
    }
    const fDocx = document.getElementById('foia-btn-docx');
    if (fDocx) {
      fDocx.onclick = () => {
        if (!window.DocxExport || !window.DocxExport.downloadFoiaLetter) return;
        const safe = (currentFoiaCtx?.ente || 'Ente').replace(/[^a-zA-Z0-9]+/g, '_').slice(0, 36);
        window.DocxExport.downloadFoiaLetter({
          ente: currentFoiaCtx?.ente || '',
          cf: currentFoiaCtx?.cf || '',
          pec: currentFoiaCtx?.pec || '',
          addr: currentFoiaCtx?.addr || '',
          subject: document.getElementById('foia-subject')?.value || '',
          bodyText: document.getElementById('foia-body')?.value || '',
          filename: `Istanza_FOIA_${safe}`
        });
        showToast('Istanza FOIA scaricata in .DOCX!');
      };
    }

    // Drawer FOIA button (Comune OR ANAC Public Entity)
    const drFoiaBtn = document.getElementById('dr-btn-foia');
    if (drFoiaBtn) {
      drFoiaBtn.onclick = () => {
        if (state.currentDrawerMuni) {
          const m = state.currentDrawerMuni;
          const sigs = [];
          if (m.l1 > 0) sigs.push(`anticipazioni di tesoreria art. 222 TUEL non restituite (${fmtEur(m.l1)})`);
          if (m.tmr25 != null && m.tmr25 > 0) sigs.push(`ritardo medio pagamenti fornitori PCC (+${m.tmr25.toFixed(0)} gg, debito scaduto ${fmtEur(m.deb25 || 0)})`);
          if (m.nacPct >= 15) sigs.push(`quota spesa in voci generiche n.a.c. pari al ${m.nacPct.toFixed(1)}%`);
          if (m.cont25 > 0) sigs.push(`spese per contenziosi e risarcimenti pari a ${fmtEur(m.cont25)}`);
          openFoiaModal({
            ente: `COMUNE DI ${m.ente} (${m.prov})`,
            cf: m.cf || '',
            muniId: m.id,
            defaultTpl: 'bilancio',
            details: `Con riferimento ai dati pubblici ufficiali (SIOPE Banca d'Italia 2025 e MEF-RGS PCC) relativi al Comune di ${m.ente} (${m.reg}), in particolare per approfondire: ${sigs.length ? sigs.join('; ') : 'la rendicontazione contabile e i pagamenti ai fornitori'}.`
          });
        } else if (state.currentDrawerAnac) {
          const e = state.currentDrawerAnac;
          openFoiaModal({
            ente: e.n,
            cf: e.cf || '',
            defaultTpl: 'appalti',
            details: `Con riferimento ai dati pubblici ANAC BDNCP (2017–2026) relativi a ${e.n} (C.F. ${e.cf}, ${fmtInt(e.cnt)} procedure per ${fmtEur(e.eur)}), in particolare agli indicatori: ${rfLabelsText(e.mask) || 'procedure di affidamento e varianti'}.`
          });
        } else if (state.currentDrawerSan) {
          const e = state.currentDrawerSan;
          openFoiaModal({
            ente: e.n,
            cf: e.cf || '',
            defaultTpl: 'bilancio',
            details: `Con riferimento ai dati pubblici ufficiali (Banca d'Italia SIOPE Sanità 2025 e MEF-RGS PCC) relativi a ${e.n} (${e.r}, C.F. ${e.cf || 'n/d'}), in particolare su spesa operativa (${fmtEur(e.op25)}), consulenze/interinali sanitari cod. 3136 (${fmtEur(e.gett)}), risarcimenti danni cod. 5597 (${fmtEur(e.ris)}) e debito fornitori PCC (${e.deb != null ? fmtEur(e.deb) : 'n/d'}).`
          });
        }
      };
    }

    // Bridges for external Cig Search 6M module
    window.__ospOpenFoia = (ctx) => openFoiaModal(ctx);
    window.__ospOpenSupplier = (piva) => openUnifiedSupplierDossier(piva);
    window.__ospCopyShare = (params, label) => copyShareLink(buildShareUrl(params), label);
    window.__ospAddSearchToReport = (d) => {
      openReportPicker({
        kind: 'table',
        badge: 'RICERCA INTEGRALE 6M CIG',
        title: d.title || 'Indagine Appalti 6M CIG',
        subtitle: `Archivio ${String(d.reg || '').toUpperCase()} · Periodo ${d.yrFrom}–${d.yrTo} · ${fmtInt(d.kpi.cnt)} CIG (${fmtEur(d.kpi.tot_eur)})`,
        metaChips: [
          `CIG: ${fmtInt(d.kpi.cnt)}`,
          `Valore: ${fmtEur(d.kpi.tot_eur)}`,
          `Diretti: ${fmtInt(d.kpi.dir_cnt)}`,
          `1-Off.: ${fmtInt(d.kpi.sb_cnt)}`,
          `Soglia 97-100%: ${fmtInt(d.kpi.surg_cnt)}`
        ],
        headers: ['Data', 'Ente', 'Oggetto', 'Impresa', 'Importo', 'CIG'],
        rows: (d.rows || []).map(r => [r.dt || r.yr, r.sa, (r.obj || '').slice(0, 90), r.w || '—', fmtEur(r.eur), r.cig])
      });
    };

    // Global click delegation (capture phase) for row-level FOIA buttons (CIG & CUP)
    document.addEventListener('click', (ev) => {
      const btnCig = ev.target.closest('[data-foia-cig]');
      if (btnCig) {
        ev.stopPropagation();
        ev.preventDefault();
        const cig = btnCig.dataset.foiaCig;
        const c = (RADAR.cases || []).find(x => x.cig === cig);
        if (c) {
          openFoiaModal({
            ente: c.sa, cf: c.cfSa || '', muniId: c.cid || '', cig: c.cig,
            defaultTpl: 'appalti',
            details: `Con riferimento all'affidamento pubblico identificato dal CIG ${c.cig} (${c.yr || ''}, importo ${fmtEur(c.imp)}, oggetto: "${c.ogg}", aggiudicatario: ${c.w}) bandito da ${c.sa} (fonte ANAC BDNCP Open Data).`
          });
        }
        return;
      }
      const btnCup = ev.target.closest('[data-foia-cup]');
      if (btnCup) {
        ev.stopPropagation();
        ev.preventDefault();
        const cup = btnCup.dataset.foiaCup;
        const x = (FOR_CUP.fragCups || []).find(r => r.cup === cup);
        if (x) {
          const matchEnt = !x.cid ? (RADAR.entities || []).find(e => e.n === x.sa) : null;
          openFoiaModal({
            ente: x.sa, cf: x.cf || (matchEnt ? matchEnt.cf : ''), muniId: x.cid || '', cup: x.cup,
            defaultTpl: 'appalti',
            details: `Con riferimento al progetto pubblico identificato dal CUP ${x.cup} ("${x.ogg}", periodo ${x.yrs}), cui risultano associati in ANAC BDNCP ${fmtInt(x.nC)} CIG complessivi per ${fmtEur(x.totE)} (di cui ${fmtInt(x.nSub)} affidamenti diretti sotto soglia per ${fmtEur(x.dirE)}, es. CIG ${(x.cigs || []).join(', ')}).`
          });
        }
        return;
      }
      const btnEu = ev.target.closest('[data-foia-eu]');
      if (btnEu) {
        ev.stopPropagation();
        ev.preventDefault();
        const key = btnEu.dataset.foiaEu;
        const x = (EU_COH.stalled || []).find((r, i) => (r.cup || String(i)) === key);
        if (x) {
          openFoiaModal({
            ente: x.att || x.r, cf: x.attCf || '', cup: x.cup || '',
            defaultTpl: 'appalti',
            details: `Con riferimento al progetto cofinanziato da fondi UE OpenCoesione (${x.cyc}, ${x.fnd}) "${x.tit}"${x.cup ? ` (CUP ${x.cup})` : ''}, finanziato per ${fmtEur(x.fin)} con pagamenti registrati pari a ${fmtEur(x.pag)} (${x.pagP}%, stato: ${x.st}).`
          });
        }
        return;
      }
      const pivaEl = ev.target.closest('[data-open-piva]');
      if (pivaEl && !ev.target.closest('a') && !ev.target.closest('button')) {
        ev.stopPropagation();
        openUnifiedSupplierDossier(pivaEl.dataset.openPiva, pivaEl.dataset.pivaName || '');
      }
    }, true);

    // Legal / GDPR / Open Data Licenses modal
    const lbd = document.getElementById('legal-modal-backdrop');
    const bLegalOpen = document.getElementById('btn-open-legal');
    const bLegalClose = document.getElementById('legal-modal-close');
    if (bLegalOpen && lbd) bLegalOpen.onclick = () => { lbd.style.display = 'flex'; };
    if (bLegalClose && lbd) bLegalClose.onclick = () => { lbd.style.display = 'none'; };
    if (lbd) lbd.onclick = (e) => { if (e.target === lbd) lbd.style.display = 'none'; };

    const bm = window.BUILD_META;
    const stampEl = document.getElementById('legal-build-stamp');
    if (bm && stampEl) {
      stampEl.textContent = `Verifica GDPR (0 CF personali) & aggiornamento automatico: ${bm.updatedAtIt}${bm.viminaleDate ? ` · Viminale DAIT ${bm.viminaleDate}` : ''}.`;
    }
    const bCreate = document.getElementById('btn-rep-modal-create');
    if (bCreate) {
      bCreate.onclick = () => {
        const name = (document.getElementById('rep-modal-new-name')?.value || '').trim() || `Report Indagine #${customReports.length + 1}`;
        const rep = createCustomReport(name);
        addPendingPackageToReport(rep.id);
      };
    }

    // Export / Import all custom reports as JSON
    const bExpJson = document.getElementById('btn-rep-export-json');
    if (bExpJson) {
      bExpJson.onclick = () => {
        const payload = { app: 'OsservatorioSpesaPubblicaItalia_Reports', version: 1, exportedAt: new Date().toISOString(), reports: customReports };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `Osservatorio_Report_Studio_${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        showToast(`Esportati ${customReports.length} report in .JSON!`);
      };
    }
    const bImpJson = document.getElementById('btn-rep-import-json');
    const impInput = document.getElementById('rep-import-file');
    if (bImpJson && impInput) {
      bImpJson.onclick = () => impInput.click();
      impInput.onchange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const data = JSON.parse(reader.result);
            const arr = Array.isArray(data.reports) ? data.reports
              : (data && data.report && Array.isArray(data.report.blocks) ? [data.report]
                : (data && data.title && Array.isArray(data.blocks) ? [data]
                  : (Array.isArray(data) ? data : null)));
            if (!arr) throw new Error('Formato non valido');
            let added = 0;
            for (const r of arr) {
              if (r && r.title && Array.isArray(r.blocks)) {
                customReports.unshift({ ...r, id: genRepId('rep') });
                added += 1;
              }
            }
            activeReportId = customReports[0]?.id || '';
            saveCustomReports();
            renderReportsStudio();
            showToast(`Importati ${added} report!`);
          } catch {
            showToast('File .JSON non valido.');
          }
          impInput.value = '';
        };
        reader.readAsText(file, 'utf-8');
      };
    }
  }

  // =========================================================================
  // 14. Shareable URL Deep-Links (?comune=, ?asl=, ?ente=, ?piva=, ?tab=&sv=&reg=)
  // =========================================================================
  function buildShareUrl(paramsObj) {
    const base = window.location.href.split('?')[0].split('#')[0];
    const usp = new URLSearchParams();
    for (const [k, v] of Object.entries(paramsObj || {})) {
      if (v !== undefined && v !== null && String(v).trim() !== '') usp.set(k, String(v).trim());
    }
    const qs = usp.toString();
    return qs ? `${base}?${qs}` : base;
  }

  function copyShareLink(url, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url)
        .then(() => showToast(`Link diretto copiato (${label})!`))
        .catch(() => showToast(`Link: ${url}`));
    } else {
      showToast(`Link: ${url}`);
    }
    try {
      if (window.location.protocol !== 'file:') window.history.replaceState(null, '', url);
    } catch {}
  }

  function buildCurrentViewShareParams() {
    const p = { tab: state.activeTab };
    if (state.activeTab === 'overview' || state.activeTab === 'explorer') {
      if (state.geoRegion) p.reg = state.geoRegion;
      if (state.geoProvince) p.prov = state.geoProvince;
      if (state.year && state.year !== 2025) p.yr = state.year;
      if (state.activeTab === 'explorer' && state.expSubView && state.expSubView !== 'table') p.esv = state.expSubView;
      if (state.activeTab === 'explorer' && state.expSearch) p.q = state.expSearch;
    } else if (state.activeTab === 'appalti') {
      if (state.anacSubView) p.sv = state.anacSubView;
      if (state.anacReg) p.reg = state.anacReg;
      if (state.anacSearch) p.q = state.anacSearch;
    } else if (state.activeTab === 'tutorials') {
      if (state.activeTutorial) p.vid = state.activeTutorial;
    } else if (state.activeTab === 'cerca' && window.CIG_SEARCH) {
      const cs = window.CIG_SEARCH.getState();
      if (cs.reg) p.sreg = cs.reg;
      if (cs.q) p.sq = cs.q;
      if (cs.sa) p.ssa = cs.sa;
      if (cs.win) p.swin = cs.win;
      if (cs.yrFrom && cs.yrFrom !== 2017) p.sy1 = cs.yrFrom;
      if (cs.yrTo && cs.yrTo !== 2026) p.sy2 = cs.yrTo;
    }
    return p;
  }

  function wireDeepLinkButtons() {
    const bView = document.getElementById('btn-share-view');
    if (bView) {
      bView.onclick = () => copyShareLink(buildShareUrl(buildCurrentViewShareParams()), 'vista corrente');
    }
    const bDr = document.getElementById('dr-btn-share');
    if (bDr) {
      bDr.onclick = () => {
        const params = state.currentDrawerShare || buildCurrentViewShareParams();
        copyShareLink(buildShareUrl(params), 'scheda corrente');
      };
    }
  }

  function applyUrlDeepLink() {
    const rawSearch = window.location.search || (window.location.hash && window.location.hash.includes('=') ? '?' + window.location.hash.slice(1) : '');
    if (!rawSearch || rawSearch.length < 2) return;
    const usp = new URLSearchParams(rawSearch);
    const reg = (usp.get('reg') || '').trim().toUpperCase();
    const prov = (usp.get('prov') || '').trim();
    const tab = (usp.get('tab') || '').trim().toLowerCase();
    const sv = (usp.get('sv') || '').trim().toLowerCase();
    const esv = (usp.get('esv') || '').trim().toLowerCase();
    const q = (usp.get('q') || '').trim();
    const yr = Number(usp.get('yr') || 0);
    const comuneParam = (usp.get('comune') || '').trim();
    const aslParam = (usp.get('asl') || '').trim();
    const enteParam = (usp.get('ente') || '').trim();
    const pivaParam = (usp.get('piva') || '').trim();
    const vidParam = (usp.get('vid') || '').trim().toLowerCase();
    if (vidParam && TUTORIAL_VIDEOS.some(v => v.id === vidParam)) state.activeTutorial = vidParam;

    if (yr && YEARS.includes(yr)) state.year = yr;
    if (reg) {
      populateAnacRegDropdown();
      state.geoRegion = reg;
      state.anacReg = reg;
      syncGeoDropdowns();
      const arSel = document.getElementById('anac-reg');
      if (arSel) arSel.value = reg;
    }
    if (prov) { state.geoProvince = prov; syncGeoDropdowns(); }

    if (sv) {
      state.anacSubView = sv;
      if (q) {
        state.anacSearch = q;
        const asEl = document.getElementById('anac-search');
        if (asEl) asEl.value = q;
      }
      if (typeof window.syncAnacMacroGroup === 'function') window.syncAnacMacroGroup();
      switchTab('appalti');
    } else if (esv) {
      state.expSubView = esv;
      document.querySelectorAll('#exp-subview-ctrl .seg-btn').forEach(x => x.classList.toggle('active', x.dataset.esv === esv));
      if (q) {
        state.expSearch = q;
        const esEl = document.getElementById('exp-search');
        if (esEl) esEl.value = q;
      }
      switchTab('explorer');
    } else if (tab === 'cerca') {
      switchTab('cerca');
      if (window.CIG_SEARCH) {
        window.CIG_SEARCH.init({
          sreg: (usp.get('sreg') || '').trim().toLowerCase(),
          sq: (usp.get('sq') || '').trim(),
          ssa: (usp.get('ssa') || '').trim(),
          swin: (usp.get('swin') || '').trim(),
          sy1: usp.get('sy1'),
          sy2: usp.get('sy2')
        });
      }
    } else if (tab && ['home', 'overview', 'explorer', 'appalti', 'workspace', 'dossiers', 'reports', 'tutorials'].includes(tab)) {
      if (tab === 'explorer' && q) {
        state.expSearch = q;
        const esEl = document.getElementById('exp-search');
        if (esEl) esEl.value = q;
      } else if (tab === 'appalti' && q) {
        state.anacSearch = q;
        const asEl = document.getElementById('anac-search');
        if (asEl) asEl.value = q;
      }
      switchTab(tab);
    } else if (reg || prov || yr) {
      switchTab('overview');
      refreshAll();
    }

    if (comuneParam) {
      const nq = normTxt(comuneParam);
      const m = COMUNI.find(x => x.ist === comuneParam || x.id === comuneParam || x.cf === comuneParam)
        || COMUNI.find(x => normTxt(x.ente) === nq)
        || COMUNI.find(x => normTxt(x.ente).startsWith(nq));
      if (m) openDrawer(m);
    } else if (aslParam) {
      const sanEnt = (SAN_LEA.entities || []).find(x => x.cf === aslParam);
      if (sanEnt) {
        state.anacSubView = 'sanita';
        if (typeof window.syncAnacMacroGroup === 'function') window.syncAnacMacroGroup('pa');
        switchTab('appalti');
        openSanEntityDrawer(sanEnt);
      }
    } else if (enteParam) {
      const aEnt = (RADAR.entities || []).find(x => x.cf === enteParam);
      if (aEnt) {
        switchTab('appalti');
        openAnacEntityDrawer(aEnt);
      } else {
        const mEnt = (PUBFIN.macro || []).find(x => x.cf === enteParam);
        if (mEnt) {
          state.anacSubView = 'macro';
          if (typeof window.syncAnacMacroGroup === 'function') window.syncAnacMacroGroup('pa');
          switchTab('appalti');
          openMacroEntityDrawer(mEnt);
        }
      }
    } else if (pivaParam && /^\d{11}$/.test(pivaParam)) {
      openUnifiedSupplierDossier(pivaParam);
    }
  }

  window.OSS_API = {
    switchTab,
    renderAppaltiTab,
    openDrawerById,
    openUnifiedSupplierDossier,
    openAnacEntityDrawer,
    openMacroEntityDrawer,
    getState: () => state,
    getScreenContext: () => {
      const dr = document.getElementById('drawer-backdrop');
      const drOpen = Boolean(dr && (dr.classList.contains('open') || getComputedStyle(dr).display !== 'none'));
      const drTitle = drOpen ? ((document.getElementById('dr-title') || {}).textContent || '').trim() : '';
      const drSub = drOpen ? ((document.getElementById('dr-meta') || {}).textContent || '').trim() : '';
      const curM = drOpen && state.drawerId ? COMUNI.find(x => x.id === state.drawerId) : null;
      const alephEl = document.getElementById('oss-aleph-input');
      const alephVisible = Boolean(alephEl && alephEl.offsetParent !== null);
      const alephQ = alephVisible ? (alephEl.value || '').trim() : '';
      const polSubTab = (state.activeTab === 'appalti' && state.anacSubView === 'politica' && window.POLITICA_UI && window.POLITICA_UI.getActiveTab)
        ? window.POLITICA_UI.getActiveTab() : '';
      const compared = (state.compareIds || []).map(id => COMUNI.find(x => x.id === id)).filter(Boolean).map(c => `${c.ente} (${c.sigla})`);
      return {
        activeTab: state.activeTab || 'home',
        anacSubView: state.anacSubView || '',
        politicaSubTab: polSubTab,
        expSubView: state.expSubView || '',
        year: state.year || '',
        region: state.region || '',
        proxy: state.proxy || '',
        search: (state.search || '').trim(),
        alephQuery: alephQ,
        comparedComuni: compared,
        drawerOpen: drOpen,
        drawerTitle: drTitle,
        drawerSub: drSub,
        drawerComune: curM ? {
          id: curM.id, ente: curM.ente, prov: curM.sigla || curM.prov, reg: curM.reg, cf: curM.cf,
          pop: curM.pop, totE: curM.totE, totU: curM.totU, deb25: curM.deb25, tmr25: curM.tmr25, recAny: curM.recAny,
        } : null,
      };
    },
    lookupIpaPec: (cf) => {
      const clean = String(cf || '').trim();
      if (!clean) return null;
      const raw = (IPA_PEC && IPA_PEC.byCf && IPA_PEC.byCf[clean]) || null;
      if (Array.isArray(raw)) return { pec: raw[0] || '', prov: raw[1] || '', addr: raw[2] || '' };
      if (raw && typeof raw === 'object') return raw;
      return null;
    },
    openEntityByQuery: (qStr) => {
      const ql = String(qStr || '').trim().toLowerCase();
      if (!ql) return { ok: false };
      const bestComune = (term) => {
        const cands = COMUNI.filter(c => {
          const en = c.ente.toLowerCase();
          return en === term || (c.cf && c.cf === term) || en.startsWith(term + ' ') || en.includes(term);
        });
        if (!cands.length) return null;
        cands.sort((a, b) => {
          const ae = a.ente.toLowerCase(), be = b.ente.toLowerCase();
          const sa = (ae === term ? 3 : ae.startsWith(term + ' ') ? 2 : 1);
          const sb = (be === term ? 3 : be.startsWith(term + ' ') ? 2 : 1);
          if (sb !== sa) return sb - sa;
          return (b.pop || 0) - (a.pop || 0);
        });
        return cands[0];
      };
      const cExact = bestComune(ql);
      if (cExact) { openDrawerById(cExact.id); return { ok: true, kind: 'comune', label: `${cExact.ente} (${cExact.sigla})`, cf: cExact.cf }; }
      const anEnt = ((window.ANAC_RADAR && window.ANAC_RADAR.entities) || []).find(e => (e.cf && e.cf === ql) || (e.n && e.n.toLowerCase().includes(ql)));
      if (anEnt && typeof openAnacEntityDrawer === 'function') { openAnacEntityDrawer(anEnt); return { ok: true, kind: 'ente_anac', label: anEnt.n, cf: anEnt.cf }; }
      const sup = ((window.ANAC_RADAR && window.ANAC_RADAR.suppliers) || []).find(s => (s.cf && s.cf === ql) || (s.n && s.n.toLowerCase().includes(ql)));
      if (sup && typeof openUnifiedSupplierDossier === 'function') { openUnifiedSupplierDossier(sup.cf); return { ok: true, kind: 'impresa', label: sup.n, cf: sup.cf }; }
      return { ok: false };
    },
    compareComuniByNames: (names) => {
      const list = Array.isArray(names) ? names : [];
      const found = [];
      for (const nm of list) {
        const ql = String(nm || '').trim().toLowerCase();
        if (!ql) continue;
        const cands = COMUNI.filter(c => {
          const en = c.ente.toLowerCase();
          return en === ql || en.startsWith(ql + ' ') || en.includes(ql);
        });
        cands.sort((a, b) => {
          const ae = a.ente.toLowerCase(), be = b.ente.toLowerCase();
          const sa = (ae === ql ? 3 : ae.startsWith(ql + ' ') ? 2 : 1);
          const sb = (be === ql ? 3 : be.startsWith(ql + ' ') ? 2 : 1);
          if (sb !== sa) return sb - sa;
          return (b.pop || 0) - (a.pop || 0);
        });
        const m = cands[0];
        if (m && !found.some(x => x.id === m.id)) found.push(m);
        if (found.length >= 4) break;
      }
      if (found.length < 2) return { ok: false, matched: found.map(x => x.ente) };
      const dr = document.getElementById('drawer-backdrop');
      if (dr) dr.classList.remove('open');
      state.compareIds = found.map(x => x.id);
      saveLocalJson('obc_compare_v1', state.compareIds);
      if (typeof updateWorkspaceBadge === 'function') updateWorkspaceBadge();
      switchTab('workspace');
      if (typeof renderWorkspaceTab === 'function') renderWorkspaceTab();
      if (window.OSS_SHELL && window.OSS_SHELL.sync) window.OSS_SHELL.sync();
      return { ok: true, compared: found.map(x => `${x.ente} (${x.sigla})`) };
    },
    setAnacSubView: (sv) => {
      state.anacSubView = sv;
      if (typeof window.syncAnacMacroGroup === 'function') window.syncAnacMacroGroup();
    },
    setExpSubView: (esv) => {
      state.expSubView = esv;
      document.querySelectorAll('#exp-subview-ctrl .seg-btn').forEach(x => x.classList.toggle('active', x.dataset.esv === esv));
    },
    jumpToPolitica: (ptab, q, sec) => {
      state.anacSubView = 'politica';
      if (window.POLITICA_UI && window.POLITICA_UI.jumpToSubtab) window.POLITICA_UI.jumpToSubtab(ptab, q || '', sec || '');
      if (typeof window.syncAnacMacroGroup === 'function') window.syncAnacMacroGroup('pa');
      switchTab('appalti');
      renderAppaltiTab();
      if (window.OSS_SHELL && window.OSS_SHELL.sync) window.OSS_SHELL.sync();
    },
  };

  window.OSS_REPORTS_API = {
    list: () => customReports.map(r => ({
      id: r.id, title: r.title, subtitle: r.subtitle || '', summary: r.summary || '',
      dateStr: r.dateStr || '', active: r.id === activeReportId,
      blocks: (r.blocks || []).map((b, i) => ({ index: i, title: b.title || '', badge: b.badge || '', kind: b.kind || 'table', rowsCount: (b.rows || []).length, hasNote: Boolean(b.note && b.note.trim()) })),
    })),
    getActive: () => {
      const r = getActiveReport();
      if (!r) return null;
      return {
        id: r.id, title: r.title, subtitle: r.subtitle || '', summary: r.summary || '', author: r.author || '',
        footerNote: r.footerNote || '', dateStr: r.dateStr || '',
        blocks: (r.blocks || []).map((b, i) => ({
          index: i,
          title: b.title || '',
          badge: b.badge || '',
          kind: b.kind || 'table',
          source: b.source || '',
          filtersDesc: b.filtersDesc || '',
          provenance: b.provenance || null,
          kpis: b.kpis || [],
          note: b.note || '',
          headers: b.headers || [],
          rowsCount: (b.rows || []).length,
        })),
      };
    },
    getFullContext: (repId, maxRowsPerBlock = 8) => {
      const r = (repId ? customReports.find(x => x.id === repId) : null) || getActiveReport();
      if (!r) return null;
      return {
        id: r.id,
        title: r.title || '',
        subtitle: r.subtitle || '',
        author: r.author || '',
        dateStr: r.dateStr || '',
        summary: r.summary || '',
        footerNote: r.footerNote || '',
        blocks: (r.blocks || []).map((b, i) => ({
          index: i,
          title: b.title || '',
          badge: b.badge || '',
          kind: b.kind || 'table',
          source: b.source || '',
          filtersDesc: b.filtersDesc || '',
          provenance: b.provenance || null,
          kpis: Array.isArray(b.kpis) ? b.kpis : [],
          headers: Array.isArray(b.headers) ? b.headers : [],
          rows: Array.isArray(b.rows) ? b.rows.slice(0, maxRowsPerBlock) : [],
          rowsTotal: (b.rows || []).length,
          note: b.note || '',
          hasImage: Boolean(b.imageDataUrl),
          chartSpec: b.chartSpec || null,
        })),
      };
    },
    setAiFocusedSection: (target) => {
      aiFocusedReportTarget = target;
      applyAiFocusVisual();
    },
    highlightSection: (target) => {
      highlightReportPart(target);
    },
    create: (title, subtitle, summary) => {
      const r = createCustomReport(title || 'Nuovo Dossier di Indagine');
      if (subtitle) r.subtitle = String(subtitle);
      if (summary) r.summary = String(summary);
      r.updatedAt = new Date().toISOString();
      saveCustomReports();
      if (state.activeTab === 'reports') renderReportsStudio();
      return r.id;
    },
    setStyle: (repId, stylePatch, secIdx) => {
      const r = (repId ? customReports.find(x => x.id === repId) : null) || getActiveReport();
      if (!r) return false;
      if (stylePatch && stylePatch.reset) {
        if (typeof secIdx === 'number' && r.blocks && r.blocks[secIdx]) {
          delete r.blocks[secIdx].style;
        } else {
          r.style = {};
        }
      } else if (typeof secIdx === 'number' && r.blocks && r.blocks[secIdx]) {
        r.blocks[secIdx].style = { ...(r.blocks[secIdx].style || {}), ...(stylePatch || {}) };
      } else {
        r.style = { ...(r.style || {}), ...(stylePatch || {}) };
      }
      r.updatedAt = new Date().toISOString();
      saveCustomReports();
      if (state.activeTab === 'reports') {
        renderReportsStudio();
        if (typeof secIdx === 'number') highlightReportPart(secIdx);
      }
      return true;
    },
    setMeta: (repId, patch) => {
      const r = (repId ? customReports.find(x => x.id === repId) : null) || getActiveReport();
      if (!r) return false;
      if (patch.title != null) r.title = String(patch.title);
      if (patch.subtitle != null) r.subtitle = String(patch.subtitle);
      if (patch.author != null) r.author = String(patch.author);
      if (patch.summary != null) r.summary = String(patch.summary);
      if (patch.footerNote != null) r.footerNote = String(patch.footerNote);
      r.updatedAt = new Date().toISOString();
      saveCustomReports();
      if (state.activeTab === 'reports') {
        renderReportsStudio();
        if (patch.summary != null) highlightReportPart('summary');
      }
      return true;
    },
    addBlock: (repId, blk) => {
      let r = (repId ? customReports.find(x => x.id === repId) : null) || getActiveReport();
      if (!r) r = createCustomReport('Dossier Assistito AI');
      const prov = blk.provenance || capturePlatformProvenance({ origin: blk.origin || 'ai' });
      const obj = {
        id: genRepId('blk'),
        kind: blk.kind || ((blk.headers && blk.headers.length) ? 'table' : 'text'),
        badge: blk.badge || 'Analisi Osservatorio',
        title: blk.title || 'Nuova Sezione',
        filtersDesc: blk.filtersDesc || '',
        source: blk.source || 'Osservatorio Spesa Pubblica Italia (fonti ufficiali open-data)',
        provenance: prov,
        note: blk.note || '',
        imageDataUrl: blk.imageDataUrl || null,
        imgAspect: blk.imgAspect || null,
        chartSpec: blk.chartSpec || null,
        kpis: Array.isArray(blk.kpis) ? blk.kpis : [],
        headers: Array.isArray(blk.headers) ? blk.headers : [],
        rows: Array.isArray(blk.rows) ? blk.rows : [],
        maxRows: blk.maxRows || 25,
      };
      r.blocks.push(obj);
      r.updatedAt = new Date().toISOString();
      activeReportId = r.id;
      saveCustomReports();
      if (state.activeTab === 'reports') {
        renderReportsStudio();
        highlightReportPart(r.blocks.length - 1);
      }
      return { repId: r.id, blockIndex: r.blocks.length - 1, totalBlocks: r.blocks.length };
    },
    updateBlock: (repId, idx, patch) => {
      const r = (repId ? customReports.find(x => x.id === repId) : null) || getActiveReport();
      if (!r || !r.blocks || !r.blocks[idx]) return false;
      const b = r.blocks[idx];
      if (patch.title != null) b.title = String(patch.title);
      if (patch.note != null) b.note = String(patch.note);
      if (patch.badge != null) b.badge = String(patch.badge);
      if (patch.source != null) b.source = String(patch.source);
      if (patch.filtersDesc != null) b.filtersDesc = String(patch.filtersDesc);
      if (patch.provenance && typeof patch.provenance === 'object') b.provenance = patch.provenance;
      if (patch.imageDataUrl !== undefined) b.imageDataUrl = patch.imageDataUrl;
      if (patch.imgAspect !== undefined) b.imgAspect = patch.imgAspect;
      if (patch.chartSpec !== undefined) b.chartSpec = patch.chartSpec;
      if (Array.isArray(patch.kpis)) b.kpis = patch.kpis;
      if (Array.isArray(patch.headers)) b.headers = patch.headers;
      if (Array.isArray(patch.rows)) b.rows = patch.rows;
      r.updatedAt = new Date().toISOString();
      saveCustomReports();
      if (state.activeTab === 'reports') {
        renderReportsStudio();
        highlightReportPart(idx);
      }
      return true;
    },
    deleteBlock: (repId, idx) => {
      const r = (repId ? customReports.find(x => x.id === repId) : null) || getActiveReport();
      if (!r || !r.blocks || !r.blocks[idx]) return false;
      r.blocks.splice(idx, 1);
      r.updatedAt = new Date().toISOString();
      saveCustomReports();
      if (state.activeTab === 'reports') renderReportsStudio();
      return true;
    },
    moveBlock: (repId, fromIdx, toIdx) => {
      const r = (repId ? customReports.find(x => x.id === repId) : null) || getActiveReport();
      if (!r || !r.blocks || !r.blocks[fromIdx] || toIdx < 0 || toIdx >= r.blocks.length) return false;
      const [item] = r.blocks.splice(fromIdx, 1);
      r.blocks.splice(toIdx, 0, item);
      r.updatedAt = new Date().toISOString();
      saveCustomReports();
      if (state.activeTab === 'reports') renderReportsStudio();
      return true;
    },
    open: (repId) => {
      const dr = document.getElementById('drawer-backdrop');
      if (dr) dr.classList.remove('open');
      if (repId && customReports.some(x => x.id === repId)) activeReportId = repId;
      switchTab('reports');
      renderReportsStudio();
    },
    exportDocx: (repId) => {
      const r = (repId ? customReports.find(x => x.id === repId) : null) || getActiveReport();
      if (!r || (!r.blocks.length && !r.summary.trim())) return false;
      window.DocxExport.downloadCustomReport(r);
      showToast(`Report Word (.docx) "${r.title}" scaricato!`);
      return true;
    },
    exportPdf: (repId) => {
      const r = (repId ? customReports.find(x => x.id === repId) : null) || getActiveReport();
      if (!r || (!r.blocks.length && !r.summary.trim())) return false;
      exportCustomReportPdf(r);
      return true;
    },
  };

  populateGeoDropdowns();
  initEvents();
  wireDeepLinkButtons();
  refreshAll();
  const _ppInit = document.querySelector('.proxy-panel');
  if (_ppInit) _ppInit.style.display = (state.activeTab === 'overview' || state.activeTab === 'explorer') ? '' : 'none';
  applyUrlDeepLink();
  if (window.ALERTS_CENTER && window.ALERTS_CENTER.init) {
    window.ALERTS_CENTER.init({
      openDrawerById: (cid) => openDrawerById(cid),
      jumpToCigSearch: (qArg) => {
        const isObj = qArg && typeof qArg === 'object';
        if (window.ALEPH_SEARCH && window.ALEPH_SEARCH.open) window.ALEPH_SEARCH.open(isObj ? qArg : (qArg || ''), 'cig');
        else { switchTab('cerca'); if (window.CIG_SEARCH) window.CIG_SEARCH.init(isObj ? qArg : { sq: qArg }); }
      },
      jumpToPoliticaSubtab: (ptab, qStr) => {
        state.anacSubView = 'politica';
        if (window.POLITICA_UI && window.POLITICA_UI.jumpToSubtab) window.POLITICA_UI.jumpToSubtab(ptab, qStr);
        if (typeof window.syncAnacMacroGroup === 'function') window.syncAnacMacroGroup('politica');
        switchTab('appalti');
        renderAppaltiTab();
      },
    });
  }
})();
