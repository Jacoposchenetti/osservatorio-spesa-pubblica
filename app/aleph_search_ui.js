/* ============================================================================
 * Osservatorio Spesa Pubblica Italia — Ricerca Integrale Archivi (OCCRP Aleph)
 * + Upgrade Command Palette Ctrl+K (tastiera ↑/↓/↵/Esc + Vai a Sezione)
 * - 100% client-side, GDPR 0-PF / 0-CF16, zero server dependencies
 * ============================================================================ */
(function () {
  'use strict';

  const SOURCE_DEFS = [
    { id: 'opensanctions', label: 'Sanzioni & EU EDES', sev: 'high', prio: 100 },
    { id: 'agcm', label: 'Antitrust AGCM', sev: 'high', prio: 92 },
    { id: 'mafia', label: 'Scioglimenti Art. 143', sev: 'high', prio: 90 },
    { id: 'giur', label: 'Sentenze TAR / CdS', sev: 'med', prio: 82 },
    { id: 'ted', label: 'Bandi Aperti UE (TED)', sev: 'info', prio: 78 },
    { id: 'enti_pa', label: 'Enti PA, Università & Ministeri', sev: 'info', prio: 77 },
    { id: 'comuni', label: 'Comuni (7.896)', sev: 'info', prio: 76 },
    { id: 'imprese', label: 'Imprese / P.IVA (ANAC)', sev: 'info', prio: 74 },
    { id: 'sanita', label: 'ASL & Ospedali (204)', sev: 'info', prio: 72 },
    { id: 'part_conc', label: 'Partecipate & Concessioni', sev: 'info', prio: 70 },
    { id: 'manovra', label: 'Leggi di Bilancio', sev: 'med', prio: 68 },
    { id: 'lobby', label: 'Lobbying Camera', sev: 'med', prio: 66 },
    { id: 'donazioni', label: 'Donazioni Partiti PG', sev: 'med', prio: 64 },
    { id: 'universita', label: 'Concorsi Università (MUR & TAR)', sev: 'info', prio: 62 },
    { id: 'eu_rna', label: 'Fondi UE, RNA & Agricoltura', sev: 'info', prio: 60 },
    { id: 'municipi', label: 'Municipi & Quartieri (81)', sev: 'info', prio: 59 },
    { id: 'reg5x', label: 'Sovvenzioni & 5×1000', sev: 'info', prio: 58 },
  ];

  const SECTION_JUMPS = [
    { kw: 'mappa italia bilanci comuni siope', title: 'Mappa Italia (7.896 Comuni)', sub: 'Territori & Bilanci', route: { tab: 'overview' } },
    { kw: 'esploratore comuni gemelli tasse irpef sose ispra servizi', title: 'Comuni, Gemelli & Tasse/Servizi', sub: 'Territori & Bilanci', route: { tab: 'explorer', esv: 'table' } },
    { kw: 'municipi quartieri roma milano napoli torino delibere chioschi', title: 'Municipi & Atti 10 Città Metropolitane', sub: 'Territori & Bilanci', route: { tab: 'appalti', sv: 'municipi' } },
    { kw: 'albi pretori determine delibere albopop 7896 comuni foia pec', title: 'Albi Pretori & Determine (7.896 Comuni)', sub: 'Territori & Bilanci', route: { tab: 'albi' } },
    { kw: 'patrimonio immobili portali amministrazione trasparente art 30', title: 'Patrimonio PA & 7.896 Portali', sub: 'Territori & Bilanci', route: { tab: 'appalti', sv: 'patrimonio' } },
    { kw: 'sanita asl ospedali lea mobilita gettonisti malasanita psichiatria', title: 'Sanità Regionale, LEA & 204 ASL', sub: 'Sanità & Fondi UE', route: { tab: 'appalti', sv: 'sanita' } },
    { kw: 'pnrr subappalti fondi europei opencoesione fesr doppio flusso', title: 'PNRR, Subappalti & Fondi UE', sub: 'Sanità & Fondi UE', route: { tab: 'appalti', sv: 'pnrr' } },
    { kw: 'agricoltura pac feasr psr demanio marittimo balneari spiagge', title: 'Agricoltura FEASR & Demanio Marittimo', sub: 'Sanità & Fondi UE', route: { tab: 'appalti', sv: 'politica', ptab: 'pacdemanio' } },
    { kw: 'radar appalti anac cig rf1 diretti settori imprese', title: 'Radar Appalti Pubblici (ANAC 10a)', sub: 'Appalti & Imprese', route: { tab: 'appalti', sv: 'entities' } },
    { kw: 'forense benford soglia bunching ocse bid rigging grafo relazioni cup', title: 'Analisi Forense & Concorrenza OCSE', sub: 'Appalti & Imprese', route: { tab: 'appalti', sv: 'econ' } },
    { kw: 'bandi aperti ue ted gare europa', title: 'Bandi Aperti Oggi UE (TED)', sub: 'Appalti & Imprese', route: { tab: 'appalti', sv: 'politica', ptab: 'tedsanctions', psec: 'tenders' } },
    { kw: 'concessioni ppp project financing impianti sportivi chioschi', title: 'Concessioni Pubbliche & PPP (84k)', sub: 'Appalti & Imprese', route: { tab: 'appalti', sv: 'concessioni' } },
    { kw: 'partecipate tusp mef macro enti regioni ministeri', title: 'Società Partecipate (TUSP) & Macro-Enti', sub: 'Appalti & Imprese', route: { tab: 'appalti', sv: 'partecipate' } },
    { kw: 'leggi di bilancio manovre mancette emendamenti sindaci', title: 'Leggi di Bilancio & Mancette (2019–26)', sub: 'Politica, Soldi & Giustizia', route: { tab: 'appalti', sv: 'politica', ptab: 'allocs' } },
    { kw: 'tesoretto odg fondo mancette comma 772 comma 898 dait manovra 2027 5x1000 zero', title: 'Tesoretto & Fondo Mancette OdG (1.162 · 2025–27)', sub: 'Politica, Soldi & Giustizia', route: { tab: 'appalti', sv: 'politica', ptab: 'tesoretto' } },
    { kw: 'partiti donazioni 2x1000 lobby camera', title: 'Partiti, Donazioni PG & Lobby Camera', sub: 'Politica, Soldi & Giustizia', route: { tab: 'appalti', sv: 'politica', ptab: 'donazioni' } },
    { kw: 'sovvenzioni regionali rna aiuti di stato 5x1000 runts parrocchie sagre', title: 'Sovvenzioni Regionali, RNA & 5×1000', sub: 'Politica, Soldi & Giustizia', route: { tab: 'appalti', sv: 'politica', ptab: 'regionali' } },
    { kw: 'sentenze tar consiglio di stato giurisprudenza openga corte dei conti', title: 'Sentenze TAR/CdS & Corte dei Conti', sub: 'Politica, Soldi & Giustizia', route: { tab: 'appalti', sv: 'politica', ptab: 'giurisprudenza' } },
    { kw: 'concorsi universita bandi mur dottorati ricercatori professori asn openalex coauthorship', title: 'Concorsi Università (MUR, TAR & Audit OpenAlex)', sub: 'Politica, Soldi & Giustizia', route: { tab: 'universita' } },
    { kw: 'antitrust agcm cartelli sanzioni internazionali opensanctions edes consob banca italia', title: 'Antitrust AGCM, Banca d\'Italia, CONSOB & EDES', sub: 'Politica, Soldi & Giustizia', route: { tab: 'appalti', sv: 'politica', ptab: 'agcm' } },
    { kw: 'anomalie incrociate grafo follow the money triangolo lobby fondi partiti neo ets', title: 'Top Anomalie Incrociate & Grafo Follow the Money', sub: 'Politica, Soldi & Giustizia', route: { tab: 'anomalie' } },
    { kw: 'mafia scioglimenti art 143 tuel commissari amministratori regionali', title: 'Scioglimenti Mafia (Art. 143) & Amm.', sub: 'Territori & Bilanci', route: { tab: 'appalti', sv: 'politica', ptab: 'mafiaamm' } },
    { kw: 'tutorial video guida casi uso', title: 'Video Tutorial (9 video)', sub: 'Guide & Metodo', route: { tab: 'tutorials' } },
    { kw: 'metodologia lean 4 teoremi fonti dossier', title: 'Metodologia & Teoremi Lean 4', sub: 'Guide & Metodo', route: { tab: 'dossiers' } },
  ];

  let curTab = 'aleph'; // aleph | cig
  let curQuery = '';
  let activeSources = new Set(SOURCE_DEFS.map(s => s.id));
  let allResults = [];
  let asyncEnrichSeq = 0;
  let asyncQueryKey = '';
  let asyncExtraHits = [];
  let asyncStatus = ''; // '' | 'loading' | 'done'
  let mounted = false;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function fmtEur(n) {
    const v = Number(n) || 0;
    if (Math.abs(v) >= 1e9) return '€ ' + (v / 1e9).toFixed(2).replace('.', ',') + ' Mld';
    if (Math.abs(v) >= 1e6) return '€ ' + (v / 1e6).toFixed(1).replace('.', ',') + ' M';
    if (Math.abs(v) >= 1e3) return '€ ' + Math.round(v).toLocaleString('it-IT');
    return v > 0 ? '€ ' + v.toFixed(0) : '';
  }

  const IT_STOP = new Set(['di', 'del', 'della', 'dello', 'dei', 'degli', 'delle', 'da', 'dal', 'dalla', 'in', 'nel', 'nella', 'per', 'con', 'su', 'il', 'lo', 'la', 'i', 'gli', 'le', 'e', 'ed', 'a', 'ad', 'al', 'alla']);

  function normSearch(s) {
    return String(s == null ? '' : s)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/['’`.,;:()\/\\\-]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function queryTokens(q) {
    const raw = normSearch(q).split(' ').filter(Boolean);
    const sig = raw.filter(t => t.length >= 2 && !IT_STOP.has(t));
    return sig.length ? sig : raw;
  }

  function highlight(text, q) {
    const safe = esc(text || '');
    const terms = queryTokens(q).filter(t => t.length >= 2);
    if (!terms.length) return safe;
    // Build accent-tolerant regex for Italian vowels
    const mapV = { a: '[aàáâä]', e: '[eèéêë]', i: '[iìíîï]', o: '[oòóôö]', u: '[uùúûü]' };
    const pat = terms.map(t => t.split('').map(ch => mapV[ch] || ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('')).join('|');
    const rx = new RegExp('(' + pat + ')', 'gi');
    return safe.replace(rx, '<mark class="oss-mark">$1</mark>');
  }

  function queryAllSources(rawQ) {
    const q = String(rawQ || '').trim();
    const qn = normSearch(q);
    const out = [];
    if (qn.length < 2) return out;
    const terms = queryTokens(q);
    const matches = (str) => {
      const low = normSearch(str);
      return terms.every(t => low.includes(t));
    };

    // 1. OpenSanctions / EU EDES
    const os = window.OPENSANCTIONS_DATA;
    if (os) {
      for (const r of (os.crossMatches || [])) {
        if (matches(`${r.name} ${r.itName} ${r.itCf} ${r.dataset} ${r.sanctions}`)) {
          out.push({
            src: 'opensanctions', badge: 'ESCLUSIONE APPALTI UE (EU EDES / OPENSANCTIONS)', sev: 'high', prio: 105,
            title: `${r.name}${r.itCf ? ' · P.IVA ' + r.itCf : ''}`,
            sub: `${r.dataset} — ${r.sanctions || 'Elencata in lista internazionale'} · Incrociata con contratti pubblici ANAC Italia (clicca per aprire il Dossier Impresa)`,
            meta: fmtEur(r.itEur), metaLbl: 'Appalti ANAC Italia',
            action: () => r.itCf && window.OSS_API ? window.OSS_API.openUnifiedSupplierDossier(r.itCf, r.itName || r.name) : window.OSS_API && window.OSS_API.jumpToPolitica('tedsanctions', r.name.slice(0, 24), 'cross'),
          });
        }
      }
      for (const r of (os.italyEntities || [])) {
        if (matches(`${r.name} ${r.dataset} ${r.sanctions} ${r.addr} ${r.countries}`)) {
          out.push({
            src: 'opensanctions', badge: `LISTA INTERNAZIONALE OPENSANCTIONS · ${(r.list || '').toUpperCase()}`, sev: 'high', prio: 98,
            title: r.name,
            sub: `Fonte: ${r.dataset} · Paesi: ${r.countries}${r.sanctions ? ' — ' + r.sanctions.slice(0, 120) : ''} · Solo Persona Giuridica`,
            meta: r.schema || 'Persona Giuridica', metaLbl: 'Sanzioni / Debarment',
            action: () => window.OSS_API && window.OSS_API.jumpToPolitica('tedsanctions', r.name.slice(0, 24), 'italy'),
          });
        }
      }
    }

    // 2. AGCM Antitrust
    const ag = window.AGCM_CDC_DATA;
    if (ag) {
      for (const r of (ag.entityCross || [])) {
        if (matches(`${r.nome} ${r.cf} ${(r.casesRif || []).join(' ')}`)) {
          out.push({
            src: 'agcm', badge: 'SANZIONE ANTITRUST AGCM × APPALTI ANAC', sev: 'high', prio: 94,
            title: `${r.nome}${r.cf ? ' · P.IVA ' + r.cf : ''}`,
            sub: `Impresa sanzionata dall'Antitrust (casi: ${(r.casesRif || []).join(', ')}) con contratti pubblici in Italia · Clicca per aprire il Dossier`,
            meta: fmtEur(r.anacEur), metaLbl: 'Appalti ANAC 10 anni',
            action: () => r.cf && /^\d{11}$/.test(r.cf) && window.OSS_API ? window.OSS_API.openUnifiedSupplierDossier(r.cf, r.nome) : window.OSS_API && window.OSS_API.jumpToPolitica('agcm', r.nome.slice(0, 22), 'entities'),
          });
        }
      }
      for (const c of (ag.cases || [])) {
        if (matches(`${c.rif} ${c.caso} ${c.fs} ${(c.entities || []).join(' ')}`)) {
          out.push({
            src: 'agcm', badge: `PROVVEDIMENTO ANTITRUST AGCM · ${c.rif}`, sev: c.isProc ? 'high' : 'med', prio: 88,
            title: `${c.rif} — ${c.caso}`,
            sub: `Data: ${c.date || '—'} · Fattispecie: ${c.fs || '—'} · Clicca per vedere le imprese multate`,
            meta: fmtEur(c.sanzEur), metaLbl: 'Multa AGCM',
            action: () => window.OSS_API && window.OSS_API.jumpToPolitica('agcm', c.rif, 'cases'),
          });
          if (out.filter(x => x.src === 'agcm').length >= 18) break;
        }
      }
    }

    // 3. Mafia Art. 143 TUEL
    const mf = window.MAFIA_TUEL_AMM_DATA;
    if (mf) {
      for (const c of (mf.comuni143 || [])) {
        if (matches(`${c.comune} ${c.prov} ${c.reg} ${(c.years || []).join(' ')}`)) {
          out.push({
            src: 'mafia', badge: 'SCIOGLIMENTO COMUNE PER MAFIA (ART. 143 TUEL)', sev: 'high', prio: 91,
            title: `${c.comune} (${c.prov}) — ${c.cnt}× decreto di scioglimento`,
            sub: `${c.reg} · Anni decreti DPR: ${(c.years || []).join(', ')}${c.isOsl ? ' · Anche in Dissesto finanziario (OSL)' : ''} · Clicca per aprire la Scheda Comune`,
            meta: `${c.cnt}×`, metaLbl: 'Scioglimenti 1991–26',
            action: () => c.cid && window.OSS_API ? window.OSS_API.openDrawerById(c.cid) : window.OSS_API && window.OSS_API.jumpToPolitica('mafiaamm', c.comune),
          });
          if (out.filter(x => x.src === 'mafia').length >= 12) break;
        }
      }
    }

    // 4. Giurisprudenza TAR/CdS
    const gi = window.GIURISPRUDENZA_DATA;
    if (gi) {
      for (const r of (gi.rulings || [])) {
        if (matches(`${r.court} ${r.num} ${r.obj} ${r.cat} ${r.comune || ''} ${r.cig || ''}`)) {
          out.push({
            src: 'giur', badge: `SENTENZA AMMINISTRATIVA TAR / CdS · ${r.cat || 'PA'}`, sev: r.cat === 'Antimafia/143' ? 'high' : 'med', prio: 83,
            title: `${r.court} n. ${r.num}/${r.yr} — Esito: ${r.esito || 'Provvedimento'}`,
            sub: `${(r.obj || '').slice(0, 145)}${r.cig ? ' · CIG ' + r.cig : ''}`,
            meta: r.dt || String(r.yr || ''), metaLbl: 'Data sentenza (OpenGA)',
            action: () => window.OSS_API && window.OSS_API.jumpToPolitica('giurisprudenza', q.slice(0, 28)),
          });
          if (out.filter(x => x.src === 'giur').length >= 20) break;
        }
      }
    }

    // 5. Bandi Aperti UE (TED)
    const td = window.TED_BANDI_APERTI_DATA;
    if (td) {
      for (const t of (td.tenders || [])) {
        if (matches(`${t.id} ${t.buyer} ${t.city} ${t.title} ${t.sec}`)) {
          out.push({
            src: 'ted', badge: `BANDO DI GARA APERTO OGGI (UE TED) · ${t.sec || 'UE'}`, sev: 'info', prio: 79,
            title: `${t.buyer} (${t.city || 'Italia'}) — ${t.title}`,
            sub: `Scadenza offerte: ${t.deadDt || '—'} · Procedura: ${t.proc || 'Sopra soglia UE'} · Avviso TED ${t.id}`,
            meta: fmtEur(t.eur), metaLbl: 'Valore stimato gara',
            action: () => window.OSS_API && window.OSS_API.jumpToPolitica('tedsanctions', t.id, 'tenders'),
          });
          if (out.filter(x => x.src === 'ted').length >= 18) break;
        }
      }
    }

    // 5b. Enti PA, Università, Regioni, Ministeri & Macro-Enti (ANAC + SIOPE/PCC)
    const paEnts = (window.ANAC_RADAR && window.ANAC_RADAR.entities) || [];
    for (const e of paEnts) {
      if (matches(`${e.n} ${e.t || ''} ${e.r || ''} ${e.cf || ''}`)) {
        const regLbl = (e.r && e.r !== 'NAZIONALE / CENTRALE') ? ` (${e.r})` : '';
        out.push({
          src: 'enti_pa', badge: `APPALTI ANAC 2017–2026 (10 ANNI) · ${e.t || 'ENTE PA'}`, sev: 'info', prio: 80,
          title: `${e.n}${regLbl}`,
          sub: `Somma delle gare e contratti banditi in 10 anni (${(e.cnt || e.c || 0).toLocaleString('it-IT')} CIG · CF ${e.cf || '—'}) · Clicca per vedere i principali fornitori e i segnali di gara`,
          meta: fmtEur(e.eur || e.v || 0) || 'Scheda →', metaLbl: 'Appalti 10 anni (ANAC)',
          action: () => window.OSS_API && window.OSS_API.openAnacEntityDrawer && window.OSS_API.openAnacEntityDrawer(e),
        });
        if (out.filter(x => x.src === 'enti_pa').length >= 16) break;
      }
    }
    const macroEnts = (window.PUBLIC_FINANCE && window.PUBLIC_FINANCE.macro) || [];
    for (const m of macroEnts) {
      if (matches(`${m.n} ${m.t || ''} ${m.r || ''} ${m.cf || ''}`)) {
        out.push({
          src: 'enti_pa', badge: `BILANCIO DI CASSA SIOPE 2025 (1 ANNO) · ${m.t || 'ENTE PA'}`, sev: (m.deb25 || 0) > 10e6 ? 'med' : 'info', prio: 79,
          title: `${m.n}${m.r ? ' (' + m.r + ')' : ''}`,
          sub: `Tutte le entrate (${fmtEur(m.totE || 0)}) e uscite reali del solo 2025 (stipendi, utenze, spese correnti · CF ${m.cf || '—'})${m.deb25 ? ' · Debito fornitori PCC: ' + fmtEur(m.deb25) : ''} · Clicca per aprire il bilancio`,
          meta: fmtEur(m.totU || 0) || 'Scheda →', metaLbl: 'Uscite cassa 2025 (SIOPE)',
          action: () => window.OSS_API && window.OSS_API.openMacroEntityDrawer && window.OSS_API.openMacroEntityDrawer(m),
        });
        if (out.filter(x => x.src === 'enti_pa').length >= 26) break;
      }
    }

    // 5c. Società Partecipate (MEF TUSP) & Concessioni/PPP
    const part = window.MEF_PARTECIPATE;
    if (part) {
      const pPool = [...(part.anacLinked || []), ...(part.losses || []), ...(part.shells || [])];
      const seenP = new Set();
      for (const p of pPool) {
        const key = p.cf || p.n || '';
        if (seenP.has(key)) continue;
        if (matches(`${p.n || ''} ${p.cf || ''} ${p.r || ''} ${p.pa || ''}`)) {
          seenP.add(key);
          out.push({
            src: 'part_conc', badge: 'SOCIETÀ PARTECIPATA PUBBLICA (MEF TUSP 2023)', sev: p.loss4 ? 'med' : 'info', prio: 70,
            title: `${p.n || key}${p.cf ? ' · P.IVA ' + p.cf : ''}`,
            sub: `Censimento Tesoro MEF${p.r ? ' · ' + p.r : ''}${p.pa ? ' · Ente socio: ' + p.pa : ''}${p.anacEur ? ' · Appalti ANAC: ' + fmtEur(p.anacEur) : ''}`,
            meta: fmtEur(p.anacEur || p.lossEur || 0) || 'Scheda →', metaLbl: p.anacEur ? 'Appalti ANAC' : 'Censimento TUSP',
            action: () => p.cf && /^\d{11}$/.test(p.cf) && window.OSS_API ? window.OSS_API.openUnifiedSupplierDossier(p.cf, p.n) : window.OSS_SHELL && window.OSS_SHELL.navigateTo({ tab: 'appalti', sv: 'partecipate' }),
          });
          if (out.filter(x => x.src === 'part_conc').length >= 10) break;
        }
      }
    }
    const conc = window.CONCESSIONI_DATA;
    if (conc) {
      for (const c of (conc.topCases || conc.cases || [])) {
        if (matches(`${c.sa || ''} ${c.obj || ''} ${c.win || ''} ${c.r || ''} ${c.cig || ''}`)) {
          out.push({
            src: 'part_conc', badge: 'CONCESSIONE PUBBLICA / PPP (ANAC 2017–26)', sev: 'info', prio: 69,
            title: `${c.sa || 'Ente'} — ${(c.obj || '').slice(0, 90)}`,
            sub: `${c.r || ''}${c.win ? ' · Concessionario: ' + c.win : ''}${c.cig ? ' · CIG ' + c.cig : ''}`,
            meta: fmtEur(c.eur || 0), metaLbl: 'Valore concessione',
            action: () => window.OSS_SHELL && window.OSS_SHELL.navigateTo({ tab: 'appalti', sv: 'concessioni' }),
          });
          if (out.filter(x => x.src === 'part_conc').length >= 16) break;
        }
      }
    }

    // 6. Comuni (7.896) — rank exact match & population first so major cities (e.g. Roma) are never cut off by alphabetical break
    const coms = (window.APP_DATA && window.APP_DATA.comuni) || [];
    const comHits = [];
    for (const c of coms) {
      if (matches(`${c.ente} ${c.prov} ${c.reg} ${c.cf || ''}`)) {
        const cn = normSearch(c.ente || '');
        const exact = cn === qn ? 2 : (cn.startsWith(qn) ? 1 : 0);
        comHits.push({ c, exact });
      }
    }
    comHits.sort((a, b) => (b.exact - a.exact) || ((b.c.pop || 0) - (a.c.pop || 0)));
    for (const { c, exact } of comHits.slice(0, 15)) {
      out.push({
        src: 'comuni', badge: `BILANCIO COMUNALE (SIOPE + PCC + LEAN 4) · ${c.prov}`, sev: 'info', prio: exact === 2 ? 96 : (exact === 1 ? 82 : 76),
        title: `${c.ente} (${c.prov}, ${c.reg})`,
        sub: `${(c.pop || 0).toLocaleString('it-IT')} abitanti · Debiti scaduti fornitori PCC: ${fmtEur(c.deb25 || 0) || '€ 0'} · Punteggio gravità proxy: ${c.sev || 0} · Clicca per la Scheda Comune completa`,
        meta: 'Scheda →', metaLbl: 'Bilancio & FOIA',
        action: () => window.OSS_API && window.OSS_API.openDrawerById(c.id),
      });
    }

    // 7. Imprese / P.IVA (ANAC)
    const sups = (window.ANAC_RADAR && window.ANAC_RADAR.suppliers) || [];
    for (const s of sups) {
      if (matches(`${s.n} ${s.cf || ''}`)) {
        out.push({
          src: 'imprese', badge: 'FORNITORE PA · CONTRATTI ANAC (10 ANNI · SOLO PG)', sev: 'info', prio: 75,
          title: `${s.n} · P.IVA ${s.cf}`,
          sub: `${(s.cnt || 0).toLocaleString('it-IT')} contratti pubblici vinti su ${s.ents || 0} enti PA (2017–2026) · Clicca per aprire il Dossier Impresa unificato`,
          meta: fmtEur(s.eur), metaLbl: 'Contratti vinti 10a',
          action: () => window.OSS_API && window.OSS_API.openUnifiedSupplierDossier(s.cf, s.n),
        });
        if (out.filter(x => x.src === 'imprese').length >= 15) break;
      }
    }

    // 8. ASL & Sanità (204)
    const san = (window.SANITA_LEA && window.SANITA_LEA.entities) || [];
    for (const e of san) {
      if (matches(`${e.n || e.nome || ''} ${e.r || e.reg || ''} ${e.cf || ''}`)) {
        out.push({
          src: 'sanita', badge: 'BILANCIO & SPESA ASL / OSPEDALE (SIOPE SANITÀ 2025)', sev: 'info', prio: 73,
          title: `${e.n || e.nome} (${e.r || e.reg || ''})`,
          sub: `Spesa sanitaria 2025: ${fmtEur(e.op25 || e.tot25 || 0)} · Medici gettonisti (cod. 3136): ${fmtEur(e.gett || e.gett25 || 0) || '€ 0'} · Debito fornitori PCC: ${fmtEur(e.deb || e.pccDeb || 0) || '€ 0'}`,
          meta: fmtEur(e.op25 || e.tot25 || 0), metaLbl: 'Spesa sanitaria 2025',
          action: () => {
            if (window.OSS_SHELL) window.OSS_SHELL.navigateTo({ tab: 'appalti', sv: 'sanita' });
          },
        });
        if (out.filter(x => x.src === 'sanita').length >= 12) break;
      }
    }

    // 9. Leggi di Bilancio (Manovre) + Tesoretto OdG (c.772 L.199/2025 & c.898 L.207/2024)
    const tes = window.TESORETTO_ODG_DATA;
    if (tes && tes.rows) {
      for (const r of tes.rows) {
        if (matches(`${r.ben} ${(r.cfs || []).join(' ')} ${r.fin || ''} ${r.cat || ''} ${r.pr || ''} ${r.law || ''} ${r.odg || ''}`)) {
          const cfTxt = (r.cfs && r.cfs.length) ? ` · CF ${r.cfs[0]}` : '';
          const crossTxt = r.z5
            ? ' · ⚠ € 0 nel 5×1000 AdE (AF 2024)'
            : (r.ratio5 != null ? ` · 5×1000: ${fmtEur(r.eur5)} (${r.ratio5}×)` : '');
          const isCam27 = (r.law || '').includes('2027') || (r.url || '').includes('camera.it');
          out.push({
            src: 'manovra',
            badge: `TESORETTO OdG · ${r.law.toUpperCase()}`,
            sev: (r.z5 || (r.ratio5 != null && r.ratio5 >= 20)) ? 'high' : 'med',
            prio: isCam27 ? 88 : 76,
            title: `${r.ben}${cfTxt}`,
            sub: `${r.cat} · ${r.fin ? r.fin.slice(0, 115) : 'Contributo da atto parlamentare'}${crossTxt}${r.odg ? ' · ' + r.odg : ''}${r.min ? ' · ' + r.min : ''}`,
            meta: fmtEur(r.tot),
            metaLbl: isCam27 ? (r.y28 ? '2027–28 (OdG Camera)' : '2027 (OdG Camera)') : ((r.url || '').includes('senato.it') ? (r.y27 ? '2026–27 (OdG Senato)' : '2026 (OdG Senato)') : (r.y27 ? '2026–27 (DAIT)' : (r.y25 ? '2025 (DAIT)' : '2026 (DAIT)'))),
            action: () => window.OSS_API && window.OSS_API.jumpToPolitica('tesoretto', (r.cfs && r.cfs[0]) || (r.ben || '').slice(0, 26)),
          });
          if (out.filter(x => x.src === 'manovra').length >= 18) break;
        }
      }
    }
    const pol = window.POLITICA_BILANCIO_DATA;
    if (pol) {
      for (const a of (pol.allocs || pol.allocations || [])) {
        if (matches(`${a.ben} ${a.txt || ''} ${a.tipo || ''} ${a.yr} ${a.anacCf || ''}`)) {
          out.push({
            src: 'manovra', badge: `FONDO IN LEGGE DI BILANCIO (MANOVRA ${a.yr})`, sev: 'med', prio: 68,
            title: `${a.ben} — L. Bilancio ${a.yr} Art. 1 comma ${a.comma || a.cm || ''}`,
            sub: (a.txt || '').slice(0, 145),
            meta: fmtEur(a.eur), metaLbl: 'Stanziamento statale',
            action: () => window.OSS_API && window.OSS_API.jumpToPolitica('allocs', (a.ben || '').slice(0, 26)),
          });
          if (out.filter(x => x.src === 'manovra').length >= 25) break;
        }
      }
      for (const l of (pol.lobbyCross || [])) {
        if (matches(`${l.nome} ${l.cat || ''} ${l.cf || ''}`)) {
          out.push({
            src: 'lobby', badge: 'ISCRITTO REGISTRO LOBBYING CAMERA DEI DEPUTATI', sev: 'med', prio: 66,
            title: `${l.nome} (${l.role || 'Iscritto'})`,
            sub: `Categoria: ${l.cat || '—'} · Incrocio appalti ANAC 2017–26: ${fmtEur(l.anacEur) || '€ 0'} (${l.anacCnt || 0} CIG)`,
            meta: fmtEur(l.anacEur) || 'Lobby →', metaLbl: l.anacEur ? 'Appalti ANAC 10a' : 'Registro Camera',
            action: () => window.OSS_API && window.OSS_API.jumpToPolitica('lobby', (l.nome || '').slice(0, 24)),
          });
          if (out.filter(x => x.src === 'lobby').length >= 12) break;
        }
      }
    }

    // 10. Donazioni Partiti PG (anacCross 300 + topDonors 250 deduplicati, schema reale donEur/families/anacCf)
    const don = window.DONAZIONI_PARTITI_DATA;
    if (don) {
      const seenDon = new Set();
      const donPool = [...(don.anacCross || []), ...(don.topDonors || [])];
      for (const d of donPool) {
        const key = `${d.nome}|${d.anacCf || ''}`;
        if (seenDon.has(key)) continue;
        const fams = (d.families || d.fams || []).map(f => Array.isArray(f) ? f[0] : f).filter(Boolean);
        const cf = d.anacCf || d.cf || '';
        const eur = d.donEur ?? d.eur ?? 0;
        if (matches(`${d.nome} ${fams.join(' ')} ${cf}`)) {
          seenDon.add(key);
          out.push({
            src: 'donazioni', badge: 'FINANZIATORE PARTITI (LEGGE 3/2019 · SOLO PG)', sev: d.anacEur ? 'high' : 'med', prio: 65,
            title: `${d.nome}${cf ? ' · P.IVA ' + cf : ''}`,
            sub: `Erogazioni liberali 2021–26 a: ${fams.join(', ') || 'Partiti'}${d.anacEur ? ' · Appalti pubblici ANAC: ' + fmtEur(d.anacEur) : ''}`,
            meta: fmtEur(eur), metaLbl: 'Donazioni ai partiti',
            action: () => window.OSS_API && window.OSS_API.jumpToPolitica('donazioni', (d.nome || '').slice(0, 24), d.anacEur ? 'anac' : 'top'),
          });
          if (out.filter(x => x.src === 'donazioni').length >= 15) break;
        }
      }
    }

    // 11. Sovvenzioni Regionali (tutti 4 archivi: topRecurring + parrocchie + sagreProLoco + fondAssocCoop = 1.065) & 5x1000 (topNational + topFondazioni)
    const regD = window.MANCETTE_REGIONALI_DATA;
    if (regD) {
      let regHits = 0;
      for (const r of (regD.topRecurring || [])) {
        if (matches(`${r.nome} ${r.reg || ''} ${r.cat || ''} ${r.cf || ''}`)) {
          out.push({
            src: 'reg5x', badge: `SOVVENZIONE REGIONALE RICORRENTE (ART. 26–27) · ${r.reg || ''}`, sev: 'info', prio: 60,
            title: `${r.nome}${r.cf ? ' · CF ' + r.cf : ''}`,
            sub: `Categoria: ${r.cat || 'Contributo'} · ${r.cnt || 0} contributi registrati dal portale regionale`,
            meta: fmtEur(r.eur), metaLbl: 'Contributi regionali',
            action: () => window.OSS_API && window.OSS_API.jumpToPolitica('regionali', (r.nome || '').slice(0, 24), 'recurring'),
          });
          if (++regHits >= 8) break;
        }
      }
      const extraRegPools = [
        [regD.parrocchie || [], 'PARROCCHIA / ENTE RELIGIOSO (REGIONE)', 'parrocchie'],
        [regD.sagreProLoco || [], 'SAGRA / PRO LOCO (REGIONE)', 'sagre'],
        [regD.fondAssocCoop || [], 'FONDAZIONE / ASSOC. / COOP (REGIONE)', 'fond'],
      ];
      for (const [pool, lbl, sec] of extraRegPools) {
        for (const r of pool) {
          if (matches(`${r.ben || ''} ${r.cf || ''} ${r.reg || ''} ${r.ente || ''} ${r.cat || ''} ${r.obj || ''}`)) {
            out.push({
              src: 'reg5x', badge: `${lbl} · ${r.reg || ''}`, sev: 'info', prio: 58,
              title: `${r.ben || 'Beneficiario'}${r.cf ? ' · CF ' + r.cf : ''}`,
              sub: `${r.ente || r.reg || ''} (${r.yr || ''}) · ${r.cat || ''}${r.obj ? ' — ' + String(r.obj).slice(0, 95) : ''}`,
              meta: fmtEur(r.eur), metaLbl: 'Contributo regionale',
              action: () => window.OSS_API && window.OSS_API.jumpToPolitica('regionali', (r.ben || '').slice(0, 24), sec),
            });
            if (++regHits >= 18) break;
          }
        }
        if (regHits >= 18) break;
      }
    }
    const c5 = window.CINQUE_PER_MILLE_DATA;
    if (c5) {
      const seenC5 = new Set();
      const c5Pool = [...(c5.topNational || []), ...(c5.topFondazioni || [])];
      let c5Hits = 0;
      for (const r of c5Pool) {
        if (seenC5.has(r.cf || r.nome)) continue;
        if (matches(`${r.nome} ${r.cf || ''} ${r.reg || ''} ${r.com || ''} ${r.cat || ''}`)) {
          seenC5.add(r.cf || r.nome);
          out.push({
            src: 'reg5x', badge: 'BENEFICIARIO 5×1000 NAZIONALE (AGENZIA ENTRATE)', sev: 'info', prio: 57,
            title: `${r.nome} (${r.com ? r.com + ', ' : ''}${r.reg || ''})`,
            sub: `CF ${r.cf || '—'} · ${r.cat || 'ETS'} · ${r.scelte ? r.scelte.toLocaleString('it-IT') + ' scelte dei contribuenti' : ''}`,
            meta: fmtEur(r.eur), metaLbl: '5×1000 AdE',
            action: () => window.OSS_API && window.OSS_API.jumpToPolitica('cinquemille', (r.cf || r.nome || '').slice(0, 24)),
          });
          if (++c5Hits >= 10) break;
        }
      }
    }

    // 11b. Aiuti di Stato RNA (MiMIT), Fondi UE OpenCoesione & Agricoltura FEASR / Demanio Marittimo
    const rnaD = window.RNA_MISURE_DATA;
    if (rnaD) {
      let rnaHits = 0;
      for (const r of [...(rnaD.adHocNamed || []), ...(rnaD.regionalRegimes || [])]) {
        if (matches(`${r.auth || ''} ${r.tit || ''} ${r.ben || ''} ${r.car || ''} ${r.tipo || ''}`)) {
          out.push({
            src: 'eu_rna', badge: `AIUTO DI STATO RNA (MiMIT) · ${(r.tipo || 'RNA').toUpperCase()}`, sev: r.tipo === 'Aiuto ad hoc' ? 'med' : 'info', prio: 61,
            title: `${r.auth || 'Autorità'} — ${(r.tit || '').slice(0, 95)}`,
            sub: `CAR ${r.car || '—'} · Data ${r.dt || '—'}${r.ben ? ' · Beneficiario: ' + r.ben : ''}`,
            meta: r.tipo === 'Aiuto ad hoc' ? 'Ad hoc' : 'Regime', metaLbl: 'RNA MiMIT',
            action: () => window.OSS_API && window.OSS_API.jumpToPolitica('rna', (r.auth || r.car || '').slice(0, 24)),
          });
          if (++rnaHits >= 8) break;
        }
      }
    }
    const euD = window.EU_COHESION;
    if (euD) {
      let euHits = 0;
      for (const p of (euD.stalled || [])) {
        if (matches(`${p.cup || ''} ${p.tit || ''} ${p.r || ''} ${p.tema || ''} ${p.att || ''}`)) {
          out.push({
            src: 'eu_rna', badge: `PROGETTO UE BLOCCATO (OPENCOESIONE) · ${p.r || ''}`, sev: 'med', prio: 61,
            title: `${p.tit || p.cup} (${p.cyc || ''})`,
            sub: `CUP ${p.cup || '—'} · Tema: ${p.tema || '—'} · Pagato: ${p.pagP != null ? p.pagP + '%' : '—'}`,
            meta: fmtEur(p.fin || 0), metaLbl: 'Finanziamento UE',
            action: () => window.OSS_SHELL && window.OSS_SHELL.navigateTo({ tab: 'appalti', sv: 'eurna' }),
          });
          if (++euHits >= 6) break;
        }
      }
      for (const d of (euD.doubleFlow || [])) {
        if (matches(`${d.n || ''} ${d.p || ''} ${d.fnd || ''}`)) {
          out.push({
            src: 'eu_rna', badge: `DOPPIO FLUSSO UE + APPALTI ANAC · ${d.fnd || 'UE'}`, sev: 'med', prio: 60,
            title: `${d.n} · P.IVA ${d.p}`,
            sub: `${d.nEu || 0} progetti UE (${fmtEur(d.euEur || 0)}) + ${d.anacCnt || 0} appalti ANAC (${fmtEur(d.anacEur || 0)})`,
            meta: fmtEur((d.euEur || 0) + (d.anacEur || 0)), metaLbl: 'UE + ANAC',
            action: () => d.p && window.OSS_API && window.OSS_API.openUnifiedSupplierDossier ? window.OSS_API.openUnifiedSupplierDossier(d.p, d.n) : (window.OSS_SHELL && window.OSS_SHELL.navigateTo({ tab: 'appalti', sv: 'eurna' })),
          });
          if (++euHits >= 12) break;
        }
      }
    }
    const ageaD = window.AGEA_DEMANIO_DATA;
    if (ageaD) {
      let agHits = 0;
      for (const f of [...((ageaD.feasr && ageaD.feasr.topPriv) || []), ...((ageaD.feasr && ageaD.feasr.topPub) || []), ...((ageaD.feasr && ageaD.feasr.eccl) || [])]) {
        if (matches(`${f.nome || ''} ${f.cf || ''} ${f.reg || ''} ${f.comune || ''} ${f.forma || ''}`)) {
          out.push({
            src: 'eu_rna', badge: `FONDI AGRICOLI UE FEASR/PSR · ${f.reg || ''}`, sev: 'info', prio: 58,
            title: `${f.nome}${f.cf ? ' · CF ' + f.cf : ''}`,
            sub: `${f.forma || ''} (${f.comune || f.reg || ''}) · ${f.cnt || 0} progetti FEASR`,
            meta: fmtEur(f.finEur || 0), metaLbl: 'Finanziato FEASR',
            action: () => window.OSS_API && window.OSS_API.jumpToPolitica('pacdemanio', (f.nome || '').slice(0, 24)),
          });
          if (++agHits >= 6) break;
        }
      }
      for (const d of ((ageaD.demanio && ageaD.demanio.records) || [])) {
        if (matches(`${d.nome || ''} ${d.cf || ''} ${d.reg || ''} ${d.comune || ''} ${d.tipo || ''}`)) {
          out.push({
            src: 'eu_rna', badge: `CONCESSIONE DEMANIO MARITTIMO · ${d.reg || ''}`, sev: 'info', prio: 58,
            title: `${d.nome || d.tipo} (${d.comune || d.reg || ''})`,
            sub: `${d.tipo || 'Demanio'}${d.mq ? ' · ' + d.mq.toLocaleString('it-IT') + ' mq' : ''}${d.scadenza ? ' · Scad. ' + d.scadenza : ''}`,
            meta: fmtEur(d.canoneEur || 0) || 'Demanio', metaLbl: 'Canone annuo',
            action: () => window.OSS_API && window.OSS_API.jumpToPolitica('pacdemanio', (d.nome || d.comune || '').slice(0, 24)),
          });
          if (++agHits >= 12) break;
        }
      }
    }

    // 11c. Municipi, Quartieri & Municipalità (10 Città Metropolitane · 81 Suddivisioni · 113.311 atti)
    const munD = window.MUNICIPI_DATA;
    if (munD && munD.cities) {
      let munHits = 0;
      for (const c of munD.cities) {
        for (const s of (c.subs || [])) {
          const sName = s.sub || s.name || '';
          if (matches(`${c.label} ${c.reg} ${sName} ${s.slug || ''} ${c.subType}`)) {
            out.push({
              src: 'municipi', badge: `${(c.subType || 'MUNICIPIO').toUpperCase()} · ${c.label.toUpperCase()}`, sev: 'info', prio: 59,
              title: `${c.label} — ${sName}`,
              sub: `${(s.cnt || 0).toLocaleString('it-IT')} atti/appalti attribuiti · ${(s.conc || 0).toLocaleString('it-IT')} concessioni · ${(s.delib || 0).toLocaleString('it-IT')} delibere`,
              meta: fmtEur(s.eur || 0) || `${s.cnt || 0} atti`, metaLbl: 'Atti Municipio',
              action: () => {
                if (window.OSS_SHELL) window.OSS_SHELL.navigateTo({ tab: 'appalti', sv: 'municipi' });
                if (window.MUNICIPI_UI && window.MUNICIPI_UI.focusCitySub) window.MUNICIPI_UI.focusCitySub(c.slug, sName);
              },
            });
            if (++munHits >= 10) break;
          }
        }
        if (munHits >= 10) break;
      }
    }

    // 12. Concorsi Università (MUR Bandi Aperti + TAR/CdS Concorsi — GDPR 0-PF)
    const uniD = window.UNIVERSITA_CONCORSI_DATA;
    if (uniD) {
      for (const b of (uniD.openBandi || [])) {
        if (matches(`${b.ateneo} ${b.titolo} ${b.ssd || ''} ${b.cup || ''} ${b.ch}`)) {
          out.push({
            src: 'universita', badge: `BANDO UNIVERSITARIO MUR · ${b.proc === 'art24' ? 'ART. 24 INTERNI' : (b.proc === 'art18' ? 'ART. 18 APERTO' : b.ch.toUpperCase())}`, sev: b.proc === 'art24' ? 'med' : 'info', prio: 65,
            title: `${b.ateneo} — ${(b.titolo || '').slice(0, 95)}`,
            sub: `${b.ssd ? 'SSD: ' + b.ssd + ' · ' : ''}Scadenza: ${b.scad || '—'} · ${b.posti || 1} posti · Link diretto atto ufficiale MUR`,
            meta: b.scad || 'MUR ↗', metaLbl: 'Scadenza bando',
            action: () => window.UNIVERSITA_UI && window.UNIVERSITA_UI.open('bandi', q),
          });
          if (out.filter(x => x.src === 'universita').length >= 10) break;
        }
      }
      for (const r of (uniD.tarRulings || [])) {
        if (matches(`${r.court} ${r.cat} ${r.esito} ${r.ateneo || ''} ${r.obj}`)) {
          out.push({
            src: 'universita', badge: `SENTENZA TAR/CDS CONCORSO UNIV. · ${r.cat}`, sev: r.esGrp === 'Accolto / Annullato' ? 'high' : 'med', prio: 64,
            title: `${r.court} N. ${r.num}/${r.yr} — ${r.esito}`,
            sub: (r.obj || '').slice(0, 150),
            meta: r.esGrp === 'Accolto / Annullato' ? 'Accolto' : 'TAR/CdS', metaLbl: 'Esito giudiziario',
            action: () => window.UNIVERSITA_UI && window.UNIVERSITA_UI.open('tar', q),
          });
          if (out.filter(x => x.src === 'universita').length >= 18) break;
        }
      }
    }

    out.sort((a, b) => b.prio - a.prio);
    return out;
  }

  function mountArchiveShell() {
    const sec = document.getElementById('tab-cerca');
    const cigRoot = document.getElementById('tab-cerca-root');
    if (!sec || !cigRoot || mounted) return;
    mounted = true;

    const topWrap = document.createElement('div');
    topWrap.id = 'oss-aleph-shell';
    topWrap.innerHTML = `
      <div class="oss-mod-header">
        <div>
          <h2>Ricerca Integrale Archivi <span class="oss-mod-tag">OCCRP Aleph + 6,7M Atti</span></h2>
          <p class="oss-mod-sub">Un unico motore trasversale su tutte le 30+ banche dati con faccette per fonte ed evidenziazione, più i 5 archivi specialistici.</p>
        </div>
      </div>
      <div class="oss-group-pills" id="oss-arch-tabs">
        <button type="button" class="oss-group-pill active" data-atab="aleph">Tutti gli archivi (Vista Aleph)</button>
        <button type="button" class="oss-group-pill" data-atab="cig">6M CIG ANAC (Full-text)</button>
        <button type="button" class="oss-group-pill" data-atab="patrimonio">636k Atti &amp; Concessioni PA ↗</button>
        <button type="button" class="oss-group-pill" data-atab="municipi">113k Atti Municipi ↗</button>
        <button type="button" class="oss-group-pill" data-atab="giur">Sentenze TAR/CdS ↗</button>
        <button type="button" class="oss-group-pill" data-atab="ted">Bandi Aperti UE (TED) ↗</button>
      </div>
      <div id="oss-aleph-panel"></div>
    `;
    sec.insertBefore(topWrap, cigRoot);

    topWrap.querySelectorAll('[data-atab]').forEach(b => {
      b.onclick = () => {
        const t = b.dataset.atab;
        if (t === 'aleph' || t === 'cig') {
          setArchiveTab(t);
        } else if (t === 'patrimonio') {
          window.OSS_SHELL && window.OSS_SHELL.navigateTo({ tab: 'appalti', sv: 'patrimonio' });
        } else if (t === 'municipi') {
          window.OSS_SHELL && window.OSS_SHELL.navigateTo({ tab: 'appalti', sv: 'municipi' });
        } else if (t === 'giur') {
          window.OSS_API && window.OSS_API.jumpToPolitica('giurisprudenza', curQuery);
        } else if (t === 'ted') {
          window.OSS_API && window.OSS_API.jumpToPolitica('tedsanctions', curQuery, 'tenders');
        }
      };
    });

    setArchiveTab('aleph');
  }

  function setArchiveTab(t, cigParams) {
    curTab = t;
    const alPanel = document.getElementById('oss-aleph-panel');
    const cigRoot = document.getElementById('tab-cerca-root');
    document.querySelectorAll('#oss-arch-tabs [data-atab]').forEach(b => {
      b.classList.toggle('active', b.dataset.atab === t);
    });
    if (alPanel) alPanel.style.display = t === 'aleph' ? '' : 'none';
    if (cigRoot) cigRoot.style.display = t === 'cig' ? '' : 'none';
    if (t === 'aleph') renderAlephPanel();
    else if (t === 'cig' && window.CIG_SEARCH) {
      const initObj = cigParams && typeof cigParams === 'object'
        ? cigParams
        : (curQuery ? { sq: curQuery } : undefined);
      window.CIG_SEARCH.init(initObj);
    }
  }

  async function enrichAlephFullArchives(q, seq) {
    const safe = (p) => p.catch(() => null);
    const FA = window.FULL_ARCHIVES;
    const [c5, tar, part, don, sov, eu, ted, runts, rnaPg, cdc, anacDel, perlapa, odgHist, beniConf, euFts, ratingLeg, inpaConc, euLobby, biSanz, rnaMis, albiActs, consobSanz] = await Promise.all([
      window.CINQUEMILLE_SEARCH ? safe(window.CINQUEMILLE_SEARCH.search(q, { limit: 10 })) : Promise.resolve(null),
      window.GIURISPRUDENZA_SEARCH ? safe(window.GIURISPRUDENZA_SEARCH.search(q, { limit: 10 })) : Promise.resolve(null),
      FA ? safe(FA.searchPartecipate(q, { limit: 8 })) : Promise.resolve(null),
      FA ? safe(FA.searchDonazioni(q, { limit: 8 })) : Promise.resolve(null),
      FA ? safe(FA.searchSovvenzioni(q, { limit: 10 })) : Promise.resolve(null),
      FA ? safe(FA.searchEuStalled(q, { limit: 6 })) : Promise.resolve(null),
      FA ? safe(FA.searchTed(q, { limit: 8 })) : Promise.resolve(null),
      FA ? safe(FA.searchRunts(q, { limit: 10 })) : Promise.resolve(null),
      FA ? safe(FA.searchRnaAiutiPg(q, { limit: 8 })) : Promise.resolve(null),
      FA ? safe(FA.searchCorteConti(q, { limit: 8 })) : Promise.resolve(null),
      FA ? safe(FA.searchAnacDelibere(q, { limit: 8 })) : Promise.resolve(null),
      FA ? safe(FA.searchPerlapa(q, { limit: 8 })) : Promise.resolve(null),
      FA ? safe(FA.searchOdgStorici(q, { limit: 6 })) : Promise.resolve(null),
      FA ? safe(FA.searchBeniConfiscati(q, { limit: 6 })) : Promise.resolve(null),
      FA ? safe(FA.searchEuFts(q, { limit: 8 })) : Promise.resolve(null),
      FA ? safe(FA.searchRatingLegalita(q, { limit: 8 })) : Promise.resolve(null),
      FA ? safe(FA.searchInpaConcorsi(q, { limit: 8 })) : Promise.resolve(null),
      FA ? safe(FA.searchEuLobby(q, { limit: 8 })) : Promise.resolve(null),
      FA ? safe(FA.searchBancaItalia(q, { limit: 8 })) : Promise.resolve(null),
      FA ? safe(FA.searchRnaMisure(q, { limit: 6 })) : Promise.resolve(null),
      FA ? safe(FA.searchAlbiPretori(q, { limit: 6 })) : Promise.resolve(null),
      FA ? safe(FA.searchConsob(q, { limit: 6 })) : Promise.resolve(null),
    ]);
    if (seq !== asyncEnrichSeq || curTab !== 'aleph' || curQuery.trim() !== q) return;

    const extra = [];
    if (c5 && c5.rows) {
      for (const r of c5.rows) {
        extra.push({
          src: 'reg5x', badge: `5×1000 INTEGRALE (${(c5.indexedTotal || 92294).toLocaleString('it-IT')} ENTI · AF 2024+23)`, sev: 'info', prio: 57,
          title: `${r.nome} (${r.comune ? r.comune + ', ' : ''}${r.reg || ''})`,
          sub: `CF ${r.cf} · ${r.cat || 'ETS'} · ${r.scelte ? r.scelte.toLocaleString('it-IT') + ' scelte' : ''}${r.deltaPct != null ? ` · Δ23→24 ${r.deltaPct >= 0 ? '+' : ''}${r.deltaPct}%` : ''}`,
          meta: fmtEur(r.eur), metaLbl: '5×1000 AdE',
          action: () => window.OSS_API && window.OSS_API.jumpToPolitica('cinquemille', r.cf || r.nome.slice(0, 24), 'all80k'),
        });
      }
    }
    if (tar && tar.rows) {
      for (const r of tar.rows) {
        extra.push({
          src: 'giur', badge: `TAR/CdS INTEGRALE (${(tar.indexedTotal || 46289).toLocaleString('it-IT')} · 2017–26) · ${r.cat || 'PA'}`, sev: String(r.cat || '').includes('Antimafia') ? 'high' : 'med', prio: 82,
          title: `${r.court} n. ${r.num}/${r.yr} — Esito: ${r.esito || 'Provvedimento'}`,
          sub: `${(r.ogg || '').slice(0, 145)}${r.cig ? ' · CIG ' + r.cig : ''}`,
          meta: r.dt || String(r.yr || ''), metaLbl: 'OpenGA 10a',
          action: () => window.OSS_API && window.OSS_API.jumpToPolitica('giurisprudenza', q.slice(0, 28)),
        });
      }
    }
    if (part && part.rows) {
      for (const p of part.rows) {
        extra.push({
          src: 'part_conc', badge: 'PARTECIPATA MEF TUSP (7.979 INTEGRALE)', sev: p.lYrs >= 4 || p.isLiq ? 'med' : 'info', prio: 70,
          title: `${p.nome} · CF ${p.cf}`,
          sub: `${p.reg} · Socio: ${p.topS || 'PA'} (${p.soci} soci) · Dip. ${p.add ?? '—'} / Amm. ${p.amm ?? '—'}${p.lYrs ? ` · ${p.lYrs} anni perdita` : ''}`,
          meta: p.anacEur ? fmtEur(p.anacEur) : (p.r23 != null ? fmtEur(p.r23) : 'TUSP'), metaLbl: p.anacEur ? 'ANAC 10a' : 'Risultato 2023',
          action: () => p.cf && window.OSS_API && window.OSS_API.openUnifiedSupplierDossier ? window.OSS_API.openUnifiedSupplierDossier(p.cf, p.nome) : (window.OSS_SHELL && window.OSS_SHELL.navigateTo({ tab: 'appalti', sv: 'partecipate' })),
        });
      }
    }
    if (don && don.rows) {
      for (const d of don.rows) {
        extra.push({
          src: 'donazioni', badge: 'DONATORE PARTITI PG (2.656 INTEGRALE)', sev: d.anacEur ? 'high' : 'med', prio: 65,
          title: `${d.nome}${d.anacCf ? ' · P.IVA ' + d.anacCf : ''}`,
          sub: `Erogazioni ${d.years || '2021–26'} a: ${d.families || 'Partiti'}${d.anacEur ? ' · Appalti ANAC: ' + fmtEur(d.anacEur) : ''}`,
          meta: fmtEur(d.donEur), metaLbl: 'Donazioni PG',
          action: () => window.OSS_API && window.OSS_API.jumpToPolitica('donazioni', d.nome.slice(0, 24), 'all3k'),
        });
      }
    }
    if (sov && sov.rows) {
      for (const r of sov.rows) {
        extra.push({
          src: 'reg5x', badge: `SOVVENZIONE REGIONALE (59.646 INTEGRALE) · ${r.reg}`, sev: 'info', prio: 58,
          title: `${r.ben}${r.cf ? ' · CF ' + r.cf : ''}`,
          sub: `${r.ente || r.reg} (${r.yr || ''}) · ${r.cat}${r.obj ? ' — ' + r.obj.slice(0, 95) : ''}`,
          meta: fmtEur(r.eur), metaLbl: 'Art. 26–27 Reg.',
          action: () => window.OSS_API && window.OSS_API.jumpToPolitica('regionali', (r.cf || r.ben).slice(0, 24), 'all60k'),
        });
      }
    }
    if (eu && eu.stalled) {
      for (const p of eu.stalled) {
        extra.push({
          src: 'eu_rna', badge: `PROGETTO UE BLOCCATO (2.905 INTEGRALE) · ${p.r || ''}`, sev: 'med', prio: 61,
          title: `${p.tit || p.cup} (${p.cyc || ''})`,
          sub: `CUP ${p.cup || '—'} · Tema: ${p.tema || '—'} · Pagato: ${p.pagP != null ? p.pagP + '%' : '—'}`,
          meta: fmtEur(p.fin || 0), metaLbl: 'Finanziamento UE',
          action: () => window.OSS_SHELL && window.OSS_SHELL.navigateTo({ tab: 'appalti', sv: 'eurna' }),
        });
      }
    }
    if (ted && ted.rows) {
      for (const t of ted.rows) {
        extra.push({
          src: 'ted', badge: `BANDO UE TED APERTO (${ted.indexedTotal} INTEGRALE) · ${t.sec || 'UE'}`, sev: 'info', prio: 79,
          title: `${t.buyer} (${t.city || 'Italia'}) — ${t.title}`,
          sub: `Scadenza: ${t.deadDt || '—'} · Avviso TED ${t.id}`,
          meta: fmtEur(t.eur), metaLbl: 'Valore gara UE',
          action: () => window.OSS_API && window.OSS_API.jumpToPolitica('tedsanctions', t.id, 'tenders'),
        });
      }
    }
    if (runts && runts.rows) {
      for (const r of runts.rows) {
        const isCanc = Boolean(r.canc);
        const isNeo = !isCanc && String(r.dt || '').startsWith('2025-') || String(r.dt || '').startsWith('2026-');
        extra.push({
          src: 'reg5x',
          badge: isCanc ? 'RUNTS · ENTE CANCELLATO (175.130 INTEGRALE)' : `RUNTS UFFICIALE (175.130 ETS · ${runts.updated || '2026'})`,
          sev: isCanc ? 'high' : (isNeo ? 'med' : 'info'),
          prio: isCanc ? 84 : 67,
          title: `${r.nome} · CF ${r.cf}`,
          sub: `Repertorio #${r.rep || '—'} · ${r.sez} · ${r.com} (${r.pr}) · Iscritto: ${r.dt || '—'} · 5×1000: ${r.c5 ? 'Sì' : 'No'}${isCanc ? ' · CANCELLATO: ' + r.canc : ''}`,
          meta: isCanc ? 'CANCELLATO' : (r.dt || 'Attivo'),
          metaLbl: isCanc ? 'Stato RUNTS' : 'Data iscrizione',
          action: () => window.open('https://servizi.lavoro.gov.it/runts/it-it/Ricerca-enti', '_blank', 'noopener'),
        });
      }
    }
    if (rnaPg && rnaPg.rows) {
      for (const r of rnaPg.rows) {
        extra.push({
          src: 'eu_rna',
          badge: `AIUTI DI STATO RNA INDIVIDUALI (2017–26 · 611k IMPRESE PG)`,
          sev: r.adhoc > 0 ? 'high' : 'med', prio: 73,
          title: `${r.ben} · P.IVA ${r.cf}`,
          sub: `${r.reg} · ${r.cnt} aiuti (${r.lastDt || '2025–26'}) · Concedente: ${r.topAuth || 'MiMIT/Regione'} · ${r.topStrum || ''}${r.adhoc ? ` · ${r.adhoc} Ad-Hoc` : ''}`,
          meta: fmtEur(r.el || r.nom), metaLbl: r.nom > r.el ? `Nominale ${fmtEur(r.nom)}` : 'Elemento aiuto',
          action: () => window.OSS_API && window.OSS_API.jumpToPolitica('rna', r.cf || r.ben.slice(0, 24)),
        });
      }
    }
    if (cdc && cdc.rows) {
      for (const d of cdc.rows) {
        extra.push({
          src: 'giur',
          badge: `CORTE DEI CONTI · ${String(d.ch || 'Controllo').toUpperCase()} (${d.tema || ''})`,
          sev: d.ch === 'Giurisdizione' ? 'high' : 'med', prio: 83,
          title: `${d.sez || 'Corte dei Conti'} · ${d.num ? 'n. ' + d.num + '/' : ''}${d.yr || ''}${d.esito ? ' — ' + d.esito : ''}`,
          sub: (d.desc || '').slice(0, 175),
          meta: d.dt || String(d.yr || ''), metaLbl: 'Corte dei Conti',
          action: () => window.OSS_API && window.OSS_API.jumpToPolitica('agcm', q.slice(0, 28)),
        });
      }
    }
    if (anacDel && anacDel.rows) {
      for (const a of anacDel.rows) {
        extra.push({
          src: 'agcm',
          badge: `ANAC · ${String(a.cat || 'Delibera').toUpperCase()}`,
          sev: /sanzion|ordine|conflitt/i.test(a.cat || '') ? 'high' : 'med', prio: 84,
          title: a.tit,
          sub: `${(a.desc || '').slice(0, 165)}${(a.cigs && a.cigs.length) ? ' · CIG ' + a.cigs.join(', ') : ''}`,
          meta: a.dt || String(a.yr || ''), metaLbl: 'Delibera ANAC',
          action: () => a.url ? window.open(a.url, '_blank', 'noopener') : (window.OSS_API && window.OSS_API.jumpToPolitica('agcm', q.slice(0, 28))),
        });
      }
    }
    if (perlapa && perlapa.rows) {
      for (const c of perlapa.rows) {
        extra.push({
          src: 'part_conc',
          badge: `CONSULENZA PA PERLAPA (SOLO PG · ${c.yr})`,
          sev: c.eur >= 50000 ? 'med' : 'info', prio: 66,
          title: `${c.nome} · P.IVA ${c.cf}`,
          sub: `Committente: ${c.pa} · ${c.rag || 'Incarico esterno'}${!c.noConf ? ' · ⚠ Attestazione assenza conflitto non flaggata' : ''}`,
          meta: fmtEur(c.eur), metaLbl: `PerlaPA ${c.yr}`,
          action: () => window.OSS_API && window.OSS_API.jumpToPolitica('rna', c.cf || c.nome.slice(0, 24)),
        });
      }
    }
    if (odgHist && odgHist.rows) {
      for (const o of odgHist.rows) {
        extra.push({
          src: 'manovra',
          badge: `OdG CAMERA ACCOLTO (${o.yr} · ${o.gov})`,
          sev: 'info', prio: 56,
          title: `OdG ${o.doc} — ${o.firm || 'Parlamentare'} (${o.grp})`,
          sub: (o.obj || '').slice(0, 165),
          meta: o.maxEur ? fmtEur(o.maxEur) : String(o.yr), metaLbl: o.maxEur ? 'Importo citato' : 'Manovra',
          action: () => o.url ? window.open(o.url, '_blank', 'noopener') : (window.OSS_API && window.OSS_API.jumpToPolitica('tesoretto', o.doc)),
        });
      }
    }
    if (beniConf && beniConf.comuni) {
      for (const c of beniConf.comuni.slice(0, 5)) {
        extra.push({
          src: 'mafia',
          badge: `BENI CONFISCATI ANBSC (49.643 ATTI) · ${c.reg}`,
          sev: c.isMafia143 ? 'high' : 'med', prio: 76,
          title: `${c.com} (${c.prov}) — ${c.tot} beni confiscati (${c.destPct}% destinati)`,
          sub: `Immobili: ${c.immDest} dest. + ${c.immGest} in gestione · Aziende: ${c.azDest} dest. + ${c.azGest} in gestione${c.isMafia143 ? ' · SCIOLTO ART. 143' : ''}${c.isOsl ? ' · DISSESTO OSL' : ''}`,
          meta: `${c.tot} beni`, metaLbl: 'ANBSC',
          action: () => window.OSS_API && window.OSS_API.jumpToPolitica('mafiaamm', c.com),
        });
      }
      for (const a of (beniConf.aziende || []).slice(0, 5)) {
        extra.push({
          src: 'mafia',
          badge: `AZIENDA CONFISCATA ANBSC (PG) · ${a.stato.toUpperCase()}`,
          sev: 'high', prio: 75,
          title: `${a.rs} (${a.com}, ${a.reg})`,
          sub: `${a.cod} · ${a.tip} · ${a.sett} · ${a.dest}`,
          meta: a.stato === 'Destinata' ? 'Destinata' : 'In gestione', metaLbl: 'ANBSC Aziende',
          action: () => window.OSS_API && window.OSS_API.jumpToPolitica('mafiaamm', a.rs.slice(0, 22)),
        });
      }
    }
    if (euFts && euFts.rows) {
      for (const f of euFts.rows) {
        extra.push({
          src: 'eu_rna',
          badge: `FONDI UE DIRETTI BRUXELLES (FTS 2014–25 · €25,57 Mld)`,
          sev: f.eur >= 5e6 ? 'med' : 'info', prio: 68,
          title: `${f.nome}${f.cf ? ' · P.IVA ' + f.cf : ''}`,
          sub: `${f.city ? f.city + ', ' : ''}${f.reg} · ${f.cnt} grant (${f.years}) · ${f.prog}${f.anacEur ? ' · ANAC: ' + fmtEur(f.anacEur) : ''}`,
          meta: fmtEur(f.eur), metaLbl: 'UE FTS Diretti',
          action: () => window.OSS_API && window.OSS_API.jumpToPolitica('rna', f.cf || f.nome.slice(0, 22)),
        });
      }
    }
    if (euLobby && euLobby.rows) {
      for (const l of euLobby.rows) {
        extra.push({
          src: 'lobby',
          badge: `LOBBYING UE BRUXELLES (${l.ctry || 'EU'} · ${l.ep || 0} PASS PE)`,
          sev: (l.anacEur > 0 || l.spendMid >= 500000) ? 'med' : 'info', prio: 72,
          title: `${l.nome}${l.acro ? ' (' + l.acro + ')' : ''}`,
          sub: `${l.cat} · ${l.city || l.ctry} · ID ${l.id}${l.anacEur ? ' · ANAC: ' + fmtEur(l.anacEur) : ''}${l.ftsEur ? ' · UE FTS: ' + fmtEur(l.ftsEur) : ''}`,
          meta: l.spendMax > 0 ? fmtEur(l.spendMid) : 'Iscritto UE', metaLbl: 'Spesa Lobby/anno',
          action: () => l.url ? window.open(l.url, '_blank', 'noopener') : (window.OSS_API && window.OSS_API.jumpToPolitica('lobby', l.nome.slice(0, 22))),
        });
      }
    }
    if (biSanz && biSanz.rows) {
      for (const b of biSanz.rows) {
        extra.push({
          src: 'agcm',
          badge: b.isAml ? `BANCA D'ITALIA · SANZIONE AML ANTIRICICLAGGIO (PG)` : `BANCA D'ITALIA · VIGILANZA BANCARIA (PG)`,
          sev: b.isAml ? 'high' : 'med', prio: b.isAml ? 86 : 78,
          title: `${b.ente} — ${b.tipo}`,
          sub: `${b.cat} · ${b.tit}`,
          meta: b.dt || String(b.yr || ''), metaLbl: 'Banca d\'Italia',
          action: () => b.url ? window.open(b.url, '_blank', 'noopener') : (window.OSS_API && window.OSS_API.jumpToPolitica('agcm', b.ente.slice(0, 22))),
        });
      }
    }
    if (consobSanz && consobSanz.rows) {
      for (const cs of consobSanz.rows) {
        extra.push({
          src: 'agcm',
          badge: `CONSOB · SANZIONE VIGILANZA SOCIETARIA (PG)`,
          sev: 'high', prio: 84,
          title: `${cs.ente} — Delibera n. ${cs.num}`,
          sub: `${cs.cat} · ${cs.tit}`,
          meta: `Del. ${cs.num}`, metaLbl: 'CONSOB PG',
          action: () => cs.url ? window.open(cs.url, '_blank', 'noopener') : (window.OSS_API && window.OSS_API.jumpToPolitica('agcm', cs.ente.slice(0, 22))),
        });
      }
    }
    if (albiActs && albiActs.rows) {
      for (const al of albiActs.rows) {
        extra.push({
          src: 'comuni',
          badge: `ALBO PRETORIO / DETERMINE (${al.src})`,
          sev: 'info', prio: 60,
          title: `${al.com}${al.prov ? ' (' + al.prov + ')' : ''} — ${al.tit.slice(0, 95)}`,
          sub: `${al.reg || ''} · Data: ${al.dt || '—'} · Link atto ufficiale comunale`,
          meta: al.dt || 'Albo', metaLbl: al.src,
          action: () => al.url ? window.open(al.url, '_blank', 'noopener') : (window.OSS_SHELL && window.OSS_SHELL.navigateTo({ tab: 'albi' })),
        });
      }
    }
    if (rnaMis && rnaMis.rows) {
      for (const rm of rnaMis.rows) {
        const isAh = String(rm.tipo || '').toLowerCase().includes('ad hoc');
        extra.push({
          src: 'eu_rna',
          badge: isAh ? `MISURA RNA AD HOC FUORI BANDO (2017–26)` : `REGIME AIUTI DI STATO RNA (2017–26)`,
          sev: isAh ? 'high' : 'info', prio: isAh ? 74 : 52,
          title: `${rm.auth} — ${rm.tit}`,
          sub: `CAR ${rm.car} · ${rm.tipo}${rm.ben ? ' · Beneficiario: ' + rm.ben : ''}`,
          meta: rm.dt || '', metaLbl: 'RNA Misura',
          action: () => rm.url ? window.open(rm.url, '_blank', 'noopener') : (window.OSS_API && window.OSS_API.jumpToPolitica('rna', rm.auth.slice(0, 22))),
        });
      }
    }
    if (ratingLeg && ratingLeg.rows) {
      for (const r of ratingLeg.rows) {
        extra.push({
          src: 'agcm',
          badge: r.isNeg ? `RATING LEGALITÀ AGCM · ${r.esito.toUpperCase()}` : `RATING LEGALITÀ AGCM (${r.rating || '★'})`,
          sev: r.isNeg ? 'high' : 'info', prio: r.isNeg ? 85 : 54,
          title: `${r.nome} · P.IVA ${r.cf}`,
          sub: `${r.sede} · ${r.proc} · ${r.esito} (${r.dt})${r.anacEur ? ' · ANAC: ' + fmtEur(r.anacEur) : ''}${r.agcmSanzEur ? ' · MULTA AGCM: ' + fmtEur(r.agcmSanzEur) : ''}`,
          meta: r.isNeg ? 'REV/SOSP' : (r.rating || '★'), metaLbl: 'AGCM Rating',
          action: () => window.OSS_API && window.OSS_API.jumpToPolitica('agcm', r.cf || r.nome.slice(0, 22)),
        });
      }
    }
    if (inpaConc && inpaConc.rows) {
      for (const c of inpaConc.rows) {
        extra.push({
          src: 'univ',
          badge: `CONCORSO PA APERTO (inPA · ${c.posti || 1} POSTI)`,
          sev: 'info', prio: 60,
          title: `${c.ente} — ${c.tit}`,
          sub: `${c.reg} (${c.sedi || 'Italia'}) · ${c.paCat} · Scadenza: ${c.scad || '—'} · ${c.proc}`,
          meta: `${c.posti || 1} posti`, metaLbl: `Scad. ${c.scad || ''}`,
          action: () => c.url ? window.open(c.url, '_blank', 'noopener') : null,
        });
      }
    }

    asyncQueryKey = q;
    asyncExtraHits = extra;
    asyncStatus = 'done';
    renderAlephPanel(true);
  }

  function renderAlephPanel(fromAsync) {
    const panel = document.getElementById('oss-aleph-panel');
    if (!panel) return;

    const qTrim = curQuery.trim();
    const syncHits = queryAllSources(curQuery);
    if (qTrim !== asyncQueryKey) {
      asyncExtraHits = [];
      asyncStatus = qTrim.length >= 3 ? 'loading' : '';
    }
    // Merge sync + async full-archive hits cleanly without duplicates
    const seenTitle = new Set(syncHits.map(r => `${r.src}|${normSearch(r.title).slice(0, 48)}`));
    const merged = syncHits.slice();
    for (const r of asyncExtraHits) {
      const k = `${r.src}|${normSearch(r.title).slice(0, 48)}`;
      if (!seenTitle.has(k)) { seenTitle.add(k); merged.push(r); }
    }
    merged.sort((a, b) => (b.prio - a.prio));
    allResults = merged;
    if (!fromAsync && qTrim.length >= 3 && qTrim !== asyncQueryKey) {
      const mySeq = ++asyncEnrichSeq;
      enrichAlephFullArchives(qTrim, mySeq);
    }

    const counts = {};
    for (const r of allResults) counts[r.src] = (counts[r.src] || 0) + 1;
    const visible = allResults.filter(r => activeSources.has(r.src));

    // Deterministic Italian P.IVA / CF11 Intelligence Card when user enters an 11-digit code
    const pivaInfo = (window.OSS_VALIDATE_PIVA && qTrim) ? window.OSS_VALIDATE_PIVA(qTrim) : null;
    const pivaCardHtml = pivaInfo ? `
      <div class="card" id="oss-aleph-piva-card" style="padding:13px 15px; margin-bottom:12px; border-left:4px solid ${pivaInfo.valid ? '#047857' : '#dc2626'}; background:${pivaInfo.valid ? '#f0fdf4' : '#fef2f2'};">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; flex-wrap:wrap;">
          <div>
            <div style="display:flex; align-items:center; gap:7px; flex-wrap:wrap; margin-bottom:4px;">
              <span style="padding:2px 8px; border-radius:999px; font-size:11px; font-weight:800; background:${pivaInfo.valid ? '#dcfce7;color:#166534' : '#fee2e2;color:#991b1b'};">
                ${pivaInfo.valid ? '✓ P.IVA / CF11 ITALIANA VALIDA (LUHN OK)' : '✕ CHECK-DIGIT P.IVA NON VALIDO'}
              </span>
              <code style="font-size:12.5px; font-weight:700; color:#0f172a; background:#ffffff; padding:1px 6px; border-radius:5px; border:1px solid #cbd5e1;">${esc(pivaInfo.code)}</code>
              ${pivaInfo.provincia ? `<span style="font-size:11.5px; font-weight:600; color:#334155;">Ufficio IVA ${esc(pivaInfo.officeCode)} · ${esc(pivaInfo.provincia)}</span>` : ''}
            </div>
            <div style="font-size:12.5px; color:#1e293b; line-height:1.45;">${esc(pivaInfo.nota)}</div>
            ${allResults.length === 0 && pivaInfo.valid ? `
              <div style="font-size:11.5px; color:#475569; margin-top:5px; line-height:1.45;">
                <strong>Perché 0 riscontri negli archivi storici?</strong> Le nostre banche dati coprono gli elenchi consolidati (RUNTS 175.130 ETS agg. 30/12/2026, 5×1000 AdE 2023, 59.646 sovvenzioni regionali, 1.328 beneficiari Tesoretto &amp; OdG 2025–2027 incl. 8 OdG Camera 2027 e 4 OdG Senato 2026, TUSP 2023, ANAC 2017–2026). Un ente/società appena costituito o beneficiario di decreti ministeriali non ancora pubblicati può essere verificato direttamente nei registri ufficiali qui sotto:
              </div>
            ` : ''}
          </div>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:6px; margin-top:10px;">
          <button type="button" class="btn btn-primary btn-sm" id="oss-piva-cig-btn">Cerca nei 6M CIG ANAC${pivaInfo.shardAnac ? ' (' + esc(pivaInfo.shardAnac.toUpperCase()) + ')' : ''} →</button>
          <a href="https://telematici.agenziaentrate.gov.it/VerificaPIVA/Scegli.do?parameter=verificaPiva" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="text-decoration:none; background:#fff;">Verifica P.IVA AdE ↗</a>
          <a href="https://servizi.lavoro.gov.it/runts/it-it/Lista-enti" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="text-decoration:none; background:#fff;">Registro RUNTS (ETS) ↗</a>
          <a href="https://www.rna.gov.it/trasparenza/aiuti" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="text-decoration:none; background:#fff;">RNA Aiuti di Stato ↗</a>
          <a href="https://www.google.com/search?q=${encodeURIComponent(`"${pivaInfo.code}" OR (site:camera.it OR site:senato.it OR site:gazzettaufficiale.it "${pivaInfo.code}")`)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="text-decoration:none; background:#fff;">Atti Camera / Senato / GU ↗</a>
          <button type="button" class="btn btn-outline btn-sm" id="oss-piva-ai-btn" style="background:#fff;">✦ Indaga con Assistente AI</button>
        </div>
      </div>
    ` : '';

    panel.innerHTML = `
      <div class="card" style="padding:14px 16px; margin-bottom:14px;">
        <div class="oss-aleph-searchbar">
          <input type="text" id="oss-aleph-input" class="oss-home-search-input" value="${esc(curQuery)}" placeholder="Cerca azienda, P.IVA, Comune, ASL, parola chiave (es. EY Advisory, Consip, Roma, interdittiva)..." />
          <button type="button" id="oss-aleph-btn" class="oss-home-search-btn">Cerca</button>
          ${curQuery ? `<button type="button" id="oss-aleph-cig-btn" class="btn btn-outline btn-sm" style="white-space:nowrap;">Cerca anche nei 6M CIG →</button>` : ''}
        </div>
        <div class="oss-home-chips" style="margin-top:9px;">
          <span>Esempi rapidi:</span>
          <button type="button" class="oss-try-chip" data-aq="EY Advisory">EY Advisory</button>
          <button type="button" class="oss-try-chip" data-aq="Consip">Consip</button>
          <button type="button" class="oss-try-chip" data-aq="Roma">Roma</button>
          <button type="button" class="oss-try-chip" data-aq="interdittiva">interdittiva</button>
          <button type="button" class="oss-try-chip" data-aq="sanità">sanità</button>
        </div>
      </div>

      ${curQuery.trim().length < 2 ? `
        <div class="card" style="padding:28px 20px; text-align:center; color:var(--ed-muted);">
          <div style="font-size:15px; font-weight:700; color:var(--ed-ink); margin-bottom:5px;">Digita almeno 2 caratteri per interrogare tutte le banche dati contemporaneamente</div>
          <div style="font-size:12.5px;">Incrocia in tempo reale OpenSanctions/EDES, Antitrust AGCM, Sentenze TAR/CdS, Bandi UE TED, 7.896 Comuni, Imprese ANAC, 204 ASL, Leggi di Bilancio, Lobbying Camera, Donazioni Partiti, Sovvenzioni Regionali e 5×1000.</div>
        </div>
      ` : `
        <div class="oss-aleph-layout">
          <aside class="oss-aleph-facets card">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
              <strong style="font-size:12px; text-transform:uppercase; letter-spacing:0.05em; color:var(--ed-muted);">Filtra per Fonte</strong>
              <button type="button" id="oss-af-all" class="btn btn-outline btn-sm" style="padding:2px 7px; font-size:11px;">Tutte</button>
            </div>
            <div class="oss-facet-list">
              ${SOURCE_DEFS.map(s => {
                const c = counts[s.id] || 0;
                const checked = activeSources.has(s.id);
                return `
                  <label class="oss-facet-row ${c === 0 ? 'empty' : ''}">
                    <span style="display:flex; align-items:center; gap:7px;">
                      <input type="checkbox" data-af="${s.id}" ${checked ? 'checked' : ''} />
                      <span>${esc(s.label)}</span>
                    </span>
                    <span class="oss-facet-cnt ${s.sev === 'high' && c > 0 ? 'sev-high' : ''}">${c}</span>
                  </label>`;
              }).join('')}
            </div>
          </aside>

          <div class="oss-aleph-results">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:10px; font-size:12.5px; color:var(--ed-muted);">
              <span><strong>${visible.length}</strong> risultati per <strong>"${esc(curQuery)}"</strong> (su ${allResults.length} totali)</span>
              <span>${asyncStatus === 'loading' ? '⏳ Interrogazione archivi integrali (80k 5×1000 · 60k Regioni · 10k TAR · 8k Partecipate)…' : (asyncStatus === 'done' ? '✓ Inclusi archivi integrali 100% (80k 5×1000 · 60k Regioni · 10k TAR · 8k TUSP · 3k Partiti · 3k UE · TED)' : 'Ordinati per priorità di rischio &amp; rilevanza')}</span>
            </div>
            ${pivaCardHtml}
            ${visible.length ? visible.slice(0, 80).map((r, idx) => `
              <div class="oss-aleph-hit sev-${esc(r.sev)}" data-ahit="${idx}">
                <div class="oss-aleph-hit-top">
                  <span class="oss-aleph-badge sev-${esc(r.sev)}">${esc(r.badge)}</span>
                  <div style="display:flex; align-items:center; gap:8px;">
                    ${r.meta ? `<div class="oss-aleph-meta-wrap"><strong class="oss-aleph-meta">${esc(r.meta)}</strong>${r.metaLbl ? `<span class="oss-aleph-metalbl">${esc(r.metaLbl)}</span>` : ''}</div>` : ''}
                    <button type="button" class="rep-sec-ai-btn oss-aleph-ai-btn" data-ahit-ai="${idx}" title="Analizza questo soggetto con l'Assistente AI (incroci, red flag, report o FOIA)">✦ AI</button>
                  </div>
                </div>
                <div class="oss-aleph-title">${highlight(r.title, curQuery)}</div>
                <div class="oss-aleph-sub">${highlight(r.sub, curQuery)}</div>
              </div>
            `).join('') : `
              <div class="card" style="padding:24px; text-align:center; color:var(--ed-muted);">
                Nessun risultato nei filtri selezionati. Prova a riattivare tutte le fonti o a cercare nei <strong>6M CIG ANAC</strong>.
              </div>
            `}
          </div>
        </div>
      `}
    `;

    const inp = panel.querySelector('#oss-aleph-input');
    const go = () => {
      curQuery = (inp && inp.value.trim()) || '';
      activeSources = new Set(SOURCE_DEFS.map(s => s.id));
      renderAlephPanel();
    };
    if (inp) {
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
    }
    const btn = panel.querySelector('#oss-aleph-btn');
    if (btn) btn.onclick = go;
    const cigBtn = panel.querySelector('#oss-aleph-cig-btn');
    if (cigBtn) cigBtn.onclick = () => setArchiveTab('cig');
    const pivaCigBtn = panel.querySelector('#oss-piva-cig-btn');
    if (pivaCigBtn && pivaInfo) {
      pivaCigBtn.onclick = () => {
        setArchiveTab('cig');
        if (window.CIG_SEARCH_UI && window.CIG_SEARCH_UI.search) {
          window.CIG_SEARCH_UI.search({ swin: pivaInfo.code, region: pivaInfo.shardAnac || '' });
        }
      };
    }
    const pivaAiBtn = panel.querySelector('#oss-piva-ai-btn');
    if (pivaAiBtn && pivaInfo) {
      pivaAiBtn.onclick = () => {
        if (!window.OSS_AGENT) return;
        if (window.OSS_AGENT.toggle) window.OSS_AGENT.toggle(true);
        if (window.OSS_AGENT.submitPrompt) {
          window.OSS_AGENT.submitPrompt(`Verifica la P.IVA / CF ${pivaInfo.code} (${pivaInfo.provincia}) su tutti gli archivi della piattaforma (inclusi 6M CIG ANAC, 80k 5x1000, Tesoretto OdG e Sovvenzioni Regionali) e spiegami dove controllare eventuali contributi recenti.`);
        }
      };
    }
    panel.querySelectorAll('[data-aq]').forEach(b => {
      b.onclick = () => { curQuery = b.dataset.aq; activeSources = new Set(SOURCE_DEFS.map(s => s.id)); renderAlephPanel(); };
    });
    const allBtn = panel.querySelector('#oss-af-all');
    if (allBtn) {
      allBtn.onclick = () => { activeSources = new Set(SOURCE_DEFS.map(s => s.id)); renderAlephPanel(); };
    }
    panel.querySelectorAll('[data-af]').forEach(cb => {
      cb.onchange = () => {
        if (cb.checked) activeSources.add(cb.dataset.af);
        else activeSources.delete(cb.dataset.af);
        renderAlephPanel();
      };
    });
    panel.querySelectorAll('[data-ahit-ai]').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const hit = visible[Number(btn.dataset.ahitAi)];
        if (!hit || !window.OSS_AGENT) return;
        const cleanTitle = String(hit.title || '').replace(/\s*\([^)]*\)\s*$/, '').trim();
        window.OSS_AGENT.toggle(true);
        window.OSS_AGENT.submitPrompt(`Analizza in profondità ${cleanTitle} incrociando appalti ANAC, bilanci, sanzioni e sentenze`);
      };
    });
    panel.querySelectorAll('[data-ahit]').forEach(el => {
      el.onclick = (e) => {
        if (e.target.closest('[data-ahit-ai]')) return;
        const hit = visible[Number(el.dataset.ahit)];
        if (hit && typeof hit.action === 'function') hit.action();
      };
    });
  }

  function open(queryOrParams, tabMode) {
    mountArchiveShell();
    let cigParams = null;
    if (queryOrParams && typeof queryOrParams === 'object') {
      cigParams = queryOrParams;
      curQuery = String(queryOrParams.sq || queryOrParams.ssa || queryOrParams.swin || '').trim();
    } else if (queryOrParams != null) {
      curQuery = String(queryOrParams).trim();
    }
    activeSources = new Set(SOURCE_DEFS.map(s => s.id));
    if (window.OSS_API) window.OSS_API.switchTab('cerca');
    setArchiveTab(tabMode || 'aleph', cigParams);
    if (window.OSS_SHELL) window.OSS_SHELL.sync();
  }

  // Upgrade #global-search & #global-dropdown into Ctrl+K Command Palette with Section Jumps + Aleph Enter
  function enhanceCommandPalette() {
    const gs = document.getElementById('global-search');
    const dd = document.getElementById('global-dropdown');
    if (!gs || !dd || gs.dataset.ossPaletteWired) return;
    gs.dataset.ossPaletteWired = '1';

    let selIdx = -1;

    const injectPaletteExtras = () => {
      const q = gs.value.trim();
      if (q.length < 2) return;
      const ql = q.toLowerCase();

      // Section jumps
      const secHits = SECTION_JUMPS.filter(s => s.kw.includes(ql) || s.title.toLowerCase().includes(ql)).slice(0, 3);
      if (secHits.length && !dd.querySelector('.oss-pal-sec-block')) {
        const wrap = document.createElement('div');
        wrap.className = 'oss-pal-sec-block';
        wrap.innerHTML = `<div class="oss-pal-grp-lbl">Vai alla sezione</div>` +
          secHits.map((s, i) => `
            <div class="search-item oss-pal-sec-item" data-psec="${i}">
              <div><strong>→ ${esc(s.title)}</strong><span> · ${esc(s.sub)}</span></div>
              <span class="badge b-slate">SEZIONE</span>
            </div>`).join('');
        dd.insertBefore(wrap, dd.firstChild);
        wrap.querySelectorAll('[data-psec]').forEach(el => {
          el.onclick = () => {
            dd.classList.remove('open');
            gs.value = '';
            const target = secHits[Number(el.dataset.psec)];
            if (target && window.OSS_SHELL) window.OSS_SHELL.navigateTo(target.route);
          };
        });
      }

      // Pinned Aleph footer CTA
      if (!dd.querySelector('.oss-pal-aleph-foot')) {
        const foot = document.createElement('div');
        foot.className = 'oss-pal-aleph-foot';
        foot.innerHTML = `<span style="display:inline-flex;align-items:center;gap:6px;"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="10.8" cy="10.8" r="6.7"/><path d="M15.8 15.8 L20.4 20.4"/></svg><span>Cerca <strong>"${esc(q)}"</strong> in TUTTI gli archivi (Vista Aleph con faccette)</span></span><span class="oss-pal-enter">↵ Invio</span>`;
        foot.onclick = () => {
          dd.classList.remove('open');
          gs.value = '';
          open(q, 'aleph');
        };
        dd.appendChild(foot);
      }
      dd.classList.add('open');
      selIdx = -1;
    };

    gs.addEventListener('input', () => setTimeout(injectPaletteExtras, 0));

    gs.addEventListener('keydown', (e) => {
      const items = Array.from(dd.querySelectorAll('.search-item'));
      if (e.key === 'ArrowDown') {
        if (!items.length) return;
        e.preventDefault();
        selIdx = (selIdx + 1) % items.length;
        items.forEach((el, i) => el.classList.toggle('oss-pal-kbd-active', i === selIdx));
        items[selIdx].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'ArrowUp') {
        if (!items.length) return;
        e.preventDefault();
        selIdx = (selIdx - 1 + items.length) % items.length;
        items.forEach((el, i) => el.classList.toggle('oss-pal-kbd-active', i === selIdx));
        items[selIdx].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter') {
        const q = gs.value.trim();
        if (selIdx >= 0 && items[selIdx]) {
          e.preventDefault();
          e.stopImmediatePropagation();
          items[selIdx].click();
        } else if (q.length >= 2) {
          e.preventDefault();
          e.stopImmediatePropagation();
          dd.classList.remove('open');
          gs.value = '';
          open(q, 'aleph');
        }
      } else if (e.key === 'Escape') {
        dd.classList.remove('open');
        gs.blur();
      }
    }, true);
  }

  function init() {
    mountArchiveShell();
    enhanceCommandPalette();
  }

  window.ALEPH_SEARCH = { init, open, mountArchiveShell, setArchiveTab };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
