/* ============================================================================
 * Osservatorio Spesa Pubblica Italia — Assistente AI Agentico Ibrido & Co-Autore Report
 * - Livello 1 (GRATIS, 0 API key): Motore investigativo deterministico + Co-autore
 *   interattivo multi-turno collegato dal vivo a Report Studio (Word/PDF/JSON)
 * - Livello 2 (BYOK opzionale): Function Calling nativo multi-step con Google Gemini
 *   2.5 Flash (piano gratis AI Studio), OpenAI o Ollama locale
 * - 100% browser-side · GDPR 0-PF / 0-CF16 · Numeri sempre estratti dai dataset reali
 * ============================================================================ */
(function () {
  'use strict';

  const LS_CFG = 'osp_agent_cfg_v1';
  const LS_AG_WIDTH = 'osp_ag_width_v1';
  let autoCollapsedSb = false;
  const IT_STOP = new Set([
    'di', 'del', 'della', 'dello', 'dei', 'degli', 'delle', 'da', 'dal', 'dalla', 'dalle', 'dagli',
    'in', 'nel', 'nella', 'nello', 'negli', 'nelle', 'per', 'con', 'su', 'il', 'lo', 'la', 'i', 'gli', 'le',
    'e', 'ed', 'a', 'ad', 'al', 'alla', 'alle', 'agli', 'un', 'una', 'uno', 'sul', 'sulla', 'sui', 'sulle',
    'presso', 'che', 'mi', 'fai', 'fammi', 'crea', 'prepara', 'puoi', 'vorrei', 'voglio', 'dimmi', 'mostrami',
    'trova', 'cerca', 'fare', 'essere', 'sono', 'sia', 'siano', 'pensi', 'ritieni', 'sembra', 'sembrano',
    'report', 'dossier', 'analisi', 'indagine', 'inchiesta', 'aggiungi', 'sezione', 'capitolo', 'controlla',
    'bandi', 'bando', 'appalti', 'appalto', 'gare', 'gara', 'contratti', 'contratto', 'affidamenti', 'affidamento',
    'sospetti', 'sospetto', 'sospette', 'anomali', 'anomalo', 'anomalie', 'irregolari', 'irregolarita',
    'bilanci', 'bilancio', 'spese', 'spesa', 'debiti', 'debito', 'banche', 'dati', 'incrocia', 'incrociare',
    'rilevanti', 'rilevante', 'red', 'flag', 'rischio', 'pubblici', 'pubbliche', 'pubblico', 'pubblica',
    'tutte', 'tutti', 'tutto', 'altro', 'altre', 'altri', 'anche', 'molto', 'piu', 'meno', 'come', 'dove',
    'quando', 'quali', 'quale', 'questo', 'questa', 'questi', 'queste', 'eventuali', 'possibili', 'verificare',
    'verifica', 'dettaglio', 'dettagli', 'informazioni', 'info', 'circa', 'riguardo',
  ]);

  const SYSTEM_PROMPT = `Sei l'Assistente Investigativo AI dell'Osservatorio Spesa Pubblica Italia (30+ banche dati ufficiali open-data: SIOPE 2017–2026, PCC MEF, 6M appalti ANAC 2017–2026, Sanità NSG-LEA 21 Regioni & 204 ASL, Leggi di Bilancio 2019–2026, Donazioni Partiti PG & 2×1000, Lobbying Camera, Sovvenzioni 20 Regioni, RNA, 5×1000, Art. 143 TUEL Mafia, Antitrust AGCM, 31/31 TAR/CdS OpenGA, Bandi Aperti UE TED, OpenSanctions/EU EDES).

REGOLE FERREE:
1. Rispondi sempre in italiano chiaro, giornalistico, preciso e oggettivo.
2. Quando l'utente nomina un ente, università, comune o impresa (es. "Sapienza", "Università di Trento", "Roma", "EY Advisory"), chiama SUBITO inspect_entity_deep passandogli SOLO il nome proprio dell'ente (es. query="Sapienza", MAI "Sapienza bandi sospetti").
3. NON chiamare MAI get_sanita_region se l'utente non ha chiesto specificamente di Sanità regionale, ASL o LEA!
4. MAI inventare cifre e MAI cambiare le unità di misura: copia ESATTAMENTE le stringhe formattate restituite dai tool (es. "€ 71,8 milioni", "€ 1,15 miliardi", "79/100 punteggio LEA"). I dati sono segnali statistici descrittivi su open data ufficiali, non accertamenti di illeciti.
5. Rispetta rigorosamente GDPR 0-PF / 0-CF16 (mai nomi o CF di privati cittadini; solo enti pubblici e persone giuridiche P.IVA).
6. COLLABORAZIONE SUI REPORT: se l'utente chiede un report/dossier o vuole salvare l'indagine, usa report_create e report_add_section inserendo i dati reali estratti dai tool, e proponi 2–3 approfondimenti successivi.`;

  let cfg = loadCfg();
  let messages = []; // { role: 'user'|'assistant', text, tools?, actions? }
  let draftCtx = { topic: '', region: '', entity: '', kind: '' };
  let isOpen = false;
  let isBusy = false;
  let busyStatus = '';
  let busyTools = [];
  let busyStart = 0;
  let busyTimer = null;
  let activeAbort = null;
  let showSettings = false;

  function loadCfg() {
    try {
      const raw = JSON.parse(localStorage.getItem(LS_CFG) || '{}');
      let mod = raw.model || 'gemini-3.5-flash-lite';
      if (mod === 'gemini-2.5-flash' || mod === 'gemini-2.0-flash') mod = 'gemini-3.5-flash-lite';
      return {
        provider: raw.provider || 'local', // local | gemini | openai | ollama
        apiKey: raw.apiKey || '',
        model: mod,
        ollamaUrl: raw.ollamaUrl || 'http://localhost:11434',
        ollamaModel: raw.ollamaModel || 'qwen2.5:7b',
      };
    } catch (_) {
      return { provider: 'local', apiKey: '', model: 'gemini-3.5-flash-lite', ollamaUrl: 'http://localhost:11434', ollamaModel: 'qwen2.5:7b' };
    }
  }

  function saveCfg() {
    try { localStorage.setItem(LS_CFG, JSON.stringify(cfg)); } catch (_) {}
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function norm(s) {
    return String(s == null ? '' : s)
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase().replace(/['’`.,;:()\/\\\-]+/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function fmtEur(n) {
    const v = Number(n) || 0;
    if (Math.abs(v) >= 1e9) return '€ ' + (v / 1e9).toFixed(2).replace('.', ',') + ' Mld';
    if (Math.abs(v) >= 1e6) return '€ ' + (v / 1e6).toFixed(1).replace('.', ',') + ' M';
    if (Math.abs(v) >= 1e3) return '€ ' + Math.round(v).toLocaleString('it-IT');
    return v ? '€ ' + v.toFixed(0) : '€ 0';
  }

  function fmtInt(n) { return Math.round(Number(n) || 0).toLocaleString('it-IT'); }

  function renderMdLite(text) {
    const safe = esc(text || '');
    return safe
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      .replace(/\b_([^_]+)_\b/g, '<em>$1</em>')
      .replace(/`([^`]+)`/g, '<code style="background:#f1f5f9;padding:1px 4px;border-radius:4px;font-size:11.5px;">$1</code>')
      .replace(/\n- /g, '\n• ')
      .replace(/\n/g, '<br/>');
  }

  // =========================================================================
  // 1. DETERMINISTIC GROUNDED TOOLS OVER ALL 30+ DATASETS & LIVE REPORT STUDIO
  // =========================================================================
  const ALL_REGIONS = [
    'LAZIO', 'LOMBARDIA', 'CAMPANIA', 'SICILIA', 'VENETO', 'EMILIA-ROMAGNA', 'PIEMONTE',
    'PUGLIA', 'TOSCANA', 'CALABRIA', 'SARDEGNA', 'LIGURIA', 'MARCHE', 'ABRUZZO',
    'FRIULI-VENEZIA GIULIA', 'UMBRIA', 'BASILICATA', 'MOLISE', 'VALLE D\'AOSTA',
    'P.A. TRENTO', 'P.A. BOLZANO', 'TRENTINO-ALTO ADIGE',
  ];

  function detectRegions(text) {
    const t = norm(text);
    const aliases = [
      ['emilia', 'EMILIA-ROMAGNA'], ['friuli', 'FRIULI-VENEZIA GIULIA'], ['valle d aosta', 'VALLE D\'AOSTA'],
      ['trentino', 'P.A. TRENTO'], ['trento', 'P.A. TRENTO'], ['bolzano', 'P.A. BOLZANO'],
      ['lazio', 'LAZIO'], ['lombardia', 'LOMBARDIA'], ['campania', 'CAMPANIA'], ['sicilia', 'SICILIA'],
      ['veneto', 'VENETO'], ['piemonte', 'PIEMONTE'], ['puglia', 'PUGLIA'], ['toscana', 'TOSCANA'],
      ['calabria', 'CALABRIA'], ['sardegna', 'SARDEGNA'], ['liguria', 'LIGURIA'], ['marche', 'MARCHE'],
      ['abruzzo', 'ABRUZZO'], ['umbria', 'UMBRIA'], ['basilicata', 'BASILICATA'], ['molise', 'MOLISE'],
    ];
    const found = [];
    for (const [kw, canon] of aliases) {
      if (t.includes(kw) && !found.includes(canon)) found.push(canon);
    }
    return found;
  }

  function toolGetSanitaRegion(regionName) {
    const SL = window.SANITA_LEA;
    if (!SL || !SL.regions) return { error: 'Dati Sanità LEA non caricati' };
    const q = norm(regionName || '');
    const reg = SL.regions.find(r => norm(r.r).includes(q) || q.includes(norm(r.r)));
    if (!reg) return { error: `Regione "${regionName}" non trovata in NSG-LEA`, available: SL.regions.map(r => r.r) };
    const ents = (SL.entities || []).filter(e => norm(e.r) === norm(reg.r) || norm(e.r).includes(norm(reg.r).slice(0, 5)));
    const topGett = [...ents].sort((a, b) => (b.gett || 0) - (a.gett || 0)).slice(0, 6);
    const topDeb = [...ents].sort((a, b) => (b.deb || 0) - (a.deb || 0)).slice(0, 6);
    return {
      regione: reg.r,
      popolazione: fmtInt(reg.pop),
      pianoRientro: reg.pdr ? 'SÌ (attivo)' : 'NO',
      punteggioLea2024Su100: {
        media: `${reg.leaAvg}/100 (soglia adempienza 60/100 in tutte 3 le aree)`,
        prevenzione: `${reg.l24?.[0]}/100`,
        distrettuale: `${reg.l24?.[1]}/100`,
        ospedaliera: `${reg.l24?.[2]}/100`,
        stato: reg.ok24 ? 'Adempiente' : 'Inadempiente',
        variazioneVs2023: `${reg.leaDelta >= 0 ? '+' : ''}${reg.leaDelta} punti`,
      },
      saldoMobilitaSanitaria: `€ ${reg.mobM} milioni (${reg.mobPc} €/abitante)`,
      spesaSanitariaSiope2025: `€ ${reg.opM} milioni`,
      personale2025: `€ ${reg.persM} milioni`,
      farmaci2025: `€ ${reg.farmM} milioni`,
      privatoAccreditato2025: `€ ${reg.privM} milioni (${reg.privP}% della spesa)`,
      mediciGettonistiCod3136: `€ ${reg.gettM} milioni`,
      psichiatriaPrivataCod3121: `€ ${reg.psicM} milioni`,
      risarcimentiMalasanitaCod5597: `€ ${reg.risM} milioni`,
      debitoScadutoFornitoriPcc: `€ ${reg.debM} milioni (ritardo medio TMR: ${reg.tmr} giorni; negativo = paga in anticipo)`,
      // Keep numeric keys for internal compare helper
      _num: { leaAvg: reg.leaAvg, l24: reg.l24, ok24: Boolean(reg.ok24), pdr: Boolean(reg.pdr), mobM: reg.mobM, mobPc: reg.mobPc, opM: reg.opM, privM: reg.privM, privP: reg.privP, gettM: reg.gettM, psicM: reg.psicM, risM: reg.risM, debM: reg.debM, tmr: reg.tmr, pop: reg.pop },
      nAslOspedali: ents.length,
      topAslGettonisti: topGett.map(e => ({ nome: e.n, cf: e.cf, spesa25: fmtEur(e.op25), gettonisti: fmtEur(e.gett), malasanita: fmtEur(e.ris), privato: fmtEur(e.priv), debitoPcc: fmtEur(e.deb), tmrGg: `${e.tmr} gg` })),
      topAslDebitiPcc: topDeb.map(e => ({ nome: e.n, debitoPcc: fmtEur(e.deb), tmrGg: `${e.tmr} gg`, spesa25: fmtEur(e.op25) })),
    };
  }

  function toolCompareSanita(regA, regB) {
    const a = toolGetSanitaRegion(regA);
    const b = toolGetSanitaRegion(regB);
    if (a.error || b.error) return { error: a.error || b.error };
    const an = a._num, bn = b._num;
    return {
      regioneA: a,
      regioneB: b,
      tabellaConfronto: {
        headers: ['Indicatore Sanità (NSG-LEA 24 · SIOPE 25)', a.regione, b.regione],
        rows: [
          ['Media NSG-LEA 2024 (su 100)', `${an.leaAvg} (${an.ok24 ? 'Adempiente' : 'Inademp.'})`, `${bn.leaAvg} (${bn.ok24 ? 'Adempiente' : 'Inademp.'})`],
          ['LEA: Prev. / Distr. / Osp.', `${an.l24?.[0]} / ${an.l24?.[1]} / ${an.l24?.[2]}`, `${bn.l24?.[0]} / ${bn.l24?.[1]} / ${bn.l24?.[2]}`],
          ['Piano di Rientro', an.pdr ? 'SÌ' : 'NO', bn.pdr ? 'SÌ' : 'NO'],
          ['Saldo Mobilità Sanitaria', `${an.mobM > 0 ? '+' : ''}${an.mobM} M € (${an.mobPc} €/ab)`, `${bn.mobM > 0 ? '+' : ''}${bn.mobM} M € (${bn.mobPc} €/ab)`],
          ['Spesa Sanitaria 2025 (SIOPE)', `€ ${an.opM} M`, `€ ${bn.opM} M`],
          ['Privato Accreditato (% spesa)', `€ ${an.privM} M (${an.privP}%)`, `€ ${bn.privM} M (${bn.privP}%)`],
          ['Medici Gettonisti (cod. 3136)', `€ ${an.gettM} M`, `€ ${bn.gettM} M`],
          ['Risarcimenti Malasanità (5597)', `€ ${an.risM} M`, `€ ${bn.risM} M`],
          ['Debito Scaduto Fornitori PCC', `€ ${an.debM} M (TMR ${an.tmr} gg)`, `€ ${bn.debM} M (TMR ${bn.tmr} gg)`],
        ],
      },
    };
  }

  function toolSearchPlatform(query) {
    const q = norm(query || '');
    const tokens = q.split(' ').filter(t => t.length >= 2 && !IT_STOP.has(t));
    const useTok = tokens.length ? tokens : q.split(' ').filter(Boolean);
    const match = (s) => { const low = norm(s); return useTok.length > 0 && useTok.every(t => low.includes(t)); };
    const res = { query, comuni: [], entiPa: [], macroEnti: [], imprese: [], opensanctions: [], agcm: [], giurisprudenza: [], tedBandi: [], manovra: [], donazioni: [], mafia143: [] };

    for (const c of ((window.APP_DATA && window.APP_DATA.comuni) || [])) {
      if (match(`${c.ente} ${c.prov} ${c.reg} ${c.cf}`)) {
        res.comuni.push({ id: c.id, comune: `${c.ente} (${c.prov})`, reg: c.reg, pop: c.pop, cf: c.cf, debitoPcc25: fmtEur(c.deb25 || 0), ritardoGg: c.tmr25, gravita: c.sev, recidiva: `${c.recAny}/9` });
        if (res.comuni.length >= 5) break;
      }
    }
    for (const e of ((window.ANAC_RADAR && window.ANAC_RADAR.entities) || [])) {
      if (match(`${e.n} ${e.t} ${e.r} ${e.cf}`)) {
        res.entiPa.push({ nome: e.n, tipo: e.t, reg: e.r, cf: e.cf, appalti10a: fmtEur(e.eur || e.v || 0), nCig: e.cnt || e.c || 0, rischio: e.sc });
        if (res.entiPa.length >= 5) break;
      }
    }
    for (const m of ((window.PUBLIC_FINANCE && window.PUBLIC_FINANCE.macro) || [])) {
      if (match(`${m.n} ${m.t} ${m.r} ${m.cf}`)) {
        res.macroEnti.push({ nome: m.n, tipo: m.t, reg: m.r, cf: m.cf, uscite25: fmtEur(m.totU || 0), entrate25: fmtEur(m.totE || 0), debitoPcc: fmtEur(m.deb25 || 0) });
        if (res.macroEnti.length >= 5) break;
      }
    }
    for (const s of ((window.ANAC_RADAR && window.ANAC_RADAR.suppliers) || [])) {
      if (match(`${s.n} ${s.cf}`)) {
        res.imprese.push({ nome: s.n, piva: s.cf, contratti10a: fmtEur(s.eur || 0), nCig: s.cnt || 0, entiServiti: s.ents || 0 });
        if (res.imprese.length >= 5) break;
      }
    }
    for (const r of ((window.OPENSANCTIONS_DATA && window.OPENSANCTIONS_DATA.crossMatches) || [])) {
      if (match(`${r.name} ${r.itName} ${r.itCf} ${r.dataset} ${r.sanctions}`)) {
        res.opensanctions.push({ nome: r.name, piva: r.itCf, lista: r.dataset, motivo: r.sanctions, appaltiAnacItalia: fmtEur(r.itEur) });
      }
    }
    for (const r of ((window.AGCM_CDC_DATA && window.AGCM_CDC_DATA.entityCross) || [])) {
      if (match(`${r.nome} ${r.cf} ${(r.casesRif || []).join(' ')}`)) {
        res.agcm.push({ nome: r.nome, piva: r.cf, casi: r.casesRif, appaltiAnac: fmtEur(r.anacEur) });
        if (res.agcm.length >= 5) break;
      }
    }
    for (const r of ((window.GIURISPRUDENZA_DATA && window.GIURISPRUDENZA_DATA.rulings) || [])) {
      if (match(`${r.court} ${r.obj} ${r.cat} ${r.comune || ''} ${r.cig || ''}`)) {
        res.giurisprudenza.push({ corte: r.court, num: `${r.num}/${r.yr}`, esito: r.esito, cat: r.cat, oggetto: (r.obj || '').slice(0, 120), cig: r.cig || '' });
        if (res.giurisprudenza.length >= 5) break;
      }
    }
    for (const t of ((window.TED_BANDI_APERTI_DATA && window.TED_BANDI_APERTI_DATA.tenders) || [])) {
      if (match(`${t.buyer} ${t.city} ${t.title} ${t.sec}`)) {
        res.tedBandi.push({ id: t.id, ente: t.buyer, scadenza: t.deadDt, settore: t.sec, valore: fmtEur(t.eur), titolo: (t.title || '').slice(0, 100) });
        if (res.tedBandi.length >= 5) break;
      }
    }
    for (const a of ((window.POLITICA_BILANCIO_DATA && window.POLITICA_BILANCIO_DATA.allocations) || [])) {
      if (match(`${a.ben} ${a.txt} ${a.yr}`)) {
        res.manovra.push({ anno: a.yr, comma: a.cm, beneficiario: a.ben, importo: fmtEur(a.eur), testo: (a.txt || '').slice(0, 110) });
        if (res.manovra.length >= 5) break;
      }
    }
    for (const d of ((window.DONAZIONI_PARTITI_DATA && window.DONAZIONI_PARTITI_DATA.topDonors) || [])) {
      if (match(`${d.nome} ${(d.fams || []).join(' ')} ${d.cf || ''}`)) {
        res.donazioni.push({ donatore: d.nome, partiti: d.fams, importoDonato: fmtEur(d.eur), appaltiAnac: fmtEur(d.anacEur || 0) });
        if (res.donazioni.length >= 5) break;
      }
    }
    for (const m of ((window.MAFIA_TUEL_AMM_DATA && window.MAFIA_TUEL_AMM_DATA.comuni143) || [])) {
      if (match(`${m.comune} ${m.prov} ${m.reg}`)) {
        res.mafia143.push({ comune: `${m.comune} (${m.prov})`, reg: m.reg, nDecreti: m.cnt, anni: m.years, ancheDissestoOsl: Boolean(m.isOsl) });
        if (res.mafia143.length >= 5) break;
      }
    }
    // Auto-attach deep ANAC + SIOPE audit whenever search_platform finds a matching entity!
    const deepHit = toolInspectEntityDeep(query);
    if (deepHit && deepHit.found) res.deepAuditEnte = deepHit;
    return res;
  }

  function toolGetGiustiziaBandi(kind, query) {
    const q = norm(query || '');
    const match = (s) => !q || norm(s).includes(q);
    if (kind === 'mafia') {
      const list = ((window.MAFIA_TUEL_AMM_DATA && window.MAFIA_TUEL_AMM_DATA.comuni143) || []).filter(c => match(`${c.comune} ${c.reg} ${c.prov}`));
      const osl = list.filter(c => c.isOsl);
      return { totaleComuni143: list.length, ancheInDissestoOsl: osl.length, top: list.slice(0, 12).map(c => ({ comune: `${c.comune} (${c.prov})`, reg: c.reg, decreti: c.cnt, anni: (c.years || []).join(', '), osl: c.isOsl ? 'SÌ' : 'NO' })) };
    }
    if (kind === 'ted') {
      const td = window.TED_BANDI_APERTI_DATA || { meta: {}, tenders: [] };
      const list = (td.tenders || []).filter(t => match(`${t.buyer} ${t.title} ${t.sec} ${t.city}`));
      return { totaleApertiUe: td.meta.totalOpenEu, trovati: list.length, top: list.slice(0, 10).map(t => ({ id: t.id, scadenza: t.deadDt, ente: t.buyer, settore: t.sec, valore: fmtEur(t.eur), titolo: (t.title || '').slice(0, 90) })) };
    }
    if (kind === 'opensanctions') {
      const os = window.OPENSANCTIONS_DATA || { meta: {}, crossMatches: [], italyEntities: [] };
      return { meta: os.meta, incrociAnac: os.crossMatches, topItalia: (os.italyEntities || []).filter(e => match(`${e.name} ${e.dataset} ${e.sanctions}`)).slice(0, 10) };
    }
    if (kind === 'agcm') {
      const ag = window.AGCM_CDC_DATA || { meta: {}, entityCross: [], cases: [] };
      return { meta: { totalCases: ag.meta.totalCases, totalSanzEur: fmtEur(ag.meta.totalSanzEur), procCases: ag.meta.procCases }, topImprese: (ag.entityCross || []).filter(e => match(`${e.nome} ${(e.casesRif || []).join(' ')}`)).slice(0, 10).map(e => ({ nome: e.nome, piva: e.cf, casi: (e.casesRif || []).join(', '), appaltiAnac: fmtEur(e.anacEur) })) };
    }
    if (kind === 'universita') {
      const u = window.UNIVERSITA_CONCORSI_DATA || { meta: {}, openBandi: [], tarRulings: [] };
      const bList = (u.openBandi || []).filter(b => match(`${b.ateneo} ${b.titolo} ${b.ssd} ${b.ch}`));
      const tList = (u.tarRulings || []).filter(r => match(`${r.court} ${r.cat} ${r.esito} ${r.ateneo} ${r.obj}`));
      return {
        meta: { bandiApertiMur: u.meta.openBandiTot, storicoChiamateProf: u.meta.histProfTot, art24Interni: u.meta.histArt24, art18Aperti: u.meta.histArt18, tarConcorsiTot: u.meta.tarTot, tarAccolti: u.meta.tarAccolti, tarAccoltiPct: `${u.meta.tarAccoltiPct}%` },
        bandiTrovati: bList.length,
        topBandi: bList.slice(0, 8).map(b => ({ scadenza: b.scad, ateneo: b.ateneo, canale: b.ch, proc: b.proc, titolo: (b.titolo || '').slice(0, 95), url: b.url })),
        tarTrovate: tList.length,
        topTar: tList.slice(0, 8).map(r => ({ corte: r.court, num: `${r.num}/${r.yr}`, categoria: r.cat, esito: r.esito, oggetto: (r.obj || '').slice(0, 110) })),
      };
    }
    // default: TAR/CdS
    const gi = window.GIURISPRUDENZA_DATA || { meta: {}, rulings: [] };
    const list = (gi.rulings || []).filter(r => match(`${r.court} ${r.obj} ${r.cat} ${r.comune || ''}`));
    return { meta: gi.meta, trovate: list.length, top: list.slice(0, 10).map(r => ({ corte: r.court, numero: `${r.num}/${r.yr}`, categoria: r.cat, esito: r.esito, oggetto: (r.obj || '').slice(0, 115) })) };
  }

  function toolGetPolitica(topic, query) {
    const q = norm(query || '');
    const match = (s) => !q || norm(s).includes(q);
    if (topic === 'donazioni') {
      const d = window.DONAZIONI_PARTITI_DATA || { meta: {}, byParty: [], topDonors: [] };
      const list = (d.topDonors || []).filter(x => match(`${x.nome} ${(x.fams || []).join(' ')}`));
      return { meta: d.meta, partiti: (d.byParty || []).slice(0, 10).map(p => ({ partito: p.party || p.fam, totalePg: fmtEur(p.totEur || p.eur), nDonatori: p.cnt })), topDonatori: list.slice(0, 10).map(x => ({ nome: x.nome, partiti: (x.fams || []).join(', '), donato: fmtEur(x.eur), appaltiAnac: fmtEur(x.anacEur || 0) })) };
    }
    if (topic === 'lobby') {
      const p = window.POLITICA_BILANCIO_DATA || { lobbyCross: [] };
      const list = (p.lobbyCross || []).filter(l => match(`${l.nome} ${l.cat}`));
      return { trovati: list.length, top: list.slice(0, 10).map(l => ({ nome: l.nome, ruolo: l.role, categoria: l.cat, appaltiAnac: fmtEur(l.anacEur), nCig: l.anacCnt })) };
    }
    const p = window.POLITICA_BILANCIO_DATA || { meta: {}, allocations: [] };
    const list = (p.allocations || []).filter(a => match(`${a.ben} ${a.txt} ${a.yr} ${a.tipo}`));
    return { meta: { manovre: p.meta.lawsCount, stanziamenti: p.meta.totalNamedAllocs, micro: p.meta.totalMicroAllocs }, trovati: list.length, top: list.slice(0, 10).map(a => ({ anno: a.yr, comma: a.cm, beneficiario: a.ben, importo: fmtEur(a.eur), tipo: a.tipo, testo: (a.txt || '').slice(0, 100) })) };
  }

  function decodeRfMask(mask) {
    const m = Number(mask) || 0;
    const out = [];
    if (m & 1) out.push('RF1 Diretti ripetuti');
    if (m & 2) out.push('RF2 Offerente unico');
    if (m & 4) out.push('RF3 Concentrazione ≥45%');
    if (m & 8) out.push('RF4 Somma urgenza');
    if (m & 16) out.push('RF5 Varianti contrattuali');
    if (m & 32) out.push('RF6 Bandi lampo / Alta quota diretta');
    return out;
  }

  function toolInspectEntityDeep(query) {
    const q = norm(query || '');
    const tokens = q.split(' ').filter(t => t.length >= 2 && !IT_STOP.has(t));
    const useTok = tokens.length ? tokens : q.split(' ').filter(Boolean);
    if (!useTok.length) return { found: false, query };
    const match = (s) => { const low = norm(s); return useTok.every(t => low.includes(t)); };

    const radar = window.ANAC_RADAR || {};
    const findBest = (arr, toStr) => {
      const exact = (arr || []).find(item => match(toStr(item)));
      if (exact || useTok.length <= 1) return exact;
      // Fallback for verbose natural-language queries: pick best distinctive-token match (>=4 chars)
      const sigTok = useTok.filter(t => t.length >= 4);
      if (!sigTok.length) return null;
      let best = null, bestScore = 0;
      for (const item of (arr || [])) {
        const low = norm(toStr(item));
        let sc = 0;
        for (const t of sigTok) if (low.includes(t)) sc += t.length;
        if (sc > bestScore) { bestScore = sc; best = item; }
      }
      return bestScore >= 5 ? best : null;
    };
    const ent = findBest(radar.entities, e => `${e.n} ${e.cf || ''} ${e.p || ''}`);
    const cf = ent ? ent.cf : '';
    const macro = (cf && ((window.PUBLIC_FINANCE && window.PUBLIC_FINANCE.macro) || []).find(m => m.cf === cf))
      || findBest((window.PUBLIC_FINANCE && window.PUBLIC_FINANCE.macro) || [], m => `${m.n} ${m.cf || ''}`);
    const splits = (radar.splits || []).filter(s => (cf && (s.cfSa === cf || s.cfW === cf)) || match(`${s.sa} ${s.w} ${s.ogg || ''}`)).slice(0, 6);
    const cases = (radar.cases || []).filter(c => (cf && c.cfSa === cf) || match(`${c.sa || ''} ${c.w || ''} ${c.ogg || ''}`)).slice(0, 6);
    const sup = (cf && (radar.suppliers || []).find(s => s.cf === cf)) || findBest(radar.suppliers || [], s => `${s.n} ${s.cf || ''}`);
    const giur = ((window.GIURISPRUDENZA_DATA && window.GIURISPRUDENZA_DATA.rulings) || []).filter(r => (ent && norm(r.obj || '').includes(norm(ent.n).split(' ').slice(-1)[0])) || match(`${r.court} ${r.obj} ${r.comune || ''}`)).slice(0, 5);
    const manovra = ((window.POLITICA_BILANCIO_DATA && window.POLITICA_BILANCIO_DATA.allocations) || []).filter(a => match(`${a.ben} ${a.txt}`)).slice(0, 5);
    const osCross = ((window.OPENSANCTIONS_DATA && window.OPENSANCTIONS_DATA.crossMatches) || []).filter(o => (cf && o.itCf === cf) || match(`${o.name} ${o.itName}`));
    const agcmCross = ((window.AGCM_CDC_DATA && window.AGCM_CDC_DATA.entityCross) || []).filter(a => (cf && a.cf === cf) || match(`${a.nome} ${a.cf || ''}`));

    if (!ent && !macro && !sup && !splits.length && !cases.length) {
      return { found: false, query };
    }

    const spEx = (ent && ent.spEx) ? ent.spEx.map(x => ({
      piva: x[0], fornitore: x[1], anno: x[2], tipo: x[3], nAffidamenti: x[4], totaleEur: x[5], maxSingoloEur: x[6], oggetto: x[7],
      sottoSogliaChirurgico: (x[6] >= 130000 && x[6] <= 150000),
    })) : [];
    const top3 = (ent && ent.top3) ? ent.top3.map(x => ({ piva: x[0], fornitore: x[1], nCig: x[2], totaleEur: x[3], quotaPct: x[4] })) : [];

    return {
      found: true,
      nome: (ent && ent.n) || (macro && macro.n) || (sup && sup.n) || query,
      cf: cf || (macro && macro.cf) || (sup && sup.cf) || '',
      tipo: (ent && ent.t) || (macro && macro.t) || (sup ? 'Impresa / P.IVA' : 'Ente'),
      appaltiAnac: ent ? {
        nCig: ent.cnt, volume10aEur: ent.eur, volume10aFmt: fmtEur(ent.eur), quotaSenzaGaraPct: ent.dPct, volumeSenzaGaraEur: ent.dEur, volumeSenzaGaraFmt: fmtEur(ent.dEur),
        rischioScore: ent.sc, redFlags: decodeRfMask(ent.mask),
        offerenteUnicoCnt: ent.sbC, offerenteUnicoPct: ent.sbP, offerenteUnicoEur: ent.sbE, offerenteUnicoFmt: fmtEur(ent.sbE), ribassoZeroCnt: ent.sbZ,
        direttiRipetutiClusterCnt: ent.spC, direttiRipetutiEur: ent.spE, direttiRipetutiFmt: fmtEur(ent.spE),
        sommaUrgenzaCnt: ent.uC, sommaUrgenzaEur: ent.uE, sommaUrgenzaFmt: fmtEur(ent.uE),
        variantiCnt: ent.vC, bandiLampoCnt: ent.fC, pnrrEur: ent.pnrr, pnrrFmt: fmtEur(ent.pnrr),
        top3Fornitori: top3.map(x => ({ ...x, totaleFmt: fmtEur(x.totaleEur) })),
        esempiDirettiRipetutiRf1: spEx.map(x => ({ ...x, totaleFmt: fmtEur(x.totaleEur), maxSingoloFmt: fmtEur(x.maxSingoloEur) })),
      } : null,
      bilancioSiope2025: macro ? {
        uscite25Eur: macro.totU, uscite25Fmt: fmtEur(macro.totU), entrate25Eur: macro.totE, entrate25Fmt: fmtEur(macro.totE), debitoPccEur: macro.deb25 || 0, debitoPccFmt: fmtEur(macro.deb25 || 0),
        tempiPagamentoPcc: macro.tmr25 == null ? 'N/D' : (macro.tmr25 < 0 ? `${macro.tmr25} giorni (paga in ANTICIPO di ${Math.abs(macro.tmr25)} gg rispetto alla scadenza)` : `+${macro.tmr25} giorni di ritardo oltre scadenza`),
        opacitaNacPct: `${macro.nacPct}%`,
      } : null,
      fornitoreAnac: sup ? { nCig: sup.cnt, volume10aEur: sup.eur, volume10aFmt: fmtEur(sup.eur), entiServiti: sup.ents } : null,
      splitsRf1Archivio: splits.map(s => ({ ente: s.sa, fornitore: s.w, piva: s.cfW, anno: s.yr, nAffidamenti: s.cnt, totaleEur: s.tot, totaleFmt: fmtEur(s.tot), maxEur: s.max, maxFmt: fmtEur(s.max), nearSoglia: s.near, tier: s.tier, oggetto: s.ogg, cig: s.cig })),
      singoliBandiAtipici: cases.map(c => ({ ente: c.sa, fornitore: c.w, cig: c.cig, anno: c.yr, importoEur: c.eur, importoFmt: fmtEur(c.eur), motivo: c.why || c.flg, oggetto: (c.ogg || '').slice(0, 120) })),
      sentenzeTar: giur.map(r => ({ corte: r.court, num: `${r.num}/${r.yr}`, esito: r.esito, oggetto: (r.obj || '').slice(0, 120) })),
      manovre: manovra.map(a => ({ anno: a.yr, comma: a.cm, importo: fmtEur(a.eur), testo: (a.txt || '').slice(0, 110) })),
      opensanctionsEdes: osCross,
      agcmAntitrust: agcmCross,
    };
  }

  function executeTool(name, args) {
    const a = args || {};
    const repApi = window.OSS_REPORTS_API;
    try {
      switch (name) {
        case 'inspect_entity_deep': return toolInspectEntityDeep(a.query || '');
        case 'search_platform': return toolSearchPlatform(a.query || '');
        case 'get_sanita_region': return toolGetSanitaRegion(a.region || '');
        case 'compare_sanita_regions': return toolCompareSanita(a.region_a || '', a.region_b || '');
        case 'get_giustizia_bandi': return toolGetGiustiziaBandi(a.kind || 'tar', a.query || '');
        case 'get_politica_data': return toolGetPolitica(a.topic || 'manovra', a.query || '');
        case 'navigate_ui': {
          const t = String(a.target || '').toLowerCase();
          if (t === 'reports' && repApi) repApi.open();
          else if (t === 'aleph' && window.ALEPH_SEARCH) window.ALEPH_SEARCH.open(a.query || '', 'aleph');
          else if (t === 'sanita' && window.OSS_SHELL) window.OSS_SHELL.navigateTo({ tab: 'appalti', sv: 'sanita' });
          else if (t === 'mappa' && window.OSS_SHELL) window.OSS_SHELL.navigateTo({ tab: 'overview' });
          else if (t === 'tar' && window.OSS_API) window.OSS_API.jumpToPolitica('giurisprudenza', a.query || '');
          else if (t === 'ted' && window.OSS_API) window.OSS_API.jumpToPolitica('tedsanctions', a.query || '', 'tenders');
          else if (t === 'agcm' && window.OSS_API) window.OSS_API.jumpToPolitica('agcm', a.query || '');
          else if (t === 'mafia' && window.OSS_API) window.OSS_API.jumpToPolitica('mafiaamm', a.query || '');
          else if (t === 'donazioni' && window.OSS_API) window.OSS_API.jumpToPolitica('donazioni', a.query || '');
          else if (t === 'manovra' && window.OSS_API) window.OSS_API.jumpToPolitica('allocs', a.query || '');
          else if (t === 'universita' && window.UNIVERSITA_UI) window.UNIVERSITA_UI.open('bandi', a.query || '');
          return { navigated: t, query: a.query || '' };
        }
        case 'report_get_state': return repApi ? { active: repApi.getActive(), allReports: repApi.list() } : { error: 'Report Studio non disponibile' };
        case 'report_create': {
          if (!repApi) return { error: 'Report Studio non disponibile' };
          const id = repApi.create(a.title, a.subtitle, a.summary);
          repApi.open(id);
          updateReportBar();
          return { ok: true, reportId: id, title: a.title };
        }
        case 'report_add_section': {
          if (!repApi) return { error: 'Report Studio non disponibile' };
          const res = repApi.addBlock(a.report_id || null, {
            title: a.title,
            badge: a.badge || 'Analisi AI · Dati Verificati',
            kpis: a.kpis || [],
            headers: a.headers || [],
            rows: a.rows || [],
            note: a.note || '',
            source: a.source || 'Osservatorio Spesa Pubblica Italia (Open Data ufficiali)',
          });
          repApi.open(res.repId);
          updateReportBar();
          return { ok: true, ...res };
        }
        case 'report_update_section': {
          if (!repApi) return { error: 'Report Studio non disponibile' };
          const ok = repApi.updateBlock(null, Number(a.index), { title: a.title, note: a.note });
          updateReportBar();
          return { ok };
        }
        case 'report_delete_or_export': {
          if (!repApi) return { error: 'Report Studio non disponibile' };
          if (a.action === 'delete') { const ok = repApi.deleteBlock(null, Number(a.index)); updateReportBar(); return { ok, deleted: a.index }; }
          if (a.action === 'docx') return { ok: repApi.exportDocx() };
          if (a.action === 'pdf') return { ok: repApi.exportPdf() };
          if (a.action === 'set_title') return { ok: repApi.setMeta(null, { title: a.value }) };
          if (a.action === 'set_summary') return { ok: repApi.setMeta(null, { summary: a.value }) };
          return { error: 'Azione non riconosciuta' };
        }
        default: return { error: `Tool sconosciuto: ${name}` };
      }
    } catch (err) {
      return { error: String(err) };
    }
  }

  // Tool schemas shared by Gemini & OpenAI Function Calling
  const TOOL_SCHEMAS = [
    { name: 'inspect_entity_deep', description: 'Analisi investigativa PROFONDA su un singolo Ente PA, Università, Comune o Impresa: restituisce TUTTI i Red Flag ANAC RF1–RF6 (diretti ripetuti sotto soglia con esempi nominativi fornitori/P.IVA/importi, gare a offerente unico e ribasso <=1%, somma urgenza, varianti, bandi lampo), top 3 fornitori, singoli CIG atipici, bilancio SIOPE 2025, debiti PCC, sentenze TAR, Manovre, AGCM ed EDES. USALO SEMPRE quando l utente chiede bandi sospetti, anomalie o un dossier su un ente specifico (es. La Sapienza, Roma, Università di Trento).', parameters: { type: 'object', properties: { query: { type: 'string', description: 'Nome ente, università, comune o P.IVA/CF' } }, required: ['query'] } },
    { name: 'search_platform', description: 'Cerca un Comune, Impresa (o P.IVA), Ente PA, Università, ASL, sentenza TAR, bando UE, donatore o stanziamento su tutte le banche dati ufficiali.', parameters: { type: 'object', properties: { query: { type: 'string', description: 'Nome, P.IVA, CF o parola chiave' } }, required: ['query'] } },
    { name: 'get_sanita_region', description: 'Estrae i dati reali di Sanità Regionale (NSG-LEA 2024, Mobilità, Gettonisti, Privato Accreditato, Malasanità, Debiti PCC e top ASL/Ospedali) per una Regione italiana.', parameters: { type: 'object', properties: { region: { type: 'string', description: 'Nome della Regione (es. LAZIO, LOMBARDIA, SICILIA)' } }, required: ['region'] } },
    { name: 'compare_sanita_regions', description: 'Confronta testa a testa due Regioni italiane su tutti gli indicatori sanitari NSG-LEA 2024 e SIOPE 2025.', parameters: { type: 'object', properties: { region_a: { type: 'string' }, region_b: { type: 'string' } }, required: ['region_a', 'region_b'] } },
    { name: 'get_giustizia_bandi', description: 'Interroga sentenze TAR/CdS (kind="tar"), bandi aperti UE TED (kind="ted"), Antitrust AGCM (kind="agcm"), scioglimenti mafia Art. 143 (kind="mafia"), sanzioni/EDES OpenSanctions (kind="opensanctions"), o concorsi universitari MUR & sentenze TAR accademiche (kind="universita").', parameters: { type: 'object', properties: { kind: { type: 'string', enum: ['tar', 'ted', 'agcm', 'mafia', 'opensanctions', 'universita'] }, query: { type: 'string' } }, required: ['kind'] } },
    { name: 'get_politica_data', description: 'Interroga Leggi di Bilancio 2019–26 (topic="manovra"), Donazioni Partiti PG & 2×1000 (topic="donazioni") o Lobbying Camera (topic="lobby").', parameters: { type: 'object', properties: { topic: { type: 'string', enum: ['manovra', 'donazioni', 'lobby'] }, query: { type: 'string' } }, required: ['topic'] } },
    { name: 'navigate_ui', description: 'Apre una vista della piattaforma in diretta sullo schermo dell utente.', parameters: { type: 'object', properties: { target: { type: 'string', enum: ['reports', 'aleph', 'sanita', 'mappa', 'tar', 'ted', 'agcm', 'mafia', 'donazioni', 'manovra', 'universita'] }, query: { type: 'string' } }, required: ['target'] } },
    { name: 'report_get_state', description: 'Legge lo stato attuale del Report attivo in Report Studio (titolo, sintesi ed elenco capitoli/blocchi).', parameters: { type: 'object', properties: {} } },
    { name: 'report_create', description: 'Crea un nuovo Report in Report Studio e lo apre dal vivo sullo schermo.', parameters: { type: 'object', properties: { title: { type: 'string' }, subtitle: { type: 'string' }, summary: { type: 'string' } }, required: ['title'] } },
    { name: 'report_add_section', description: 'Aggiunge una nuova sezione/capitolo al report attivo in Report Studio con KPI reali, tabella dati, commento analitico e fonte.', parameters: { type: 'object', properties: { title: { type: 'string' }, badge: { type: 'string' }, kpis: { type: 'array', items: { type: 'object', properties: { label: { type: 'string' }, value: { type: 'string' } } } }, headers: { type: 'array', items: { type: 'string' } }, rows: { type: 'array', items: { type: 'array', items: { type: 'string' } } }, note: { type: 'string' }, source: { type: 'string' } }, required: ['title'] } },
    { name: 'report_update_section', description: 'Modifica titolo o nota/testo di una sezione esistente (index parte da 0).', parameters: { type: 'object', properties: { index: { type: 'integer' }, title: { type: 'string' }, note: { type: 'string' } }, required: ['index'] } },
    { name: 'report_delete_or_export', description: 'Elimina una sezione (action="delete"), aggiorna titolo/summary (set_title / set_summary) oppure scarica Word (docx) o PDF (pdf).', parameters: { type: 'object', properties: { action: { type: 'string', enum: ['delete', 'docx', 'pdf', 'set_title', 'set_summary'] }, index: { type: 'integer' }, value: { type: 'string' } }, required: ['action'] } },
  ];

  // =========================================================================
  // 2. LOCAL FREE INTERACTIVE ENGINE (0 API KEY · MULTI-TURN REPORT CO-AUTHOR)
  // =========================================================================
  function runLocalEngine(userText) {
    const raw = userText.trim();
    const low = norm(raw);
    const toolsUsed = [];
    const actions = [];
    const call = (name, args) => { toolsUsed.push(`${name}(${Object.values(args || {}).filter(Boolean).join(', ').slice(0, 32)})`); return executeTool(name, args); };

    // A. Report management commands (interactive editing!)
    if (/(esporta|scarica).*(word|docx)/.test(low)) {
      const ok = call('report_delete_or_export', { action: 'docx' }).ok;
      return { text: ok ? 'Ho avviato il download del tuo report in formato **Word (.DOCX)** modificabile.' : 'Non c\'è ancora nessun report pronto da esportare. Dimmi un tema (es. *"Crea un report su Sanità Lazio"*) e lo costruiamo subito insieme!', tools: toolsUsed, actions };
    }
    if (/(esporta|scarica).*pdf/.test(low)) {
      const ok = call('report_delete_or_export', { action: 'pdf' }).ok;
      return { text: ok ? 'Ho avviato il download del tuo report in formato **PDF** pronto per la distribuzione.' : 'Non c\'è ancora nessun report attivo da esportare.', tools: toolsUsed, actions };
    }
    const delM = low.match(/(elimina|rimuovi|cancella)\s+(sezione|capitolo|blocco)\s+(\d+)/);
    if (delM) {
      const idx = Math.max(0, Number(delM[3]) - 1);
      const r = call('report_delete_or_export', { action: 'delete', index: idx });
      return { text: r.ok ? `Ho eliminato la **sezione ${idx + 1}** dal report attivo e aggiornato il Report Studio.` : `Non ho trovato la sezione ${idx + 1} nel report attivo.`, tools: toolsUsed, actions };
    }
    const titleM = raw.match(/(?:cambia|imposta|aggiorna)\s+(?:il\s+)?titolo(?:\s+in)?\s*[:"]?\s*(.+)$/i);
    if (titleM) {
      const newT = titleM[1].replace(/["']+$/g, '').trim();
      call('report_delete_or_export', { action: 'set_title', value: newT });
      return { text: `Titolo del report aggiornato dal vivo in: **${newT}**.`, tools: toolsUsed, actions };
    }
    const noteM = raw.match(/(?:aggiungi|inserisci|scrivi)\s+(?:una\s+)?(?:nota|commento|conclusione|testo|sezione\s+di\s+testo)\s*[:\-]\s*(.+)$/is);
    if (noteM) {
      const body = noteM[1].trim();
      const res = call('report_add_section', { title: 'Nota Analitica & Conclusioni', badge: 'Commento Co-Autore', note: body, source: 'Elaborazione redazionale su dati Osservatorio Spesa Pubblica Italia' });
      return {
        text: `Ho aggiunto la nuova sezione di commento (**sezione ${res.totalBlocks}**) al report attivo in Report Studio.\n\nVuoi aggiungere un'altra tabella dati oppure esportare in Word/PDF?`,
        tools: toolsUsed,
        actions: [
          { label: 'Scarica Word (.DOCX)', prompt: 'Esporta report in Word' },
          { label: 'Scarica PDF', prompt: 'Esporta report in PDF' },
        ],
      };
    }

    // B. Sanità Regionale & Confronto interattivo
    const regs = detectRegions(raw);
    const wantsReport = /\b(report|dossier|crea|prepara|aggiungi|inserisci|capitolo|sezione)/.test(low);
    const wantsSanita = /\b(sanit|lea\b|asl\b|ospedal|gettonist|malasanit|mobilita|privato accreditat)/.test(low) || (draftCtx.kind === 'sanita' && (regs.length > 0 || /asl|gettonist|confront|tar|bandi/.test(low)));

    if (wantsSanita) {
      draftCtx.kind = 'sanita';
      const targetRegs = regs.length ? regs : (draftCtx.region ? [draftCtx.region] : ['LAZIO']);
      if (targetRegs.length >= 2 || (draftCtx.region && regs.length === 1 && regs[0] !== draftCtx.region && /confront|vs|con\s/.test(low))) {
        const rA = targetRegs.length >= 2 ? targetRegs[0] : draftCtx.region;
        const rB = targetRegs.length >= 2 ? targetRegs[1] : regs[0];
        const cmp = call('compare_sanita_regions', { region_a: rA, region_b: rB });
        if (cmp.error) return { text: cmp.error, tools: toolsUsed, actions };
        const an = cmp.regioneA._num, bn = cmp.regioneB._num;
        if (wantsReport) {
          if (!window.OSS_REPORTS_API.getActive()) {
            call('report_create', { title: `Dossier Sanità: ${cmp.regioneA.regione} vs ${cmp.regioneB.regione}`, subtitle: 'Confronto NSG-LEA 2024, Mobilità, Gettonisti e Debiti PCC', summary: `Confronto basato su dati ufficiali Ministero della Salute (NSG-LEA 2024) e Banca d'Italia SIOPE 2025 tra ${cmp.regioneA.regione} e ${cmp.regioneB.regione}.` });
          }
          call('report_add_section', {
            title: `Confronto Sanità: ${cmp.regioneA.regione} vs ${cmp.regioneB.regione}`,
            badge: 'Sanità · Confronto NSG-LEA & SIOPE',
            kpis: [
              { label: `LEA ${cmp.regioneA.regione}`, value: `${an.leaAvg}/100` },
              { label: `LEA ${cmp.regioneB.regione}`, value: `${bn.leaAvg}/100` },
              { label: `Gettonisti ${cmp.regioneA.regione}`, value: `€ ${an.gettM} M` },
              { label: `Gettonisti ${cmp.regioneB.regione}`, value: `€ ${bn.gettM} M` },
            ],
            headers: cmp.tabellaConfronto.headers,
            rows: cmp.tabellaConfronto.rows,
            note: `Differenziale LEA 2024: ${(an.leaAvg - bn.leaAvg).toFixed(1)} punti. Saldo mobilità sanitaria: ${cmp.regioneA.regione} ${an.mobM} M € vs ${cmp.regioneB.regione} ${bn.mobM} M €.`,
            source: 'Ministero della Salute NSG-LEA 2024 · Banca d\'Italia SIOPE Sanità 2025 · MEF PCC',
          });
        }
        return {
          text: `**Confronto Sanità: ${cmp.regioneA.regione} vs ${cmp.regioneB.regione}**\n\n- **NSG-LEA 2024:** ${cmp.regioneA.regione} **${an.leaAvg}/100** vs ${cmp.regioneB.regione} **${bn.leaAvg}/100**\n- **Mobilità sanitaria:** ${an.mobM} M € vs ${bn.mobM} M €\n- **Medici gettonisti (3136):** € ${an.gettM} M vs € ${bn.gettM} M\n- **Privato accreditato:** ${an.privP}% vs ${bn.privP}%\n- **Debito scaduto PCC:** € ${an.debM} M vs € ${bn.debM} M` + (wantsReport ? '\n\n✅ Ho inserito la tabella comparativa nel tuo **Report Studio**!' : ''),
          tools: toolsUsed,
          actions: [
            { label: `+ Aggiungi Top ASL ${cmp.regioneA.regione}`, prompt: `Aggiungi al report le top ASL per gettonisti di ${cmp.regioneA.regione}` },
            { label: 'Scarica Word (.DOCX)', prompt: 'Esporta report in Word' },
            { label: 'Scarica PDF', prompt: 'Esporta report in PDF' },
          ],
        };
      }

      // Single region Sanità + Top ASL
      const rName = targetRegs[0];
      draftCtx.region = rName;
      const d = call('get_sanita_region', { region: rName });
      if (d.error) return { text: d.error, tools: toolsUsed, actions };
      const dn = d._num;

      const wantsAslOnly = /asl|ospedal|gettonist/.test(low) && /\b(aggiungi|inserisci|top)\b/.test(low);
      if (wantsReport) {
        if (!window.OSS_REPORTS_API.getActive() || !wantsAslOnly) {
          if (!window.OSS_REPORTS_API.getActive()) {
            call('report_create', {
              title: `Dossier Sanità Regionale — ${d.regione} (2024–2025)`,
              subtitle: `Analisi NSG-LEA, Mobilità, Gettonisti, Privato Accreditato e Debiti PCC su ${d.nAslOspedali} ASL/Ospedali`,
              summary: `La Regione ${d.regione} registra nel 2024 una media NSG-LEA di ${dn.leaAvg}/100 (${dn.ok24 ? 'adempiente' : 'inadempiente'}), un saldo di mobilità di ${dn.mobM} M €, € ${dn.gettM} M di medici gettonisti (cod. 3136), € ${dn.risM} M di risarcimenti malasanità (5597) e € ${dn.debM} M di debiti scaduti verso fornitori.`,
            });
          }
          if (!wantsAslOnly) {
            call('report_add_section', {
              title: `Quadro Regionale Sanità — ${d.regione}`,
              badge: 'NSG-LEA 2024 · SIOPE 2025',
              kpis: [
                { label: 'Media NSG-LEA 2024', value: `${dn.leaAvg}/100` },
                { label: 'Mobilità Sanitaria', value: `${dn.mobM} M €` },
                { label: 'Gettonisti (3136)', value: `€ ${dn.gettM} M` },
                { label: 'Debito PCC Fornitori', value: `€ ${dn.debM} M` },
              ],
              headers: ['Indicatore', 'Valore 2024/2025'],
              rows: [
                ['Popolazione residente', d.popolazione],
                ['LEA Prevenzione / Distrettuale / Ospedaliera', `${dn.l24?.[0]} / ${dn.l24?.[1]} / ${dn.l24?.[2]}`],
                ['Piano di Rientro', d.pianoRientro],
                ['Spesa Sanitaria 2025 (SIOPE)', `€ ${dn.opM} M`],
                ['Sanità Privata Accreditata', `€ ${dn.privM} M (${dn.privP}% della spesa)`],
                ['Psichiatria Privata (3121)', `€ ${dn.psicM} M`],
                ['Risarcimenti Malasanità (5597)', `€ ${dn.risM} M`],
                ['Ritardo Medio Pagamenti (TMR PCC)', `${dn.tmr} giorni`],
              ],
              note: `Dossier avviato in modalità collaborativa. Puoi chiedere all'Assistente di aggiungere il confronto con un'altra Regione, il dettaglio delle singole ASL/Ospedali o i bandi UE sanitari aperti.`,
              source: 'Ministero della Salute NSG-LEA 2024 · Banca d\'Italia SIOPE Sanità 2025 · MEF PCC',
            });
          }
        }
        if (wantsAslOnly || d.topAslGettonisti.length) {
          if (wantsAslOnly) {
            call('report_add_section', {
              title: `Top ASL & Ospedali per Gettonisti e Debiti — ${d.regione}`,
              badge: `SIOPE Sanità 2025 · ${d.nAslOspedali} enti`,
              headers: ['Azienda Sanitaria / Ospedale', 'Spesa 2025', 'Gettonisti (3136)', 'Malasanità (5597)', 'Debito PCC'],
              rows: d.topAslGettonisti.map(e => [e.nome, e.spesa25, e.gettonisti, e.malasanita, e.debitoPcc]),
              note: `Prime ${d.topAslGettonisti.length} aziende sanitarie della Regione ${d.regione} ordinate per spesa in medici gettonisti / personale interinale (codice SIOPE 3136).`,
              source: 'Banca d\'Italia SIOPE Sanità 2025 · MEF-RGS PCC',
            });
          }
        }
      }

      const nextReg = rName === 'LOMBARDIA' ? 'LAZIO' : 'LOMBARDIA';
      return {
        text: `**Radiografia Sanità — ${d.regione}** (${d.nAslOspedali} ASL/Ospedali):\n\n- **NSG-LEA 2024:** **${dn.leaAvg}/100** (Prev. ${dn.l24?.[0]} · Distr. ${dn.l24?.[1]} · Osp. ${dn.l24?.[2]} · ${dn.ok24 ? 'Adempiente' : 'Inadempiente'})\n- **Mobilità sanitaria:** **${dn.mobM} M €** (${dn.mobPc} €/ab)\n- **Privato accreditato:** **€ ${dn.privM} M** (${dn.privP}%)\n- **Gettonisti (3136):** **€ ${dn.gettM} M** · **Malasanità (5597):** **€ ${dn.risM} M**\n- **Debito fornitori PCC:** **€ ${dn.debM} M** (TMR ${dn.tmr} gg)` + (wantsReport ? `\n\n✅ **Report Studio aggiornato dal vivo!** Come vuoi proseguire questo dossier?` : ''),
        tools: toolsUsed,
        actions: [
          !wantsReport ? { label: `✦ Crea Report Sanità ${d.regione}`, prompt: `Crea un report sulla sanità di ${d.regione}` } : null,
          { label: `+ Aggiungi Top ASL ${d.regione}`, prompt: `Aggiungi al report le top ASL per gettonisti di ${d.regione}` },
          { label: `+ Confronta con ${nextReg}`, prompt: `Aggiungi al report il confronto sanità ${d.regione} vs ${nextReg}` },
          { label: '+ Bandi UE Sanità aperti', prompt: 'Aggiungi al report i bandi UE aperti su sanità' },
          wantsReport ? { label: 'Scarica Word (.DOCX)', prompt: 'Esporta report in Word' } : null,
        ].filter(Boolean),
      };
    }

    // C. Mafia Art. 143 / Sentenze TAR / Bandi UE TED / AGCM / Donazioni Partiti
    if (/\b(mafia|143|sciogliment)/.test(low)) {
      const m = call('get_giustizia_bandi', { kind: 'mafia', query: regs[0] || '' });
      if (wantsReport) {
        if (!window.OSS_REPORTS_API.getActive()) call('report_create', { title: `Dossier Scioglimenti per Mafia (Art. 143 TUEL)${regs[0] ? ' — ' + regs[0] : ''}`, subtitle: 'Incrocio Decreti DPR 1991–2026 con Dissesti Finanziari OSL', summary: `Analisi su ${m.totaleComuni143} Comuni sciolti ex art. 143 TUEL, di cui ${m.ancheInDissestoOsl} anche in gestione commissariale di dissesto (OSL).` });
        call('report_add_section', {
          title: `Comuni Sciolti per Mafia (Art. 143 TUEL)${regs[0] ? ' — ' + regs[0] : ''}`,
          badge: 'Art. 143 TUEL · Viminale',
          kpis: [{ label: 'Comuni sciolti', value: fmtInt(m.totaleComuni143) }, { label: 'Anche in Dissesto OSL', value: fmtInt(m.ancheInDissestoOsl) }],
          headers: ['Comune', 'Regione', 'Decreti', 'Anni', 'Dissesto OSL'],
          rows: m.top.map(c => [c.comune, c.reg, `${c.decreti}×`, c.anni, c.osl]),
          source: 'Ministero dell\'Interno (Decreti DPR 1991–2026) · Banca d\'Italia SIOPE OSL',
        });
      }
      return {
        text: `**Scioglimenti per Mafia (Art. 143 TUEL)${regs[0] ? ' — ' + regs[0] : ''}:**\n- **${m.totaleComuni143} Comuni** con almeno un decreto di scioglimento (1991–2026)\n- **${m.ancheInDissestoOsl} Comuni** sono anche in **Dissesto finanziario (OSL)**\n\nPrimi casi: ${m.top.slice(0, 5).map(c => `**${c.comune}** (${c.decreti}×, OSL: ${c.osl})`).join(' · ')}.` + (wantsReport ? '\n\n✅ Capitolo aggiunto al tuo **Report Studio**!' : ''),
        tools: toolsUsed,
        actions: [
          !wantsReport ? { label: '✦ Crea Report Mafia & OSL', prompt: 'Crea un report su scioglimenti mafia Art. 143' } : { label: 'Scarica Word (.DOCX)', prompt: 'Esporta report in Word' },
          { label: 'Apri vista Art. 143 →', nav: { target: 'mafia' } },
        ],
      };
    }

    if (/\b(ted\b|bandi aperti|bandi ue|gare aperte|gare ue)/.test(low)) {
      const qTerm = low.includes('sanit') ? 'sanit' : low.includes('rifiut') ? 'rifiut' : low.includes('trasport') ? 'trasport' : '';
      const td = call('get_giustizia_bandi', { kind: 'ted', query: qTerm });
      if (wantsReport) {
        if (!window.OSS_REPORTS_API.getActive()) call('report_create', { title: `Bandi Pubblici Aperti Oggi sopra Soglia UE (TED)`, subtitle: 'Monitoraggio live Gazzetta Ufficiale UE', summary: `Estratti ${td.trovati} bandi italiani attualmente aperti su un totale nazionale di ${fmtInt(td.totaleApertiUe)} gare UE attive.` });
        call('report_add_section', {
          title: `Bandi UE Aperti Oggi${qTerm ? ' (' + qTerm + ')' : ''}`,
          badge: 'TED API v3 · Gare Attive',
          headers: ['Scadenza', 'Stazione Appaltante', 'Settore', 'Valore Stimato', 'Oggetto'],
          rows: td.top.map(t => [t.scadenza, t.ente, t.settore, t.valore, t.titolo]),
          source: 'TED Europa — Gazzetta Ufficiale UE (API v3)',
        });
      }
      return {
        text: `**Bandi Aperti Oggi in Italia (TED UE):** **${fmtInt(td.totaleApertiUe)}** gare attive totali (${td.trovati} corrispondenti al filtro).\n\n` + td.top.slice(0, 4).map(t => `- **${t.ente}** (${t.valore}, scad. ${t.scadenza}): ${t.titolo}`).join('\n') + (wantsReport ? '\n\n✅ Tabella bandi aggiunta al **Report Studio**!' : ''),
        tools: toolsUsed,
        actions: [
          !wantsReport ? { label: '+ Aggiungi al Report', prompt: 'Aggiungi al report i bandi UE aperti' } : { label: 'Scarica Word (.DOCX)', prompt: 'Esporta report in Word' },
          { label: 'Apri Bandi UE TED →', nav: { target: 'ted' } },
        ],
      };
    }

    if (/\b(donazion|partit|2x1000|finanziat)/.test(low)) {
      const partyKw = ['meloni', 'fratelli', 'fdi', 'pd', 'democratic', 'lega', 'forza italia', 'm5s', 'azione', 'italia viva'].find(k => low.includes(k)) || '';
      const dp = call('get_politica_data', { topic: 'donazioni', query: partyKw });
      if (wantsReport) {
        if (!window.OSS_REPORTS_API.getActive()) call('report_create', { title: `Dossier Finanziamenti ai Partiti (L. 3/2019 & 2×1000)`, subtitle: 'Persone Giuridiche donatrici incrociate con 6M appalti ANAC', summary: `Analisi delle erogazioni liberali di Persone Giuridiche ai partiti politici italiani incrociate con gli appalti pubblici ANAC 2017–2026.` });
        call('report_add_section', {
          title: `Principali Finanziatori PG dei Partiti × Appalti ANAC`,
          badge: 'Legge 3/2019 · Solo PG',
          headers: ['Società / Ente PG', 'Partiti Finanziati', 'Donato (PG)', 'Appalti ANAC 10a'],
          rows: dp.topDonatori.map(x => [x.nome, x.partiti, x.donato, x.appaltiAnac]),
          source: 'Camera/Senato Erogazioni L. 3/2019 · MEF 2×1000 · ANAC BDNCP',
        });
      }
      return {
        text: `**Donazioni Partiti (Solo PG, L. 3/2019) × Appalti ANAC:**\n\n` + dp.topDonatori.slice(0, 5).map(x => `- **${x.nome}** → ${x.partiti}: donati **${x.donato}** · Appalti ANAC: **${x.appaltiAnac}**`).join('\n') + (wantsReport ? '\n\n✅ Tabella aggiunta al **Report Studio**!' : ''),
        tools: toolsUsed,
        actions: [
          !wantsReport ? { label: '✦ Crea Report Partiti & Appalti', prompt: 'Crea un report sulle donazioni ai partiti' } : { label: 'Scarica Word (.DOCX)', prompt: 'Esporta report in Word' },
          { label: 'Apri 13 Grafici Partiti →', nav: { target: 'donazioni' } },
        ],
      };
    }

    if (/\b(concors[io]\s+universit|bandi\s+mur|dottorat|bandiuniversita|abilitazion.*scientific|\basn\b|co.?authorship|art\.?\s*24|art\.?\s*18)/.test(low)) {
      const kw = low.replace(/.*\b(su|per|presso|a|di|del|della)\s+/, '').replace(/\b(concorsi|universitari|universita|bandi|mur|dottorato|dottorati|sentenze|tar)\b/g, '').trim();
      const u = call('get_giustizia_bandi', { kind: 'universita', query: kw.length >= 3 && kw.length <= 28 ? kw : '' });
      return {
        text: `**Concorsi Universitari (MUR & TAR/CdS · GDPR 0-PF):**\n- **Bandi MUR aperti oggi:** **${fmtInt(u.meta.bandiApertiMur)}** (${u.bandiTrovati} corrispondenti)\n- **Storico Chiamate Professori MUR:** **${fmtInt(u.meta.storicoChiamateProf)}** (${fmtInt(u.meta.art18Aperti)} Art. 18 aperti · ${fmtInt(u.meta.art24Interni)} Art. 24 interni)\n- **Sentenze TAR/CdS Concorsi (2025–2026):** **${fmtInt(u.meta.tarConcorsiTot)}**, di cui **${fmtInt(u.meta.tarAccolti)} accolti/annullati (${u.meta.tarAccoltiPct})**\n\nPer verificare co-authorship commissari↔candidati e punteggi *Titoli vs Orale* in stile *bandiuniversita.it* (100% client-side su OpenAlex, zero-server), apri la scheda **Audit Singolo Concorso**!`,
        tools: toolsUsed,
        actions: [
          { label: 'Apri Concorsi Università & Audit OpenAlex →', nav: { target: 'universita', query: kw.length >= 3 ? kw : '' } },
        ],
      };
    }

    if (/\b(tar\b|sentenz|giurisprudenz|interdittiv|consiglio di stato)/.test(low)) {
      const kw = low.includes('interdittiv') ? 'interdittiv' : low.includes('sanit') ? 'sanit' : low.includes('appalt') ? 'appalt' : '';
      const g = call('get_giustizia_bandi', { kind: 'tar', query: kw });
      if (wantsReport) {
        if (!window.OSS_REPORTS_API.getActive()) call('report_create', { title: `Dossier Giurisprudenza Amministrativa (TAR & Consiglio di Stato)`, subtitle: 'OpenGA 31/31 Corti Amministrative 2025–2026', summary: `Estratte ${g.trovate} sentenze di interesse pubblico su appalti, antimafia, sanità e demanio.` });
        call('report_add_section', {
          title: `Sentenze TAR / Consiglio di Stato (2025–2026)${kw ? ' — ' + kw : ''}`,
          badge: 'OpenGA · 31/31 Corti',
          headers: ['Tribunale', 'N./Anno', 'Categoria', 'Esito', 'Oggetto'],
          rows: g.top.map(r => [r.corte, r.numero, r.categoria, r.esito, r.oggetto]),
          source: 'Giustizia Amministrativa OpenGA (2025–2026)',
        });
      }
      return {
        text: `**Sentenze TAR & Consiglio di Stato (OpenGA 2025–2026):** trovate **${g.trovate}** sentenze indicizzate${kw ? ` su "${kw}"` : ''}.\n\n` + g.top.slice(0, 4).map(r => `- **${r.corte} ${r.numero}** (${r.esito}): ${r.oggetto}`).join('\n') + (wantsReport ? '\n\n✅ Tabella sentenze inserita nel **Report Studio**!' : ''),
        tools: toolsUsed,
        actions: [
          !wantsReport ? { label: '+ Aggiungi al Report', prompt: 'Aggiungi al report le sentenze TAR' } : { label: 'Scarica Word (.DOCX)', prompt: 'Esporta report in Word' },
          { label: 'Apri Giurisprudenza TAR →', nav: { target: 'tar', query: kw } },
        ],
      };
    }

    // D. Deep Entity Investigation & Dossier Co-Authoring (La Sapienza, EY Advisory, Università di Trento, Roma, Consip...)
    const cleanedQ = raw
      .replace(/^(mi\s+fai|puoi\s+fare|fammi|crea|prepara|fai|genera|scrivi|costruisci|avvia|indaga|controlla|cerca|dimmi|mostrami|ho\s+detto|intendo|parlavo|voglio)\s+/gi, '')
      .replace(/^(un\s+)?(report|dossier|scheda|analisi|indagine)(\s+investigativ[oa])?\s*/gi, '')
      .replace(/^(su|sui|sulle|sulla|sullo|sul|di|del|della|degli|delle|circa|riguardo(\s+a)?)\s+/gi, '')
      .replace(/^(i\s+|gli\s+|le\s+)?(bandi|appalti|contratti|gare|affidamenti)(\s+(sospett[ie]|anomal[ie]|irregolar[ie]|dirett[ie]|atipic[ie]))?\s*/gi, '')
      .replace(/^(presso|di|del|della|dell'|in|a|su|sulla|sul)\s+/gi, '')
      .replace(/[?!.]+$/g, '')
      .trim();
    const targetQ = cleanedQ.length >= 2 ? cleanedQ : raw;
    const deep = call('inspect_entity_deep', { query: targetQ });

    if (deep && deep.found && deep.appaltiAnac) {
      const a = deep.appaltiAnac;
      const lines = [
        `**Dossier Investigativo — ${deep.nome}** (\`CF ${deep.cf}\` · ${deep.tipo}):`,
        `\n- **Volume Appalti ANAC (2017–2026):** **${fmtEur(a.volume10aEur)}** su **${fmtInt(a.nCig)} CIG** (**${a.quotaSenzaGaraPct}%** senza gara = ${fmtEur(a.volumeSenzaGaraEur)})`,
        `- **Indice di Rischio ANAC:** **${a.rischioScore}/10** · Segnali attivi (${a.redFlags.length}/6): **${a.redFlags.join(' · ') || 'Nessuno'}**`,
        `- **Affidamenti Diretti Ripetuti (RF1):** **${fmtInt(a.direttiRipetutiClusterCnt)} cluster** per **${fmtEur(a.direttiRipetutiEur)}**`,
        `- **Offerente Unico (RF2):** **${fmtInt(a.offerenteUnicoCnt)} gare** (${a.offerenteUnicoPct}%, ${fmtEur(a.offerenteUnicoEur)}), di cui **${a.ribassoZeroCnt} con ribasso ≤ 1%**`,
        `- **Somma Urgenza (RF4):** ${a.sommaUrgenzaCnt} gare (${fmtEur(a.sommaUrgenzaEur)}) · **Varianti (RF5):** ${a.variantiCnt} · **Bandi lampo ≤10gg (RF6):** ${a.bandiLampoCnt}`,
      ];
      if (a.esempiDirettiRipetutiRf1 && a.esempiDirettiRipetutiRf1.length) {
        lines.push(`\n**Principali casi di Affidamenti Diretti Ripetuti (RF1) da verificare:**`);
        a.esempiDirettiRipetutiRf1.forEach(x => {
          lines.push(`- **${x.fornitore}** (P.IVA \`${x.piva}\`, ${x.anno}): **${x.nAffidamenti} affidamenti diretti** per **${fmtEur(x.totaleEur)}** (max singolo: **${fmtEur(x.maxSingoloEur)}**${x.sottoSogliaChirurgico ? ' — *a ridosso soglia € 140k!*' : ''}) · _${x.oggetto}_`);
        });
      }
      if (deep.splitsRf1Archivio && deep.splitsRf1Archivio.length) {
        const extraSp = deep.splitsRf1Archivio.find(s => norm(s.ente).includes(norm(deep.nome).slice(0, 12)));
        if (extraSp) {
          lines.push(`- **Archivio RF1 (CIG \`${extraSp.cig}\`):** **${extraSp.fornitore}** (${extraSp.anno}) — **${extraSp.nAffidamenti} affidamenti** per **${fmtEur(extraSp.totaleEur)}** · _${extraSp.oggetto}_`);
        }
      }
      if (deep.bilancioSiope2025) {
        const b = deep.bilancioSiope2025;
        lines.push(`\n- **Bilancio Cassa SIOPE 2025 (1 anno):** Uscite **${fmtEur(b.uscite25Eur)}** · Entrate **${fmtEur(b.entrate25Eur)}**`);
      }

      if (wantsReport) {
        call('report_create', {
          title: `Dossier Investigativo Appalti — ${deep.nome}`,
          subtitle: `Audit ANAC 2017–2026 (${fmtInt(a.nCig)} CIG · ${fmtEur(a.volume10aEur)}) · Red Flag RF1–RF6 & Affidamenti Diretti Ripetuti`,
          summary: `${deep.nome} (CF ${deep.cf}) registra ${fmtInt(a.nCig)} appalti ANAC per ${fmtEur(a.volume10aEur)} (${a.quotaSenzaGaraPct}% senza gara), punteggio statistico ${a.rischioScore}/10 con ${a.redFlags.length} indicatori attivi (${a.redFlags.join(', ')}), ${a.direttiRipetutiClusterCnt} cluster di affidamenti diretti ripetuti (${fmtEur(a.direttiRipetutiEur)}) e ${a.offerenteUnicoCnt} gare a offerente unico (${a.ribassoZeroCnt} con ribasso ≤ 1%). Nota: indicatori statistici descrittivi su Open Data ANAC, non accertamenti di illeciti.`,
        });
        call('report_add_section', {
          title: `1. Quadro Indicatori di Rischio ANAC (RF1–RF6) — ${deep.nome}`,
          badge: `ANAC 2017–2026 · Score ${a.rischioScore}/10`,
          kpis: [
            { label: 'Volume Appalti 10a', value: fmtEur(a.volume10aEur) },
            { label: 'Quota Senza Gara', value: `${a.quotaSenzaGaraPct}%` },
            { label: 'Diretti Ripetuti RF1', value: `${a.direttiRipetutiClusterCnt} (${fmtEur(a.direttiRipetutiEur)})` },
            { label: 'Offerente Unico (≤1% rib.)', value: `${a.offerenteUnicoCnt} (${a.ribassoZeroCnt})` },
          ],
          headers: ['Indicatore Statistico ANAC', 'Valore Rilevato', 'Nota Operativa'],
          rows: [
            ['Totale appalti 2017–2026', `${fmtInt(a.nCig)} CIG · ${fmtEur(a.volume10aEur)}`, `Quota PNRR: ${fmtEur(a.pnrrEur || 0)}`],
            ['Affidamenti senza gara', `${a.quotaSenzaGaraPct}% (${fmtEur(a.volumeSenzaGaraEur)})`, 'Procedure dirette / negoziate senza bando'],
            ['RF1 · Diretti ripetuti stesso fornitore', `${a.direttiRipetutiClusterCnt} cluster · ${fmtEur(a.direttiRipetutiEur)}`, '≥ 3 affidamenti diretti/anno oltre soglia (escl. AQ)'],
            ['RF2 · Gare competitive a 1 offerente', `${a.offerenteUnicoCnt} gare (${a.offerenteUnicoPct}%) · ${fmtEur(a.offerenteUnicoEur)}`, `${a.ribassoZeroCnt} gare con ribasso ≤ 1%`],
            ['RF4 · Somma / Estrema urgenza', `${a.sommaUrgenzaCnt} procedure · ${fmtEur(a.sommaUrgenzaEur)}`, 'Verificare presupposti urgenza sulle determine'],
            ['RF5 · Varianti & RF6 · Bandi lampo', `${a.variantiCnt} varianti · ${a.bandiLampoCnt} bandi ≤ 10 gg`, 'Finestre brevi e modifiche in corso d\'opera'],
          ],
          note: `Indicatori statistici descrittivi elaborati sui dati ufficiali ANAC BDNCP (CC BY 4.0): segnalano aree prioritarie su cui acquisire le determine originali tramite Amministrazione Trasparente o istanza FOIA.`,
          source: 'ANAC BDNCP Open Data (2017–2026)',
        });
        if (a.esempiDirettiRipetutiRf1 && a.esempiDirettiRipetutiRf1.length) {
          call('report_add_section', {
            title: `2. Casi Prioritari di Affidamenti Diretti Ripetuti (RF1) — ${deep.nome}`,
            badge: 'Solo PG · P.IVA · GDPR 0-CF',
            headers: ['Fornitore (PG)', 'P.IVA', 'Anno', 'N. Diretti', 'Totale Annuo', 'Max Singolo', 'Oggetto'],
            rows: a.esempiDirettiRipetutiRf1.map(x => [x.fornitore, x.piva, String(x.anno), String(x.nAffidamenti), fmtEur(x.totaleEur), fmtEur(x.maxSingoloEur), x.oggetto]),
            note: `Verificare l'eventuale frazionamento artificioso o la congruità della soglia legale (€ 140.000 servizi/forniture, € 150.000 lavori) sugli atti originali di affidamento.`,
            source: 'ANAC BDNCP (cluster RF1 filtrati, esclusi Accordi Quadro)',
          });
        }
        if (a.top3Fornitori && a.top3Fornitori.length) {
          call('report_add_section', {
            title: `3. Principali Fornitori & Bilancio SIOPE — ${deep.nome}`,
            badge: 'Top Fornitori & Cassa 2025',
            headers: ['Fornitore (PG)', 'P.IVA', 'N. CIG', 'Totale Aggiudicato', 'Quota %'],
            rows: a.top3Fornitori.map(x => [x.fornitore, x.piva, String(x.nCig), fmtEur(x.totaleEur), `${x.quotaPct}%`]),
            note: deep.bilancioSiope2025 ? `Bilancio di cassa SIOPE 2025 (1 anno): Entrate ${fmtEur(deep.bilancioSiope2025.entrate25Eur)} · Uscite ${fmtEur(deep.bilancioSiope2025.uscite25Eur)}.` : '',
            source: 'ANAC BDNCP · Banca d\'Italia SIOPE 2025',
          });
        }
        lines.push(`\n✅ **Ho creato il Dossier Investigativo completo a 3 capitoli nel Report Studio!** Puoi aggiungere una nota, cercare i singoli CIG nei 6M ANAC o scaricare subito Word/PDF.`);
      }

      return {
        text: lines.join('\n'),
        tools: toolsUsed,
        actions: [
          !wantsReport ? { label: `✦ Crea Dossier 3 capitoli su ${deep.nome.slice(0, 22)}`, prompt: `Crea un dossier investigativo su ${deep.nome}` } : { label: 'Scarica Word (.DOCX)', prompt: 'Esporta report in Word' },
          { label: 'Cerca tutti i CIG nei 6M ANAC →', nav: { target: 'aleph', query: deep.cf || deep.nome } },
          wantsReport ? { label: 'Scarica PDF', prompt: 'Esporta report in PDF' } : null,
        ].filter(Boolean),
      };
    }

    const hit = call('search_platform', { query: targetQ });

    const totalFound = hit.comuni.length + hit.entiPa.length + hit.macroEnti.length + hit.imprese.length + hit.opensanctions.length + hit.agcm.length + hit.giurisprudenza.length + hit.tedBandi.length + hit.manovra.length + hit.donazioni.length + hit.mafia143.length;

    if (!totalFound) {
      return {
        text: `Non ho trovato corrispondenze dirette per **"${targetQ}"** nelle banche dati istantanee.\n\nPuoi provare con:\n- un nome di **Regione** (es. *"Crea un report su Sanità Lazio"*)\n- un **Comune**, **Università**, **Impresa** o **P.IVA** (es. *"Dossier su EY Advisory"*, *"Università di Trento"*, *"Roma"*)\n- oppure attivare **Gemini 2.5 Flash (BYOK gratuito)** dal tasto \`⚙ Motore AI\` in alto per ragionamento libero multi-step!`,
        tools: toolsUsed,
        actions: [
          { label: 'Cerca nei 6M CIG ANAC →', nav: { target: 'aleph', query: targetQ } },
          { label: 'Prova: Report Sanità Lazio', prompt: 'Crea un report sulla sanità del Lazio' },
          { label: 'Prova: Dossier EY Advisory', prompt: 'Crea un dossier su EY Advisory' },
        ],
      };
    }

    // Summarize real hits & build Report section if requested!
    const lines = [`**Risultati reali verificati su "${targetQ}"** (${totalFound} match trasversali):`];
    const rows = [];
    const kpis = [];

    if (hit.opensanctions.length) {
      const o = hit.opensanctions[0];
      lines.push(`\n- **ALLERTA EU EDES / OpenSanctions:** **${o.nome}** (${o.lista}) — ${o.motivo} · Appalti ANAC Italia: **${o.appaltiAnacItalia}**`);
      kpis.push({ label: 'Lista EDES / Sanzioni', value: o.lista });
      rows.push(['OpenSanctions / EU EDES', o.nome, `${o.lista} · ${o.motivo}`, o.appaltiAnacItalia]);
    }
    if (hit.agcm.length) {
      const a = hit.agcm[0];
      lines.push(`- **Antitrust AGCM:** **${a.nome}** (casi ${(a.casi || []).join(', ')}) · Appalti ANAC: **${a.appaltiAnac}**`);
      kpis.push({ label: 'Antitrust AGCM', value: `${(a.casi || []).length} casi` });
      rows.push(['Antitrust AGCM', a.nome, `Casi: ${(a.casi || []).join(', ')}`, a.appaltiAnac]);
    }
    if (hit.imprese.length) {
      const s = hit.imprese[0];
      lines.push(`- **Fornitore PA (ANAC 10 anni):** **${s.nome}** (P.IVA \`${s.piva}\`) — **${s.contratti10a}** su ${s.nCig} contratti in ${s.entiServiti} enti PA`);
      kpis.push({ label: 'Appalti ANAC 10a', value: s.contratti10a });
      rows.push(['Fornitore ANAC (10a)', `${s.nome} (${s.piva})`, `${s.nCig} CIG su ${s.entiServiti} enti`, s.contratti10a]);
    }
    if (hit.entiPa.length) {
      const e = hit.entiPa[0];
      lines.push(`- **Appalti Ente PA (ANAC 10 anni):** **${e.nome}** (CF \`${e.cf}\`) — **${e.appalti10a}** (${fmtInt(e.nCig)} CIG)`);
      kpis.push({ label: 'Appalti banditi 10a', value: e.appalti10a });
      rows.push(['Appalti Ente PA (10a)', e.nome, `${e.tipo} · ${fmtInt(e.nCig)} CIG`, e.appalti10a]);
    }
    if (hit.macroEnti.length) {
      const m = hit.macroEnti[0];
      lines.push(`- **Bilancio Cassa SIOPE 2025 (1 anno):** **${m.nome}** — Uscite **${m.uscite25}** · Entrate **${m.entrate25}**`);
      kpis.push({ label: 'Uscite SIOPE 2025', value: m.uscite25 });
      rows.push(['Bilancio SIOPE 2025', m.nome, `Entrate ${m.entrate25} · Debito PCC ${m.debitoPcc}`, m.uscite25]);
    }
    if (hit.comuni.length) {
      const c = hit.comuni[0];
      lines.push(`- **Bilancio Comunale:** **${c.comune}** (${fmtInt(c.pop)} ab.) — Debito PCC 2025: **${c.debitoPcc25}** · Recidiva **${c.recidiva}**`);
      kpis.push({ label: 'Debito PCC Comune', value: c.debitoPcc25 });
      rows.push(['Bilancio Comune SIOPE', c.comune, `Pop. ${fmtInt(c.pop)} · Recidiva ${c.recidiva}`, c.debitoPcc25]);
    }
    if (hit.mafia143.length) {
      const mf = hit.mafia143[0];
      lines.push(`- **Art. 143 TUEL (Mafia):** **${mf.comune}** — ${mf.nDecreti}× scioglimenti (${(mf.anni || []).join(', ')})`);
      rows.push(['Scioglimento Mafia 143', mf.comune, `Anni: ${(mf.anni || []).join(', ')}`, `${mf.nDecreti}×`]);
    }
    if (hit.manovra.length) {
      const mn = hit.manovra[0];
      lines.push(`- **Legge di Bilancio ${mn.anno}:** ${mn.beneficiario} (c.${mn.comma}) — **${mn.importo}**`);
      rows.push([`Manovra ${mn.anno}`, mn.beneficiario, mn.testo, mn.importo]);
    }
    if (hit.donazioni.length) {
      const dn = hit.donazioni[0];
      lines.push(`- **Donazioni Partiti (PG):** ${dn.donatore} → ${(dn.partiti || []).join(', ')} (**${dn.importoDonato}**)`);
      rows.push(['Donazioni Partiti PG', dn.donatore, (dn.partiti || []).join(', '), dn.importoDonato]);
    }
    if (hit.giurisprudenza.length) {
      const g = hit.giurisprudenza[0];
      lines.push(`- **Sentenze TAR/CdS:** trovate ${hit.giurisprudenza.length} (es. ${g.corte} ${g.num}: ${g.oggetto})`);
      rows.push(['Sentenza TAR/CdS', `${g.corte} ${g.num}`, g.oggetto, g.esito]);
    }
    if (hit.tedBandi.length) {
      const td = hit.tedBandi[0];
      lines.push(`- **Bandi UE TED Aperti:** ${hit.tedBandi.length} (es. ${td.ente}, ${td.valore}, scad. ${td.scadenza})`);
      rows.push(['Bando Aperto UE TED', td.ente, td.titolo, td.valore]);
    }

    if (wantsReport) {
      if (!window.OSS_REPORTS_API.getActive()) {
        call('report_create', { title: `Dossier Investigativo — ${targetQ}`, subtitle: 'Incrocio multi-archivio Osservatorio Spesa Pubblica Italia', summary: `Sintesi dei riscontri ufficiali rilevati su "${targetQ}" attraverso le 30+ banche dati pubbliche incrociate (SIOPE, PCC, ANAC, OpenSanctions/EDES, AGCM, TAR/CdS, Manovre, Partiti).` });
      }
      call('report_add_section', {
        title: `Quadro Multi-Archivio — ${targetQ}`,
        badge: 'Incrocio 30+ Banche Dati',
        kpis: kpis.slice(0, 4),
        headers: ['Archivio / Fonte', 'Soggetto / Ente', 'Evidenza / Dettaglio', 'Valore / Esito'],
        rows,
        note: `Verifica trasversale generata dai dati ufficiali open-data su "${targetQ}". Puoi chiedere all'Assistente di aggiungere approfondimenti, commenti o altre sezioni prima di esportare.`,
        source: 'Osservatorio Spesa Pubblica Italia (ANAC, SIOPE, PCC, OpenGA, TED, AGCM, OpenSanctions)',
      });
      lines.push(`\n✅ **Sezione inserita nel Report Studio!** Dimmi quale approfondimento o commento vuoi aggiungere, oppure scarica subito il Word/PDF.`);
    }

    return {
      text: lines.join('\n'),
      tools: toolsUsed,
      actions: [
        !wantsReport ? { label: `✦ Crea Report su "${targetQ.slice(0, 22)}"`, prompt: `Crea un report su ${targetQ}` } : { label: 'Scarica Word (.DOCX)', prompt: 'Esporta report in Word' },
        { label: 'Apri in Vista Aleph →', nav: { target: 'aleph', query: targetQ } },
        wantsReport ? { label: 'Scarica PDF', prompt: 'Esporta report in PDF' } : null,
      ].filter(Boolean),
    };
  }

  // =========================================================================
  // 3. BYOK AGENTIC LLM LOOP (GEMINI 2.5 FLASH / OPENAI / OLLAMA LOCAL)
  // =========================================================================
  function toGeminiSchema(node) {
    if (!node || typeof node !== 'object') return node;
    const out = {};
    if (node.type) out.type = String(node.type).toUpperCase();
    if (node.description) out.description = node.description;
    if (Array.isArray(node.enum)) out.enum = node.enum;
    if (Array.isArray(node.required) && node.required.length) out.required = node.required;
    if (node.items) out.items = toGeminiSchema(node.items);
    if (node.properties && Object.keys(node.properties).length) {
      out.properties = {};
      for (const [k, v] of Object.entries(node.properties)) out.properties[k] = toGeminiSchema(v);
    }
    return out;
  }

  function buildGeminiDeclarations() {
    return TOOL_SCHEMAS.map(t => {
      const decl = { name: t.name, description: t.description };
      if (t.parameters && t.parameters.properties && Object.keys(t.parameters.properties).length > 0) {
        decl.parameters = toGeminiSchema(t.parameters);
      }
      return decl;
    });
  }

  function buildCleanHistory(forGemini) {
    // messages ALREADY includes the current user message as the last element!
    const slice = messages.slice(-10);
    const out = [];
    for (const m of slice) {
      const role = m.role === 'user' ? 'user' : (forGemini ? 'model' : 'assistant');
      const text = String(m.text || '').trim();
      if (!text) continue;
      if (forGemini && !out.length && role !== 'user') continue;
      if (out.length && out[out.length - 1].role === role) {
        if (forGemini) out[out.length - 1].parts[0].text += '\n' + text;
        else out[out.length - 1].content += '\n' + text;
      } else {
        out.push(forGemini ? { role, parts: [{ text }] } : { role, content: text });
      }
    }
    return out;
  }

  function sanitizeForLlm(val) {
    if (Array.isArray(val)) return val.map(sanitizeForLlm);
    if (!val || typeof val !== 'object') return val;
    const out = {};
    for (const [k, v] of Object.entries(val)) {
      if (k === '_num') continue;
      // Drop raw *Eur numeric duplicate when a human-formatted *Fmt sibling exists
      if (k.endsWith('Eur') && (k.slice(0, -3) + 'Fmt') in val) continue;
      // Drop empty arrays to keep context tight and fast for local LLMs
      if (Array.isArray(v) && v.length === 0) continue;
      out[k] = sanitizeForLlm(v);
    }
    return out;
  }

  function setBusyStatus(txt, toolBadge) {
    if (txt) busyStatus = txt;
    if (toolBadge) busyTools.push(toolBadge);
    renderMessages();
  }

  async function runGeminiAgent() {
    const model = (cfg.model || 'gemini-3.5-flash-lite').trim().replace(/^models\//, '');
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(cfg.apiKey)}`;
    const contents = buildCleanHistory(true);
    const decls = buildGeminiDeclarations();

    const toolsUsed = [];
    for (let step = 0; step < 6; step++) {
      setBusyStatus(step === 0 ? `Invio richiesta a ${model}…` : `Step ${step + 1}: ragiono sui dati estratti…`);
      const resp = await fetch(url, {
        method: 'POST',
        signal: activeAbort ? activeAbort.signal : undefined,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents,
          tools: [{ functionDeclarations: decls }],
          generationConfig: { temperature: 0.2 },
        }),
      });
      if (!resp.ok) {
        let errDetail = '';
        try {
          const ej = await resp.json();
          errDetail = (ej && ej.error && ej.error.message) ? ej.error.message : JSON.stringify(ej);
        } catch (_) {
          errDetail = await resp.text();
        }
        throw new Error(`Gemini HTTP ${resp.status}: ${String(errDetail).slice(0, 260)}`);
      }
      const data = await resp.json();
      const cand = data.candidates && data.candidates[0];
      const parts = (cand && cand.content && cand.content.parts) || [];
      const calls = parts.filter(p => p.functionCall);

      if (!calls.length) {
        const txt = parts.map(p => p.text || '').join('\n').trim() || 'Completato.';
        return { text: txt, tools: toolsUsed, actions: buildPostReportActions() };
      }

      contents.push({ role: 'model', parts });
      const frParts = [];
      for (const c of calls) {
        const fn = c.functionCall.name;
        const args = c.functionCall.args || {};
        const lbl = `${fn}(${Object.values(args).slice(0, 2).join(', ').slice(0, 32)})`;
        toolsUsed.push(lbl);
        setBusyStatus(`Eseguo ${fn}…`, lbl);
        const out = sanitizeForLlm(executeTool(fn, args));
        frParts.push({ functionResponse: { name: fn, response: { result: out } } });
      }
      contents.push({ role: 'user', parts: frParts });
    }
    return { text: 'Ho completato le interrogazioni richieste e aggiornato la piattaforma.', tools: toolsUsed, actions: buildPostReportActions() };
  }

  async function runOpenAiAgent() {
    const isOllama = cfg.provider === 'ollama';
    const endpoint = isOllama
      ? `${cfg.ollamaUrl.replace(/\/$/, '')}/v1/chat/completions`
      : 'https://api.openai.com/v1/chat/completions';
    const headers = { 'Content-Type': 'application/json' };
    if (!isOllama) headers['Authorization'] = `Bearer ${cfg.apiKey}`;
    const sysExtra = isOllama ? '\nNOTA: Sii conciso e diretto (max 250–350 parole per risposta) per mantenere alta velocità in locale.' : '';
    const chatMsgs = [{ role: 'system', content: SYSTEM_PROMPT + sysExtra }].concat(buildCleanHistory(false));
    const oaTools = TOOL_SCHEMAS.map(t => ({ type: 'function', function: t }));
    const toolsUsed = [];

    for (let step = 0; step < 5; step++) {
      setBusyStatus(step === 0 ? `Chiamo ${isOllama ? cfg.ollamaModel : cfg.model}…` : `Step ${step + 1}: elaboro risposta sui dati…`);
      let resp = await fetch(endpoint, {
        method: 'POST',
        signal: activeAbort ? activeAbort.signal : undefined,
        headers,
        body: JSON.stringify({
          model: isOllama ? (cfg.ollamaModel || 'qwen2.5:7b') : (cfg.model || 'gpt-4o-mini'),
          messages: chatMsgs,
          tools: oaTools,
          temperature: 0.2,
          max_tokens: isOllama ? 850 : 2048,
        }),
      });
      // Auto-heal stale Ollama model name (e.g. 'llama3.1' saved in localStorage) -> pick first installed tag
      if (isOllama && resp.status === 404) {
        try {
          const tr = await fetch(`${cfg.ollamaUrl.replace(/\/$/, '')}/api/tags`);
          const tj = await tr.json();
          const avail = (tj.models || []).map(m => m.name).filter(Boolean);
          if (avail.length && avail[0] !== cfg.ollamaModel) {
            cfg.ollamaModel = avail[0];
            saveCfg();
            const lbl = document.getElementById('oss-ag-mode-lbl');
            if (lbl) lbl.textContent = providerLabel();
            resp = await fetch(endpoint, {
              method: 'POST', headers, signal: activeAbort ? activeAbort.signal : undefined,
              body: JSON.stringify({ model: cfg.ollamaModel, messages: chatMsgs, tools: oaTools, temperature: 0.2, max_tokens: 850 }),
            });
          }
        } catch (_) {}
      }
      if (!resp.ok) {
        let errDetail = '';
        try { const ej = await resp.json(); errDetail = (ej && ej.error && ej.error.message) || JSON.stringify(ej); } catch (_) { errDetail = await resp.text(); }
        // If an Ollama model does not support native tool calling, auto-retry with grounded local data in context
        if (isOllama && resp.status === 400 && /tool|function/i.test(String(errDetail))) {
          const lastU = (messages.filter(m => m.role === 'user').slice(-1)[0] || {}).text || '';
          const localCtx = runLocalEngine(lastU);
          const ragResp = await fetch(endpoint, {
            method: 'POST', headers, signal: activeAbort ? activeAbort.signal : undefined,
            body: JSON.stringify({
              model: cfg.ollamaModel || 'qwen2.5:7b',
              messages: [
                { role: 'system', content: SYSTEM_PROMPT + sysExtra + '\n\nDATI REALI ESTRATTI DALLA PIATTAFORMA:\n' + localCtx.text },
                { role: 'user', content: lastU },
              ],
              temperature: 0.2,
              max_tokens: 850,
            }),
          });
          if (ragResp.ok) {
            const rj = await ragResp.json();
            const rtxt = rj.choices && rj.choices[0] && rj.choices[0].message && rj.choices[0].message.content;
            if (rtxt) return { text: rtxt, tools: localCtx.tools, actions: localCtx.actions };
          }
        }
        throw new Error(`LLM HTTP ${resp.status}: ${String(errDetail).slice(0, 260)}`);
      }
      const data = await resp.json();
      const msg = data.choices && data.choices[0] && data.choices[0].message;
      if (!msg) break;
      chatMsgs.push(msg);

      if (!msg.tool_calls || !msg.tool_calls.length) {
        return { text: msg.content || 'Completato.', tools: toolsUsed, actions: buildPostReportActions() };
      }
      for (const tc of msg.tool_calls) {
        const fn = tc.function.name;
        let args = {};
        try { args = JSON.parse(tc.function.arguments || '{}'); } catch (_) {}
        const lbl = `${fn}(${Object.values(args).slice(0, 2).join(', ').slice(0, 32)})`;
        toolsUsed.push(lbl);
        setBusyStatus(`Eseguo ${fn}…`, lbl);
        const out = sanitizeForLlm(executeTool(fn, args));
        chatMsgs.push({ role: 'tool', tool_call_id: tc.id, content: JSON.stringify(out) });
      }
    }
    return { text: 'Ho completato le interrogazioni richieste.', tools: toolsUsed, actions: buildPostReportActions() };
  }

  function buildPostReportActions() {
    const rep = window.OSS_REPORTS_API && window.OSS_REPORTS_API.getActive();
    if (!rep) return [];
    return [
      { label: 'Apri Report Studio', nav: { target: 'reports' } },
      { label: 'Scarica Word (.DOCX)', prompt: 'Esporta report in Word' },
      { label: 'Scarica PDF', prompt: 'Esporta report in PDF' },
    ];
  }

  // =========================================================================
  // 4. UI PANEL & LIVE REPORT CO-AUTHORING WORKSPACE
  // =========================================================================
  const SPARKLE_SVG = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5 C12.6 8.2 15.8 11.4 20.5 12 C15.8 12.6 12.6 15.8 12 20.5 C11.4 15.8 8.2 12.6 3.5 12 C8.2 11.4 11.4 8.2 12 3.5 Z"/></svg>';

  function providerLabel() {
    if (cfg.provider === 'gemini' && cfg.apiKey) return `Gemini (${cfg.model || 'gemini-3.5-flash-lite'})`;
    if (cfg.provider === 'openai' && cfg.apiKey) return `OpenAI (${cfg.model || 'gpt-4o-mini'})`;
    if (cfg.provider === 'ollama') return `Ollama (${cfg.ollamaModel || 'qwen2.5:7b'})`;
    return 'Locale Gratis (0 API key)';
  }

  function ensurePanel() {
    if (document.getElementById('oss-agent-panel')) return;
    const panel = document.createElement('aside');
    panel.id = 'oss-agent-panel';
    panel.className = 'oss-agent-panel';
    panel.setAttribute('aria-label', 'Assistente AI Investigativo');
    panel.innerHTML = `
      <div class="oss-ag-resizer" id="oss-ag-resizer" title="Trascina per regolare la larghezza del pannello AI"></div>
      <div class="oss-ag-head">
        <div style="display:flex; align-items:center; gap:8px; min-width:0;">
          <span class="oss-ag-ico">${SPARKLE_SVG}</span>
          <div style="min-width:0;">
            <div class="oss-ag-title">Assistente AI &amp; Co-Autore Report</div>
            <div class="oss-ag-sub" id="oss-ag-mode-lbl">${esc(providerLabel())}</div>
          </div>
        </div>
        <div style="display:flex; align-items:center; gap:4px;">
          <button type="button" class="btn btn-outline btn-sm" id="oss-ag-cfg-btn" title="Configura Motore AI (Locale Gratis / Gemini BYOK / OpenAI / Ollama)">⚙ Motore AI</button>
          <button type="button" class="btn btn-outline btn-sm" id="oss-ag-reset-btn" title="Nuova conversazione">↺</button>
          <button type="button" class="drawer-close" id="oss-ag-close" title="Chiudi (Esc)" style="width:28px;height:28px;font-size:15px;">&times;</button>
        </div>
      </div>

      <div id="oss-ag-settings" class="oss-ag-settings" style="display:none;"></div>
      <div id="oss-ag-repbar" class="oss-ag-repbar" style="display:none;"></div>
      <div id="oss-ag-msgs" class="oss-ag-msgs"></div>

      <div class="oss-ag-input-wrap">
        <textarea id="oss-ag-input" rows="2" placeholder="Chiedi un'indagine o costruisci un report passo-passo (es. 'Crea un report sulla sanità del Lazio')..."></textarea>
        <button type="button" id="oss-ag-send" class="oss-ag-send-btn">Invia →</button>
      </div>
    `;
    document.body.appendChild(panel);

    const applyAgW = (px) => {
      const maxW = Math.min(680, Math.floor(window.innerWidth * 0.52));
      const w = Math.max(320, Math.min(maxW, Math.round(Number(px) || 420)));
      document.documentElement.style.setProperty('--ag-w', `${w}px`);
      try { localStorage.setItem(LS_AG_WIDTH, String(w)); } catch (_) {}
    };
    const savedAgW = localStorage.getItem(LS_AG_WIDTH);
    if (savedAgW) applyAgW(savedAgW);
    const agRes = panel.querySelector('#oss-ag-resizer');
    if (agRes) {
      agRes.addEventListener('mousedown', (e) => {
        if (window.innerWidth <= 960) return;
        e.preventDefault();
        agRes.classList.add('dragging');
        document.body.classList.add('oss-resizing');
        const onMove = (ev) => applyAgW(window.innerWidth - ev.clientX);
        const onUp = () => {
          agRes.classList.remove('dragging');
          document.body.classList.remove('oss-resizing');
          window.removeEventListener('mousemove', onMove);
          window.removeEventListener('mouseup', onUp);
          window.dispatchEvent(new Event('resize'));
        };
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
      });
    }

    panel.querySelector('#oss-ag-close').onclick = () => toggle(false);
    panel.querySelector('#oss-ag-cfg-btn').onclick = () => {
      showSettings = !showSettings;
      renderSettings();
    };
    panel.querySelector('#oss-ag-reset-btn').onclick = () => {
      messages = [];
      draftCtx = { topic: '', region: '', entity: '', kind: '' };
      renderMessages();
    };
    const inp = panel.querySelector('#oss-ag-input');
    const sendBtn = panel.querySelector('#oss-ag-send');
    sendBtn.onclick = () => submitPrompt(inp.value);
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        submitPrompt(inp.value);
      }
    });
    renderMessages();
    updateReportBar();
  }

  function renderSettings() {
    const box = document.getElementById('oss-ag-settings');
    if (!box) return;
    box.style.display = showSettings ? 'block' : 'none';
    if (!showSettings) return;
    box.innerHTML = `
      <div style="font-size:12px; font-weight:700; color:var(--ed-ink); margin-bottom:6px;">Scegli il Motore dell'Assistente (Ibrido · 100% browser-side)</div>
      <div style="display:flex; flex-direction:column; gap:7px; font-size:12px;">
        <select id="ag-prov" style="padding:6px 8px; border:1px solid var(--ed-border-strong); border-radius:7px; font-size:12px;">
          <option value="local" ${cfg.provider === 'local' ? 'selected' : ''}>1. Motore Locale Deterministico (Gratis · 0 API key · € 0)</option>
          <option value="gemini" ${cfg.provider === 'gemini' ? 'selected' : ''}>2. Google Gemini 3.5 Flash-Lite (BYOK · Piano gratis Google AI Studio)</option>
          <option value="openai" ${cfg.provider === 'openai' ? 'selected' : ''}>3. OpenAI GPT-4o-mini / 4.1-mini (BYOK)</option>
          <option value="ollama" ${cfg.provider === 'ollama' ? 'selected' : ''}>4. Ollama Locale sul tuo PC (100% offline)</option>
        </select>
        ${(cfg.provider === 'gemini' || cfg.provider === 'openai') ? `
          <input id="ag-key" type="password" value="${esc(cfg.apiKey)}" placeholder="${cfg.provider === 'gemini' ? 'Incolla Gemini API Key (aistudio.google.com)...' : 'Incolla OpenAI API Key (sk-...)...'}" style="padding:6px 8px; border:1px solid var(--ed-border-strong); border-radius:7px; font-size:12px;" />
          <input id="ag-mod" type="text" list="ag-mod-list" value="${esc(cfg.model)}" placeholder="Modello (es. gemini-3.5-flash-lite o gpt-4o-mini)" style="padding:6px 8px; border:1px solid var(--ed-border-strong); border-radius:7px; font-size:12px;" />
          <datalist id="ag-mod-list">
            <option value="gemini-3.5-flash-lite"></option>
            <option value="gemini-3.5-flash"></option>
            <option value="gemini-3.5-pro"></option>
            <option value="gpt-4o-mini"></option>
            <option value="gpt-4.1-mini"></option>
          </datalist>
        ` : ''}
        ${cfg.provider === 'ollama' ? `
          <input id="ag-ol-url" type="text" value="${esc(cfg.ollamaUrl)}" placeholder="http://localhost:11434" style="padding:6px 8px; border:1px solid var(--ed-border-strong); border-radius:7px; font-size:12px;" />
          <input id="ag-ol-mod" type="text" value="${esc(cfg.ollamaModel)}" placeholder="llama3.1 / qwen2.5" style="padding:6px 8px; border:1px solid var(--ed-border-strong); border-radius:7px; font-size:12px;" />
        ` : ''}
        <div style="font-size:11px; color:var(--ed-muted); line-height:1.4;">
          La chiave viene salvata solo nel <code>localStorage</code> del tuo browser (mai su nostri server). L'AI chiama i tool deterministici dell'Osservatorio su dati pubblici open-data (GDPR 0-CF16).
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
          <div style="display:flex; gap:6px;">
            <button type="button" class="btn btn-outline btn-sm" id="ag-test-cfg">Testa connessione</button>
            ${(cfg.provider === 'gemini' || cfg.provider === 'ollama') ? `<button type="button" class="btn btn-outline btn-sm" id="ag-list-mods">Carica modelli</button>` : ''}
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="ag-save-cfg">Salva e chiudi</button>
        </div>
        <div id="ag-test-res" style="font-size:11.5px; display:none; padding:6px 8px; border-radius:6px;"></div>
      </div>
    `;
    box.querySelector('#ag-prov').onchange = (e) => {
      cfg.provider = e.target.value;
      if (cfg.provider === 'gemini' && !cfg.model.startsWith('gemini')) cfg.model = 'gemini-3.5-flash-lite';
      if (cfg.provider === 'openai' && !cfg.model.startsWith('gpt')) cfg.model = 'gpt-4o-mini';
      renderSettings();
    };
    const readInputs = () => {
      const k = box.querySelector('#ag-key'); if (k) cfg.apiKey = k.value.trim();
      const m = box.querySelector('#ag-mod'); if (m) cfg.model = m.value.trim() || cfg.model;
      const ou = box.querySelector('#ag-ol-url'); if (ou) cfg.ollamaUrl = ou.value.trim() || cfg.ollamaUrl;
      const om = box.querySelector('#ag-ol-mod'); if (om) cfg.ollamaModel = om.value.trim() || cfg.ollamaModel;
      saveCfg();
    };
    const listBtn = box.querySelector('#ag-list-mods');
    if (listBtn) {
      listBtn.onclick = async () => {
        readInputs();
        const outEl = box.querySelector('#ag-test-res');
        outEl.style.display = 'block';
        outEl.style.background = '#f1f5f9'; outEl.style.color = '#334155';
        outEl.textContent = 'Scarico l\'elenco dei modelli attivi per la tua chiave…';
        try {
          if (cfg.provider === 'ollama') {
            const r = await fetch(`${cfg.ollamaUrl.replace(/\/$/, '')}/api/tags`);
            const j = await r.json().catch(() => ({}));
            if (!r.ok) throw new Error(`HTTP ${r.status}`);
            const mods = (j.models || []).map(m => m.name).filter(Boolean);
            if (!mods.length) throw new Error('Ollama risponde ma non ha modelli scaricati (esegui: ollama pull qwen2.5:7b)');
            const omInp = box.querySelector('#ag-ol-mod');
            if (omInp && !mods.includes(omInp.value.trim())) { omInp.value = mods[0]; cfg.ollamaModel = mods[0]; saveCfg(); }
            outEl.style.background = '#ecfdf5'; outEl.style.color = '#065f46';
            outEl.textContent = `✓ Modelli Ollama trovati (${mods.length}): ${mods.join(', ')}`;
            return;
          }
          if (!cfg.apiKey) throw new Error('Inserisci prima la Gemini API Key.');
          const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(cfg.apiKey)}`);
          const j = await r.json().catch(() => ({}));
          if (!r.ok) throw new Error(`HTTP ${r.status}: ${(j.error && j.error.message) || 'Errore'}`);
          const mods = (j.models || [])
            .filter(m => (m.supportedGenerationMethods || []).includes('generateContent'))
            .map(m => String(m.name || '').replace(/^models\//, ''))
            .filter(n => n.startsWith('gemini'));
          const dl = box.querySelector('#ag-mod-list');
          if (dl && mods.length) {
            dl.innerHTML = mods.map(n => `<option value="${esc(n)}"></option>`).join('');
            const modInp = box.querySelector('#ag-mod');
            if (modInp && !mods.includes(modInp.value.trim())) {
              const best = mods.find(n => n.includes('flash') && !n.includes('tts') && !n.includes('image')) || mods[0];
              modInp.value = best;
              cfg.model = best;
              saveCfg();
            }
          }
          outEl.style.background = '#ecfdf5'; outEl.style.color = '#065f46';
          outEl.textContent = `✓ Trovati ${mods.length} modelli Gemini attivi: ${mods.slice(0, 8).join(', ')}`;
        } catch (e) {
          outEl.style.background = '#fef2f2'; outEl.style.color = '#991b1b';
          outEl.textContent = `✗ ${e.message}`;
        }
      };
    }
    box.querySelector('#ag-test-cfg').onclick = async () => {
      readInputs();
      const outEl = box.querySelector('#ag-test-res');
      outEl.style.display = 'block';
      outEl.style.background = '#f1f5f9';
      outEl.style.color = '#334155';
      outEl.textContent = 'Verifica connessione in corso…';
      if (cfg.provider === 'local') {
        outEl.style.background = '#ecfdf5'; outEl.style.color = '#065f46';
        outEl.textContent = '✓ Motore Locale Deterministico pronto (0 API key).';
        return;
      }
      try {
        if (cfg.provider === 'gemini') {
          if (!cfg.apiKey) throw new Error('Inserisci prima la Gemini API Key.');
          const model = (cfg.model || 'gemini-3.5-flash-lite').replace(/^models\//, '');
          const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(cfg.apiKey)}`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'Rispondi solo OK' }] }], tools: [{ functionDeclarations: buildGeminiDeclarations() }] }),
          });
          const j = await r.json().catch(() => ({}));
          if (!r.ok) throw new Error(`HTTP ${r.status}: ${(j.error && j.error.message) || 'Errore sconosciuto'}`);
          outEl.style.background = '#ecfdf5'; outEl.style.color = '#065f46';
          outEl.textContent = `✓ Connesso a ${model} con 12 tool Function Calling attivi!`;
        } else {
          const isOl = cfg.provider === 'ollama';
          const ep = isOl ? `${cfg.ollamaUrl.replace(/\/$/, '')}/v1/chat/completions` : 'https://api.openai.com/v1/chat/completions';
          const hdrs = { 'Content-Type': 'application/json' };
          if (!isOl) hdrs['Authorization'] = `Bearer ${cfg.apiKey}`;
          const r = await fetch(ep, { method: 'POST', headers: hdrs, body: JSON.stringify({ model: isOl ? cfg.ollamaModel : cfg.model, messages: [{ role: 'user', content: 'OK' }], max_tokens: 5 }) });
          const j = await r.json().catch(() => ({}));
          if (!r.ok) throw new Error(`HTTP ${r.status}: ${(j.error && j.error.message) || 'Errore'}`);
          outEl.style.background = '#ecfdf5'; outEl.style.color = '#065f46';
          outEl.textContent = `✓ Connesso a ${cfg.provider}!`;
        }
      } catch (e) {
        outEl.style.background = '#fef2f2'; outEl.style.color = '#991b1b';
        outEl.textContent = `✗ ${e.message}`;
      }
    };
    box.querySelector('#ag-save-cfg').onclick = () => {
      readInputs();
      showSettings = false;
      renderSettings();
      const lbl = document.getElementById('oss-ag-mode-lbl');
      if (lbl) lbl.textContent = providerLabel();
    };
  }

  function updateReportBar() {
    const bar = document.getElementById('oss-ag-repbar');
    if (!bar || !window.OSS_REPORTS_API) return;
    const rep = window.OSS_REPORTS_API.getActive();
    if (!rep) { bar.style.display = 'none'; return; }
    bar.style.display = 'flex';
    bar.innerHTML = `
      <div style="min-width:0; flex:1;">
        <div style="font-size:10px; font-weight:800; color:var(--ed-accent); text-transform:uppercase;">Report attivo in co-scrittura (${rep.blocks.length} sez.)</div>
        <div style="font-size:12px; font-weight:700; color:var(--ed-ink); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${esc(rep.title)}</div>
      </div>
      <div style="display:flex; gap:4px; flex-shrink:0;">
        <button type="button" class="btn btn-outline btn-sm" id="ag-rb-open" style="padding:3px 7px;font-size:11px;">Studio</button>
        <button type="button" class="btn btn-outline btn-sm" id="ag-rb-docx" style="padding:3px 7px;font-size:11px;">.DOCX</button>
        <button type="button" class="btn btn-outline btn-sm" id="ag-rb-pdf" style="padding:3px 7px;font-size:11px;">.PDF</button>
      </div>
    `;
    bar.querySelector('#ag-rb-open').onclick = () => window.OSS_REPORTS_API.open();
    bar.querySelector('#ag-rb-docx').onclick = () => window.OSS_REPORTS_API.exportDocx();
    bar.querySelector('#ag-rb-pdf').onclick = () => window.OSS_REPORTS_API.exportPdf();
  }

  function renderMessages() {
    const box = document.getElementById('oss-ag-msgs');
    if (!box) return;
    if (!messages.length) {
      box.innerHTML = `
        <div class="oss-ag-welcome">
          <div style="font-weight:800; font-size:14px; color:var(--ed-ink); margin-bottom:5px;">Lavoriamo insieme sui dati e sui tuoi Report</div>
          <div style="font-size:12.2px; color:var(--ed-muted); line-height:1.45; margin-bottom:10px;">
            Interrogo in diretta le <strong>30+ banche dati ufficiali</strong> e posso <strong>creare, arricchire e modificare capitoli del tuo Report Studio dal vivo</strong> (Word/PDF), passo dopo passo insieme a te.
          </div>
          <div style="font-size:11px; font-weight:700; color:var(--ed-muted); text-transform:uppercase; margin-bottom:6px;">Prova subito in 1 clic:</div>
          <div class="oss-ag-starters">
            <button type="button" class="oss-try-chip" data-agp="Crea un report sulla sanità del Lazio">✦ Crea un report sulla Sanità del Lazio</button>
            <button type="button" class="oss-try-chip" data-agp="Crea un dossier su EY Advisory">✦ Dossier investigativo su EY Advisory (EDES)</button>
            <button type="button" class="oss-try-chip" data-agp="Controlla Università di Trento">✦ Controlla Università di Trento (Appalti &amp; Bilancio)</button>
            <button type="button" class="oss-try-chip" data-agp="Crea un report su scioglimenti mafia Art. 143">✦ Report Scioglimenti Mafia (Art. 143) &amp; Dissesti</button>
            <button type="button" class="oss-try-chip" data-agp="Crea un report sulle donazioni ai partiti">✦ Report Donazioni Partiti (PG) × Appalti ANAC</button>
          </div>
        </div>
      `;
      box.querySelectorAll('[data-agp]').forEach(b => { b.onclick = () => submitPrompt(b.dataset.agp); });
      return;
    }

    const elapsed = busyStart ? Math.max(0, Math.round((Date.now() - busyStart) / 1000)) : 0;
    box.innerHTML = messages.map((m, mi) => `
      <div class="oss-ag-msg role-${m.role}">
        ${m.tools && m.tools.length ? `<div class="oss-ag-tools">${m.tools.map(t => `<span class="oss-ag-tool-pill">⚙ ${esc(t)}</span>`).join('')}</div>` : ''}
        <div class="oss-ag-bubble">${renderMdLite(m.text)}</div>
        ${m.actions && m.actions.length ? `
          <div class="oss-ag-acts">
            ${m.actions.map((a, ai) => `<button type="button" class="oss-try-chip" data-ag-act="${mi}:${ai}">${esc(a.label)}</button>`).join('')}
          </div>
        ` : ''}
      </div>
    `).join('') + (isBusy ? `
      <div class="oss-ag-msg role-assistant">
        ${busyTools.length ? `<div class="oss-ag-tools">${busyTools.map(t => `<span class="oss-ag-tool-pill">⚙ ${esc(t)}</span>`).join('')}</div>` : ''}
        <div class="oss-ag-bubble" style="color:var(--ed-muted); display:flex; align-items:center; justify-content:space-between; gap:8px;">
          <span>${esc(busyStatus || 'Interrogo i database e aggiorno il report…')} <strong id="oss-ag-sec">${elapsed}s</strong></span>
          <button type="button" class="btn btn-outline btn-sm" id="oss-ag-abort" style="padding:2px 8px; font-size:11px; color:#dc2626; border-color:#fecaca;">⏹ Ferma</button>
        </div>
      </div>` : '');

    const abBtn = box.querySelector('#oss-ag-abort');
    if (abBtn) abBtn.onclick = () => { if (activeAbort) activeAbort.abort(); };

    box.querySelectorAll('[data-ag-act]').forEach(b => {
      b.onclick = () => {
        const [mi, ai] = b.dataset.agAct.split(':').map(Number);
        const act = messages[mi] && messages[mi].actions && messages[mi].actions[ai];
        if (!act) return;
        if (act.prompt) submitPrompt(act.prompt);
        else if (act.nav) executeTool('navigate_ui', act.nav);
      };
    });
    box.scrollTop = box.scrollHeight;
  }

  async function submitPrompt(rawText) {
    const txt = String(rawText || '').trim();
    if (!txt || isBusy) return;
    const inp = document.getElementById('oss-ag-input');
    if (inp) inp.value = '';
    messages.push({ role: 'user', text: txt });
    isBusy = true;
    busyStatus = 'Avvio analisi…';
    busyTools = [];
    busyStart = Date.now();
    activeAbort = typeof AbortController !== 'undefined' ? new AbortController() : null;
    clearInterval(busyTimer);
    busyTimer = setInterval(() => {
      const sEl = document.getElementById('oss-ag-sec');
      if (sEl) sEl.textContent = `${Math.round((Date.now() - busyStart) / 1000)}s`;
    }, 1000);
    renderMessages();

    try {
      let out;
      if (cfg.provider === 'gemini' && cfg.apiKey) {
        out = await runGeminiAgent();
      } else if ((cfg.provider === 'openai' && cfg.apiKey) || cfg.provider === 'ollama') {
        out = await runOpenAiAgent();
      } else {
        out = runLocalEngine(txt);
      }
      messages.push({ role: 'assistant', text: out.text, tools: out.tools || [], actions: out.actions || [] });
    } catch (err) {
      if (err && err.name === 'AbortError') {
        messages.push({ role: 'assistant', text: 'Generazione interrotta. Puoi riformulare la domanda oppure passare al **Motore Locale** o **Gemini 3.5 Flash-Lite** (molto più veloce di Ollama locale).' });
      } else {
        // Clear diagnostic when BYOK LLM fails (e.g. Ollama CORS or missing key) + graceful fallback
        const fb = runLocalEngine(txt);
        let diag = err.message || String(err);
        if (diag.includes('Failed to fetch') && cfg.provider === 'ollama') {
          diag = `Ollama locale non raggiungibile su ${cfg.ollamaUrl} (verifica che sia acceso e avviato con OLLAMA_ORIGINS=* per consentire l'accesso dal browser)`;
        } else if (diag.includes('Failed to fetch')) {
          diag = `Impossibile contattare l'API ${cfg.provider} (controlla connessione o chiave API in ⚙ Motore AI)`;
        }
        messages.push({
          role: 'assistant',
          text: `⚠️ **Motore AI (${cfg.provider}) non connesso:** ${diag}.\n*Ho eseguito comunque l'estrazione automatica locale sui dati reali:*\n\n${fb.text}`,
          tools: fb.tools || [],
          actions: fb.actions || [],
        });
      }
    } finally {
      clearInterval(busyTimer);
      activeAbort = null;
      isBusy = false;
      busyTools = [];
      renderMessages();
      updateReportBar();
    }
  }

  function toggle(force) {
    ensurePanel();
    isOpen = force != null ? Boolean(force) : !isOpen;
    const p = document.getElementById('oss-agent-panel');
    if (p) p.classList.toggle('open', isOpen);
    document.body.classList.toggle('oss-agent-open', isOpen);
    // Auto-collapse left sidebar on medium desktops so Report Studio + AI share 100% width with ZERO overlap
    if (window.innerWidth > 960 && window.OSS_SHELL && window.OSS_SHELL.setSidebarCollapsed) {
      if (isOpen && window.innerWidth < 1520 && !document.body.classList.contains('oss-sb-collapsed')) {
        autoCollapsedSb = true;
        window.OSS_SHELL.setSidebarCollapsed(true, true);
      } else if (!isOpen && autoCollapsedSb) {
        autoCollapsedSb = false;
        window.OSS_SHELL.setSidebarCollapsed(false, true);
      }
    }
    setTimeout(() => window.dispatchEvent(new Event('resize')), 220);
    if (isOpen) {
      updateReportBar();
      const inp = document.getElementById('oss-ag-input');
      if (inp) setTimeout(() => inp.focus(), 120);
    }
  }

  function injectTriggers() {
    // 1. Topbar trigger button right before Alert
    const topExp = document.querySelector('.top-exports');
    if (topExp && !document.getElementById('btn-open-agent')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'btn-open-agent';
      btn.className = 'btn btn-help-top btn-sm oss-agent-top-btn';
      btn.title = 'Apri Assistente AI & Co-Autore Report (Ctrl+J)';
      btn.innerHTML = `${SPARKLE_SVG} <span>Assistente AI</span>`;
      btn.onclick = () => toggle();
      topExp.insertBefore(btn, topExp.firstChild);
    }

    // 2. Ctrl+J global shortcut
    if (!document.body.dataset.ossAgentKey) {
      document.body.dataset.ossAgentKey = '1';
      document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'j') {
          e.preventDefault();
          toggle();
        } else if (e.key === 'Escape' && isOpen) {
          toggle(false);
        }
      });
    }
  }

  function init() {
    ensurePanel();
    injectTriggers();
  }

  window.OSS_AGENT = { init, toggle, submitPrompt, executeTool };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
