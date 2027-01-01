/* ============================================================================
 * Osservatorio Spesa Pubblica Italia — App Shell & Navigation Controller (v2)
 * - 6-Domain Collapsible Left Sidebar (max 2 levels) + Mobile Drawer & Bottom Bar
 * - Home · Command Center (Universal Search + 6 Paths + Weekly Radar)
 * - Context-scoped module headers & Single Hero Chart with Collapse toggle
 * - 100% backward-compatible with all URL deep-links (?tab=, ?sv=, ?ptab=, ?comune=, ?piva=)
 * ============================================================================ */
(function () {
  'use strict';

  const LS_SB_COLLAPSED = 'osp_sb_collapsed_v2';
  const LS_SB_WIDTH = 'osp_sb_width_v2';
  const LS_CHARTS_COLLAPSED = 'osp_charts_collapsed_v1';

  // Bespoke hand-drawn editorial ink-sketch SVG icon set (no cheap system emojis)
  const SKETCH_ICONS = {
    home: '<path d="M3.6 11.2 C6.4 8.4 9.3 5.7 12 3.8 C14.8 5.8 17.6 8.3 20.4 11.1"/><path d="M5.6 10.3 V19.6 C5.6 20 6 20.3 6.5 20.3 H17.5 C18 20.3 18.4 20 18.4 19.5 V10.2"/><path d="M9.7 20.2 V14.6 C9.7 14 10.1 13.7 10.7 13.7 H13.3 C13.9 13.7 14.3 14.1 14.3 14.6 V20.2"/>',
    map: '<path d="M3.5 6.4 L8.8 4.4 L15.2 6.6 L20.5 4.6 V17.6 L15.2 19.6 L8.8 17.4 L3.5 19.4 Z"/><path d="M8.8 4.6 V17.3 M15.2 6.8 V19.4"/>',
    health: '<path d="M12 20.4 C7.5 17 4.2 13.8 4.2 9.8 C4.2 7 6.3 5 8.8 5 C10.4 5 11.5 5.8 12 6.9 C12.5 5.8 13.6 5 15.2 5 C17.7 5 19.8 7 19.8 9.8 C19.8 13.8 16.5 17 12 20.4 Z"/><path d="M8.3 11.5 H10.2 L11.2 9.1 L12.9 13.6 L13.9 11.5 H15.8"/>',
    contracts: '<path d="M6.2 3.6 H14.5 L18.5 7.6 V20.2 C18.5 20.5 18.2 20.8 17.8 20.8 H6.2 C5.8 20.8 5.5 20.5 5.5 20.1 V4.3 C5.5 3.9 5.8 3.6 6.2 3.6 Z"/><path d="M14.2 3.8 V7.8 H18.3"/><path d="M8.4 11.4 H15.4 M8.4 14.8 H15.2 M8.4 18 H12.4"/>',
    scales: '<path d="M12 4.2 V19.8 M7.4 19.8 H16.6 M5.2 7.8 C7.8 7.4 16.2 7.4 18.8 7.8"/><path d="M6.2 7.9 L4.1 13.4 C4.8 14.8 7.6 14.8 8.3 13.4 Z"/><path d="M17.8 7.9 L15.7 13.4 C16.4 14.8 19.2 14.8 19.9 13.4 Z"/>',
    courthouse: '<path d="M3.6 9.4 C6.4 7.6 9.2 5.9 12 4.2 C14.8 5.9 17.6 7.6 20.4 9.4 Z"/><path d="M5.8 9.6 V17.4 M9.9 9.6 V17.4 M14.1 9.6 V17.4 M18.2 9.6 V17.4"/><path d="M3.4 17.8 H20.6 M2.8 20.4 H21.2"/>',
    search: '<circle cx="10.8" cy="10.8" r="6.7"/><path d="M15.8 15.8 C17.4 17.4 19.1 19 20.4 20.4"/>',
    folder: '<path d="M3.5 7.2 C3.5 6.4 4.1 5.8 4.9 5.8 H9.4 L11.3 8.1 H19.1 C19.9 8.1 20.5 8.7 20.5 9.5 V18.2 C20.5 19 19.9 19.6 19.1 19.6 H4.9 C4.1 19.6 3.5 19 3.5 18.2 Z"/>',
    play: '<circle cx="12" cy="12" r="8.6"/><path d="M10.2 8.6 L15.8 12 L10.2 15.4 Z"/>',
    compass: '<circle cx="12" cy="12" r="8.6"/><path d="M15.4 8.6 L13.4 13.6 L8.6 15.4 L10.6 10.4 Z"/>',
    bell: '<path d="M6.4 10.2 C6.4 6.9 8.7 4.6 12 4.6 C15.3 4.6 17.6 6.9 17.6 10.2 C17.6 13.9 19 15.7 19.8 16.7 H4.2 C5 15.7 6.4 13.9 6.4 10.2 Z"/><path d="M9.8 19.3 C10.4 20.4 13.6 20.4 14.2 19.3"/>',
    menu: '<path d="M4.2 7.2 C9.4 7 14.6 7.1 19.8 7.2 M4.2 12 C9.5 12.1 14.5 11.9 19.8 12 M4.2 16.8 C9.4 16.9 14.6 16.7 19.8 16.8"/>',
    lock: '<rect x="5.4" y="10.4" width="13.2" height="9.4" rx="2.2"/><path d="M8.4 10.4 V7.8 C8.4 5.7 10 4.2 12 4.2 C14 4.2 15.6 5.7 15.6 7.8 V10.4"/>',
    sparkle: '<path d="M12 3.5 C12.6 8.2 15.8 11.4 20.5 12 C15.8 12.6 12.6 15.8 12 20.5 C11.4 15.8 8.2 12.6 3.5 12 C8.2 11.4 11.4 8.2 12 3.5 Z"/>',
  };

  function sketchIco(name, size) {
    const s = size || 16;
    const inner = SKETCH_ICONS[name] || SKETCH_ICONS.search;
    return `<svg class="oss-sketch-svg" viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
  }

  const DOMAINS = [
    {
      id: 'home',
      label: 'Home',
      ico: 'home',
      direct: { tab: 'home' },
    },
    {
      id: 'territori',
      label: 'Territori & Bilanci',
      ico: 'map',
      items: [
        { id: 'mappa', label: 'Mappa Italia', tag: '7.896', tip: 'Mappa geografica di tutti i 7.896 Comuni italiani: bilanci di cassa SIOPE 2017–2026, debiti fornitori PCC e verifiche formali Lean 4.', route: { tab: 'overview' } },
        { id: 'comuni', label: 'Comuni, Gemelli & Servizi', tag: 'SIOPE', tip: 'Tabella completa dei 7.896 Comuni: bilanci SIOPE, confronto con Gemelli Statistici, ciclo elettorale, redditi IRPEF e qualità servizi SOSE/ISPRA.', route: { tab: 'explorer', esv: 'table' } },
        { id: 'municipi', label: 'Municipi & Atti Città', tag: '10 Città', tip: '81 Municipi, Quartieri e Circoscrizioni delle 10 Città Metropolitane: 113.311 atti, appalti, delibere, chioschi e concessioni locali.', route: { tab: 'appalti', sv: 'municipi' } },
        { id: 'albi', label: 'Albi Pretori & Determine', tag: '7.896', tip: 'Motore Universale Albi Pretori su tutti i 7.896 Comuni italiani: siti IndicePA, 4.120 CMS AT, 252 AlboPOP RSS live, 8.570 atti indicizzati, 6 ricerche mirate PDF e FOIA PEC 1-clic.', route: { tab: 'albi' } },
        { id: 'patrimonio', label: 'Patrimonio PA & Portali', tag: '3,36M', tip: '3,36 milioni di immobili pubblici (MEF 2024), 636k concessioni/locazioni Art. 26–30 e audit trasparenza dei 7.896 portali comunali.', route: { tab: 'appalti', sv: 'patrimonio' } },
        { id: 'mafia', label: 'Scioglimenti Mafia & Amm.', tag: 'Art.143', tip: 'Archivio 1991–2026 dei 379 decreti di scioglimento per mafia (Art. 143 TUEL) incrociati con i dissesti OSL + 866 Amministratori Regionali DAIT.', route: { tab: 'appalti', sv: 'politica', ptab: 'mafiaamm' } },
      ],
    },
    {
      id: 'sanita',
      label: 'Sanità & Fondi UE',
      ico: 'health',
      items: [
        { id: 'sanita_lea', label: 'Sanità Regionale & ASL', tag: 'LEA', tip: 'Punteggi NSG-LEA 2022–2024 delle 21 Regioni, mobilità interregionale (€ 5,15 Mld) e bilanci SIOPE 2017–25 di 204 ASL/Ospedali (gettonisti, privato accreditato, malasanità).', route: { tab: 'appalti', sv: 'sanita' } },
        { id: 'pnrr_ue', label: 'PNRR, Subappalti & UE', tag: 'OpenCoes.', tip: 'Avanzamento cantieri PNRR/PNC, 334.301 subappalti ANAC, 1,39M progetti fondi UE OpenCoesione 2014–2027 e imprese con doppio flusso UE+ANAC.', route: { tab: 'appalti', sv: 'pnrr' } },
        { id: 'agea_demanio', label: 'Agricoltura FEASR & Demanio', tag: 'PSR', tip: 'Sussidi agricoli UE FEASR/PSR Nazionale (1,54M progetti, 65k imprese) e concessioni demaniali marittime, spiagge, porti e acque.', route: { tab: 'appalti', sv: 'politica', ptab: 'pacdemanio' } },
      ],
    },
    {
      id: 'appalti',
      label: 'Appalti & Imprese',
      ico: 'contracts',
      items: [
        { id: 'radar_anac', label: 'Radar Appalti Pubblici', tag: 'ANAC 10a', tip: '10 anni di appalti pubblici (2017–2026, ~6M CIG, 29.071 enti PA): affidamenti diretti ripetuti (RF1), offerente unico, 12 settori e top 800 imprese (solo PG).', route: { tab: 'appalti', sv: 'entities' } },
        { id: 'forense', label: 'Analisi Forense & OCSE', tag: 'Benford', tip: 'Test statistici su gare pubbliche: effetto soglia (€ 140k/150k), ritardi cantieri, screen concorrenza OCSE/AGCM, Legge di Benford, CUP e grafo relazioni.', route: { tab: 'appalti', sv: 'econ' } },
        { id: 'bandi_ue', label: 'Bandi Aperti Oggi UE', tag: 'TED', tip: 'Gare italiane sopra soglia europea attualmente aperte alla presentazione offerte sulla Gazzetta Ufficiale UE (TED API v3).', route: { tab: 'appalti', sv: 'politica', ptab: 'tedsanctions', psec: 'tenders' } },
        { id: 'concessioni', label: 'Concessioni & PPP', tag: '84k', tip: '84.000+ concessioni di servizi/lavori e Partenariati Pubblico-Privati (impianti sportivi, chioschi, parcheggi, spiagge, energia) 2017–2026.', route: { tab: 'appalti', sv: 'concessioni' } },
        { id: 'partecipate', label: 'Partecipate & Macro-Enti', tag: 'TUSP', tip: 'Censimento MEF 2023 di 7.979 società partecipate (verifiche TUSP su perdite e 0 dipendenti) + bilanci di cassa SIOPE 2025 di 725 macro-enti (Università, Regioni, Ministeri).', route: { tab: 'appalti', sv: 'partecipate' } },
      ],
    },
    {
      id: 'politica',
      label: 'Politica, Soldi & Giustizia',
      ico: 'scales',
      items: [
        { id: 'manovre', label: 'Leggi di Bilancio & Mancette', tag: '16–27', tip: '12 Manovre statali 2016–2027 su 6 Governi (Normattiva + A.S. 2132 + 1.417 beneficiari Tesoretto + 1.450 OdG storici 2016–25 + RUNTS 175k).', route: { tab: 'appalti', sv: 'politica', ptab: 'allocs' } },
        { id: 'partiti', label: 'Partiti, Donazioni & Lobby', tag: 'L.3/19', tip: 'Erogazioni liberali ai partiti (solo Persone Giuridiche, L. 3/2019), 2×1000 MEF (2015–2025) e Registro Lobbying Camera incrociati con 6M appalti ANAC.', route: { tab: 'appalti', sv: 'politica', ptab: 'donazioni' } },
        { id: 'sovvenzioni', label: 'Sovvenzioni, RNA & 5×1000', tag: '20 Reg.', tip: 'Contributi regionali Art. 26–27 (20/20 Regioni, 2017–2026), Aiuti di Stato MiMIT (RNA 10 anni · 10,29M aiuti PG) e 90.630 enti del 5×1000 AF 2024 (+ delta 2023).', route: { tab: 'appalti', sv: 'politica', ptab: 'regionali' } },
        { id: 'giurisprudenza', label: 'Sentenze TAR & Corte Conti', tag: 'OpenGA 10a', tip: '511.936 sentenze 2017–2026 da tutti i 31 TAR e Consiglio di Stato (46.289 su appalti, antimafia, sanità, demanio) + 11.094 atti Corte dei Conti.', route: { tab: 'appalti', sv: 'politica', ptab: 'giurisprudenza' } },
        { id: 'universita', label: 'Concorsi Università & PA', tag: 'MUR+inPA', tip: '858 bandi MUR aperti, 16.909 concorsi PA inPA (aperti + 15.000 storici chiusi), 14k chiamate Art. 18/24, TAR concorsi e Audit OpenAlex client-side (GDPR 0-PF).', route: { tab: 'universita' } },
        { id: 'sanzioni', label: 'Antitrust & Blacklist EDES', tag: 'AGCM+CONSOB', tip: '1.020 sanzioni AGCM (2005–2026, € 6,75 Mld), 11.094 atti Corte dei Conti, 3.984 delibere ANAC, 18.264 Rating Legalità, 153 Banca d\'Italia PG, 38 CONSOB PG e 77.526 OpenSanctions / EU EDES.', route: { tab: 'appalti', sv: 'politica', ptab: 'agcm' } },
        { id: 'anomalie', label: 'Top Anomalie & Grafo', tag: '1.323', tip: 'Radar automatico su 45+ archivi (Entity Resolution): 421 Hub Triangolo Lobby × Fondi × Partiti con Grafo visivo Follow the Money, 127 Sanzionati × ANAC, 258 Neo-ETS/€0 5×1000, 361 Partecipate Critiche e 156 Comuni Multi-Rischio.', route: { tab: 'anomalie' } },
      ],
    },
    {
      id: 'archivi',
      label: 'Ricerca Archivi',
      ico: 'search',
      direct: { tab: 'cerca' },
      pill: '6M+',
    },
  ];

  // Contextual sub-tab groups for focused appalti views
  const GROUP_PILLS = {
    radar_anac: [
      { sv: 'entities', label: 'Enti Appaltanti (1.500)' },
      { sv: 'splits', label: 'Diretti Ripetuti (RF1)' },
      { sv: 'sectors', label: '12 Settori Civici' },
      { sv: 'suppliers', label: 'Imprese / P.IVA (800)' },
      { sv: 'cases', label: 'Singoli Bandi (600 CIG)' },
    ],
    forense: [
      { sv: 'econ', label: 'Effetto Soglia & Ritardi' },
      { sv: 'rigging', label: 'Concorrenza OCSE/AGCM' },
      { sv: 'forensics', label: 'Benford, Soglie & CUP' },
      { sv: 'network', label: 'Grafo Relazioni' },
    ],
    pnrr_ue: [
      { sv: 'pnrr', label: 'Cantieri PNRR & 334k Subappalti' },
      { sv: 'eurna', label: 'Fondi UE OpenCoesione & Doppio Flusso' },
    ],
    partecipate: [
      { sv: 'partecipate', label: 'Società Partecipate (MEF TUSP)' },
      { sv: 'macro', label: 'Bilanci & Debiti Macro-Enti (725)' },
    ],
  };

  // Contextual sub-clusters replacing the giant 14-button Politica bar (max 2-3 pills!)
  const PTAB_CLUSTERS = {
    manovre: [
      { ptab: 'allocs', label: 'Stanziamenti & Mancette (2016–27)' },
      { ptab: 'tesoretto', label: 'Tesoretto & 1.450 OdG (2016–27)' },
      { ptab: 'alignment', label: 'Sindaci & Allineamento DiD (7.771)' },
      { ptab: 'method', label: 'Metodologia & Fonti' },
    ],
    partiti: [
      { ptab: 'donazioni', label: 'Donazioni PG & 2×1000 Partiti' },
      { ptab: 'lobby', label: 'Registro Lobbying Camera × ANAC' },
    ],
    sovvenzioni: [
      { ptab: 'regionali', label: 'Sovvenzioni 20 Regioni (Art. 26–27)' },
      { ptab: 'rna', label: 'Aiuti di Stato RNA (MiMIT)' },
      { ptab: 'cinquemille', label: '5×1000 Nazionale & RUNTS' },
    ],
    sanzioni: [
      { ptab: 'agcm', label: 'Antitrust AGCM & Corte dei Conti' },
      { ptab: 'tedsanctions', psec: 'cross', label: 'Sanzioni Internazionali & EU EDES' },
    ],
  };

  const PTAB_META = {
    allocs: { title: 'Leggi di Bilancio & Mancette Parlamentari', tag: 'Normattiva + A.S. 2132 (2016–27)', sub: '12 Manovre su 6 governi (Renzi → Meloni): 11.285 commi scansionati (inclusa Legge di Bilancio 2027), 403 stanziamenti nominali.', pgrp: 'manovre' },
    tesoretto: { title: 'Tesoretto Parlamentare & Fondo Mancette (OdG)', tag: 'Manovre 2016–27 · € 377,9M', sub: '1.417 beneficiari (€ 377,86M su 2025–27, 24 Abbonati Multi-Anno) + tutti i 1.450 OdG Camera accolti sulle Manovre 2016–2025 con filtro personalizzabile.', pgrp: 'manovre' },
    alignment: { title: 'Allineamento Politico Sindaci & Trasferimenti', tag: '7.771 Sindaci · DiD', sub: 'Test econometrico Difference-in-Differences (CDX vs CSX) tra Viminale DAIT e flussi SIOPE 2017–2025.', pgrp: 'manovre' },
    method: { title: 'Metodologia Leggi di Bilancio & Trasparenza', tag: 'Fonti Parlamentari', sub: 'Criteri di estrazione Normattiva, fascicoli emendamenti Camera/Senato e limiti statistici.', pgrp: 'manovre' },
    donazioni: { title: 'Partiti: Donazioni Imprese & 2×1000 MEF', tag: 'L. 3/2019 · Solo PG', sub: '13 grafici a torta per partito (2021–2026), € 215,94M di 2×1000 MEF (2015–2025) e incroci con 6M appalti ANAC.', pgrp: 'partiti' },
    lobby: { title: 'Registro Lobbying Camera & UE Bruxelles × ANAC', tag: '369 Camera · 1.201 Lobby UE', sub: 'Rappresentanti di interessi alla Camera (369 PG, 89 match ANAC) + Registro Trasparenza UE Bruxelles (1.201 org. IT · € 83,12M/anno · 464 pass PE · 199 UE FTS · 33 ANAC).', pgrp: 'partiti' },
    regionali: { title: 'Sovvenzioni & Contributi Regionali (20/20 Regioni · 2017–2026)', tag: 'Art. 26–27 · 116.138 Atti', sub: '116.138 sovvenzioni regionali PG (€ 19,30 Mld · ≥ 2.966 atti in ognuna delle 20 Regioni, 2017–2026) incrociate con 5×1000 AF 2024 (2.739 match) e RUNTS.', pgrp: 'sovvenzioni' },
    rna: { title: 'Aiuti RNA 10 Anni, Fondi UE Diretti FTS & PerlaPA', tag: '10,29M RNA · € 25,6Mld FTS · 6.460 PerlaPA', sub: '10,29M aiuti RNA MiMIT 2017–26 (€ 643,71 Mld · 1,68M imprese PG · 611.625 per P.IVA) + 68.101 Fondi UE Diretti FTS 2014–25 (€ 25,57 Mld) + 6.460 consulenze PerlaPA 2014–26.', pgrp: 'sovvenzioni' },
    cinquemille: { title: '5×1000 Nazionale (AF 2024 + 2023) & Terzo Settore (RUNTS)', tag: '92.294 AdE · 175k RUNTS', sub: 'Tutti i 90.630 enti 5×1000 AF 2024 (€ 522,98M · + delta YoY AF 2023 · 92.294 totali) e 175.130 enti RUNTS incrociati con Manovra (284 match) e Regioni.', pgrp: 'sovvenzioni' },
    mafiaamm: { title: 'Scioglimenti Mafia Art. 143, Beni Confiscati ANBSC & DAIT', tag: '49.643 Beni · Art. 143 · DAIT', sub: '379 decreti Art. 143 (281 Comuni, 76 OSL = 7,5×) + 49.643 beni & aziende confiscate ANBSC su 2.152 Comuni (242 Art. 143, 3.507 società PG) + 866 Amministratori Regionali.' },
    agcm: { title: 'Antitrust AGCM, Corte Conti, ANAC, Rating & Banca d\'Italia', tag: '1.020 AGCM · 11k CdC · 4k ANAC · 153 BdI', sub: '1.020 sanzioni AGCM 2005–26 (€ 6,75 Mld), 11.094 atti Corte dei Conti, 3.984 delibere ANAC, 18.264 Rating Legalità e 153 sanzioni PG Banca d\'Italia (40 AML + 113 Vigilanza).', pgrp: 'sanzioni' },
    pacdemanio: { title: 'Fondi Agricoli Europei (FEASR/PSR) & Demanio', tag: '1,54M Prog. · 962 Dem.', sub: 'Sussidi agricoli UE FEASR/PSR Nazionale (65k PG € 3,08 Mld) e concessioni demaniali marittime, balneari e acque.' },
    giurisprudenza: { title: 'Sentenze TAR, Consiglio di Stato (10 Anni) & Corte dei Conti', tag: 'OpenGA 31/31 Corti · 2017–26', sub: '511.936 sentenze 2017–2026 scansionate → 46.289 su appalti, antimafia, sanità e demanio (1.174 Comuni, 1.320 CIG) + 11.094 atti Corte Conti.' },
    tedsanctions: { title: 'Bandi Aperti Oggi UE (TED) & Sanzioni OpenSanctions', tag: '1.770 Gare · EU EDES', sub: 'Bandi italiani sopra soglia UE attualmente aperti (€ 38,57 Mld) + 77.526 PG internazionali (Sanzioni & Esclusioni Appalti EDES).' },
    indagine: { title: 'Report Indagine Politica-Fondi (Locale)', tag: 'Solo Locale · Privato', sub: 'Dossier investigativo locale (escluso da GitHub) con incroci tra emendamenti, sindaci, cooperative e case study.' },
  };

  const MODULE_META = {
    entities: { dom: 'Appalti & Imprese', title: 'Radar Appalti Pubblici', tag: 'ANAC 2017–2026', sub: 'Classifica su 10 anni di appalti pubblici: affidamenti diretti ripetuti, gare a offerente unico e concentrazione fornitori.', grp: 'radar_anac', scope: 'anac' },
    splits: { dom: 'Appalti & Imprese', title: 'Affidamenti Diretti Ripetuti', tag: 'Indicatore RF1', sub: 'Procedure dirette ripetute nello stesso anno verso lo stesso fornitore, al netto di Accordi Quadro e convenzioni.', grp: 'radar_anac', scope: 'anac' },
    sectors: { dom: 'Appalti & Imprese', title: 'Appalti per 12 Settori Civici', tag: 'ANAC · CPV', sub: 'Spesa pubblica suddivisa per materia (Sanità, Psicologia, Sociale, Edilizia, Rifiuti, Informatica, Cultura).', grp: 'radar_anac', scope: 'anac' },
    suppliers: { dom: 'Appalti & Imprese', title: 'Principali Imprese & Cooperative', tag: 'Solo PG · GDPR 0-CF', sub: 'Top 800 operatori economici per volume aggiudicato, enti serviti e incroci multi-archivio.', grp: 'radar_anac', scope: 'anac' },
    cases: { dom: 'Appalti & Imprese', title: 'Singoli Bandi con Segnali Atipici', tag: '600 CIG verificabili', sub: 'Bandi a 1 offerente con ribasso ≤ 1%, somma urgenza o finestre lampo ≤ 10 giorni con link diretto ad ANAC.', grp: 'radar_anac', scope: 'anac' },
    econ: { dom: 'Appalti & Imprese', title: 'Analisi Forense & Concorrenza', tag: 'Econometria ANAC', sub: 'Addensamento sotto soglia (€ 140k/150k), ritardi ed extracosti di esecuzione sui cantieri pubblici.', grp: 'forense', scope: 'focused' },
    rigging: { dom: 'Appalti & Imprese', title: 'Analisi Forense & Concorrenza', tag: 'Standard OCSE / AGCM', sub: 'Screen concorrenza su 71.084 gare competitive: co-partecipazioni, rotazione e tassi di vittoria atipici.', grp: 'forense', scope: 'focused' },
    forensics: { dom: 'Appalti & Imprese', title: 'Analisi Forense & Concorrenza', tag: 'Benford & CUP', sub: 'Legge di Benford sugli importi, soglia chirurgica 97–100% e ricomposizione della spesa per singolo CUP.', grp: 'forense', scope: 'focused' },
    network: { dom: 'Appalti & Imprese', title: 'Analisi Forense & Concorrenza', tag: 'Network Analysis', sub: 'Grafo relazionale Enti ↔ Imprese: fornitori mono-ente (≥ 75%) e operatori ponte tra più stazioni appaltanti.', grp: 'forense', scope: 'focused' },
    pnrr: { dom: 'Sanità & Fondi UE', title: 'PNRR, Subappalti & Fondi Europei', tag: 'ANAC + OpenCoesione', sub: 'Avanzamento cantieri PNRR/PNC (avvio, SAL, sospensioni) e 334.301 autorizzazioni di subappalto.', grp: 'pnrr_ue', scope: 'focused' },
    eurna: { dom: 'Sanità & Fondi UE', title: 'PNRR, Subappalti & Fondi Europei', tag: 'OpenCoesione 2014–27', sub: 'Assorbimento fondi FESR/FSE/FSC su 1,39M progetti e imprese con doppio flusso (Fondi UE + Appalti ANAC).', grp: 'pnrr_ue', scope: 'focused' },
    sanita: { dom: 'Sanità & Fondi UE', title: 'Sanità Regionale, LEA & 204 ASL/Ospedali', tag: 'NSG-LEA + SIOPE', sub: 'Punteggi LEA 2022–2024 delle 21 Regioni, mobilità interregionale (€ 5,15 Mld), gettonisti, malasanità e debiti PCC.', scope: 'focused' },
    concessioni: { dom: 'Appalti & Imprese', title: 'Concessioni Pubbliche & PPP', tag: '84.000+ concessioni', sub: 'Impianti sportivi, chioschi, parcheggi, spiagge, energia, rifiuti e project financing in Italia.', scope: 'focused' },
    patrimonio: { dom: 'Territori & Bilanci', title: 'Patrimonio Immobiliare PA & 7.896 Portali', tag: 'MEF 2024 + Art. 26–30', sub: '3,36M immobili pubblici, 636k concessioni e sovvenzioni ricercabili e audit trasparenza dei portali comunali.', scope: 'focused' },
    municipi: { dom: 'Territori & Bilanci', title: 'Municipi, Quartieri & Atti Città Metropolitane', tag: '10 Città · 81 Municipi', sub: '113.311 atti, appalti, delibere, chioschi e concessioni suddivisi per singolo Municipio o Quartiere.', scope: 'focused' },
    partecipate: { dom: 'Appalti & Imprese', title: 'Società Partecipate & Macro-Enti PA', tag: 'MEF TUSP 2023', sub: '7.979 società partecipate da 8.360 PA con verifiche TUSP (perdite croniche, 0 dipendenti, CdA) e incrocio ANAC.', grp: 'partecipate', scope: 'focused' },
    macro: { dom: 'Appalti & Imprese', title: 'Società Partecipate & Macro-Enti PA', tag: '725 Enti · SIOPE + PCC', sub: 'Flussi di cassa e debiti scaduti verso fornitori di Regioni, ASL, Ospedali, Province, Ministeri e Università.', grp: 'partecipate', scope: 'focused' },
    politica: { dom: 'Politica, Soldi & Giustizia', title: 'Politica, Finanziamenti & Giustizia', tag: 'Analisi Bipartisan', sub: 'Leggi di Bilancio, partiti, lobby, sovvenzioni regionali, sentenze TAR/CdS, Antitrust AGCM e sanzioni internazionali.', scope: 'focused' },
  };

  let openGroups = new Set(); // All sidebar domain toggles closed by default
  let lastAutoDom = '';
  let activeAnacHeroChart = 0; // 0 = Serie Storica, 1 = 12 Settori, 2 = Top 10
  let homeRendered = false;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function fmtEur(n) {
    const v = Number(n) || 0;
    if (Math.abs(v) >= 1e9) return '€ ' + (v / 1e9).toFixed(2).replace('.', ',') + ' Mld';
    if (Math.abs(v) >= 1e6) return '€ ' + (v / 1e6).toFixed(1).replace('.', ',') + ' M';
    if (Math.abs(v) >= 1e3) return '€ ' + Math.round(v).toLocaleString('it-IT');
    return v > 0 ? '€ ' + v.toFixed(0) : '—';
  }

  function isMobile() { return window.innerWidth <= 960; }

  function closeMobileSidebar() {
    document.body.classList.remove('oss-sb-mobile-open');
    const bd = document.getElementById('oss-sb-backdrop');
    if (bd) bd.classList.remove('open');
  }

  function setSidebarCollapsed(collapsed, silent) {
    if (isMobile()) return;
    document.body.classList.toggle('oss-sb-collapsed', Boolean(collapsed));
    if (!silent) {
      try { localStorage.setItem(LS_SB_COLLAPSED, collapsed ? '1' : '0'); } catch (_) {}
    }
    setTimeout(() => window.dispatchEvent(new Event('resize')), 220);
  }

  function applySidebarWidth(px) {
    const w = Math.max(190, Math.min(380, Math.round(Number(px) || 252)));
    document.documentElement.style.setProperty('--sb-w', `${w}px`);
    try { localStorage.setItem(LS_SB_WIDTH, String(w)); } catch (_) {}
  }

  function toggleSidebar() {
    if (isMobile()) {
      const open = !document.body.classList.contains('oss-sb-mobile-open');
      document.body.classList.toggle('oss-sb-mobile-open', open);
      const bd = document.getElementById('oss-sb-backdrop');
      if (bd) bd.classList.toggle('open', open);
    } else {
      setSidebarCollapsed(!document.body.classList.contains('oss-sb-collapsed'));
    }
  }

  async function navigateTo(route) {
    const api = window.OSS_API;
    if (!api || !route) return;
    closeMobileSidebar();
    if (window.OSS_LAZY && window.OSS_LAZY.ensureForRoute) {
      await window.OSS_LAZY.ensureForRoute(route);
    }
    if (route.tab === 'home') {
      api.switchTab('home');
    } else if (route.tab === 'overview') {
      api.switchTab('overview');
    } else if (route.tab === 'explorer') {
      if (route.esv) api.setExpSubView(route.esv);
      api.switchTab('explorer');
    } else if (route.tab === 'appalti') {
      if (route.sv === 'politica' && route.ptab) {
        api.jumpToPolitica(route.ptab, '', route.psec || '');
      } else {
        api.setAnacSubView(route.sv || 'entities');
        api.switchTab('appalti');
      }
    } else if (route.tab === 'universita') {
      api.switchTab('universita');
      if (window.UNIVERSITA_UI && window.UNIVERSITA_UI.render) window.UNIVERSITA_UI.render();
    } else if (route.tab === 'anomalie') {
      api.switchTab('anomalie');
      const el = document.getElementById('tab-anomalie');
      if (el && window.ANOMALIE_ALBI_UI && window.ANOMALIE_ALBI_UI.renderAnomalieRadar) {
        window.ANOMALIE_ALBI_UI.renderAnomalieRadar(el);
      }
    } else if (route.tab === 'albi') {
      api.switchTab('albi');
      const el = document.getElementById('tab-albi');
      if (el && window.ANOMALIE_ALBI_UI && window.ANOMALIE_ALBI_UI.renderAlbiPretori) {
        window.ANOMALIE_ALBI_UI.renderAlbiPretori(el);
      }
    } else {
      api.switchTab(route.tab);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
    sync();
  }

  function getActiveRouteKey() {
    const api = window.OSS_API;
    if (!api) return { dom: 'home', item: 'home', bcDom: 'Home', bcMod: 'Command Center' };
    const st = api.getState();
    const tab = st.activeTab;
    if (tab === 'home') return { dom: 'home', item: 'home', bcDom: 'Home', bcMod: 'Command Center' };
    if (tab === 'overview') return { dom: 'territori', item: 'mappa', bcDom: 'Territori & Bilanci', bcMod: 'Mappa Italia (7.896 Comuni)' };
    if (tab === 'explorer') return { dom: 'territori', item: 'comuni', bcDom: 'Territori & Bilanci', bcMod: 'Comuni, Gemelli & Servizi' };
    if (tab === 'cerca') return { dom: 'archivi', item: 'archivi', bcDom: 'Ricerca Integrale', bcMod: 'Motore Archivi (6M+)' };
    if (tab === 'universita') return { dom: 'politica', item: 'universita', bcDom: 'Politica, Soldi & Giustizia', bcMod: 'Concorsi Università, TAR & USTAT' };
    if (tab === 'anomalie') return { dom: 'politica', item: 'anomalie', bcDom: 'Politica, Soldi & Giustizia', bcMod: 'Top Anomalie Incrociate & Grafo Follow the Money' };
    if (tab === 'albi') return { dom: 'territori', item: 'albi', bcDom: 'Territori & Bilanci', bcMod: 'Albi Pretori & Determine (7.896 Comuni)' };
    if (tab === 'workspace' || tab === 'reports') return { dom: 'inchiesta', item: 'inchiesta', bcDom: 'Workspace', bcMod: tab === 'reports' ? 'La Mia Inchiesta · Report Studio' : 'La Mia Inchiesta · Confronto' };
    if (tab === 'tutorials') return { dom: 'risorse', item: 'tutorials', bcDom: 'Guide & Metodo', bcMod: 'Video Tutorial (9)' };
    if (tab === 'dossiers') return { dom: 'risorse', item: 'dossiers', bcDom: 'Guide & Metodo', bcMod: 'Metodologia & Lean 4' };
    if (tab === 'appalti') {
      const sv = st.anacSubView || 'entities';
      if (sv === 'municipi') return { dom: 'territori', item: 'municipi', bcDom: 'Territori & Bilanci', bcMod: 'Municipi & Atti Città' };
      if (sv === 'patrimonio') return { dom: 'territori', item: 'patrimonio', bcDom: 'Territori & Bilanci', bcMod: 'Patrimonio PA & Portali' };
      if (sv === 'sanita') return { dom: 'sanita', item: 'sanita_lea', bcDom: 'Sanità & Fondi UE', bcMod: 'Sanità Regionale & 204 ASL' };
      if (sv === 'pnrr' || sv === 'eurna') return { dom: 'sanita', item: 'pnrr_ue', bcDom: 'Sanità & Fondi UE', bcMod: 'PNRR, Subappalti & Fondi UE' };
      if (['econ', 'rigging', 'forensics', 'network'].includes(sv)) return { dom: 'appalti', item: 'forense', bcDom: 'Appalti & Imprese', bcMod: 'Analisi Forense & OCSE' };
      if (sv === 'concessioni') return { dom: 'appalti', item: 'concessioni', bcDom: 'Appalti & Imprese', bcMod: 'Concessioni & PPP' };
      if (sv === 'partecipate' || sv === 'macro') return { dom: 'appalti', item: 'partecipate', bcDom: 'Appalti & Imprese', bcMod: 'Partecipate & Macro-Enti' };
      if (sv === 'politica') {
        const pt = (window.POLITICA_UI && window.POLITICA_UI.getActiveTab) ? window.POLITICA_UI.getActiveTab() : 'allocs';
        if (pt === 'mafiaamm') return { dom: 'territori', item: 'mafia', bcDom: 'Territori & Bilanci', bcMod: 'Scioglimenti Mafia & Amministratori' };
        if (pt === 'pacdemanio') return { dom: 'sanita', item: 'agea_demanio', bcDom: 'Sanità & Fondi UE', bcMod: 'Fondi Agricoli FEASR & Demanio' };
        if (pt === 'tedsanctions') return { dom: 'appalti', item: 'bandi_ue', bcDom: 'Appalti & Imprese', bcMod: 'Bandi Aperti UE (TED) & OpenSanctions' };
        if (pt === 'donazioni' || pt === 'lobby') return { dom: 'politica', item: 'partiti', bcDom: 'Politica, Soldi & Giustizia', bcMod: 'Partiti, Donazioni & Lobby' };
        if (pt === 'regionali' || pt === 'rna' || pt === 'cinquemille') return { dom: 'politica', item: 'sovvenzioni', bcDom: 'Politica, Soldi & Giustizia', bcMod: 'Sovvenzioni Regionali, RNA & 5×1000' };
        if (pt === 'giurisprudenza') return { dom: 'politica', item: 'giurisprudenza', bcDom: 'Politica, Soldi & Giustizia', bcMod: 'Sentenze TAR/CdS & Corte dei Conti' };
        if (pt === 'agcm') return { dom: 'politica', item: 'sanzioni', bcDom: 'Politica, Soldi & Giustizia', bcMod: 'Antitrust AGCM & Sanzioni' };
        return { dom: 'politica', item: 'manovre', bcDom: 'Politica, Soldi & Giustizia', bcMod: 'Leggi di Bilancio & Mancette' };
      }
      return { dom: 'appalti', item: 'radar_anac', bcDom: 'Appalti & Imprese', bcMod: 'Radar Appalti Pubblici (ANAC)' };
    }
    return { dom: 'home', item: 'home', bcDom: 'Home', bcMod: 'Command Center' };
  }

  function buildSidebar() {
    if (document.getElementById('oss-sidebar')) return;
    const sb = document.createElement('aside');
    sb.id = 'oss-sidebar';
    sb.className = 'oss-sidebar';
    sb.setAttribute('aria-label', 'Navigazione principale');

    const backdrop = document.createElement('div');
    backdrop.id = 'oss-sb-backdrop';
    backdrop.className = 'oss-sb-backdrop';
    backdrop.onclick = closeMobileSidebar;

    document.body.appendChild(backdrop);
    document.body.appendChild(sb);

    // Drag-to-resize handle on right edge of Sidebar
    const savedW = localStorage.getItem(LS_SB_WIDTH);
    if (savedW) applySidebarWidth(savedW);
    const resizer = document.createElement('div');
    resizer.id = 'oss-sb-resizer';
    resizer.className = 'oss-sb-resizer';
    resizer.title = 'Trascina per regolare la larghezza del menu';
    resizer.addEventListener('mousedown', (e) => {
      if (isMobile()) return;
      e.preventDefault();
      resizer.classList.add('dragging');
      document.body.classList.add('oss-resizing');
      const onMove = (ev) => applySidebarWidth(ev.clientX);
      const onUp = () => {
        resizer.classList.remove('dragging');
        document.body.classList.remove('oss-resizing');
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        window.dispatchEvent(new Event('resize'));
      };
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    });
    document.body.appendChild(resizer);

    renderSidebarItems();
  }

  function renderSidebarItems() {
    const sb = document.getElementById('oss-sidebar');
    if (!sb) return;
    const cur = getActiveRouteKey();
    // Auto-open ONLY the active group when entering a domain page (keep all closed on Home and respect manual toggles)
    if (cur.dom && cur.dom !== 'home' && cur.dom !== lastAutoDom) {
      lastAutoDom = cur.dom;
      if (DOMAINS.some(d => d.id === cur.dom && d.items)) openGroups.add(cur.dom);
    } else if (cur.dom === 'home') {
      lastAutoDom = 'home';
    }

    let html = `<nav class="oss-sb-nav">
      <div class="oss-sb-head-row">
        <span class="oss-sb-section-lbl" style="padding:0 4px;">Esplora i dati</span>
        <button type="button" class="oss-sb-collapse-btn" id="oss-sb-hide-btn" title="Nascondi menu laterale (riaprilo da ☰ in alto)">‹ Nascondi</button>
      </div>`;
    for (const d of DOMAINS) {
      if (d.direct) {
        const isAct = cur.dom === d.id;
        html += `
          <button type="button" class="oss-sb-item ${isAct ? 'active' : ''}" data-sb-direct="${d.id}">
            <span class="oss-sb-ico">${sketchIco(d.ico, 16)}</span>
            <span class="oss-sb-lbl">${esc(d.label)}</span>
            ${d.pill ? `<span class="oss-sb-pill">${esc(d.pill)}</span>` : ''}
          </button>`;
      } else {
        const isOpen = openGroups.has(d.id);
        const hasAct = cur.dom === d.id;
        html += `
          <div class="oss-sb-group ${isOpen ? 'open' : ''}" data-sb-grp="${d.id}">
            <button type="button" class="oss-sb-item ${hasAct ? 'active' : ''}" data-sb-toggle="${d.id}">
              <span class="oss-sb-ico">${sketchIco(d.ico, 16)}</span>
              <span class="oss-sb-lbl">${esc(d.label)}</span>
              <span class="oss-sb-caret">▸</span>
            </button>
            <div class="oss-sb-sub">
              ${d.items.map(it => `
                <button type="button" class="oss-sb-subitem ${cur.item === it.id ? 'active' : ''}" data-sb-item="${it.id}" ${it.tip ? `data-tip-title="${esc(it.label)}" data-tip="${esc(it.tip)}"` : ''}>
                  <span>${esc(it.label)}</span>
                  ${it.tag ? `<span class="oss-sb-tag">${esc(it.tag)}</span>` : ''}
                </button>
              `).join('')}
            </div>
          </div>`;
      }
    }

    // Local-only investigative report shortcut if loaded on localhost
    if (window.INDAGINE_POLITICA_DATA) {
      html += `
        <button type="button" class="oss-sb-item" data-sb-local-ind="1" style="margin-top:2px; border:1px dashed #cbd5e1;">
          <span class="oss-sb-ico">${sketchIco('lock', 15)}</span>
          <span class="oss-sb-lbl">Report Indagine Locale</span>
        </button>`;
    }

    html += `
      <div class="oss-sb-divider"></div>
      <div class="oss-sb-section-lbl">Workspace &amp; Guide</div>
      <button type="button" class="oss-sb-item" data-sb-agent="1">
        <span class="oss-sb-ico">${sketchIco('sparkle', 16)}</span>
        <span class="oss-sb-lbl">Assistente AI &amp; Report</span>
        <span class="oss-sb-tag">Ctrl+J</span>
      </button>
      <button type="button" class="oss-sb-item ${cur.item === 'inchiesta' ? 'active' : ''}" data-sb-util="reports">
        <span class="oss-sb-ico">${sketchIco('folder', 16)}</span>
        <span class="oss-sb-lbl">La Mia Inchiesta</span>
        <span class="oss-sb-pill" id="sb-inchiesta-cnt">0</span>
      </button>
      <button type="button" class="oss-sb-item ${cur.item === 'tutorials' ? 'active' : ''}" data-sb-util="tutorials">
        <span class="oss-sb-ico">${sketchIco('play', 16)}</span>
        <span class="oss-sb-lbl">Video Tutorial</span>
        <span class="oss-sb-pill">9</span>
      </button>
      <button type="button" class="oss-sb-item ${cur.item === 'dossiers' ? 'active' : ''}" data-sb-util="dossiers">
        <span class="oss-sb-ico">${sketchIco('compass', 16)}</span>
        <span class="oss-sb-lbl">Metodologia &amp; Verifica</span>
      </button>
    </nav>
    <div class="oss-sb-footer">
      <button type="button" class="oss-fresh-sb-btn" id="oss-sb-fresh-btn" title="Verifica date esatte di aggiornamento, licenze Open Data e conformità GDPR 0-CF16 di tutte le fonti">
        <span class="oss-fresh-dot"></span>
        <span><strong>Stato Fonti</strong> · Agg. ${esc((window.BUILD_META && window.BUILD_META.updatedAtIt) || 'verificato')}</span>
      </button>
      <div style="margin-top:4px;"><strong>GDPR 0-CF16</strong> · Solo enti PA e PG</div>
    </div>`;

    sb.innerHTML = html;

    // Bind clicks
    sb.querySelectorAll('[data-sb-direct]').forEach(b => {
      b.onclick = () => {
        const d = DOMAINS.find(x => x.id === b.dataset.sbDirect);
        if (d) navigateTo(d.direct);
      };
    });
    sb.querySelectorAll('[data-sb-toggle]').forEach(b => {
      b.onclick = () => {
        const gid = b.dataset.sbToggle;
        if (openGroups.has(gid)) openGroups.delete(gid);
        else openGroups.add(gid);
        renderSidebarItems();
      };
    });
    sb.querySelectorAll('[data-sb-item]').forEach(b => {
      b.onclick = () => {
        for (const d of DOMAINS) {
          if (!d.items) continue;
          const it = d.items.find(x => x.id === b.dataset.sbItem);
          if (it) { navigateTo(it.route); break; }
        }
      };
    });
    const locBtn = sb.querySelector('[data-sb-local-ind]');
    if (locBtn) {
      locBtn.onclick = () => navigateTo({ tab: 'appalti', sv: 'politica', ptab: 'indagine' });
    }
    sb.querySelectorAll('[data-sb-util]').forEach(b => {
      b.onclick = () => navigateTo({ tab: b.dataset.sbUtil });
    });
    const agSb = sb.querySelector('[data-sb-agent]');
    if (agSb) agSb.onclick = () => { closeMobileSidebar(); if (window.OSS_AGENT) window.OSS_AGENT.toggle(true); };
    const freshSb = sb.querySelector('#oss-sb-fresh-btn');
    if (freshSb) freshSb.onclick = () => { closeMobileSidebar(); openSourcesModal(); };
    const hideBtn = sb.querySelector('#oss-sb-hide-btn');
    if (hideBtn) hideBtn.onclick = () => toggleSidebar();
    syncBadgeCounts();
  }

  function enhanceTopbar() {
    const inner = document.querySelector('.topbar-inner');
    if (!inner || document.getElementById('oss-sb-toggle')) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'oss-sb-toggle';
    btn.className = 'oss-sb-toggle';
    btn.title = 'Apri o chiudi il menu laterale';
    btn.setAttribute('aria-label', 'Apri o chiudi menu');
    btn.innerHTML = sketchIco('menu', 18);
    btn.onclick = toggleSidebar;
    inner.insertBefore(btn, inner.firstChild);

    const brand = inner.querySelector('.brand');
    if (brand) {
      brand.onclick = () => navigateTo({ tab: 'home' });
      const bc = document.createElement('div');
      bc.id = 'oss-breadcrumb';
      bc.className = 'oss-breadcrumb';
      bc.innerHTML = '<span class="bc-dom">Home</span><span class="bc-sep">/</span><span class="bc-mod">Command Center</span>';
      brand.insertAdjacentElement('afterend', bc);
    }

    const searchWrap = inner.querySelector('.global-search-wrap');
    if (searchWrap && !searchWrap.querySelector('.oss-kbd-hint')) {
      const kbd = document.createElement('span');
      kbd.className = 'oss-kbd-hint';
      kbd.textContent = 'Ctrl K';
      searchWrap.appendChild(kbd);
    }

    const repBtn = document.getElementById('btn-nav-reports');
    if (repBtn) {
      const sp = repBtn.querySelector('span:first-child');
      if (sp) sp.textContent = 'Inchiesta';
    }
  }

  function buildMobileBar() {
    if (document.getElementById('oss-mobile-bar')) return;
    const bar = document.createElement('nav');
    bar.id = 'oss-mobile-bar';
    bar.className = 'oss-mobile-bar';
    bar.setAttribute('aria-label', 'Navigazione mobile');
    bar.innerHTML = `
      <button type="button" class="oss-mb-btn" data-mb="home"><span class="mb-ico">${sketchIco('home', 18)}</span><span>Home</span></button>
      <button type="button" class="oss-mb-btn" data-mb="menu"><span class="mb-ico">${sketchIco('menu', 18)}</span><span>Menu</span></button>
      <button type="button" class="oss-mb-btn" data-mb="search"><span class="mb-ico">${sketchIco('search', 18)}</span><span>Cerca</span></button>
      <button type="button" class="oss-mb-btn" data-mb="alerts"><span class="mb-ico">${sketchIco('bell', 18)}</span><span>Alert</span><span class="oss-mb-dot" id="mb-alert-dot"></span></button>
      <button type="button" class="oss-mb-btn" data-mb="reports"><span class="mb-ico">${sketchIco('folder', 18)}</span><span>Inchiesta</span></button>
    `;
    document.body.appendChild(bar);
    bar.querySelectorAll('[data-mb]').forEach(b => {
      b.onclick = () => {
        const act = b.dataset.mb;
        if (act === 'home') navigateTo({ tab: 'home' });
        else if (act === 'menu') toggleSidebar();
        else if (act === 'search') {
          closeMobileSidebar();
          const gs = document.getElementById('global-search');
          if (gs) { gs.focus(); gs.scrollIntoView({ block: 'center' }); }
        } else if (act === 'alerts') {
          closeMobileSidebar();
          const ab = document.getElementById('btn-open-alerts');
          if (ab) ab.click();
        } else if (act === 'reports') {
          navigateTo({ tab: 'reports' });
        }
      };
    });
  }

  function renderHomeCommandCenter() {
    const sec = document.getElementById('tab-home');
    if (!sec) return;

    const alerts = (window.CHANGELOG_ALERTS_DATA && window.CHANGELOG_ALERTS_DATA.events) || [];
    const topAlerts = alerts.filter(e => e.sev === 'high' || e.sev === 'med').slice(0, 5);
    const ted = (window.TED_BANDI_APERTI_DATA && window.TED_BANDI_APERTI_DATA.tenders) || [];
    const tedMeta = (window.TED_BANDI_APERTI_DATA && window.TED_BANDI_APERTI_DATA.meta) || {};
    const topTed = ted.filter(t => (t.eur || 0) > 0).slice(0, 4);
    const osMeta = (window.OPENSANCTIONS_DATA && window.OPENSANCTIONS_DATA.meta) || {};
    const giurMeta = (window.GIURISPRUDENZA_DATA && window.GIURISPRUDENZA_DATA.meta) || {};

    sec.innerHTML = `
      <div class="oss-home-hero">
        <div class="oss-home-hero-top">
          <div class="oss-home-kicker">DATA-DESK INVESTIGATIVO OPEN-DATA · 30+ BANCHE DATI PUBBLICHE INCROCIATE</div>
          <button type="button" class="oss-fresh-pill" id="oss-home-fresh-btn" title="Apri la scheda di aggiornamento, copertura e licenze Open Data di tutte le fonti">
            <span class="oss-fresh-dot"></span>
            <span>Fonti verificate · Agg. ${esc((window.BUILD_META && window.BUILD_META.updatedAtIt) || 'recente')} · GDPR 0-CF16</span>
          </button>
        </div>
        <h2>Segui i soldi pubblici in Italia, ente per ente e impresa per impresa.</h2>
        <p>Bilanci comunali, Sanità &amp; ASL, 6 milioni di appalti ANAC, fondi UE, Leggi di Bilancio, donazioni ai partiti, sentenze TAR e sanzioni internazionali in un solo posto verificabile.</p>
        <div class="oss-home-search-row">
          <input id="oss-home-q" class="oss-home-search-input" type="text" placeholder="Cerca un Comune, un'Impresa (o P.IVA), una ASL, un CIG o un tema..." autocomplete="off" />
          <button type="button" id="oss-home-go" class="oss-home-search-btn">Cerca ovunque →</button>
        </div>
        <div class="oss-home-chips">
          <span>Prova con:</span>
          <button type="button" class="oss-try-chip" data-try="Roma">Roma</button>
          <button type="button" class="oss-try-chip" data-try="EY Advisory">EY Advisory (EDES)</button>
          <button type="button" class="oss-try-chip" data-try="ASL Roma 1">ASL Roma 1</button>
          <button type="button" class="oss-try-chip" data-try="Consip">Consip</button>
          <button type="button" class="oss-try-chip" data-try="interdittiva">Sentenze interdittiva</button>
        </div>
      </div>

      <div class="oss-home-sec-title">
        <h3>Cosa vuoi controllare oggi?</h3>
        <span>8 percorsi tematici · profondità massima 2 clic</span>
      </div>
      <div class="oss-paths-grid">
        <button type="button" class="oss-path-card" data-hp="mappa">
          <div class="oss-path-top"><span class="oss-path-ico">${sketchIco('map', 18)}</span><span class="oss-path-meta">7.896 Comuni</span></div>
          <div class="oss-path-title">Il mio Comune &amp; Bilanci Locali</div>
          <div class="oss-path-desc">Mappa Italia, debiti PCC fornitori, Gemelli Statistici, tasse IRPEF, rischio idrogeologico ISPRA IdroGEO (7.512 Comuni), Municipi e istanza FOIA pronta.</div>
        </button>
        <button type="button" class="oss-path-card" data-hp="albi">
          <div class="oss-path-top"><span class="oss-path-ico">${sketchIco('folder', 18)}</span><span class="oss-path-meta">7.896 Comuni · 8.570 Atti</span></div>
          <div class="oss-path-title">Albi Pretori &amp; Determine Comuni</div>
          <div class="oss-path-desc">Motore universale su 7.896 Comuni: siti IndicePA, 4.120 CMS AT, 252 AlboPOP RSS live, 6 ricerche mirate PDF (determine, delibere, varianti) e FOIA PEC 1-clic.</div>
        </button>
        <button type="button" class="oss-path-card" data-hp="anomalie">
          <div class="oss-path-top"><span class="oss-path-ico">${sketchIco('sparkle', 18)}</span><span class="oss-path-meta">1.323 Segnali · Grafo HD</span></div>
          <div class="oss-path-title">Top Anomalie &amp; Grafo Follow the Money</div>
          <div class="oss-path-desc">Incrocio automatico Entity Resolution su 45+ archivi: Triangolo Lobby × Fondi × Partiti (421 Hub con Grafo PNG/SVG), Sanzionati × ANAC, Neo-ETS e Comuni Multi-Rischio.</div>
        </button>
        <button type="button" class="oss-path-card" data-hp="sanita">
          <div class="oss-path-top"><span class="oss-path-ico">${sketchIco('health', 18)}</span><span class="oss-path-meta">21 Regioni · 204 ASL</span></div>
          <div class="oss-path-title">Sanità Regionale, LEA &amp; Ospedali</div>
          <div class="oss-path-desc">Punteggi NSG-LEA 2022–24, mobilità sanitaria (€ 5,15 Mld), medici gettonisti, privato accreditato, malasanità e debiti sanitari.</div>
        </button>
        <button type="button" class="oss-path-card" data-hp="appalti">
          <div class="oss-path-top"><span class="oss-path-ico">${sketchIco('contracts', 18)}</span><span class="oss-path-meta">6M CIG · 10 Anni</span></div>
          <div class="oss-path-title">Appalti, Imprese &amp; Forense</div>
          <div class="oss-path-desc">Radar ANAC su 29.071 enti PA, affidamenti diretti ripetuti, test di Benford, soglie, concorrenza OCSE, Partecipate e Concessioni.</div>
        </button>
        <button type="button" class="oss-path-card" data-hp="politica">
          <div class="oss-path-top"><span class="oss-path-ico">${sketchIco('scales', 18)}</span><span class="oss-path-meta">12 Manovre · 20 Regioni</span></div>
          <div class="oss-path-title">Politica, Mancette &amp; Partiti</div>
          <div class="oss-path-desc">12 Leggi di Bilancio 2016–27 (6 governi), 1.417 Tesoretto + 1.450 OdG storici, 20/20 Regioni (2017–26), 10,29M Aiuti RNA PG (10 anni), € 25,6 Mld FTS UE, 6.460 PerlaPA, RUNTS 175k e 5×1000 AF 2024.</div>
        </button>
        <button type="button" class="oss-path-card" data-hp="giustizia">
          <div class="oss-path-top"><span class="oss-path-ico">${sketchIco('courthouse', 18)}</span><span class="oss-path-meta">${(giurMeta.publicInterestTotal || giurMeta.publicInterest) ? (giurMeta.publicInterestTotal || giurMeta.publicInterest).toLocaleString('it-IT') + ' TAR/CdS' : 'TAR & AGCM'}</span></div>
          <div class="oss-path-title">Tribunali, Antitrust &amp; Sanzioni</div>
          <div class="oss-path-desc">46.289 sentenze 31/31 TAR/CdS (2017–26), 11.094 atti Corte dei Conti, 1.020 sanzioni AGCM (€ 6,75 Mld), 3.984 delibere/sanzioni ANAC, Mafia Art. 143 e liste EDES.</div>
        </button>
        <button type="button" class="oss-path-card" data-hp="archivi">
          <div class="oss-path-top"><span class="oss-path-ico">${sketchIco('search', 18)}</span><span class="oss-path-meta">6,7M+ atti</span></div>
          <div class="oss-path-title">Ricerca Integrale negli Archivi</div>
          <div class="oss-path-desc">Cerca per parola chiave, P.IVA o codice CIG dentro 6M appalti ANAC, 636k atti/concessioni PA, 113k atti Municipi e bandi aperti UE.</div>
        </button>
      </div>

      <div class="oss-home-sec-title">
        <h3>Radar della Settimana</h3>
        <span>Dati istituzionali live · <a href="alerts.xml" target="_blank" rel="noopener">Feed RSS 2.0 ↗</a></span>
      </div>
      <div class="oss-radar-grid">
        <div class="oss-radar-card">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
            <div>
              <strong style="font-size:14px; color:var(--ed-ink);">Segnalazioni &amp; Incroci Recenti (${alerts.length})</strong>
              <div style="font-size:11.5px; color:var(--ed-muted); margin-top:1px;">Ultimi provvedimenti da AGCM, TAR/CdS, EU EDES, Art. 143 Mafia, Aiuti RNA e Manovre.</div>
            </div>
            <button type="button" class="btn btn-outline btn-sm" id="home-open-alerts" style="white-space:nowrap;">Apri Centro Alert →</button>
          </div>
          <div class="oss-radar-list">
            ${topAlerts.map((e, i) => `
              <div class="oss-radar-item sev-${esc(e.sev || 'med')}" data-home-alert="${i}">
                <div>
                  <span class="oss-radar-tag">${esc(e.srcLabel || e.src || 'Alert')} · ${esc(e.dt || '')}</span>
                  <div class="oss-radar-title">${esc(e.title || '')}</div>
                  <div class="oss-radar-sub">${esc((e.sub || e.detail || '').slice(0, 115))}</div>
                </div>
                <span style="font-size:12px; color:var(--ed-accent); font-weight:700; white-space:nowrap;">Apri →</span>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="oss-radar-card">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
            <div>
              <strong style="font-size:14px; color:var(--ed-ink);">Bandi UE Aperti Oggi (${(tedMeta.totalOpenEu || 0).toLocaleString('it-IT')})</strong>
              <div style="font-size:11.5px; color:var(--ed-muted); margin-top:1px;">Gare pubbliche italiane sopra soglia europea ancora aperte (fonte TED UE).</div>
            </div>
            <button type="button" class="btn btn-outline btn-sm" id="home-open-ted" style="white-space:nowrap;">Vedi tutti →</button>
          </div>
          <div class="oss-radar-list">
            ${topTed.map(t => `
              <a href="${esc(t.url)}" target="_blank" rel="noopener" class="oss-radar-item" style="text-decoration:none;">
                <div>
                  <span class="oss-radar-tag">Scad. ${esc(t.deadDt || '—')} · ${esc(t.sec || 'UE')}</span>
                  <div class="oss-radar-title">${esc((t.buyer || '').slice(0, 62))}</div>
                  <div class="oss-radar-sub">${esc((t.title || '').slice(0, 92))}</div>
                </div>
                <div style="text-align:right; flex-shrink:0;">
                  <strong style="font-size:12px; color:#047857; white-space:nowrap; display:block;">${fmtEur(t.eur)}</strong>
                  <span style="font-size:9.5px; color:var(--ed-muted); white-space:nowrap;">Valore gara</span>
                </div>
              </a>
            `).join('')}
          </div>
          <div style="margin-top:12px; padding-top:10px; border-top:1px solid var(--ed-border); display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; font-size:12px;">
            <span><strong>OpenSanctions PG:</strong> ${(osMeta.crossMatchesCnt || 0)} incroci ANAC / EU EDES rilevati</span>
            <button type="button" class="btn btn-outline btn-sm" id="home-open-edes">Vedi match EDES →</button>
          </div>
        </div>
      </div>

      <div class="oss-trust-strip">
        <div class="oss-trust-metrics">
          <span><strong>242</strong> controlli contabili certificati (Lean 4)</span>
          <span><strong>0</strong> CF persone fisiche (GDPR)</span>
          <span><strong>9.237</strong> PEC IndicePA pronte per FOIA</span>
          <span><strong>45+</strong> banche dati ufficiali open-data</span>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn btn-outline btn-sm" id="home-go-tut">${sketchIco('play', 14)} Guarda i 9 Video Tutorial</button>
          <button type="button" class="btn btn-outline btn-sm" id="home-go-meth">Metodologia &amp; Fonti</button>
        </div>
      </div>
    `;

    // Bind Home interactions
    const homeFreshBtn = document.getElementById('oss-home-fresh-btn');
    if (homeFreshBtn) homeFreshBtn.onclick = () => openSourcesModal();
    const hq = document.getElementById('oss-home-q');
    const hgo = document.getElementById('oss-home-go');
    const runHomeSearch = (val) => {
      if (window.ALEPH_SEARCH && window.ALEPH_SEARCH.open) {
        window.ALEPH_SEARCH.open(val, 'aleph');
        return;
      }
      const gs = document.getElementById('global-search');
      if (!gs) return;
      gs.value = val;
      gs.focus();
      gs.dispatchEvent(new Event('input', { bubbles: true }));
    };
    if (hq) {
      hq.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && hq.value.trim()) runHomeSearch(hq.value.trim());
      });
    }
    if (hgo) {
      hgo.onclick = () => {
        const val = (hq && hq.value.trim()) || '';
        if (val) runHomeSearch(val);
        else { const gs = document.getElementById('global-search'); if (gs) gs.focus(); }
      };
    }
    sec.querySelectorAll('[data-try]').forEach(c => {
      c.onclick = () => runHomeSearch(c.dataset.try);
    });

    const pathMap = {
      mappa: { tab: 'overview' },
      albi: { tab: 'albi' },
      anomalie: { tab: 'anomalie' },
      sanita: { tab: 'appalti', sv: 'sanita' },
      appalti: { tab: 'appalti', sv: 'entities' },
      politica: { tab: 'appalti', sv: 'politica', ptab: 'allocs' },
      giustizia: { tab: 'appalti', sv: 'politica', ptab: 'giurisprudenza' },
      archivi: { tab: 'cerca' },
    };
    sec.querySelectorAll('[data-hp]').forEach(b => {
      b.onclick = () => navigateTo(pathMap[b.dataset.hp]);
    });
    const bAl = document.getElementById('home-open-alerts');
    if (bAl) bAl.onclick = () => { const x = document.getElementById('btn-open-alerts'); if (x) x.click(); };
    const bTed = document.getElementById('home-open-ted');
    if (bTed) bTed.onclick = () => navigateTo({ tab: 'appalti', sv: 'politica', ptab: 'tedsanctions', psec: 'tenders' });
    const bEdes = document.getElementById('home-open-edes');
    if (bEdes) bEdes.onclick = () => navigateTo({ tab: 'appalti', sv: 'politica', ptab: 'tedsanctions', psec: 'cross' });
    const bTut = document.getElementById('home-go-tut');
    if (bTut) bTut.onclick = () => navigateTo({ tab: 'tutorials' });
    const bMeth = document.getElementById('home-go-meth');
    if (bMeth) bMeth.onclick = () => navigateTo({ tab: 'dossiers' });

    sec.querySelectorAll('[data-home-alert]').forEach(el => {
      el.onclick = () => {
        const ev = topAlerts[Number(el.dataset.homeAlert)];
        if (!ev) return;
        if (ev.ptab) navigateTo({ tab: 'appalti', sv: 'politica', ptab: ev.ptab });
        else if (ev.cid && window.OSS_API) window.OSS_API.openDrawerById(ev.cid);
        else { const x = document.getElementById('btn-open-alerts'); if (x) x.click(); }
      };
    });
    homeRendered = true;
  }

  function consolidateAnacHeroChart() {
    const grid = document.getElementById('anac-viz-grid');
    if (!grid || grid.classList.contains('oss-hero-consolidated')) return;
    grid.classList.add('oss-hero-consolidated');
    const cards = Array.from(grid.querySelectorAll(':scope > .viz-card'));
    const bar = document.createElement('div');
    bar.className = 'oss-hero-bar';
    const collapsed = localStorage.getItem(LS_CHARTS_COLLAPSED) === '1';
    if (collapsed) grid.classList.add('oss-charts-collapsed');

    bar.innerHTML = `
      <div class="oss-hero-tabs">
        <button type="button" class="oss-hero-tab active" data-hc="0">Serie Storica 10a</button>
        <button type="button" class="oss-hero-tab" data-hc="1">Mappa 12 Settori</button>
        <button type="button" class="oss-hero-tab" data-hc="2">Top 10 Selezione</button>
      </div>
      <button type="button" class="oss-chart-collapse-btn" id="oss-anac-chart-toggle">
        ${collapsed ? '▸ Mostra grafico' : '▾ Riduci grafico'}
      </button>
    `;
    grid.insertBefore(bar, grid.firstChild);

    const applyActive = () => {
      cards.forEach((c, idx) => c.classList.toggle('oss-hero-active', idx === activeAnacHeroChart));
      bar.querySelectorAll('.oss-hero-tab').forEach(b => b.classList.toggle('active', Number(b.dataset.hc) === activeAnacHeroChart));
      setTimeout(() => window.dispatchEvent(new Event('resize')), 40);
    };
    applyActive();

    bar.querySelectorAll('.oss-hero-tab').forEach(b => {
      b.onclick = () => {
        activeAnacHeroChart = Number(b.dataset.hc);
        if (grid.classList.contains('oss-charts-collapsed')) {
          grid.classList.remove('oss-charts-collapsed');
          try { localStorage.setItem(LS_CHARTS_COLLAPSED, '0'); } catch (_) {}
          bar.querySelector('#oss-anac-chart-toggle').textContent = '▾ Riduci grafico';
        }
        applyActive();
      };
    });
    bar.querySelector('#oss-anac-chart-toggle').onclick = () => {
      const nowCol = !grid.classList.contains('oss-charts-collapsed');
      grid.classList.toggle('oss-charts-collapsed', nowCol);
      try { localStorage.setItem(LS_CHARTS_COLLAPSED, nowCol ? '1' : '0'); } catch (_) {}
      bar.querySelector('#oss-anac-chart-toggle').textContent = nowCol ? '▸ Mostra grafico' : '▾ Riduci grafico';
      if (!nowCol) setTimeout(() => window.dispatchEvent(new Event('resize')), 40);
    };
  }

  function enhanceOverviewChartsToggle() {
    const ovGrid = document.querySelector('#tab-overview .viz-grid-2');
    if (!ovGrid || document.getElementById('oss-ov-charts-bar')) return;
    const bar = document.createElement('div');
    bar.id = 'oss-ov-charts-bar';
    bar.className = 'oss-collapsible-charts-bar';
    const collapsed = localStorage.getItem(LS_CHARTS_COLLAPSED) === '1';
    if (collapsed) ovGrid.classList.add('oss-charts-hidden');
    bar.innerHTML = `
      <strong>Grafici Storici &amp; Debito Fornitori (2017–2026)</strong>
      <button type="button" class="oss-chart-collapse-btn" id="oss-ov-chart-toggle">
        ${collapsed ? '▸ Mostra grafici' : '▾ Riduci grafici'}
      </button>
    `;
    ovGrid.parentNode.insertBefore(bar, ovGrid);
    bar.querySelector('#oss-ov-chart-toggle').onclick = () => {
      const nowCol = !ovGrid.classList.contains('oss-charts-hidden');
      ovGrid.classList.toggle('oss-charts-hidden', nowCol);
      try { localStorage.setItem(LS_CHARTS_COLLAPSED, nowCol ? '1' : '0'); } catch (_) {}
      bar.querySelector('#oss-ov-chart-toggle').textContent = nowCol ? '▸ Mostra grafici' : '▾ Riduci grafici';
      if (!nowCol) setTimeout(() => window.dispatchEvent(new Event('resize')), 40);
    };
  }

  function enhanceCharts(rootEl) {
    const scope = rootEl || document.getElementById('tab-appalti');
    if (!scope) return;
    const collapsed = localStorage.getItem(LS_CHARTS_COLLAPSED) === '1';
    scope.querySelectorAll('.card canvas').forEach((cv, idx) => {
      if (cv.id === 'map-canvas' || cv.closest('#anac-viz-grid') || cv.dataset.ossColWired) return;
      const card = cv.closest('.card');
      const wrap = cv.parentElement;
      if (!card || !wrap) return;
      cv.dataset.ossColWired = '1';
      // Find title element (first direct div sibling before wrap)
      const prev = wrap.previousElementSibling;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'oss-chart-collapse-btn';
      btn.textContent = collapsed ? '▸ Mostra grafico' : '▾ Riduci grafico';
      if (collapsed) wrap.classList.add('oss-chart-body-hidden');
      btn.onclick = () => {
        const nowHide = !wrap.classList.contains('oss-chart-body-hidden');
        wrap.classList.toggle('oss-chart-body-hidden', nowHide);
        btn.textContent = nowHide ? '▸ Mostra grafico' : '▾ Riduci grafico';
        if (!nowHide) setTimeout(() => window.dispatchEvent(new Event('resize')), 40);
      };
      if (prev && prev.tagName === 'DIV' && !prev.querySelector('.oss-chart-collapse-btn')) {
        const vizAct = prev.querySelector('.viz-actions');
        if (vizAct) {
          vizAct.appendChild(btn);
        } else {
          prev.style.display = 'flex';
          prev.style.alignItems = 'center';
          prev.style.justifyContent = 'space-between';
          prev.style.gap = '8px';
          prev.appendChild(btn);
        }
      } else {
        const bar = document.createElement('div');
        bar.className = 'oss-inline-chart-bar';
        bar.innerHTML = `<span style="font-size:11.5px;font-weight:700;color:var(--ed-muted);">Grafico</span>`;
        bar.appendChild(btn);
        wrap.parentNode.insertBefore(bar, wrap);
      }
    });
  }

  function renderAppaltiContextHeader() {
    const sec = document.getElementById('tab-appalti');
    if (!sec || !window.OSS_API) return;
    const st = window.OSS_API.getState();
    const sv = st.anacSubView || 'entities';
    let meta = MODULE_META[sv] || MODULE_META.entities;
    let ptActive = '';
    if (sv === 'politica') {
      ptActive = (window.POLITICA_UI && window.POLITICA_UI.getActiveTab) ? window.POLITICA_UI.getActiveTab() : 'allocs';
      const pm = PTAB_META[ptActive];
      if (pm) meta = { ...meta, ...pm, scope: 'focused' };
    }
    sec.setAttribute('data-scope', meta.scope || 'anac');

    let hdr = document.getElementById('oss-appalti-mod-hdr');
    if (!hdr) {
      hdr = document.createElement('div');
      hdr.id = 'oss-appalti-mod-hdr';
      sec.insertBefore(hdr, sec.firstChild);
    }

    const grpPills = meta.grp ? GROUP_PILLS[meta.grp] : null;
    const ptabPills = meta.pgrp ? PTAB_CLUSTERS[meta.pgrp] : null;
    hdr.innerHTML = `
      <div class="oss-mod-header">
        <div>
          <h2>${esc(meta.title)} <span class="oss-mod-tag">${esc(meta.tag)}</span></h2>
          <p class="oss-mod-sub">${esc(meta.sub)}</p>
        </div>
        <div class="oss-mod-actions">
          <button type="button" class="btn btn-outline btn-sm" id="oss-mod-addrep">+ Aggiungi a Inchiesta</button>
        </div>
      </div>
      ${grpPills ? `
        <div class="oss-group-pills">
          ${grpPills.map(p => `<button type="button" class="oss-group-pill ${p.sv === sv ? 'active' : ''}" data-gsv="${p.sv}">${esc(p.label)}</button>`).join('')}
        </div>
      ` : ''}
      ${ptabPills ? `
        <div class="oss-group-pills">
          ${ptabPills.map(p => `<button type="button" class="oss-group-pill ${p.ptab === ptActive ? 'active' : ''}" data-gptab="${p.ptab}" data-gpsec="${p.psec || ''}">${esc(p.label)}</button>`).join('')}
        </div>
      ` : ''}
    `;

    hdr.querySelectorAll('[data-gsv]').forEach(b => {
      b.onclick = () => {
        window.OSS_API.setAnacSubView(b.dataset.gsv);
        window.OSS_API.switchTab('appalti');
      };
    });
    hdr.querySelectorAll('[data-gptab]').forEach(b => {
      b.onclick = () => {
        window.OSS_API.jumpToPolitica(b.dataset.gptab, '', b.dataset.gpsec || '');
      };
    });
    const addBtn = hdr.querySelector('#oss-mod-addrep');
    if (addBtn) {
      addBtn.onclick = () => {
        const orig = document.getElementById('btn-rep-anac');
        if (orig) orig.click();
      };
    }
    setTimeout(() => enhanceCharts(sec), 60);
  }

  function syncBadgeCounts() {
    const rep = document.getElementById('reports-nav-badge');
    const ws = document.getElementById('ws-tab-badge');
    const al = document.getElementById('alerts-nav-badge');
    const sbIn = document.getElementById('sb-inchiesta-cnt');
    const sbWs = document.getElementById('sb-ws-cnt');
    const mbAl = document.getElementById('mb-alert-dot');
    if (sbIn && rep) sbIn.textContent = rep.textContent || '0';
    if (sbWs && ws) sbWs.textContent = ws.textContent || '0';
    if (mbAl && al) {
      const shown = al.style.display !== 'none';
      const v = shown ? (Number(al.textContent) || 0) : 0;
      mbAl.textContent = v > 9 ? '9+' : String(v);
      mbAl.classList.toggle('has', v > 0);
    }
  }

  // ---- Phase 4A: Wide 4-Tab Editorial Entity Dossiers (~880px + Full-Screen) ----
  let curDrTab = 'sintesi';
  let drObserver = null;

  function classifyDrawerBlock(el, idx) {
    const txt = (el.textContent || '').toLowerCase();
    const hasRedRisk = /opensanctions|edes|art\.?\s*143|antitrust|agcm|interdittiva|sciogliment/.test(txt);
    if (idx <= 2 && !el.querySelector('canvas')) return 'sintesi';
    if (hasRedRisk && idx <= 4) return 'sintesi';
    if (/tar\/cds|giurisprudenza|lobby|donazion|partiti|legge di bilancio|manovra|5×1000|5x1000|partecipat|opencoesione|doppio flusso|pnrr|registro imprese|byok|concessioni|municipi|demanio|opensanctions|edes|agcm|antitrust|art\.?\s*143/.test(txt)) {
      return 'incroci';
    }
    if (/siope|pcc|bilanci|spesa|entrate|appalti|fornitori|contratti|cig|ritard|debit|serie storica|gemelli|irpef|ispra|sose|rifiuti|gettonist|lea|malasanit|anac/.test(txt) || el.querySelector('canvas')) {
      return 'finanza';
    }
    return idx <= 2 ? 'sintesi' : 'finanza';
  }

  function applyDrawerTabs() {
    const body = document.getElementById('dr-body');
    const bar = document.getElementById('oss-dr-tabs');
    if (!body || !bar) return;
    const kids = Array.from(body.children);
    if (kids.length < 3) {
      bar.style.display = 'none';
      kids.forEach(k => k.classList.remove('oss-dr-block-hidden'));
      return;
    }

    const buckets = { sintesi: [], finanza: [], incroci: [] };
    kids.forEach((k, idx) => {
      const cat = classifyDrawerBlock(k, idx);
      k.dataset.drCat = cat;
      buckets[cat].push(k);
    });

    // Always ensure sintesi has at least 1 block
    if (!buckets.sintesi.length && kids.length) {
      kids[0].dataset.drCat = 'sintesi';
      buckets.sintesi.push(kids[0]);
    }

    bar.style.display = 'flex';
    const defs = [
      { id: 'sintesi', lbl: 'Sintesi & Red Flag', cnt: buckets.sintesi.length },
      { id: 'finanza', lbl: 'Bilanci & Appalti', cnt: buckets.finanza.length },
      { id: 'incroci', lbl: 'Politica, Giustizia & Sanzioni', cnt: buckets.incroci.length },
      { id: 'tutto', lbl: 'Vista Completa', cnt: kids.length },
    ].filter(d => d.id === 'tutto' || d.cnt > 0);

    if (!defs.some(d => d.id === curDrTab)) curDrTab = 'sintesi';

    bar.innerHTML = defs.map(d => `
      <button type="button" class="oss-dr-tab ${curDrTab === d.id ? 'active' : ''}" data-drt="${d.id}">
        ${esc(d.lbl)}<span class="oss-dr-tab-cnt">(${d.cnt})</span>
      </button>
    `).join('');

    const showTab = (tid) => {
      curDrTab = tid;
      bar.querySelectorAll('.oss-dr-tab').forEach(b => b.classList.toggle('active', b.dataset.drt === tid));
      kids.forEach(k => {
        k.classList.toggle('oss-dr-block-hidden', tid !== 'tutto' && k.dataset.drCat !== tid);
      });
      setTimeout(() => window.dispatchEvent(new Event('resize')), 40);
    };
    showTab(curDrTab);

    bar.querySelectorAll('.oss-dr-tab').forEach(b => {
      b.onclick = () => showTab(b.dataset.drt);
    });
  }

  function updateDrawerKindKicker() {
    const kEl = document.getElementById('oss-dr-kicker');
    const metaEl = document.getElementById('dr-meta');
    const badgesEl = document.getElementById('dr-badges');
    if (!kEl || !metaEl) return;
    const m = (metaEl.textContent || '').toLowerCase();
    const b = (badgesEl && badgesEl.textContent || '').toLowerCase();
    if (m.includes('dossier unificato impresa') || m.includes('p.iva:')) {
      kEl.textContent = 'DOSSIER IMPRESA (SOLO PG) · CONTRATTI ANAC 10 ANNI + INCROCI POLITICA & SANZIONI';
    } else if (m.includes('siope sanità')) {
      kEl.textContent = 'SCHEDA AZIENDA SANITARIA / OSPEDALE · SIOPE SANITÀ 2017–25 & DEBITI PCC';
    } else if (m.includes('istat:') || m.includes('fascia')) {
      kEl.textContent = 'SCHEDA COMUNE · BILANCIO SIOPE 2017–26, DEBITI PCC, APPALTI & GIUSTIZIA';
    } else if (b.includes('rischio appalti:')) {
      kEl.textContent = 'SCHEDA APPALTI ENTE PA · GARE & FORNITORI ANAC (10 ANNI: 2017–2026)';
    } else {
      kEl.textContent = 'SCHEDA BILANCIO MACRO-ENTE · FLUSSO DI CASSA SIOPE 2025 (1 ANNO) & DEBITI PCC';
    }
  }

  function enhanceDrawer() {
    const drawer = document.querySelector('#drawer-backdrop .drawer');
    const head = drawer && drawer.querySelector('.drawer-head');
    const closeBtn = document.getElementById('dr-close');
    const body = document.getElementById('dr-body');
    if (!drawer || !head || !closeBtn || !body || document.getElementById('oss-dr-tabs')) return;

    // Insert explicit Dossier Type kicker right above #dr-title
    const drTitle = document.getElementById('dr-title');
    if (drTitle && !document.getElementById('oss-dr-kicker')) {
      const kicker = document.createElement('div');
      kicker.id = 'oss-dr-kicker';
      kicker.className = 'oss-dr-kicker';
      drTitle.parentNode.insertBefore(kicker, drTitle);
    }

    // Wrap close button + add Full-Screen toggle
    const btnWrap = document.createElement('div');
    btnWrap.className = 'drawer-head-btns';
    const fsBtn = document.createElement('button');
    fsBtn.type = 'button';
    fsBtn.id = 'oss-dr-fs-btn';
    fsBtn.className = 'drawer-fs-btn';
    fsBtn.title = 'Espandi o riduci il Dossier a tutto schermo';
    fsBtn.innerHTML = '⛶ Tutto schermo';
    fsBtn.onclick = () => {
      const full = !drawer.classList.contains('drawer-fullscreen');
      drawer.classList.toggle('drawer-fullscreen', full);
      fsBtn.innerHTML = full ? '◧ Riduci' : '⛶ Tutto schermo';
      setTimeout(() => window.dispatchEvent(new Event('resize')), 180);
    };
    closeBtn.parentNode.insertBefore(btnWrap, closeBtn);
    btnWrap.appendChild(fsBtn);
    btnWrap.appendChild(closeBtn);

    // Insert 4-tab bar directly above #dr-body
    const tabBar = document.createElement('div');
    tabBar.id = 'oss-dr-tabs';
    tabBar.className = 'oss-dr-tabs';
    tabBar.style.display = 'none';
    body.parentNode.insertBefore(tabBar, body);

    if (window.MutationObserver) {
      drObserver = new MutationObserver(() => {
        curDrTab = 'sintesi';
        updateDrawerKindKicker();
        applyDrawerTabs();
      });
      drObserver.observe(body, { childList: true });
    }
    if (body.children.length) {
      updateDrawerKindKicker();
      applyDrawerTabs();
    }
  }

  // ---- Phase 4B: Unified Hub "La Mia Inchiesta" (Report + Confronto + Alert/RSS) ----
  function renderInchiestaHubHeader() {
    const active = window.OSS_API ? window.OSS_API.getState().activeTab : '';
    if (active !== 'reports' && active !== 'workspace') return;
    const targetSec = document.getElementById('tab-' + active);
    if (!targetSec) return;
    let hdr = targetSec.querySelector('.oss-inchiesta-hub-hdr');
    if (!hdr) {
      hdr = document.createElement('div');
      hdr.className = 'oss-inchiesta-hub-hdr';
      targetSec.insertBefore(hdr, targetSec.firstChild);
    }
    const alCnt = (document.getElementById('alerts-nav-badge') || {}).textContent || '0';
    const wsCnt = (document.getElementById('ws-tab-badge') || {}).textContent || '0';
    hdr.innerHTML = `
      <div class="oss-group-pills" style="max-width:960px; margin:0 auto 10px; align-items:center;">
        <button type="button" class="oss-group-pill ${active === 'reports' ? 'active' : ''}" data-ihub="reports">Report Studio</button>
        <button type="button" class="oss-group-pill ${active === 'workspace' ? 'active' : ''}" data-ihub="workspace">Confronto Comuni (${esc(wsCnt)})</button>
        <button type="button" class="oss-group-pill" data-ihub="alerts">Centro Alert &amp; Digest (${esc(alCnt)}) ↗</button>
      </div>
    `;
    hdr.querySelectorAll('[data-ihub]').forEach(b => {
      b.onclick = () => {
        const dst = b.dataset.ihub;
        if (dst === 'alerts') {
          const ab = document.getElementById('btn-open-alerts');
          if (ab) ab.click();
        } else {
          navigateTo({ tab: dst });
        }
      };
    });
    const agBtn = hdr.querySelector('#oss-hub-open-agent');
    if (agBtn) agBtn.onclick = () => window.OSS_AGENT && window.OSS_AGENT.toggle(true);
  }

  function sync() {
    const cur = getActiveRouteKey();
    const bc = document.getElementById('oss-breadcrumb');
    if (bc) {
      bc.innerHTML = `<span class="bc-dom">${esc(cur.bcDom)}</span><span class="bc-sep">/</span><span class="bc-mod">${esc(cur.bcMod)}</span>`;
    }
    renderSidebarItems();
    renderAppaltiContextHeader();
    renderInchiestaHubHeader();
    if (window.OSS_API && window.OSS_API.getState().activeTab === 'home' && !homeRendered) {
      renderHomeCommandCenter();
    }
    // Sync mobile bottom bar active state
    document.querySelectorAll('#oss-mobile-bar .oss-mb-btn').forEach(b => {
      const m = b.dataset.mb;
      b.classList.toggle('active',
        (m === 'home' && cur.dom === 'home') ||
        (m === 'reports' && cur.item === 'inchiesta')
      );
    });
    syncBadgeCounts();
  }

  function enhanceCorePageHeaders() {
    const ov = document.getElementById('tab-overview');
    if (ov && !document.getElementById('oss-ov-hdr')) {
      const h = document.createElement('div');
      h.id = 'oss-ov-hdr';
      h.className = 'oss-mod-header';
      h.innerHTML = `
        <div>
          <h2>Mappa Italia — Bilanci Comunali <span class="oss-mod-tag">7.896 Comuni · SIOPE 2017–26 + PCC + Lean 4</span></h2>
          <p class="oss-mod-sub">Flussi di cassa annuali (Banca d'Italia SIOPE), ritardi di pagamento ai fornitori (MEF PCC) e 14 indicatori di rischio contabile. Clicca un Comune per la Scheda completa.</p>
        </div>`;
      ov.insertBefore(h, ov.firstChild);
    }
    const ex = document.getElementById('tab-explorer');
    if (ex && !document.getElementById('oss-ex-hdr')) {
      const h = document.createElement('div');
      h.id = 'oss-ex-hdr';
      h.className = 'oss-mod-header';
      h.innerHTML = `
        <div>
          <h2>Esploratore Comuni, Gemelli Statistici &amp; Servizi <span class="oss-mod-tag">7.896 Comuni · SIOPE · IRPEF · SOSE · ISPRA</span></h2>
          <p class="oss-mod-sub">Confronta bilanci comunali, comuni simili per fascia demografica (Z-score), ciclo elettorale, tasse locali IRPEF e qualità dei servizi pubblici.</p>
        </div>`;
      ex.insertBefore(h, ex.firstChild);
    }
  }

  // ---- Data Freshness, Official Sources & Legal/GDPR Transparency Modal ----
  function collectSourcesFreshness() {
    const bm = window.BUILD_META || {};
    const fmtD = (raw) => {
      if (!raw) return bm.updatedAtIt || 'Verificato';
      const s = String(raw).trim();
      const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
      if (iso) return `${iso[3]}/${iso[2]}/${iso[1]}`;
      return s.slice(0, 16);
    };
    const appM = (window.APP_DATA && window.APP_DATA.meta) || {};
    const anacM = (window.ANAC_RADAR && window.ANAC_RADAR.meta) || {};
    const sanM = (window.SANITA_LEA && window.SANITA_LEA.meta) || {};
    const tedM = (window.TED_BANDI_APERTI_DATA && window.TED_BANDI_APERTI_DATA.meta) || {};
    const giurM = (window.GIURISPRUDENZA_DATA && window.GIURISPRUDENZA_DATA.meta) || {};
    const munM = (window.MUNICIPI_DATA && window.MUNICIPI_DATA.meta) || {};
    const polM = (window.POLITICA_BILANCIO_DATA && window.POLITICA_BILANCIO_DATA.meta) || {};
    const donM = (window.DONAZIONI_PARTITI_DATA && window.DONAZIONI_PARTITI_DATA.meta) || {};
    const osM = (window.OPENSANCTIONS_DATA && window.OPENSANCTIONS_DATA.meta) || {};
    const agM = (window.AGCM_CDC_DATA && window.AGCM_CDC_DATA.meta) || {};
    const mafM = (window.MAFIA_TUEL_AMM_DATA && window.MAFIA_TUEL_AMM_DATA.meta) || {};
    const uniM = (window.UNIVERSITA_CONCORSI_DATA && window.UNIVERSITA_CONCORSI_DATA.meta) || {};
    const partM = (window.MEF_PARTECIPATE && window.MEF_PARTECIPATE.meta) || {};

    return [
      {
        name: 'Bilanci Comuni (SIOPE) & Debiti Fornitori (PCC)',
        period: '2017–2025 (9 esercizi chiusi)',
        scope: `${(appM.n_comuni || 7896).toLocaleString('it-IT')} Comuni · ${appM.n_lean_theorems || 242} controlli formali`,
        updated: fmtD(appM.generated_at),
        license: 'IODL 2.0 (Banca d\'Italia / MEF-RGS)',
        url: 'https://www.siope.it/',
      },
      {
        name: 'Appalti Pubblici (ANAC BDNCP)',
        period: anacM.years ? `${anacM.years[0]}–${anacM.years[anacM.years.length - 1]} (10 anni)` : '2017–2026',
        scope: '~6M CIG indicizzati · 29.071 enti PA · RF1–RF6',
        updated: fmtD(bm.updatedAtIso),
        license: 'CC BY 4.0 (ANAC)',
        url: 'https://dati.anticorruzione.it/opendata',
      },
      {
        name: 'Sanità Regionale (NSG-LEA) & Bilanci ASL',
        period: 'LEA 2022–2024 · SIOPE 2017–2025',
        scope: `${sanM.regionsCount || 21} Regioni/PA · ${sanM.entitiesCount || 204} ASL e Ospedali`,
        updated: fmtD(bm.updatedAtIso),
        license: 'Open Data Min. Salute / SIOPE / MEF',
        url: 'https://www.salute.gov.it/',
      },
      {
        name: 'Bandi Pubblici Aperti sopra Soglia UE (TED)',
        period: 'Gare attive oggi',
        scope: `${(tedM.totalOpenEu || 1770).toLocaleString('it-IT')} bandi italiani aperti`,
        updated: fmtD(tedM.generatedAt),
        license: 'Commissione Europea TED API v3',
        url: tedM.sourceUrl || 'https://ted.europa.eu/it/search/result?buyer-country=ITA',
      },
      {
        name: 'Giurisprudenza Amministrativa (TAR & Consiglio di Stato — Archivio Integrale 10 Anni)',
        period: '2017–2026 (10 anni completi)',
        scope: `${giurM.courtsCovered || 31}/31 Corti · ${(giurM.totalScanned || 511936).toLocaleString('it-IT')} scansionate → tutte le ${(giurM.publicInterestTotal || giurM.publicInterest || 46289).toLocaleString('it-IT')} sentenze ricercabili`,
        updated: fmtD(giurM.generatedAt),
        license: 'Open Data OpenGA (Giustizia Amministrativa)',
        url: giurM.sourceGaUrl || 'https://openga.giustizia-amministrativa.it/',
      },
      {
        name: 'Municipi, Quartieri & Atti Città Metropolitane',
        period: '2017–2026',
        scope: `${munM.citiesCount || 10} Città · ${munM.totalSubs || 81} Municipi · ${(munM.totalRecords || 113311).toLocaleString('it-IT')} atti`,
        updated: fmtD(munM.generated),
        license: 'ANAC CC BY 4.0 + Open Data Comunali',
        url: 'https://dati.anticorruzione.it/opendata',
      },
      {
        name: 'Leggi di Bilancio, Emendamenti & Finanziamenti Partiti',
        period: polM.yearsSpan || '2016–2027',
        scope: `${polM.lawsCount || 12} Manovre (${(polM.commasScanned || 11285).toLocaleString('it-IT')} commi su 6 Governi: Renzi→Meloni) · Donazioni L. 3/2019 (100% PG + aggregato anonimo PF)`,
        updated: fmtD(polM.generated || donM.generatedAt),
        license: 'Normattiva AKN / Camera / Senato / MEF 2×1000',
        url: 'https://www.normattiva.it/',
      },
      {
        name: 'Antitrust AGCM (2005–2026), Corte dei Conti & Delibere Vigilanza ANAC',
        period: 'AGCM 2005–2026 · CdC (20 Regioni) · ANAC 2016–2026',
        scope: `${(agM.totalCases || 1020).toLocaleString('it-IT')} sanzioni AGCM (€ 6,75 Mld) · ${(agM.cdcIndexedDocs || 11094).toLocaleString('it-IT')} atti Corte dei Conti (su 213.951) · ${((window.ANAC_DELIBERE_DATA && window.ANAC_DELIBERE_DATA.meta && window.ANAC_DELIBERE_DATA.meta.totalIndexed) || 3984).toLocaleString('it-IT')} delibere ANAC`,
        updated: fmtD(agM.generatedAt || bm.updatedAtIso),
        license: 'AGCM Open Data · Corte dei Conti · ANAC (GDPR 0-PF)',
        url: 'https://banchedati.corteconti.it/',
      },
      {
        name: 'Aiuti di Stato Individuali RNA (MiMIT · 10 Anni) & Consulenze Esterne PA (PerlaPA)',
        period: 'RNA 2017–2026 (113 mesi · incl. COVID) · PerlaPA 2014–2026 (Solo PG)',
        scope: `${((window.RNA_AIUTI_INDIV_DATA && window.RNA_AIUTI_INDIV_DATA.meta && window.RNA_AIUTI_INDIV_DATA.meta.pgGrantsRetained) || 10292818).toLocaleString('it-IT')} aiuti PG (€ 643,71 Mld · 1,68M PG · 611.625 per P.IVA) · ${((window.PERLAPA_CONSULENZE_DATA && window.PERLAPA_CONSULENZE_DATA.meta && window.PERLAPA_CONSULENZE_DATA.meta.totalContracts) || 6460).toLocaleString('it-IT')} consulenze PG PerlaPA (€ 75,17M)`,
        updated: fmtD((window.RNA_AIUTI_INDIV_DATA && window.RNA_AIUTI_INDIV_DATA.meta && window.RNA_AIUTI_INDIV_DATA.meta.generatedAt) || bm.updatedAtIso),
        license: 'MiMIT RNA Open Data XML · DFP PerlaPA Open API (Solo PG)',
        url: 'https://www.incentivitalia.gov.it/open-data/aiuti',
      },
      {
        name: 'Scioglimenti Mafia (Art. 143 TUEL) & Amministratori Regionali',
        period: '1991–2026',
        scope: `${mafM.totalDecrees143 || 379} decreti su ${mafM.uniqueComuni143 || 281} Comuni · DAIT ${mafM.daitUpdated || ''}`,
        updated: fmtD(mafM.generatedAt),
        license: 'Ministero dell\'Interno DAIT (IODL 2.0)',
        url: 'https://dait.interno.gov.it/',
      },
      {
        name: 'Società Partecipate PA (MEF TUSP — Archivio Integrale)',
        period: 'Censimento 2023',
        scope: `Tutte le ${(partM.totCompanies || 7979).toLocaleString('it-IT')} partecipate da ${(partM.totPAs || 8360).toLocaleString('it-IT')} PA ricercabili integralmente`,
        updated: fmtD(bm.updatedAtIso),
        license: 'MEF Dipartimento del Tesoro (IODL 2.0)',
        url: 'https://portaletesoro.mef.gov.it/',
      },
      {
        name: 'Sovvenzioni 20 Regioni (Art. 26–27 · 2017–2026) & Donazioni Partiti PG (Archivi Integrali)',
        period: '2017–2026 (20/20 Regioni) · 2021–2026 (Partiti)',
        scope: `Tutti i ${((window.MANCETTE_REGIONALI_DATA && window.MANCETTE_REGIONALI_DATA.meta && window.MANCETTE_REGIONALI_DATA.meta.pgGrantsRetained) || 93572).toLocaleString('it-IT')} atti PG regionali · tutti i ${(donM.pgUniqueDonors || 2748).toLocaleString('it-IT')} donatori PG L. 3/2019`,
        updated: fmtD(donM.generatedAt || bm.updatedAtIso),
        license: 'Open Data 20/20 Regioni & Parlamento Italiano (Solo PG)',
        url: 'https://parlamento18.camera.it/199',
      },
      {
        name: 'Concorsi Universitari (MUR) & Sentenze TAR Accademiche (10 Anni)',
        period: 'Bandi aperti oggi · Storico 2012–2026 · TAR 2017–2026',
        scope: `${(uniM.openBandiTot || 822).toLocaleString('it-IT')} bandi MUR · ${(uniM.histProfTot || 14124).toLocaleString('it-IT')} chiamate · ${(uniM.tarTot || 4501).toLocaleString('it-IT')} sentenze TAR (30,2% accolti)`,
        updated: fmtD(uniM.builtAt),
        license: 'MUR Bandi Open Data · OpenGA 10 anni · OpenAlex CC0',
        url: 'https://bandi.mur.gov.it/',
      },
      {
        name: 'Tesoretto Parlamentare & Fondo Mancette (OdG Camera 2027, Senato 2026 & DAIT)',
        period: 'Manovra 2027 (A.C. 3174) · L. 199/2025 c.772 · L. 207/2024 c.898',
        scope: `${((window.TESORETTO_ODG_DATA && window.TESORETTO_ODG_DATA.summary && window.TESORETTO_ODG_DATA.summary.total_rows) || 1328).toLocaleString('it-IT')} beneficiari (€ 290,31 M · 96,3% fondo c.772 su tutti i Ministeri · ${((window.TESORETTO_ODG_DATA && window.TESORETTO_ODG_DATA.summary && window.TESORETTO_ODG_DATA.summary.runts_neo_count) || 65)} Neo-ETS RUNTS)`,
        updated: fmtD((window.TESORETTO_ODG_DATA && window.TESORETTO_ODG_DATA.generated_at) || bm.updatedAtIso),
        license: 'Camera dei Deputati · Senato della Repubblica · DAIT Interno',
        url: 'https://documenti.camera.it/',
      },
      {
        name: 'RUNTS — Registro Unico Nazionale del Terzo Settore (Archivio Integrale)',
        period: 'Agg. 30/12/2026 (156.261 iscritti + 18.869 cancellati)',
        scope: 'Tutti i 175.130 enti del Terzo Settore (0 nomi rappresentanti, 0 CF16 GDPR) con data iscrizione, repertorio e sezione',
        updated: '30/12/2026',
        license: 'Ministero del Lavoro e delle Politiche Sociali — Open Data RUNTS',
        url: 'https://servizi.lavoro.gov.it/runts/it-it/Lista-enti',
      },
      {
        name: '5×1000 Nazionale — Archivio Integrale Agenzia delle Entrate (AF 2024 + 2023)',
        period: 'AF 2024 (agg. 15/10/2026) + confronto AF 2023',
        scope: `${((window.CINQUE_PER_MILLE_DATA && window.CINQUE_PER_MILLE_DATA.meta && window.CINQUE_PER_MILLE_DATA.meta.totalEntities) || 90630).toLocaleString('it-IT')} enti AF 2024 (€ 522,98 M · 92.294 totali 2023–24 con delta YoY)`,
        updated: fmtD((window.CINQUE_PER_MILLE_DATA && window.CINQUE_PER_MILLE_DATA.meta && window.CINQUE_PER_MILLE_DATA.meta.generatedAt) || bm.updatedAtIso),
        license: 'Agenzia delle Entrate Open Data (solo enti PG/ETS/PA)',
        url: 'https://www.agenziaentrate.gov.it/portale/elenco-complessivo-dei-beneficiari',
      },
      {
        name: 'Beni & Aziende Confiscate alle Mafie (ANBSC + Unioncamere)',
        period: 'Agg. 31/12/2026',
        scope: `${((window.BENI_CONFISCATI_DATA && window.BENI_CONFISCATI_DATA.meta && window.BENI_CONFISCATI_DATA.meta.totalAssets) || 49643).toLocaleString('it-IT')} beni (44.362 immobili + 5.281 aziende · 2.152 Comuni · 3.507 società PG · 242 anche Art.143)`,
        updated: fmtD((window.BENI_CONFISCATI_DATA && window.BENI_CONFISCATI_DATA.meta && window.BENI_CONFISCATI_DATA.meta.generatedAt) || bm.updatedAtIso),
        license: 'ANBSC Piattaforma Unica Destinazioni + Unioncamere IODL (0 PF)',
        url: 'https://benidestinati.anbsc.it/infoweb',
      },
      {
        name: 'Fondi UE Diretti Bruxelles — Financial Transparency System (FTS)',
        period: '2014–2025 (12 anni completi)',
        scope: `${((window.EU_FTS_DATA && window.EU_FTS_DATA.meta && window.EU_FTS_DATA.meta.totalGrantsIT) || 68101).toLocaleString('it-IT')} grant diretti UE in Italia (€ 25,57 Mld · 10.699 PG · Horizon, CEF, LIFE, Digital Europe)`,
        updated: fmtD((window.EU_FTS_DATA && window.EU_FTS_DATA.meta && window.EU_FTS_DATA.meta.generatedAt) || bm.updatedAtIso),
        license: 'Commissione Europea DG Budget — Open Data (solo PG)',
        url: 'https://ec.europa.eu/budget/financial-transparency-system/index.html',
      },
      {
        name: 'Rating di Legalità AGCM & Revoche / Sospensioni',
        period: `Agg. ${(window.RATING_LEGALITA_DATA && window.RATING_LEGALITA_DATA.meta && window.RATING_LEGALITA_DATA.meta.sourceUpdated) || '24/12/2026'}`,
        scope: `${((window.RATING_LEGALITA_DATA && window.RATING_LEGALITA_DATA.meta && window.RATING_LEGALITA_DATA.meta.totalPG) || 18264).toLocaleString('it-IT')} imprese PG con P.IVA (${((window.RATING_LEGALITA_DATA && window.RATING_LEGALITA_DATA.meta && window.RATING_LEGALITA_DATA.meta.revokedSuspendedCnt) || 39)} revocate/sospese/ridotte)`,
        updated: fmtD((window.RATING_LEGALITA_DATA && window.RATING_LEGALITA_DATA.meta && window.RATING_LEGALITA_DATA.meta.generatedAt) || bm.updatedAtIso),
        license: 'AGCM Elenco Ufficiale Pubblico (solo PG)',
        url: 'https://www.agcm.it/competenze/rating-di-legalita/elenco-rating',
      },
      {
        name: 'Concorsi Pubblici PA Nazionali — Portale inPA (DFP)',
        period: 'Bandi aperti oggi + 15.000 storici chiusi',
        scope: `${((window.INPA_CONCORSI_DATA && window.INPA_CONCORSI_DATA.meta && window.INPA_CONCORSI_DATA.meta.totalOpen) || 1909).toLocaleString('it-IT')} bandi aperti (${((window.INPA_CONCORSI_DATA && window.INPA_CONCORSI_DATA.meta && window.INPA_CONCORSI_DATA.meta.totalPosti) || 54100).toLocaleString('it-IT')} posti) + 15.000 concorsi chiusi (16.909 ricercabili)`,
        updated: fmtD((window.INPA_CONCORSI_DATA && window.INPA_CONCORSI_DATA.meta && window.INPA_CONCORSI_DATA.meta.generatedAt) || bm.updatedAtIso),
        license: 'Dipartimento Funzione Pubblica — inPA API pubblica (0 dati personali)',
        url: 'https://www.inpa.gov.it/bandi-e-avvisi/',
      },
      {
        name: 'Commissione Garanzia Rendiconti Partiti & Camera XIX',
        period: 'Relazioni 2013–2024 (agg. 28/04/2026) · XIX Leg.',
        scope: '79 partiti nel Registro Nazionale · 38 delibere · 19 relazioni rendiconti · 398 deputati / 14 gruppi Camera XIX',
        updated: fmtD((window.PARTITI_BILANCI_PARLAMENTO && window.PARTITI_BILANCI_PARLAMENTO.meta && window.PARTITI_BILANCI_PARLAMENTO.meta.generatedAt) || bm.updatedAtIso),
        license: 'Parlamento Italiano / Camera dei Deputati Open Data (D.L. 149/2013)',
        url: 'https://www.parlamento.it/1063',
      },
      {
        name: 'EU Transparency Register — Lobbying UE a Bruxelles',
        period: `Agg. ${(window.EU_LOBBY_DATA && window.EU_LOBBY_DATA.meta && window.EU_LOBBY_DATA.meta.exportDate) || '2026-12-31'}`,
        scope: `${((window.EU_LOBBY_DATA && window.EU_LOBBY_DATA.meta && window.EU_LOBBY_DATA.meta.italyCount) || 1201).toLocaleString('it-IT')} organizzazioni italiane PG (su 18.293 UE) · € 83,12M spesa/anno · 464 pass PE · 199 UE FTS · 53 Lobby Camera · 33 ANAC`,
        updated: fmtD((window.EU_LOBBY_DATA && window.EU_LOBBY_DATA.meta && window.EU_LOBBY_DATA.meta.generatedAt) || bm.updatedAtIso),
        license: 'Commissione & Parlamento Europeo — Open Data XML (solo PG)',
        url: 'https://transparency-register.europa.eu/index_it',
      },
      {
        name: 'Banca d\'Italia — Provvedimenti Sanzionatori Vigilanza & Antiriciclaggio (AML)',
        period: '2022–2026 (finestra legale 5 anni · solo Enti/PG)',
        scope: `${((window.BANCADITALIA_DATA && window.BANCADITALIA_DATA.meta && window.BANCADITALIA_DATA.meta.totalPG) || 153).toLocaleString('it-IT')} provvedimenti contro 110 banche/SGR/SIM/IP/Confidi (40 AML + 113 Vigilanza · esclusi esponenti PF)`,
        updated: fmtD((window.BANCADITALIA_DATA && window.BANCADITALIA_DATA.meta && window.BANCADITALIA_DATA.meta.generatedAt) || bm.updatedAtIso),
        license: 'Banca d\'Italia Vigilanza Bancaria e Finanziaria (Art. 145 TUB / D.Lgs. 231/2007)',
        url: 'https://www.bancaditalia.it/compiti/vigilanza/provvedimenti-sanzionatori/index.html',
      },
    ];
  }

  function openSourcesModal() {
    let bd = document.getElementById('oss-sources-modal-bd');
    if (!bd) {
      bd = document.createElement('div');
      bd.id = 'oss-sources-modal-bd';
      bd.className = 'oss-sources-modal-bd';
      document.body.appendChild(bd);
    }
    const rows = collectSourcesFreshness();
    const buildIt = (window.BUILD_META && window.BUILD_META.updatedAtIt) || 'verificato';
    bd.innerHTML = `
      <div class="oss-sources-modal" role="dialog" aria-modal="true" aria-label="Stato aggiornamento fonti e conformità GDPR">
        <div class="oss-src-head">
          <div>
            <div class="oss-home-kicker" style="margin-bottom:3px;">TRACCIABILITÀ FONTI · LICENZE OPEN DATA · COMPLIANCE REDAZIONALE</div>
            <h3 style="margin:0; font-size:18px; color:var(--ed-ink);">Stato Aggiornamento Banche Dati &amp; Garanzie GDPR</h3>
          </div>
          <button type="button" class="drawer-close" id="oss-src-close" title="Chiudi (Esc)" style="width:30px;height:30px;font-size:17px;">&times;</button>
        </div>
        <div class="oss-src-badges">
          <span class="oss-src-ok-pill">✓ Build verificata: ${esc(buildIt)}</span>
          <span class="oss-src-ok-pill">✓ GDPR 0-PF / 0-CF16 (0 codici fiscali privati)</span>
          <span class="oss-src-ok-pill">✓ 100% Open Data Istituzionali</span>
        </div>
        <div class="oss-src-tbl-wrap">
          <table class="oss-src-tbl">
            <thead>
              <tr>
                <th>Banca Dati Ufficiale</th>
                <th>Periodo</th>
                <th>Copertura Reale</th>
                <th>Ultimo Agg.</th>
                <th>Licenza / Portale</th>
              </tr>
            </thead>
            <tbody>
              ${rows.map(r => `
                <tr>
                  <td><strong>${esc(r.name)}</strong></td>
                  <td>${esc(r.period)}</td>
                  <td>${esc(r.scope)}</td>
                  <td><span class="oss-src-date">${esc(r.updated)}</span></td>
                  <td><a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.license)} ↗</a></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        <div class="oss-src-legal">
          <strong>Nota redazionale &amp; verifica atti:</strong> tutti gli indicatori di rischio (RF1–RF6, punteggi di gravità, incroci multi-archivio) hanno natura <em>statistica e descrittiva</em> su dati pubblici ufficiali e non costituiscono accertamenti di illeciti. Prima della pubblicazione giornalistica, verificare sempre gli atti originali tramite i codici CIG, CF/P.IVA, commi di legge e link ufficiali inclusi in ogni scheda e nei report Word/PDF esportati.
        </div>
      </div>`;
    bd.style.display = 'flex';
    const close = () => { bd.style.display = 'none'; };
    bd.querySelector('#oss-src-close').onclick = close;
    bd.onclick = (e) => { if (e.target === bd) close(); };
  }

  function init() {
    document.body.classList.add('oss-v2-shell');
    if (!isMobile() && localStorage.getItem(LS_SB_COLLAPSED) === '1') {
      document.body.classList.add('oss-sb-collapsed');
    }
    enhanceTopbar();
    buildSidebar();
    buildMobileBar();
    enhanceCorePageHeaders();
    consolidateAnacHeroChart();
    enhanceOverviewChartsToggle();
    enhanceDrawer();
    renderHomeCommandCenter();

    // Global Ctrl+K / Cmd+K shortcut
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const gs = document.getElementById('global-search');
        if (gs) { gs.focus(); gs.select(); }
      } else if (e.key === 'Escape') {
        closeMobileSidebar();
        const sm = document.getElementById('oss-sources-modal-bd');
        if (sm && sm.style.display === 'flex') sm.style.display = 'none';
      }
    });

    // Observe alert/report badge updates so sidebar & mobile bar stay in sync
    ['alerts-nav-badge', 'reports-nav-badge', 'ws-tab-badge'].forEach(id => {
      const el = document.getElementById(id);
      if (el && window.MutationObserver) {
        new MutationObserver(syncBadgeCounts).observe(el, { childList: true, characterData: true, subtree: true });
      }
    });

    sync();
  }

  window.OSS_SHELL = { init, sync, navigateTo, toggleSidebar, setSidebarCollapsed, renderHomeCommandCenter, enhanceCharts, openSourcesModal, collectSourcesFreshness };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
