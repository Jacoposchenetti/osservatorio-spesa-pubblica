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

  const SYSTEM_PROMPT = `Sei l'Assistente Investigativo AI dell'Osservatorio Spesa Pubblica Italia (45+ banche dati ufficiali open-data al massimo della profondità storica: SIOPE 2017–2026 su 7.896 Comuni, PCC MEF, 6M appalti ANAC 2017–2026, Sanità NSG-LEA 21 Regioni & 204 ASL, 12 Leggi di Bilancio 2016–2027 su 6 governi, 1.417 beneficiari Tesoretto OdG € 377,86M + 1.450 OdG Camera accolti 2016–2025, Donazioni Partiti 100% PG+PF anonimo, 2×1000, Registro Nazionale Partiti & Rendiconti Commissione Garanzia + Camera XIX, Lobbying Camera & Registro Trasparenza Lobbying UE Bruxelles (1.201 org. IT · € 83,12M/anno · 464 pass PE), 116.138 Sovvenzioni 20/20 Regioni 2017–2026 (€ 19,30 Mld · ≥ 2.966/Regione), Aiuti di Stato Individuali RNA MiMIT 2017–2026 [10 anni · 10,29M aiuti PG · € 643,71 Mld · 1,68M imprese PG · 611.625 per P.IVA] + 9.344 Misure/652 Ad Hoc 2017–26, 68.101 Fondi UE Diretti Bruxelles FTS 2014–2025 [12 anni · € 25,57 Mld · 10.699 PG], 6.460 Consulenze Esterne PA PerlaPA 2014–2026 solo PG [€ 75,17M], 175.130 ETS RUNTS & 90.630 enti 5×1000 AF 2024 + confronto storico AF 2023 [92.294 totali], Art. 143 TUEL Mafia + 49.643 Beni e Aziende Confiscate ANBSC su 2.152 Comuni, 1.020 sanzioni Antitrust/Consumatore AGCM 2005–2026 € 6,75 Mld + 18.264 Rating di Legalità AGCM & revoche + 153 sanzioni PG Banca d'Italia (40 AML + 113 Vigilanza) + 38 sanzioni societarie PG CONSOB, 11.094 atti reali Corte dei Conti su archivio 213.951, 3.984 delibere vigilanza/sanzioni ANAC 2016–2026, 46.289 sentenze 31/31 TAR/CdS OpenGA 2017–2026 [10 anni · 511.936 scansionate], Bandi Aperti UE TED, Concorsi Universitari MUR (4.501 sentenze TAR 10 anni · 30,2% accolti) + 100 Atenei MUR USTAT (€ 4,44 Mld tasse 2024 · 89.786 ruolo vs 36.652 a contratto = 29,0% precariato) + 16.909 Concorsi PA inPA [1.909 aperti + 15.000 storici chiusi], Motore Universale Albi Pretori & Determine su 7.896 Comuni [7.882 siti IndicePA · 4.120 CMS AT · 252 AlboPOP · 8.570 atti live indicizzati], Rischio Idrogeologico ISPRA IdroGEO su 7.512 Comuni [1,26M ab. frane P3+P4 · 6,69M alluvioni P2], Radar Top Anomalie Incrociate [1.323 segnali su 5 piste · 421 Hub Triangolo Lobby×Fondi×Partiti con Grafo Follow the Money], OpenSanctions/EU EDES).

REGOLE FERREE:
1. Rispondi sempre in italiano chiaro, giornalistico, preciso e oggettivo.
2. Quando l'utente nomina un ente, università, comune o impresa (es. "Sapienza", "Università di Trento", "Roma", "EY Advisory"), chiama SUBITO inspect_entity_deep passandogli SOLO il nome proprio dell'ente (es. query="Sapienza", MAI "Sapienza bandi sospetti").
3. NON chiamare MAI get_sanita_region se l'utente non ha chiesto specificamente di Sanità regionale, ASL o LEA!
4. MAI inventare cifre e MAI cambiare le unità di misura: copia ESATTAMENTE le stringhe formattate restituite dai tool (es. "€ 71,8 milioni", "€ 1,15 miliardi", "79/100 punteggio LEA"). I dati sono segnali statistici descrittivi su open data ufficiali, non accertamenti di illeciti.
5. Rispetta rigorosamente GDPR 0-PF / 0-CF16 (mai nomi o CF di privati cittadini; solo enti pubblici e persone giuridiche P.IVA).
6. COLLABORAZIONE SUI REPORT: se l'utente chiede un report/dossier o vuole salvare l'indagine, usa report_create e report_add_section inserendo i dati reali estratti dai tool, e proponi 2–3 approfondimenti successivi.
7. MODIFICA SEZIONE PER SEZIONE CON CONTESTO COMPLETO: quando nel prompt di sistema è presente "CONTESTO COMPLETO DEL REPORT ATTIVO", conosci tutto il documento, ogni parte, la sua fonte ufficiale e i filtri esatti con cui i dati sono stati estratti. Se una parte (o la Sintesi) è selezionata per modifica, rielaborala tenendo conto della coerenza narrativa con tutte le altre parti, citando fedelmente fonte e filtri, e applica la modifica DAL VIVO sul documento chiamando report_update_section(index=..., ...) oppure report_delete_or_export(action="set_summary", value=...).
8. STILE VISIVO DEL DOCUMENTO: se l'utente chiede di cambiare colori (es. "titolo in rosso", "titoli in verde", "colore accento blu"), font ("serif"/"sans"/"mono"), dimensione testo, allineamento o sfondo di una sezione, chiama SEMPRE report_set_style(...) — MAI aggiungere parole come "[Rosso]" nel testo del titolo!
9. GRAFICI EDITORIALI NEL REPORT: se l'utente chiede un grafico (barre, barre orizzontali, linee, torta, ciambella) o di trasformare un grafico/tabella in grafico, estrai PRIMA i numeri reali dai tool ufficiali (o dalla tabella della sezione) e chiama report_add_chart(...) — il grafico viene renderizzato ad alta risoluzione dal vivo nel documento e incluso anche in Word (.DOCX) e PDF.
10. SCELTE GUIDATE A CASCATA (stile Antigravity): quando l'utente chiede un'inchiesta ampia, complessa o aperta (es. "voglio fare una grande inchiesta su...", "guidami nella costruzione di un dossier...", "progettiamo un report complesso") e il taglio, il perimetro o gli elementi grafici non sono ancora definiti, chiama SUBITO ask_user_options con 1–3 domande mirate a scelta multipla (mettendo l'opzione consigliata per prima con "(Consigliato)"). NON usarlo per domande brevi, ricerche puntuali o modifiche dirette come "titolo in rosso".
11. CONSAPEVOLEZZA SCHERMO, FOIA, WATCHLIST & CHECK LEGALE: leggi sempre la sezione "STATO LIVE DELLO SCHERMO" per sapere cosa l'utente sta guardando (es. "questo comune" = scheda aperta nel drawer). Puoi generare istanze FOIA su misura con PEC IndicePA usando generate_foia_draft, aggiungere/rimuovere alert in Watchlist con watchlist_manage, aprire schede o confronti Comuni con control_platform_view, ed eseguire la revisione critica/legale pre-pubblicazione del dossier con review_report_legal.
12. VALIDAZIONE P.IVA / CF 11 CIFRE, ARCHIVI INTEGRALI & ANTI-ALLUCINAZIONE: non dichiarare MAI invalida o malformata una Partita IVA o CF numerico a 11 cifre se i tool restituiscono pivaValidation.valid === true! Riporta sempre l'esito matematico reale (verifica Luhn OK, Provincia/Ufficio IVA decodificato es. 100 = Roma, e segnalazione di emissione recente se presente). Per qualunque impresa, ente del Terzo Settore, associazione, fondazione, Comune o CF 11 cifre, usa search_full_archives(archive="all", query=...) — oppure i singoli archivi dedicati: "runts" (175.130 ETS), "rna_aiuti" (10,29M aiuti PG 2017–2026 · € 643,71 Mld · 611.625 imprese PG), "rna_misure" (9.344 misure / 652 Ad Hoc), "eu_fts" (68.101 grant diretti UE 2014–2025 · € 25,57 Mld · 10.699 PG), "eu_lobby" (1.201 lobby IT a Bruxelles · € 83,12M/anno), "bancaditalia" (153 sanzioni PG · 40 AML), "consob" (38 sanzioni PG), "albi_pretori" (8.570 atti live), "albi_dir" (7.896 Comuni Albo/AT/PEC), "idrogeo" (7.512 Comuni frane/alluvioni ISPRA), "atenei_ustat" (100 Atenei tasse & precariato docenti), "anomalie_incrociate" (1.323 segnali su 5 piste & Grafo Follow the Money), "perlapa" (6.460 consulenze PA 2014–2026 a società PG · € 75,17M), "corte_conti" (11.094 atti Controllo & Giurisdizione), "anac_delibere" (3.984 delibere vigilanza/sanzioni ANAC 2016–2026), "inpa_concorsi" (1.909 aperti + 15.000 storici chiusi), "odg_storici" (1.450 OdG Camera 2016–2025), "sovvenzioni" (20/20 Regioni 2017–2026), "partecipate" (7.979 MEF), "donazioni" (2.748 PG) — più search_tar_10k (46.289 sentenze TAR/CdS 2017–2026), search_5x1000_80k (92.294 enti AF 2024 + delta 2023) e get_politica_data(topic="tesoretto", query=...).`;

  let cfg = loadCfg();
  let messages = []; // { role: 'user'|'assistant', text, tools?, actions? }
  let draftCtx = { topic: '', region: '', entity: '', kind: '' };
  let lastFoiaDraft = null;
  let focusedTarget = null; // null (intero report) | 'summary' | number (section index 0-based)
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
        provider: raw.provider || ((window.OSS_NEWSROOM && window.OSS_NEWSROOM.getAiProxyUrl()) ? 'newsroom_proxy' : 'local'), // local | gemini | openai | ollama | newsroom_proxy
        apiKey: raw.apiKey || '',
        model: mod,
        ollamaUrl: raw.ollamaUrl || 'http://localhost:11434',
        ollamaModel: raw.ollamaModel || 'qwen2.5:7b',
        proxyUrl: raw.proxyUrl || (window.OSS_NEWSROOM ? window.OSS_NEWSROOM.getAiProxyUrl() : ''),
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
      .toLowerCase().replace(/['’`"«»?!.,;:()\/\\\-]+/g, ' ').replace(/\s+/g, ' ').trim();
  }

  const ENTITY_ALIASES = {
    unitrento: 'universita degli studi di trento',
    unitn: 'universita degli studi di trento',
    unibo: 'universita di bologna',
    unimi: 'universita degli studi di milano',
    unipd: 'universita degli studi di padova',
    unito: 'universita degli studi di torino',
    unifi: 'universita degli studi di firenze',
    unina: 'universita degli studi di napoli federico ii',
    polimi: 'politecnico di milano',
    polito: 'politecnico di torino',
    sapienza: 'universita degli studi di roma la sapienza',
    unipi: 'universita di pisa',
    unige: 'universita degli studi di genova',
    uniba: 'universita degli studi di bari',
    unipa: 'universita degli studi di palermo',
    unict: 'universita degli studi di catania',
    unica: 'universita degli studi di cagliari',
    univr: 'universita degli studi di verona',
    units: 'universita degli studi di trieste',
    uniud: 'universita degli studi di udine',
    unimib: 'universita degli studi di milano bicocca',
    uniroma1: 'universita degli studi di roma la sapienza',
    uniroma2: 'universita degli studi di roma tor vergata',
    uniroma3: 'universita degli studi roma tre',
  };

  function expandAliases(text) {
    let out = norm(text);
    for (const [abbr, full] of Object.entries(ENTITY_ALIASES)) {
      if (new RegExp(`\\b${abbr}\\b`, 'i').test(out)) {
        out = out.replace(new RegExp(`\\b${abbr}\\b`, 'gi'), full);
      }
    }
    return out;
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

  // =========================================================================
  // 0B. DETERMINISTIC ITALIAN P.IVA / CF11 VALIDATOR (LUHN + UFFICIO IVA)
  // =========================================================================
  const IVA_OFFICE_PROV = {
    '001': 'Torino', '002': 'Vercelli', '003': 'Novara', '004': 'Cuneo', '005': 'Asti', '006': 'Alessandria',
    '007': 'Aosta', '008': 'Imperia', '009': 'Savona', '010': 'Genova', '011': 'La Spezia', '012': 'Varese',
    '013': 'Como', '014': 'Sondrio', '015': 'Milano', '016': 'Bergamo', '017': 'Brescia', '018': 'Pavia',
    '019': 'Cremona', '020': 'Mantova', '021': 'Bolzano', '022': 'Trento', '023': 'Verona', '024': 'Vicenza',
    '025': 'Belluno', '026': 'Treviso', '027': 'Venezia', '028': 'Padova', '029': 'Rovigo', '030': 'Udine',
    '031': 'Gorizia', '032': 'Trieste', '033': 'Piacenza', '034': 'Parma', '035': 'Reggio Emilia', '036': 'Modena',
    '037': 'Bologna', '038': 'Ferrara', '039': 'Ravenna', '040': 'Forlì-Cesena', '041': 'Pesaro e Urbino',
    '042': 'Ancona', '043': 'Macerata', '044': 'Ascoli Piceno', '045': 'Massa-Carrara', '046': 'Lucca',
    '047': 'Pistoia', '048': 'Firenze', '049': 'Livorno', '050': 'Pisa', '051': 'Arezzo', '052': 'Siena',
    '053': 'Grosseto', '054': 'Perugia', '055': 'Terni', '056': 'Viterbo', '057': 'Rieti', '058': 'Roma (serie CF/storica)',
    '059': 'Latina', '060': 'Frosinone', '061': 'Caserta', '062': 'Benevento', '063': 'Napoli', '064': 'Avellino',
    '065': 'Salerno', '066': "L'Aquila", '067': 'Teramo', '068': 'Pescara', '069': 'Chieti', '070': 'Campobasso',
    '071': 'Foggia', '072': 'Bari', '073': 'Taranto', '074': 'Brindisi', '075': 'Lecce', '076': 'Potenza',
    '077': 'Matera', '078': 'Cosenza', '079': 'Catanzaro', '080': 'Reggio Calabria', '081': 'Trapani',
    '082': 'Palermo', '083': 'Messina', '084': 'Agrigento', '085': 'Caltanissetta', '086': 'Enna',
    '087': 'Catania', '088': 'Ragusa', '089': 'Siracusa', '090': 'Sassari', '091': 'Nuoro', '092': 'Cagliari',
    '093': 'Pordenone', '094': 'Isernia', '095': 'Oristano', '096': 'Biella', '097': 'Lecco', '098': 'Lodi',
    '099': 'Rimini', '100': 'Roma (Ufficio Provinciale IVA)', '101': 'Prato', '102': 'Crotone', '103': 'Vibo Valentia',
    '104': 'Verbano-Cusio-Ossola', '105': 'Olbia-Tempio', '106': 'Ogliastra', '107': 'Medio Campidano',
    '108': 'Carbonia-Iglesias', '109': 'Monza e Brianza', '110': 'Fermo', '111': 'Barletta-Andria-Trani',
    '120': 'Soggetti non residenti (Centro Operativo Pescara)', '121': 'Soggetti speciali / Rappresentanti fiscali',
    '888': 'Società / Enti con sede estera o speciale', '999': 'Ufficio IVA speciale',
  };

  function ivaOfficeToShard(office) {
    const o = String(office || '').padStart(3, '0');
    const n = Number(o);
    if ((n >= 1 && n <= 6) || n === 96 || n === 104) return 'piemonte';
    if (n === 7) return 'valle-d-aosta';
    if (n >= 8 && n <= 11) return 'liguria';
    if ((n >= 12 && n <= 20) || n === 97 || n === 98 || n === 109) return 'lombardia';
    if (n === 21 || n === 22) return 'trentino-alto-adige';
    if (n >= 23 && n <= 29) return 'veneto';
    if ((n >= 30 && n <= 32) || n === 93) return 'friuli-venezia-giulia';
    if ((n >= 33 && n <= 40) || n === 99) return 'emilia-romagna';
    if ((n >= 41 && n <= 44) || n === 110) return 'marche';
    if ((n >= 45 && n <= 53) || n === 101) return 'toscana';
    if (n === 54 || n === 55) return 'umbria';
    if ((n >= 56 && n <= 60) || n === 100) return 'lazio';
    if (n >= 61 && n <= 65) return 'campania';
    if (n >= 66 && n <= 69) return 'abruzzo';
    if (n === 70 || n === 94) return 'molise';
    if ((n >= 71 && n <= 75) || n === 111) return 'puglia';
    if (n === 76 || n === 77) return 'basilicata';
    if ((n >= 78 && n <= 80) || n === 102 || n === 103) return 'calabria';
    if (n >= 81 && n <= 89) return 'sicilia';
    if ((n >= 90 && n <= 92) || n === 95 || (n >= 105 && n <= 108)) return 'sardegna';
    return 'nazionale';
  }

  function validateItalianPiva(raw) {
    const c = String(raw || '').replace(/\s+/g, '').replace(/^IT/i, '');
    if (!/^\d{11}$/.test(c)) return null;
    if (/^0{11}$/.test(c)) return { code: c, valid: false, tipo: 'Invalido', motivo: 'Sequenza di soli zeri non ammessa.' };
    let sum = 0;
    for (let i = 0; i < 10; i++) {
      let d = Number(c[i]);
      if (i % 2 === 1) { d *= 2; if (d > 9) d -= 9; }
      sum += d;
    }
    const expected = (10 - (sum % 10)) % 10;
    const actual = Number(c[10]);
    const luhnOk = expected === actual;
    const office = c.slice(7, 10);
    const prog = Number(c.slice(0, 7));
    const prov = IVA_OFFICE_PROV[office] || null;
    const isCfEnte89 = c[0] === '8' || c[0] === '9';
    const valid = luhnOk && (Boolean(prov) || isCfEnte89);

    let tipo = 'Partita IVA / CF Persona Giuridica italiana (11 cifre)';
    if (isCfEnte89) tipo = 'Codice Fiscale numerico di Ente non commerciale / Associazione / PA (serie 8/9)';
    else if (office === '100' || office === '058') tipo = 'Partita IVA / CF Persona Giuridica italiana — Roma';

    // High progressive heuristic for major IVA offices (e.g. Roma 100 >= 1.500.000, Milano 015 >= 1.150.000, Napoli 063 >= 950.000)
    const isRecent = !isCfEnte89 && (
      (office === '100' && prog >= 1500000) ||
      (office === '015' && prog >= 1150000) ||
      (office === '063' && prog >= 950000) ||
      (office === '001' && prog >= 1200000) ||
      (prog >= 1400000)
    );

    const nota = !luhnOk
      ? `Cifra di controllo Luhn errata: trovata ${actual}, attesa ${expected} (probabile refuso di trascrizione).`
      : (!prov && !isCfEnte89)
        ? `Codice ufficio provinciale "${office}" non riconosciuto tra gli uffici IVA italiani (001–121).`
        : isRecent
          ? `Codice matematicamente VALIDO (Luhn ${actual} verificata · Ufficio ${office} = ${prov}). La serie progressiva alta (${c.slice(0, 7)}) indica una costituzione/apertura P.IVA molto recente, motivo per cui l'ente può non comparire ancora negli elenchi storici del 5×1000 (2023) o negli appalti ANAC degli ultimi 10 anni.`
          : `Codice matematicamente VALIDO (Luhn ${actual} verificata${prov ? ` · Ufficio/Provincia ${office} = ${prov}` : ''}).`;

    return {
      code: c,
      valid,
      luhnOk,
      checkDigit: actual,
      expectedCheckDigit: expected,
      officeCode: office,
      provincia: prov || (isCfEnte89 ? `Codice territorio ${office}` : 'Sconosciuto'),
      shardAnac: ivaOfficeToShard(office),
      tipo,
      emissioneMoltoRecente: isRecent,
      nota,
    };
  }
  window.OSS_VALIDATE_PIVA = validateItalianPiva;

  function toolSearchPlatform(query) {
    const q = norm(query || '');
    const tokens = q.split(' ').filter(t => t.length >= 2 && !IT_STOP.has(t));
    const useTok = tokens.length ? tokens : q.split(' ').filter(Boolean);
    const match = (s) => { const low = norm(s); return useTok.length > 0 && useTok.every(t => low.includes(t)); };
    const res = { query, comuni: [], entiPa: [], macroEnti: [], imprese: [], opensanctions: [], agcm: [], corteConti: [], anacDelibere: [], rnaAiutiIndiv: [], perlapaConsulenze: [], giurisprudenza: [], tedBandi: [], tesorettoOdg: [], manovra: [], donazioni: [], mafia143: [] };

    const code11M = String(query || '').match(/\b(\d{11})\b/);
    if (code11M) {
      const pv = validateItalianPiva(code11M[1]);
      if (pv) res.pivaValidation = pv;
    }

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
    for (const r of ((window.TESORETTO_ODG_DATA && window.TESORETTO_ODG_DATA.rows) || [])) {
      if (match(`${r.ben} ${(r.cfs || []).join(' ')} ${r.fin || ''} ${r.cat || ''} ${r.pr || ''} ${r.law || ''} ${r.odg || ''}`)) {
        res.tesorettoOdg.push({
          beneficiario: r.ben,
          categoria: r.cat,
          provincia: r.pr || '',
          cfs: r.cfs || [],
          importoTotale: fmtEur(r.tot),
          y25: r.y25 ? fmtEur(r.y25) : null,
          y26: r.y26 ? fmtEur(r.y26) : null,
          y27: r.y27 ? fmtEur(r.y27) : null,
          cinquePerMille: r.z5 ? '€ 0 (ASSENTE su 80.610 enti AdE)' : (r.eur5 != null ? `${fmtEur(r.eur5)}${r.ratio5 != null ? ` (rapporto ${r.ratio5}×)` : ''}` : 'Ente pubblico / CF non indicato'),
          zero5x1000: Boolean(r.z5),
          runts: r.runts ? (r.runts.canc ? `CANCELLATO RUNTS (${r.runts.canc})` : `Iscritto RUNTS #${r.runts.rep} dal ${r.runts.dt || '—'} (${r.runts.sez || 'ETS'})`) : null,
          finalita: (r.fin || '').slice(0, 140),
          norma: r.law,
          odg: r.odg || null,
          ministero: r.min,
          pdfUfficiale: r.url,
        });
        if (res.tesorettoOdg.length >= 6) break;
      }
    }
    for (const a of ((window.POLITICA_BILANCIO_DATA && window.POLITICA_BILANCIO_DATA.allocs) || [])) {
      if (match(`${a.ben} ${a.txt} ${a.yr} ${a.reg || ''} ${a.com || ''}`)) {
        res.manovra.push({ anno: a.yr, comma: a.comma, beneficiario: a.ben, importo: fmtEur(a.eur), testo: (a.txt || '').slice(0, 110) });
        if (res.manovra.length >= 5) break;
      }
    }
    const donSeen = new Set();
    for (const d of [...((window.DONAZIONI_PARTITI_DATA && window.DONAZIONI_PARTITI_DATA.anacCross) || []), ...((window.DONAZIONI_PARTITI_DATA && window.DONAZIONI_PARTITI_DATA.topDonors) || [])]) {
      const fams = (d.families || d.fams || []).map(f => Array.isArray(f) ? f[0] : f).filter(Boolean);
      const dCf = d.anacCf || d.cf || '';
      const dKey = `${d.nome}|${dCf}`;
      if (!donSeen.has(dKey) && match(`${d.nome} ${fams.join(' ')} ${dCf}`)) {
        donSeen.add(dKey);
        res.donazioni.push({ donatore: d.nome, cf: dCf, partiti: fams, importoDonato: fmtEur(d.donEur ?? d.eur ?? 0), appaltiAnac: fmtEur(d.anacEur || 0) });
        if (res.donazioni.length >= 5) break;
      }
    }
    for (const m of ((window.MAFIA_TUEL_AMM_DATA && window.MAFIA_TUEL_AMM_DATA.comuni143) || [])) {
      if (match(`${m.comune} ${m.prov} ${m.reg}`)) {
        res.mafia143.push({ comune: `${m.comune} (${m.prov})`, reg: m.reg, nDecreti: m.cnt, anni: m.years, ancheDissestoOsl: Boolean(m.isOsl) });
        if (res.mafia143.length >= 5) break;
      }
    }
    for (const r of ((window.RNA_AIUTI_INDIV_DATA && window.RNA_AIUTI_INDIV_DATA.topFirms) || [])) {
      if (match(`${r.ben} ${r.cf} ${r.reg} ${r.topAuth || ''}`)) {
        res.rnaAiutiIndiv.push({ impresa: r.ben, cf: r.cf, reg: r.reg, nAiuti: r.cnt, elementoAiuto: fmtEur(r.el), nominale: fmtEur(r.nom), ultimo: r.lastDt, concedente: r.topAuth });
        if (res.rnaAiutiIndiv.length >= 5) break;
      }
    }
    for (const p of ((window.PERLAPA_CONSULENZE_DATA && window.PERLAPA_CONSULENZE_DATA.topFirms) || [])) {
      if (match(`${p.nome} ${p.cf} ${p.topRag || ''}`)) {
        res.perlapaConsulenze.push({ societa: p.nome, cf: p.cf, nIncarichi: p.cnt, nPa: p.nPa, compensi: fmtEur(p.eur), oggetto: (p.topRag || '').slice(0, 100) });
        if (res.perlapaConsulenze.length >= 5) break;
      }
    }
    for (const a of ((window.ANAC_DELIBERE_DATA && window.ANAC_DELIBERE_DATA.items) || [])) {
      if (match(`${a.tit} ${a.cat} ${a.desc} ${(a.cigs || []).join(' ')}`)) {
        res.anacDelibere.push({ data: a.dt, categoria: a.cat, titolo: a.tit, cigs: a.cigs || [], estratto: (a.desc || '').slice(0, 120), url: a.url });
        if (res.anacDelibere.length >= 5) break;
      }
    }
    for (const c of ((window.AGCM_CDC_DATA && window.AGCM_CDC_DATA.cdc && window.AGCM_CDC_DATA.cdc.docs) || [])) {
      if (match(`${c.ch} ${c.sez} ${c.tema} ${c.esito} ${c.desc || ''} ${c.num || ''}`)) {
        res.corteConti.push({ canale: c.ch, data: c.dt || String(c.yr), sezione: c.sez, numero: c.num, tema: c.tema, esito: c.esito, estratto: (c.desc || c.dk || '').slice(0, 120) });
        if (res.corteConti.length >= 5) break;
      }
    }
    // Auto-attach deep ANAC + SIOPE audit whenever search_platform finds a matching entity!
    const deepHit = toolInspectEntityDeep(query);
    if (deepHit && deepHit.found) res.deepAuditEnte = deepHit;
    const totalHits = res.comuni.length + res.entiPa.length + res.macroEnti.length + res.imprese.length + res.opensanctions.length + res.agcm.length + res.corteConti.length + res.anacDelibere.length + res.rnaAiutiIndiv.length + res.perlapaConsulenze.length + res.giurisprudenza.length + res.tedBandi.length + res.tesorettoOdg.length + res.manovra.length + res.donazioni.length + res.mafia143.length;
    if (res.pivaValidation && res.pivaValidation.valid && totalHits === 0) {
      res.notaCoperturaOdg = 'Codice P.IVA/CF matematicamente VALIDO ma assente negli indici rapidi in RAM. Usa search_full_archives(archive="all", query="' + String(query || '').trim() + '") per interrogare TUTTI gli archivi integrali compressi: RUNTS (175.130 ETS), Aiuti RNA Individuali (345.332 imprese PG), Consulenze PA PerlaPA (4.977 incarichi PG), 93.572 sovvenzioni 20/20 Regioni, 80.610 enti 5×1000, 7.979 partecipate MEF, 2.748 donatori PG, 1.566 delibere ANAC e 1.533 atti Corte dei Conti.';
    }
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
      const casesHit = (ag.cases || []).filter(c => match(`${c.rif} ${c.caso} ${c.fs} ${c.area || ''} ${(c.entities || []).join(' ')}`));
      return {
        meta: { totalCases: ag.meta.totalCases, compCases: ag.meta.compCases, consCases: ag.meta.consCases, totalSanzEur: fmtEur(ag.meta.totalSanzEur), procCases: ag.meta.procCases, span: ag.meta.span },
        topImprese: (ag.entityCross || []).filter(e => match(`${e.nome} ${e.cf || ''} ${(e.casesRif || []).join(' ')}`)).slice(0, 10).map(e => ({ nome: e.nome, piva: e.cf, casi: (e.casesRif || []).join(', '), multeAgcm: fmtEur(e.totSanzEur || 0), appaltiAnac: fmtEur(e.anacEur) })),
        casiTrovati: casesHit.length,
        topCasi: casesHit.slice(0, 10).map(c => ({ rif: c.rif, data: c.date || String(c.yr), area: c.area || 'Concorrenza', garaPa: Boolean(c.isProc), caso: (c.caso || '').slice(0, 110), sanzione: fmtEur(c.sanzEur || 0), imprese: (c.entities || []).slice(0, 4), url: c.url })),
      };
    }
    if (kind === 'corte_conti') {
      const cdc = (window.AGCM_CDC_DATA && window.AGCM_CDC_DATA.cdc) || { meta: {}, stats: {}, byTema: [], docs: [] };
      const dList = (cdc.docs || []).filter(d => match(`${d.ch} ${d.sez} ${d.tema} ${d.esito} ${d.desc || ''} ${d.num || ''} ${d.yr}`));
      return {
        meta: cdc.meta || {},
        statisticheArchivioUfficiale: cdc.stats || {},
        perTema: (cdc.byTema || []).slice(0, 10),
        trovatiInRam: dList.length,
        notaArchivioCompleto: 'Per cercare in tutti i 1.533 atti indicizzati usa search_full_archives(archive="corte_conti", query=...).',
        top: dList.slice(0, 12).map(d => ({ canale: d.ch, anno: d.yr, data: d.dt, sezione: d.sez, numero: d.num, tema: d.tema, esito: d.esito, estratto: (d.desc || d.dk || '').slice(0, 140) })),
      };
    }
    if (kind === 'anac_delibere') {
      const ad = window.ANAC_DELIBERE_DATA || { meta: {}, byCategory: [], items: [] };
      const aList = (ad.items || []).filter(x => match(`${x.tit} ${x.cat} ${x.src} ${x.desc} ${(x.cigs || []).join(' ')}`));
      return {
        meta: ad.meta || {},
        perCategoria: ad.byCategory || [],
        trovatiInRam: aList.length,
        notaArchivioCompleto: 'Per cercare in tutte le 1.566 delibere ufficiali ANAC usa search_full_archives(archive="anac_delibere", query=...).',
        top: aList.slice(0, 12).map(x => ({ data: x.dt, categoria: x.cat, tipo: x.src, titolo: x.tit, cigs: x.cigs || [], estratto: (x.desc || '').slice(0, 140), url: x.url })),
      };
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

  const ROMAN_MAP = { 1: 'i', 2: 'ii', 3: 'iii', 4: 'iv', 5: 'v', 6: 'vi', 7: 'vii', 8: 'viii', 9: 'ix', 10: 'x', 11: 'xi', 12: 'xii', 13: 'xiii', 14: 'xiv', 15: 'xv' };

  function toolGetMunicipiData(cityQuery, subQuery) {
    const md = window.MUNICIPI_DATA;
    if (!md || !md.cities) return { error: 'Dataset Municipi non caricato' };
    const cq = norm(cityQuery || '');
    const sq = norm(subQuery || '');
    const city = cq
      ? md.cities.find(c => norm(c.slug) === cq || norm(c.label) === cq || cq.includes(norm(c.label)) || norm(c.label).includes(cq))
      : null;

    if (!city) {
      return {
        meta: { cittaCoperte: md.meta.citiesCount, totaleMunicipiQuartieri: md.meta.totalSubs, attiTotali: md.meta.totalRecords, attiSingoloMunicipio: md.meta.subAttributedRecords, aggiornatoAl: md.meta.generated },
        citta: md.cities.map(c => ({ citta: c.label, tipo: c.subType, nSuddivisioni: c.nSubs, attiTotali: c.total, attiAttribuitiMunicipi: c.subTotal, volumeTotale: fmtEur(c.eurTot) })),
      };
    }

    const realSubs = (city.subs || []).filter(s => !/centrale/i.test(s.sub));
    let matchedSub = null;
    if (sq) {
      const numM = sq.match(/\b(\d{1,2})\b/);
      const romTok = numM && ROMAN_MAP[Number(numM[1])] ? ROMAN_MAP[Number(numM[1])] : null;
      matchedSub = realSubs.find(s => {
        const sn = norm(s.sub);
        if (sn === sq || sn.includes(sq)) return true;
        if (romTok && new RegExp(`\\b${romTok}\\b`).test(sn)) return true;
        if (numM && new RegExp(`\\b${numM[1]}\\b`).test(sn)) return true;
        return false;
      }) || null;
    }

    const comRec = ((window.APP_DATA && window.APP_DATA.comuni) || []).find(c => (city.cf && c.cf === city.cf) || norm(c.ente) === norm(city.label));
    const bilancioComune = comRec ? {
      ente: `${comRec.ente} (${comRec.sigla || comRec.prov})`,
      cf: comRec.cf,
      popolazione: fmtInt(comRec.pop),
      entrateSiope2025: fmtEur(comRec.totE || 0),
      usciteSiope2025: fmtEur(comRec.totU || 0),
      saldoCassa2025: fmtEur(comRec.saldo || ((comRec.totE || 0) - (comRec.totU || 0))),
      debitoScadutoPcc2025: comRec.deb25 != null ? fmtEur(comRec.deb25) : 'n/d',
      ritardoMedioPcc2025: comRec.tmr25 != null ? `${comRec.tmr25 >= 0 ? '+' : ''}${Number(comRec.tmr25).toFixed(1)} gg` : 'n/d',
      opacitaNacPct: comRec.nacPct != null ? `${Number(comRec.nacPct).toFixed(1)}%` : 'n/d',
      recidiva9Anni: `${comRec.recAny || 0}/9 anni`,
      notaBilancioMunicipi: `Per legge i singoli ${city.subType} non hanno Codice Fiscale né codice SIOPE autonomo: i bilanci di cassa SIOPE e i debiti PCC esistono solo sul CF unitario del Comune di ${city.label} (${city.cf}).`,
    } : null;

    return {
      citta: city.label,
      regione: city.reg,
      cfComune: city.cf,
      tipoSuddivisioni: city.subType,
      nSuddivisioni: city.nSubs,
      attiTotaliComune: city.total,
      attiAttribuitiSingoliMunicipi: city.subTotal,
      volumeTotaleFmt: fmtEur(city.eurTot),
      notaCopertura: city.note,
      alboUrl: city.alboUrl,
      bilancioComuneSiopePcc: bilancioComune,
      fonti: (city.byFonte || []).map(([f, n]) => ({ fonte: f, atti: n })),
      topTemi: (city.byTema || []).slice(0, 8).map(([t, n]) => ({ tema: t, atti: n })),
      municipioSelezionato: matchedSub ? {
        nome: matchedSub.sub,
        atti: matchedSub.cnt,
        volumeFmt: fmtEur(matchedSub.eur),
        concessioni: matchedSub.conc || 0,
        delibere: matchedSub.delib || 0,
      } : null,
      tuttiMunicipi: realSubs.map(s => ({
        nome: s.sub,
        atti: s.cnt,
        volumeFmt: fmtEur(s.eur),
        concessioni: s.conc || 0,
        delibere: s.delib || 0,
      })),
    };
  }

  function toolGetPolitica(topic, query) {
    const q = norm(query || '');
    const match = (s) => !q || norm(s).includes(q);
    if (topic === 'donazioni') {
      const d = window.DONAZIONI_PARTITI_DATA || { meta: {}, partySummary: [], anacCross: [], topDonors: [] };
      const pool = [...(d.anacCross || []), ...(d.topDonors || [])];
      const seen = new Set();
      const list = [];
      for (const x of pool) {
        const fams = (x.families || x.fams || []).map(f => Array.isArray(f) ? f[0] : f).filter(Boolean);
        const key = `${x.nome}|${x.anacCf || x.cf || ''}`;
        if (!seen.has(key) && match(`${x.nome} ${fams.join(' ')} ${x.anacCf || x.cf || ''}`)) {
          seen.add(key);
          list.push({ nome: x.nome, cf: x.anacCf || x.cf || '', partiti: fams.join(', '), donato: fmtEur(x.donEur ?? x.eur ?? 0), appaltiAnac: fmtEur(x.anacEur || 0) });
          if (list.length >= 12) break;
        }
      }
      const pList = (d.partySummary || d.byParty || []);
      const pieMap = new Map((d.partyPies || []).map(x => [x.family, x]));
      return {
        meta: d.meta,
        partiti: pList.slice(0, 13).map(p => {
          const fam = p.family || p.party || p.fam;
          const pie = pieMap.get(fam) || {};
          return {
            partito: fam,
            totalePg: fmtEur(p.pgEur ?? p.totEur ?? p.eur ?? 0),
            totalePfAnonimo: pie.pfEur != null ? fmtEur(pie.pfEur) : 'n/d',
            nDonazioniPfAnonime: pie.pfCnt || 0,
            totale100PctPgPiuPf: pie.totAllEur != null ? fmtEur(pie.totAllEur) : fmtEur(p.pgEur ?? 0),
            nDonatoriPg: p.nDonors ?? p.cnt ?? 0,
            matchAnac: p.nAnacMatched || 0,
            appaltiAnac: fmtEur(p.anacEur || 0),
          };
        }),
        topDonatori: list,
      };
    }
    if (topic === 'lobby') {
      const p = window.POLITICA_BILANCIO_DATA || { lobbyCross: [] };
      const list = (p.lobbyCross || []).filter(l => match(`${l.nome} ${l.cat}`));
      return { trovati: list.length, top: list.slice(0, 10).map(l => ({ nome: l.nome, ruolo: l.role, categoria: l.cat, appaltiAnac: fmtEur(l.anacEur), nCig: l.anacCnt })) };
    }
    if (topic === 'tesoretto') {
      const T = window.TESORETTO_ODG_DATA || { summary: {}, rows: [], sources: [] };
      const wantsZ5 = /zero|0\s*5x1000|assent|neonat/.test(q);
      const wantsHr = /sproporz|rapporto|alto/.test(q);
      const qStripped = q.replace(/\b(tesoretto|mancett\w*|comma\s*772|comma\s*898|772|898|odg|fondo|zero|5x1000|assenti|neonati|sproporzione|dait|interno|soldi|preso|ricevuto|hanno|beneficiari|elenco|lista)\b/g, ' ').replace(/\s+/g, ' ').trim();
      const qToks = qStripped.split(' ').filter(t => t.length >= 3 && !IT_STOP.has(t) && !GENERIC_QUERY_WORDS.has(t));
      const base = (T.rows || []).filter(r => (!wantsZ5 || r.z5) && (!wantsHr || (r.ratio5 != null && r.ratio5 >= 5)));
      let list = qToks.length
        ? base.filter(r => {
            const hay = norm(`${r.ben} ${(r.cfs || []).join(' ')} ${r.fin || ''} ${r.cat || ''} ${r.pr || ''} ${r.law || ''}`);
            return qToks.every(t => hay.includes(t));
          })
        : base;
      return {
        summary: T.summary,
        coverageNote: T.coverage_note,
        abbonatiMultiAnno: (T.recurring || []).slice(0, 12).map(r => ({ beneficiario: r.ben, anni: r.years, totale: fmtEur(r.tot), c5x1000: r.z5 ? '€ 0' : (r.eur5 != null ? fmtEur(r.eur5) : 'n/d') })),
        odgStorici2016_2025: T.historicalOdgs ? { totaleAccolti: T.historicalOdgs.total, perAnno: T.historicalOdgs.byYear, nota: 'Per cercare in tutti i 1.450 OdG storici 2016–2025 usa search_full_archives(archive="odg_storici", query=...).' } : null,
        trovati: list.length,
        totaleFiltrato: fmtEur(list.reduce((s, r) => s + (r.tot || 0), 0)),
        top: list.slice(0, 12).map(r => ({
          beneficiario: r.ben,
          categoria: r.cat,
          provincia: r.pr || '',
          cfs: r.cfs || [],
          totale: fmtEur(r.tot),
          cinquePerMille: r.z5 ? '€ 0 (assente su 80.610 enti)' : (r.eur5 != null ? `${fmtEur(r.eur5)}${r.ratio5 != null ? ` (${r.ratio5}×)` : ''}` : 'Ente pubblico'),
          zero5x1000: Boolean(r.z5),
          finalita: (r.fin || '').slice(0, 120),
          norma: r.law,
          pdfUfficiale: r.url,
        })),
      };
    }
    const p = window.POLITICA_BILANCIO_DATA || { meta: {}, allocs: [] };
    const list = (p.allocs || []).filter(a => match(`${a.ben} ${a.txt} ${a.yr} ${a.tipo} ${a.reg || ''} ${a.com || ''}`));
    list.sort((a, b) => (Number(b.eur) || 0) - (Number(a.eur) || 0));
    const T = window.TESORETTO_ODG_DATA || null;
    const tesMatches = T ? (T.rows || []).filter(r => match(`${r.ben} ${(r.cfs || []).join(' ')} ${r.fin || ''} ${r.cat || ''} ${r.pr || ''} ${r.law || ''}`)).slice(0, 6).map(r => ({
      beneficiario: r.ben, categoria: r.cat, cfs: r.cfs || [], totale: fmtEur(r.tot),
      cinquePerMille: r.z5 ? '€ 0 (assente su 80.610 enti)' : (r.eur5 != null ? `${fmtEur(r.eur5)}${r.ratio5 != null ? ` (${r.ratio5}×)` : ''}` : 'Ente pubblico'),
      norma: r.law, finalita: (r.fin || '').slice(0, 100),
    })) : [];
    return {
      meta: { manovre: p.meta.lawsCount, stanziamenti: p.meta.totalNamedAllocs, micro: p.meta.totalMicroAllocs, tesorettoOdgDait: T ? `${T.summary.total_rows} beneficiari (${fmtEur(T.summary.total_eur)})` : null },
      trovati: list.length,
      top: list.slice(0, 10).map(a => ({ anno: a.yr, comma: a.comma, beneficiario: a.ben, importo: fmtEur(a.eur), tipo: a.tipo, testo: (a.txt || '').slice(0, 100) })),
      tesorettoOdgMatches: tesMatches,
      tesorettoCoverageNote: T ? T.coverage_note : undefined,
    };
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

  const GENERIC_QUERY_WORDS = new Set([
    'italia', 'italiano', 'italiani', 'italiana', 'italiane', 'pubblico', 'pubblici', 'pubblica', 'pubbliche',
    'europeo', 'europei', 'europea', 'europee', 'regionale', 'regionali', 'nazionale', 'nazionali', 'statale', 'statali',
    'societa', 'impresa', 'imprese', 'azienda', 'aziende', 'ente', 'enti', 'comune', 'comuni', 'regione', 'regioni',
    'grafico', 'grafici', 'torta', 'barre', 'ciambella', 'camera', 'senato', 'principali', 'principale',
    'sospetti', 'sospette', 'anomali', 'anomale', 'appalti', 'appalto', 'bandi', 'bando', 'gare', 'gara',
    'bilanci', 'bilancio', 'sanzioni', 'sanzione', 'controlla', 'controllo', 'verifica', 'quali', 'sono', 'come',
    'grosse', 'grossi', 'grandi', 'maggiori', 'migliori', 'peggiori', 'cartelli', 'cartello', 'lobbisti', 'lobby',
    'partecipate', 'partecipata', 'perdita', 'dipendenti', 'concessioni', 'concessione', 'balneari', 'demanio',
    'contributi', 'sovvenzioni', 'parrocchie', 'sagre', 'milioni', 'miliardi', 'gemelli', 'statistici', 'servizi',
    'sentenze', 'sentenza', 'debiti', 'debito', 'fornitori', 'incrociando', 'incrocia', 'analizza', 'analisi',
    'cerca', 'mostra', 'mostrami', 'trova', 'trovami', 'confronta', 'confronto', 'metti', 'aggiungi', 'inserisci',
    'report', 'dossier', 'legale', 'pubblicazione', 'edes', 'agcm', 'anac', 'siope', 'pnrr', 'sose', 'irpef', 'tusp',
    'opensanctions', 'antitrust', 'opencoesione', 'subappalti', 'fondi', 'concorsi', 'universitari', 'aperti', 'oggi',
    'sopra', 'sotto', 'tutti', 'tutte', 'degli', 'delle', 'della', 'dello', 'nella', 'nelle', 'sugli', 'sulle',
    'presso', 'questo', 'questa', 'questi', 'queste', 'trasforma', 'cambia', 'imposta', 'prepara', 'crea', 'fammi',
    'vincitori', 'vincono', 'registrati', 'finanzia', 'finanziati', 'donazioni', 'partiti', 'mancette', 'manovra',
    'legge', 'zero', 'senza', 'affidamenti', 'diretti', 'ripetuti', 'asfaltatura', 'strade', 'impianti', 'sportivi',
    'chi', 'cosa', 'dove', 'quando', 'quanto', 'quanti', 'quante', 'quale', 'perche', 'dimmi', 'parlami', 'spiegami',
    'fondazione', 'associazione', 'parrocchia', 'cooperativa', 'istituto', 'consorzio', 'unione', 'federazione', 'comitato', 'centro', 'gruppo', 'ets', 'onlus', 'aps', 'odv',
  ]);

  function wordMatch(hayNorm, tok) {
    if (!tok || !hayNorm) return false;
    if (tok.length <= 3) return new RegExp(`(?:^|\\s)${tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:$|\\s)`).test(hayNorm);
    return new RegExp(`(?:^|\\s)${tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(hayNorm);
  }

  function toolInspectEntityDeep(query) {
    const q = expandAliases(query || '');
    const allTokens = q.split(' ').filter(t => t.length >= 2 && !IT_STOP.has(t));
    const meaningful = allTokens.filter(t => !GENERIC_QUERY_WORDS.has(t));
    const useTok = meaningful.length ? meaningful : allTokens;
    if (!useTok.length) return { found: false, query };
    const match = (s) => { const low = norm(s); return useTok.length > 0 && useTok.every(t => wordMatch(low, t) || (t.length >= 5 && low.includes(t))); };

    const scoreItem = (str) => {
      const low = norm(str);
      if (useTok.every(t => wordMatch(low, t))) return 100 + useTok.reduce((a, t) => a + t.length, 0);
      const sigTok = useTok.filter(t => t.length >= 3 && !GENERIC_QUERY_WORDS.has(t));
      if (!sigTok.length) return 0;
      let hitCnt = 0, hitChars = 0;
      for (const t of sigTok) {
        if (wordMatch(low, t)) { hitCnt++; hitChars += t.length; }
      }
      if (hitCnt === 0) return 0;
      const ratio = hitCnt / sigTok.length;
      return (hitChars >= 4 && (ratio >= 0.5 || hitCnt >= 2)) ? (hitChars * 3 + Math.round(ratio * 40)) : 0;
    };

    const findBestScored = (arr, toStr, boostFn) => {
      let best = null, bestSc = 0;
      for (const item of (arr || [])) {
        let sc = scoreItem(toStr(item));
        if (sc > 0 && boostFn) sc += boostFn(item);
        if (sc > bestSc) { bestSc = sc; best = item; }
      }
      return { item: best, score: bestSc };
    };

    const radar = window.ANAC_RADAR || {};
    const osList = (window.OPENSANCTIONS_DATA && window.OPENSANCTIONS_DATA.crossMatches) || [];
    const agList = (window.AGCM_CDC_DATA && window.AGCM_CDC_DATA.entityCross) || [];

    const entHit = findBestScored(radar.entities, e => `${e.n} ${e.cf || ''}`, e => (norm(e.n).startsWith(useTok[0]) ? 12 : 0) + (e.eur > 1e8 ? 4 : 0));
    const supHit = findBestScored(radar.suppliers, s => `${s.n} ${s.cf || ''}`, s => (norm(s.n).startsWith(useTok[0]) ? 15 : 0));
    const osHit = findBestScored(osList, o => `${o.name} ${o.itName || ''} ${o.itCf || ''}`, () => 18);
    const agHit = findBestScored(agList, a => `${a.nome} ${a.cf || ''}`, () => 14);
    const comHit = findBestScored((window.APP_DATA && window.APP_DATA.comuni) || [], c => `${c.ente} ${c.cf || ''}`, c => (norm(c.ente) === useTok.join(' ') ? 35 : 0) + Math.min(10, Math.log10((c.pop || 1) + 1) * 2));

    // Decide whether the query is actually targeting a private supplier/sanctioned company vs a PA entity
    const companyBestScore = Math.max(supHit.score, osHit.score, agHit.score);
    const isCompanyQuery = companyBestScore > entHit.score && companyBestScore >= 40;

    let ent = isCompanyQuery ? null : entHit.item;
    let sup = supHit.item;
    let cf = '';
    if (isCompanyQuery) {
      cf = (osHit.item && osHit.item.itCf) || (sup && sup.cf) || (agHit.item && agHit.item.cf) || '';
      if (cf && !sup) sup = (radar.suppliers || []).find(s => s.cf === cf) || null;
    } else {
      cf = (ent && ent.cf) || (comHit.score >= 55 && comHit.item ? comHit.item.cf : '') || '';
      if (!ent && cf) ent = (radar.entities || []).find(e => e.cf === cf) || null;
    }

    const comRec = (cf && ((window.APP_DATA && window.APP_DATA.comuni) || []).find(c => c.cf === cf))
      || (!isCompanyQuery && comHit.score >= 55 ? comHit.item : null);
    if (!cf && comRec) cf = comRec.cf || '';
    if (!ent && cf && !isCompanyQuery) ent = (radar.entities || []).find(e => e.cf === cf) || null;

    const macro = !isCompanyQuery
      ? ((cf && ((window.PUBLIC_FINANCE && window.PUBLIC_FINANCE.macro) || []).find(m => m.cf === cf))
        || findBestScored((window.PUBLIC_FINANCE && window.PUBLIC_FINANCE.macro) || [], m => `${m.n} ${m.cf || ''}`).item)
      : null;

    const splits = (radar.splits || []).filter(s => (cf && (s.cfSa === cf || s.cfW === cf)) || match(`${s.sa} ${s.w}`)).slice(0, 6);
    const cases = (radar.cases || []).filter(c => (cf && (c.cfSa === cf || c.cfW === cf)) || match(`${c.sa || ''} ${c.w || ''}`)).slice(0, 6);
    if (!isCompanyQuery && cf && !sup) sup = (radar.suppliers || []).find(s => s.cf === cf) || null;
    const giur = ((window.GIURISPRUDENZA_DATA && window.GIURISPRUDENZA_DATA.rulings) || []).filter(r => {
      if (comRec && r.comune && norm(r.comune) === norm(comRec.ente)) return true;
      return match(`${r.court} ${r.obj} ${r.comune || ''}`);
    }).slice(0, 5);
    const manovra = ((window.POLITICA_BILANCIO_DATA && window.POLITICA_BILANCIO_DATA.allocs) || []).filter(a => match(`${a.ben} ${a.txt}`)).slice(0, 5);
    const tesOdg = ((window.TESORETTO_ODG_DATA && window.TESORETTO_ODG_DATA.rows) || []).filter(r => (cf && (r.cfs || []).includes(cf)) || match(`${r.ben} ${(r.cfs || []).join(' ')} ${r.fin || ''}`)).slice(0, 5);
    const osCross = osList.filter(o => (cf && o.itCf === cf) || match(`${o.name} ${o.itName || ''}`));
    const agcmCross = agList.filter(a => (cf && a.cf === cf) || match(`${a.nome} ${a.cf || ''}`));
    const code11M = String(query || '').match(/\b(\d{11})\b/);
    const pivaValidation = code11M ? validateItalianPiva(code11M[1]) : null;

    if (!ent && !macro && !sup && !comRec && !osCross.length && !agcmCross.length && !splits.length && !cases.length) {
      if (tesOdg.length) {
        return {
          found: true,
          query,
          nome: tesOdg[0].ben,
          cf: (tesOdg[0].cfs && tesOdg[0].cfs[0]) || '',
          tipo: `Beneficiario Tesoretto OdG (${tesOdg[0].cat})`,
          pivaValidation,
          tesorettoOdg: tesOdg.map(r => ({
            beneficiario: r.ben, categoria: r.cat, cfs: r.cfs || [], totale: fmtEur(r.tot),
            cinquePerMille: r.z5 ? '€ 0 (assente su 80.610 enti AdE)' : (r.eur5 != null ? `${fmtEur(r.eur5)}${r.ratio5 != null ? ` (${r.ratio5}×)` : ''}` : 'Ente pubblico'),
            zero5x1000: Boolean(r.z5), finalita: r.fin, norma: r.law, pdfUfficiale: r.url,
          })),
        };
      }
      return {
        found: false,
        query,
        pivaValidation,
        notaCoperturaOdg: (pivaValidation && pivaValidation.valid)
          ? 'Codice P.IVA/CF matematicamente VALIDO (vedi pivaValidation) ma non presente negli archivi storici (5×1000 2023, ANAC 10a) né nella quota DAIT Interno del Fondo Mancette Comma 772 (374 beneficiari, € 72,11M). Le quote di altri Ministeri (MUR, MiC, MIT, Sport, Lavoro) sono pubblicate separatamente.'
          : undefined,
      };
    }

    const spEx = (ent && ent.spEx) ? ent.spEx.map(x => ({
      piva: x[0], fornitore: x[1], anno: x[2], tipo: x[3], nAffidamenti: x[4], totaleEur: x[5], maxSingoloEur: x[6], oggetto: x[7],
      sottoSogliaChirurgico: (x[6] >= 130000 && x[6] <= 150000),
    })) : [];
    const top3 = (ent && ent.top3) ? ent.top3.map(x => ({ piva: x[0], fornitore: x[1], nCig: x[2], totaleEur: x[3], quotaPct: x[4] })) : [];

    const bilancioObj = macro ? {
      uscite25Eur: macro.totU, uscite25Fmt: fmtEur(macro.totU), entrate25Eur: macro.totE, entrate25Fmt: fmtEur(macro.totE), debitoPccEur: macro.deb25 || 0, debitoPccFmt: fmtEur(macro.deb25 || 0),
      tempiPagamentoPcc: macro.tmr25 == null ? 'N/D' : (macro.tmr25 < 0 ? `${macro.tmr25} giorni (paga in ANTICIPO di ${Math.abs(macro.tmr25)} gg rispetto alla scadenza)` : `+${macro.tmr25} giorni di ritardo oltre scadenza`),
      opacitaNacPct: `${macro.nacPct}%`,
    } : (comRec ? {
      uscite25Eur: comRec.totU || 0, uscite25Fmt: fmtEur(comRec.totU || 0), entrate25Eur: comRec.totE || 0, entrate25Fmt: fmtEur(comRec.totE || 0), debitoPccEur: comRec.deb25 || 0, debitoPccFmt: fmtEur(comRec.deb25 || 0),
      tempiPagamentoPcc: comRec.tmr25 == null ? 'N/D' : `${comRec.tmr25 >= 0 ? '+' : ''}${comRec.tmr25} giorni`,
      opacitaNacPct: comRec.nacPct != null ? `${Number(comRec.nacPct).toFixed(1)}%` : 'N/D',
      recidiva9Anni: `${comRec.recAny || 0}/9 anni`,
      popolazione: fmtInt(comRec.pop),
    } : null);

    return {
      found: true,
      isCompany: isCompanyQuery,
      nome: (isCompanyQuery ? ((osCross[0] && (osCross[0].itName || osCross[0].name)) || (sup && sup.n) || (agcmCross[0] && agcmCross[0].nome)) : ((ent && ent.n) || (comRec && comRec.ente) || (macro && macro.n))) || query,
      cf: cf || (macro && macro.cf) || (sup && sup.cf) || '',
      tipo: isCompanyQuery ? 'Impresa / Persona Giuridica (PG)' : ((ent && ent.t) || (comRec ? 'Comune' : (macro && macro.t)) || 'Ente PA'),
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
      bilancioSiope2025: bilancioObj,
      fornitoreAnac: sup ? { nCig: sup.cnt, volume10aEur: sup.eur, volume10aFmt: fmtEur(sup.eur), entiServiti: sup.ents } : null,
      splitsRf1Archivio: splits.map(s => ({ ente: s.sa, fornitore: s.w, piva: s.cfW, anno: s.yr, nAffidamenti: s.cnt, totaleEur: s.tot, totaleFmt: fmtEur(s.tot), maxEur: s.max, maxFmt: fmtEur(s.max), nearSoglia: s.near, tier: s.tier, oggetto: s.ogg, cig: s.cig })),
      singoliBandiAtipici: cases.map(c => ({ ente: c.sa, fornitore: c.w, cig: c.cig, anno: c.yr, importoEur: c.eur, importoFmt: fmtEur(c.eur), motivo: c.why || c.flg, oggetto: (c.ogg || '').slice(0, 120) })),
      sentenzeTar: giur.map(r => ({ corte: r.court, num: `${r.num}/${r.yr}`, esito: r.esito, oggetto: (r.obj || '').slice(0, 120) })),
      manovre: manovra.map(a => ({ anno: a.yr, comma: a.comma || a.cm, importo: fmtEur(a.eur), testo: (a.txt || '').slice(0, 110) })),
      opensanctionsEdes: osCross,
      agcmAntitrust: agcmCross,
      consobSanzioni: (window.CONSOB_SANZIONI_DATA && window.CONSOB_SANZIONI_DATA.items || []).filter(x => matchEnt(x.ente)).slice(0, 5),
      bancaItaliaSanzioni: (window.BANCADITALIA_DATA && window.BANCADITALIA_DATA.items || []).filter(x => matchEnt(x.ente)).slice(0, 5),
      lobbyingUeBruxelles: (window.EU_LOBBY_DATA && window.EU_LOBBY_DATA.topItaly || []).filter(x => matchEnt(x.nome)).slice(0, 4),
      murUstatAteneo: (window.ATENEI_USTAT_DATA && window.ATENEI_USTAT_DATA.atenei || []).find(x => matchEnt(x.nome)) || null,
      idrogeoComune: comRec && window.IDROGEO_SUMMARY && window.IDROGEO_SUMMARY.topExposed ? (window.IDROGEO_SUMMARY.topExposed.find(x => x.cid === comRec.id) || null) : null,
      anomalieIncrociateHub: (window.ANOMALIE_INCROCIATE_DATA && window.ANOMALIE_INCROCIATE_DATA.triangoloLobbyFondi || []).find(x => (cf && x.cf === cf) || matchEnt(x.nome)) || null,
    };
  }

  // =========================================================================
  // 1B-EXTRA. 6 ADDITIONAL JOURNALIST DATABASE TOOLS (Partecipate, PNRR/UE,
  //           Concessioni/Demanio, Sovvenzioni/RNA/5x1000, Gemelli/SOSE, 6M CIG)
  // =========================================================================
  function toolGetPartecipate(query, region) {
    const mp = window.MEF_PARTECIPATE;
    if (!mp) return { error: 'Dataset Partecipate MEF TUSP non caricato' };
    const q = norm(query || '');
    const r = norm(region || '');
    const matchStr = (s) => (!q || norm(s).includes(q)) && (!r || norm(s).includes(r));

    const paMatch = (mp.topPAs || []).find(p => q && (norm(p.n).includes(q) || norm(p.cf) === q));
    const losses = (mp.losses || []).filter(x => matchStr(`${x.n} ${x.topS || ''} ${x.r || ''} ${x.cf || ''}`)).slice(0, 10);
    const shells = (mp.shells || []).filter(x => matchStr(`${x.n} ${x.topS || ''} ${x.r || ''} ${x.cf || ''}`)).slice(0, 10);
    const anac = (mp.anacLinked || []).filter(x => matchStr(`${x.n} ${x.topS || ''} ${x.r || ''}`)).slice(0, 8);
    const regRow = r ? (mp.regions || []).find(x => norm(x.r).includes(r)) : null;

    return {
      meta: { totaleSocieta: mp.meta.totCompanies, inPerdita4Anni: mp.meta.totLoss4, comuniAbbinati: mp.meta.comuniMatched, fonte: mp.meta.source },
      enteTrovato: paMatch ? { ente: paMatch.n, cf: paMatch.cf, regione: paMatch.r, nPartecipate: paMatch.nP, inPerdita4Anni: paMatch.nL, patrimonioNegativo: paMatch.nNE, gusciZeroDipendenti: paMatch.nSh, inLiquidazione: paMatch.nLq, appaltiAnac: fmtEur(paMatch.aEur || 0), principali: (paMatch.top || []).slice(0, 6) } : null,
      regione: regRow || null,
      topInPerdita: losses.map(x => ({ societa: x.n, cf: x.cf, socioPrincipale: x.topS, regione: x.r, anniPerdita: x.lYrs, risultato23: fmtEur(x.r23 || 0), dipendenti: x.add, amministratori: x.amm, appaltiAnac: fmtEur(x.aEur || 0) })),
      topGusciZeroDipendenti: shells.map(x => ({ societa: x.n, cf: x.cf, socioPrincipale: x.topS, regione: x.r, dipendenti: x.add, amministratori: x.amm, fatturato: fmtEur(x.fat || 0), risultato23: fmtEur(x.r23 || 0) })),
      incrocioAnac: anac.map(x => ({ societa: x.n, socioPrincipale: x.topS, ruolo: x.role, appaltiSa: fmtEur(x.saEur || 0), vintiFornitore: fmtEur(x.spEur || 0) })),
    };
  }

  function toolGetPnrrEu(query, region) {
    const pn = window.ANAC_PNRR_SUB || {};
    const eu = window.EU_COHESION || {};
    const q = norm(query || '');
    const r = norm(region || '');
    const matchReg = (s) => !r || norm(s).includes(r) || r.includes(norm(s).slice(0, 5));
    const matchQ = (s) => !q || norm(s).includes(q);

    const pnrrReg = r ? ((pn.pnrr && pn.pnrr.byReg) || []).find(x => matchReg(x.r || x.reg || '')) : null;
    const subReg = r ? ((pn.subappalti && pn.subappalti.byReg) || []).find(x => matchReg(x.r || x.reg || '')) : null;
    const euReg = r ? (eu.regions || []).find(x => matchReg(x.r || '')) : null;

    const pnrrEnts = ((pn.pnrr && pn.pnrr.topEnts) || []).filter(x => matchReg(x.r || '') && matchQ(`${x.n || ''} ${x.r || ''}`)).slice(0, 8);
    const subEnts = ((pn.subappalti && pn.subappalti.topEnts) || []).filter(x => matchReg(x.r || '') && matchQ(`${x.n || ''} ${x.r || ''}`)).slice(0, 8);
    const stalled = (eu.stalled || []).filter(x => matchReg(x.r || '') && matchQ(`${x.tit || ''} ${x.att || ''} ${x.r || ''}`)).slice(0, 8);
    const dbl = (eu.doubleFlow || []).filter(x => matchQ(`${x.n || ''} ${x.p || ''}`)).slice(0, 8);

    return {
      metaPnrr: pn.meta || {},
      metaEuOpenCoesione: eu.meta ? { progettiTotali: eu.meta.totProjects, finanziato14_20: fmtEur(eu.meta.fin14 || 0), pagato14_20Pct: `${eu.meta.pct14}%`, finanziato21_27: fmtEur(eu.meta.fin21 || 0) } : {},
      regionePnrr: pnrrReg || null,
      regioneSubappalti: subReg || null,
      regioneOpenCoesione: euReg ? { regione: euReg.r, progetti14_20: euReg.n14, finanziato14_20: fmtEur(euReg.f14 || 0), pagato14_20Pct: `${euReg.pct14}%`, progetti21_27: euReg.n21, finanziato21_27: fmtEur(euReg.f21 || 0), progettiBloccati: euReg.nSt, valoreBloccati: fmtEur(euReg.stFin || 0) } : null,
      topEntiPnrr: pnrrEnts.map(x => ({ ente: x.n, regione: x.r, nCig: x.cnt || x.c, volume: fmtEur(x.eur || x.v || 0) })),
      topEntiSubappalti: subEnts.map(x => ({ ente: x.n, regione: x.r, nSubappalti: x.cnt || x.c, volume: fmtEur(x.eur || x.v || 0) })),
      progettiUeBloccati: stalled.map(x => ({ cup: x.cup, titolo: (x.tit || '').slice(0, 85), attuatore: x.att, regione: x.r, finanziato: fmtEur(x.fin || 0), pagatoPct: `${x.pagP}%` })),
      impreseDoppioFlussoUeAnac: dbl.map(x => ({ impresa: x.n, piva: x.p, progettiUe: x.nEu, fondiUe: fmtEur(x.euEur || 0), appaltiAnac: fmtEur(x.anacEur || 0), flussoTotale: fmtEur(x.totFlow || 0) })),
    };
  }

  function toolGetConcessioniDemanio(query, region, kind) {
    const cd = window.CONCESSIONI_DATA || {};
    const ad = window.AGEA_DEMANIO_DATA || {};
    const q = norm(query || '');
    const r = norm(region || '');
    const matchReg = (s) => !r || norm(s).includes(r) || r.includes(norm(s).slice(0, 5));
    const matchQ = (s) => !q || norm(s).includes(q);

    const concCases = (cd.cases || []).filter(c => matchReg(c.r || '') && matchQ(`${c.sa} ${c.w} ${c.dom} ${c.obj}`)).slice(0, 8);
    const concEnts = (cd.entities || []).filter(e => matchReg(e.r || '') && matchQ(`${e.n} ${e.dom || ''}`)).slice(0, 8);
    const dem = ad.demanio || {};
    const demRegs = (dem.byRegion || []).filter(x => matchReg(x.reg || x.r || ''));
    const feasr = ad.feasr || {};

    return {
      metaConcessioni: cd.meta ? { totaleConcessioni: cd.meta.totCnt, volumeTotale: fmtEur(cd.meta.totEur || 0), affidamentiDiretti: cd.meta.totDir } : {},
      topEntiConcessioni: concEnts.map(e => ({ ente: e.n, cf: e.cf, regione: e.r, nConcessioni: e.cnt, volume: fmtEur(e.eur || 0), dirette: e.dir, offerenteUnico: e.sb, ppp: e.ppp })),
      topCasiConcessioni: concCases.map(c => ({ cig: c.cig, anno: c.yr, ente: c.sa, concessionario: c.w, settore: c.dom, valore: fmtEur(c.eur || 0), diretta: Boolean(c.dir), oggetto: (c.obj || '').slice(0, 95) })),
      demanioMarittimo: { concessioniTotali: dem.totalRecords || 0, canoniTotali: fmtEur(dem.totCanoniEur || 0), canoneMedioMq: dem.avgCanonePerMq ? `€ ${Number(dem.avgCanonePerMq).toFixed(2)}/mq` : 'n/d', perRegione: demRegs.slice(0, 8) },
      agricolturaFeasr: { progettiTotali: feasr.totProjects || 0, finanziatoTotale: fmtEur(feasr.totFinEur || 0), progettiPg: feasr.pgProjects || 0, finanziatoPg: fmtEur(feasr.pgFinEur || 0) },
    };
  }

  function toolGetSovvenzioni(topic, query, region) {
    const mr = window.MANCETTE_REGIONALI_DATA || {};
    const rna = window.RNA_MISURE_DATA || {};
    const c5 = window.CINQUE_PER_MILLE_DATA || {};
    const q = norm(query || '');
    const r = norm(region || '');
    const matchReg = (s) => !r || norm(s).includes(r) || r.includes(norm(s).slice(0, 5));
    const matchQ = (s) => !q || norm(s).includes(q);

    const out = { topic: topic || 'all' };
    if (!topic || topic === 'all' || topic === 'regionali') {
      const regRow = r ? (mr.byRegion || []).find(x => matchReg(x.reg || '')) : null;
      const parr = (mr.parrocchie || []).filter(x => matchReg(x.reg || '') && matchQ(`${x.ben} ${x.obj} ${x.reg}`)).slice(0, 6);
      const sagre = (mr.sagreProLoco || []).filter(x => matchReg(x.reg || '') && matchQ(`${x.ben} ${x.obj} ${x.reg}`)).slice(0, 6);
      const assoc = (mr.fondAssocCoop || []).filter(x => matchReg(x.reg || '') && matchQ(`${x.ben} ${x.obj} ${x.reg}`)).slice(0, 6);
      out.sovvenzioniRegionali = {
        meta: mr.meta ? { regioniCoperte: mr.meta.regionsCovered, attiPgTotali: mr.meta.pgGrantsRetained, valoreTotale: fmtEur(mr.meta.pgGrantsEur || 0), parrocchieCnt: mr.meta.parrocchieCnt } : {},
        regione: regRow || null,
        topParrocchie: parr.map(x => ({ regione: x.reg, anno: x.yr, beneficiario: x.ben, importo: fmtEur(x.eur || 0), oggetto: (x.obj || '').slice(0, 85) })),
        topSagreProLoco: sagre.map(x => ({ regione: x.reg, anno: x.yr, beneficiario: x.ben, importo: fmtEur(x.eur || 0), oggetto: (x.obj || '').slice(0, 85) })),
        topFondAssocCoop: assoc.map(x => ({ regione: x.reg, anno: x.yr, beneficiario: x.ben, importo: fmtEur(x.eur || 0), oggetto: (x.obj || '').slice(0, 85) })),
      };
    }
    if (!topic || topic === 'all' || topic === 'rna') {
      const adHoc = (rna.adHocNamed || []).filter(x => matchQ(`${x.ben} ${x.tit} ${x.auth}`) && matchReg(`${x.auth} ${x.tit}`)).slice(0, 8);
      const ri = window.RNA_AIUTI_INDIV_DATA || null;
      const riFirms = ri ? (ri.topFirms || []).filter(x => matchQ(`${x.ben} ${x.cf} ${x.topAuth || ''} ${x.topStrum || ''}`) && matchReg(x.reg || '')).slice(0, 8) : [];
      const riGrants = ri ? (ri.topSingleGrants || []).filter(x => matchQ(`${x.ben} ${x.cf} ${x.tit} ${x.auth}`) && matchReg(x.reg || '')).slice(0, 6) : [];
      out.aiutiStatoRna = {
        meta: rna.meta || {},
        aiutiIndividualiPgMeta: ri ? { periodo: ri.meta.period, aiutiPg: ri.meta.pgGrantsRetained, impresePgUniche: ri.meta.pgUniqueFirms, archivioRicercabileGzip: ri.meta.pgIndexedGzip, nominaleTotale: fmtEur(ri.meta.totalNominalEur), elementoAiutoTotale: fmtEur(ri.meta.totalAidElementEur), nota: 'Per cercare qualunque delle 345.332 imprese PG >=20k per P.IVA/nome usa search_full_archives(archive="rna_aiuti", query=...).' } : null,
        topImpreseRna: riFirms.map(x => ({ impresa: x.ben, cf: x.cf, reg: x.reg, nAiuti: x.cnt, elementoAiuto: fmtEur(x.el), nominale: fmtEur(x.nom), concedente: x.topAuth, ultimo: x.lastDt })),
        topSingoliAiuti: riGrants.map(x => ({ data: x.dt, impresa: x.ben, cf: x.cf, reg: x.reg, elementoAiuto: fmtEur(x.el), misura: (x.tit || '').slice(0, 80), concedente: x.auth })),
        topAdHoc: adHoc.map(x => ({ car: x.car, data: x.dt, autorita: x.auth, beneficiario: x.ben, titolo: (x.tit || '').slice(0, 90) })),
      };
    }
    if (!topic || topic === 'all' || topic === 'perlapa') {
      const pl = window.PERLAPA_CONSULENZE_DATA || null;
      if (pl) {
        const plFirms = (pl.topFirms || []).filter(x => matchQ(`${x.nome} ${x.cf} ${x.topRag || ''}`)).slice(0, 8);
        const plRows = (pl.topContracts || []).filter(x => matchQ(`${x.pa} ${x.nome} ${x.cf} ${x.rag || ''}`)).slice(0, 8);
        out.consulenzePaPerlapa = {
          meta: { incarichiPg: pl.meta.totalContracts, societaPgUniche: pl.meta.uniqueFirms, paCommittenti: pl.meta.uniquePAs, compensiTotali: fmtEur(pl.meta.totalEur), nota: 'Solo Persone Giuridiche (GDPR 0-PF). Per cercare tutti i 4.977 incarichi usa search_full_archives(archive="perlapa", query=...).' },
          topSocieta: plFirms.map(x => ({ societa: x.nome, cf: x.cf, nIncarichi: x.cnt, nPa: x.nPa, compensi: fmtEur(x.eur), oggetto: (x.topRag || '').slice(0, 95) })),
          topIncarichi: plRows.map(x => ({ anno: x.yr, pa: x.pa, societa: x.nome, cf: x.cf, compenso: fmtEur(x.eur), oggetto: (x.rag || '').slice(0, 95) })),
        };
      }
    }
    if (!topic || topic === 'all' || topic === 'cinquemille') {
      const bench = (c5.ldbBenchmark || []).concat(c5.regBenchmark || []).filter(x => matchQ(`${x.ben} ${x.nome5 || ''}`) && matchReg(x.reg || '')).slice(0, 8);
      const top5 = (c5.topNational || []).filter(x => matchReg(x.reg || '') && matchQ(`${x.nome} ${x.cat} ${x.com}`)).slice(0, 8);
      out.cinquePerMille = {
        meta: c5.meta ? { entiTotali: c5.meta.totalEntities, scelteTotali: c5.meta.totalScelte, valoreTotale: fmtEur(c5.meta.totalEur || 0), anno: c5.meta.annoFinanziario } : {},
        testSproporzione: bench.map(x => ({ ente: x.ben, contributoPubblico: fmtEur(x.ldbTotEur || x.regEur || 0), scelte5x1000: x.scelte5, importo5x1000: fmtEur(x.eur5 || 0), rapportoSproporzione: `${x.ratioLdbTo5 || x.ratioRegTo5}×` })),
        topNazionali: top5.map(x => ({ ente: x.nome, regione: x.reg, categoria: x.cat, scelte: x.scelte, importo: fmtEur(x.eur || 0) })),
      };
    }
    return out;
  }

  function toolGetComuneBenchmark(comuneQuery) {
    const q = norm(comuneQuery || '');
    const comuni = (window.APP_DATA && window.APP_DATA.comuni) || [];
    const cands = comuni.filter(c => norm(c.ente) === q || norm(c.ente).startsWith(q) || norm(`${c.ente} ${c.prov}`).includes(q));
    cands.sort((a, b) => {
      const ae = norm(a.ente) === q ? 2 : (norm(a.ente).startsWith(q) ? 1 : 0);
      const be = norm(b.ente) === q ? 2 : (norm(b.ente).startsWith(q) ? 1 : 0);
      return (be - ae) || ((b.pop || 0) - (a.pop || 0));
    });
    const c = cands[0];
    if (!c) return { error: `Comune "${comuneQuery}" non trovato nell'anagrafica dei 7.896 Comuni.` };

    const pe = window.PEERS_ELECTIONS || {};
    const so = window.SERVICES_OUTCOME || {};
    const fb = window.FISCAL_BENCH || {};
    const peerRec = (pe.peers && pe.peers[c.id]) || null;
    const elecRec = (pe.elections && pe.elections[c.id]) || null;
    const servRec = (so.byId && so.byId[c.id]) || null;
    const fiscRec = (fb.byId && fb.byId[c.id]) || null;

    // Find top 6 statistical peers in the same cluster (closest population)
    const peerKey = peerRec && (peerRec.ck || peerRec.c || peerRec[0]);
    let gemelli = [];
    if (peerKey != null && pe.peers) {
      gemelli = comuni
        .filter(x => x.id !== c.id && pe.peers[x.id] && ((pe.peers[x.id].ck || pe.peers[x.id].c || pe.peers[x.id][0]) === peerKey))
        .sort((a, b) => Math.abs((a.pop || 0) - (c.pop || 0)) - Math.abs((b.pop || 0) - (c.pop || 0)))
        .slice(0, 6)
        .map(x => ({
          comune: `${x.ente} (${x.sigla || x.prov})`,
          regione: x.reg,
          popolazione: fmtInt(x.pop),
          usciteProCapite: x.pop ? `€ ${Math.round((x.totU || 0) / x.pop).toLocaleString('it-IT')}/ab` : 'n/d',
          debitoPcc: fmtEur(x.deb25 || 0),
          tmrGg: x.tmr25 != null ? `${x.tmr25} gg` : 'n/d',
        }));
    }

    return {
      comune: `${c.ente} (${c.sigla || c.prov})`,
      regione: c.reg,
      cf: c.cf,
      popolazione: fmtInt(c.pop),
      bilancioSiope2025: { entrate: fmtEur(c.totE || 0), uscite: fmtEur(c.totU || 0), debitoPcc: fmtEur(c.deb25 || 0), tmrGg: c.tmr25 != null ? `${c.tmr25} gg` : 'n/d', recidiva: `${c.recAny || 0}/9` },
      clusterGemelli: peerKey != null ? String(peerKey) : 'n/d',
      gemelliStatistici: gemelli,
      serviziSoseIspra: servRec ? { raccoltaDifferenziataPct: servRec.rd != null ? `${servRec.rd}%` : (Array.isArray(servRec) && servRec[0] != null ? `${servRec[0]}%` : 'n/d'), soseOutput: servRec.sOut != null ? servRec.sOut : (Array.isArray(servRec) ? servRec[2] : 'n/d'), raw: servRec } : null,
      fiscoIrpef: fiscRec ? { redditoMedioIrpef: fiscRec.inc != null ? fmtEur(fiscRec.inc) : (Array.isArray(fiscRec) && fiscRec[0] ? fmtEur(fiscRec[0]) : 'n/d'), addizionaleIrpef: fiscRec.add != null ? `${fiscRec.add}%` : (Array.isArray(fiscRec) && fiscRec[1] != null ? `${fiscRec[1]}%` : 'n/d'), raw: fiscRec } : null,
      cicloElettorale: elecRec || null,
    };
  }

  async function toolSearchFullArchives(archive, query, region) {
    const FA = window.FULL_ARCHIVES;
    if (!FA) return { ok: false, error: 'Motore archivi integrali non caricato.' };
    const a = String(archive || 'all').toLowerCase();
    try {
      if (a === 'partecipate') {
        const r = await FA.searchPartecipate(query, { reg: region || '', limit: 15 });
        return { ok: true, archive: 'partecipate_8k', indexedTotal: r.indexedTotal, trovati: r.total, top: r.rows.map(p => ({ cf: p.cf, nome: p.nome, reg: p.reg, topSocio: p.topS, soci: p.soci, dip: p.add, amm: p.amm, ris23: p.r23 != null ? fmtEur(p.r23) : '—', anniPerdita: p.lYrs, anacEur: fmtEur(p.anacEur) })) };
      }
      if (a === 'donazioni') {
        const r = await FA.searchDonazioni(query, { limit: 15 });
        return { ok: true, archive: 'donazioni_3k', indexedTotal: r.indexedTotal, trovati: r.total, totaleDonato: fmtEur(r.totalEur), top: r.rows.map(d => ({ nome: d.nome, cf: d.anacCf, partiti: d.families, donato: fmtEur(d.donEur), anni: d.years, appaltiAnac: fmtEur(d.anacEur) })) };
      }
      if (a === 'sovvenzioni') {
        const r = await FA.searchSovvenzioni(query, { reg: region || '', limit: 15 });
        return { ok: true, archive: 'sovvenzioni_60k', indexedTotal: r.indexedTotal, trovati: r.total, totaleEur: fmtEur(r.totalEur), top: r.rows.map(s => ({ reg: s.reg, anno: s.yr, beneficiario: s.ben, cf: s.cf, cat: s.cat, importo: fmtEur(s.eur), ente: s.ente, oggetto: s.obj })) };
      }
      if (a === 'eu_stalled') {
        const r = await FA.searchEuStalled(query, { reg: region || '', limit: 12 });
        return { ok: true, archive: 'eu_stalled_3k', indexedStalled: r.indexedStalled, trovatiBloccati: r.totalStalled, trovatiDoppioFlusso: r.totalDouble, bloccati: r.stalled.slice(0, 10), doppioFlusso: r.doubleFlow.slice(0, 8) };
      }
      if (a === 'ted') {
        const r = await FA.searchTed(query, { limit: 15 });
        return { ok: true, archive: 'ted_all', indexedTotal: r.indexedTotal, trovati: r.total, totaleValore: fmtEur(r.totalEur), top: r.rows.slice(0, 12).map(t => ({ id: t.id, scadenza: t.deadDt, ente: t.buyer, citta: t.city, settore: t.sec, valore: fmtEur(t.eur), titolo: t.title })) };
      }
      if (a === 'runts') {
        const r = await FA.searchRunts(query, { reg: region || '', limit: 15 });
        return { ok: true, archive: 'runts_175k', indexedTotal: r.indexedTotal, updated: r.updated, trovati: r.total, top: r.rows.map(e => ({ cf: e.cf, nome: e.nome, stato: e.canc ? `CANCELLATO (${e.canc})` : 'ISCRITTO', repertorio: e.rep, sezione: e.sez, dataIscrizione: e.dt, dataCancellazione: e.canc || null, comune: e.com, prov: e.pr, cinquePerMille: Boolean(e.c5) })) };
      }
      if (a === 'rna_aiuti') {
        const r = await FA.searchRnaAiutiPg(query, { reg: region || '', limit: 15 });
        return { ok: true, archive: 'rna_aiuti_pg_345k', indexedTotal: r.indexedTotal, totalPgUnique: r.totalPgUnique, trovati: r.total, top: r.rows.map(x => ({ cf: x.cf, nome: x.ben, reg: x.reg, nAiuti: x.cnt, elementoAiuto: fmtEur(x.el), nominale: fmtEur(x.nom), ultimo: x.lastDt, concedente: x.topAuth, strumento: x.topStrum, adHoc: x.adhoc })) };
      }
      if (a === 'corte_conti') {
        const r = await FA.searchCorteConti(query, { limit: 15 });
        return { ok: true, archive: 'corte_conti_all', indexedTotal: r.indexedTotal, totalArchive: r.totalArchive, trovati: r.total, top: r.rows.map(x => ({ canale: x.ch, anno: x.yr, data: x.dt, sezione: x.sez, numero: x.num, tema: x.tema, esito: x.esito, estratto: x.desc })) };
      }
      if (a === 'anac_delibere') {
        const r = await FA.searchAnacDelibere(query, { limit: 15 });
        return { ok: true, archive: 'anac_delibere_all', indexedTotal: r.indexedTotal, trovati: r.total, top: r.rows.map(x => ({ data: x.dt, categoria: x.cat, titolo: x.tit, cigs: x.cigs, estratto: x.desc, url: x.url })) };
      }
      if (a === 'perlapa') {
        const r = await FA.searchPerlapa(query, { limit: 15 });
        return { ok: true, archive: 'perlapa_pg_all', indexedTotal: r.indexedTotal, uniqueFirms: r.uniqueFirms, trovati: r.total, totaleCompensi: fmtEur(r.totalEur), top: r.rows.map(x => ({ anno: x.yr, pa: x.pa, cf: x.cf, societa: x.nome, compenso: fmtEur(x.eur), oggetto: x.rag, noConflitto: x.noConf })) };
      }
      if (a === 'odg_storici') {
        const r = await FA.searchOdgStorici(query, { limit: 15 });
        return { ok: true, archive: 'odg_storici_2016_2025', indexedTotal: r.indexedTotal, trovati: r.total, top: r.rows.map(x => ({ anno: x.yr, gov: x.gov, doc: x.doc, firmatario: x.firm, gruppo: x.grp, importoMax: x.maxEur ? fmtEur(x.maxEur) : '—', oggetto: x.obj, url: x.url })) };
      }
      if (a === 'beni_confiscati') {
        const r = await FA.searchBeniConfiscati(query, { reg: region || '', limit: 15 });
        return { ok: true, archive: 'beni_confiscati_anbsc', indexedComuni: r.indexedComuni, indexedAziendePg: r.indexedAziendePg, trovatiComuni: r.totalComuni, trovatiAziendePg: r.totalAziende, comuni: r.comuni.slice(0, 10), aziendePg: r.aziende.slice(0, 10) };
      }
      if (a === 'eu_fts') {
        const r = await FA.searchEuFts(query, { reg: region || '', limit: 15 });
        return { ok: true, archive: 'eu_fts_2023_2025', indexedTotal: r.indexedTotal, trovati: r.total, totaleEur: fmtEur(r.totalEur), top: r.rows.map(x => ({ cf: x.cf, nome: x.nome, reg: x.reg, city: x.city, grant: x.cnt, eur: fmtEur(x.eur), anni: x.years, programma: x.prog })) };
      }
      if (a === 'rating_legalita') {
        const r = await FA.searchRatingLegalita(query, { limit: 15 });
        return { ok: true, archive: 'rating_legalita_agcm', indexedTotal: r.indexedTotal, updated: r.updated, trovati: r.total, top: r.rows.map(x => ({ cf: x.cf, nome: x.nome, sede: x.sede, proc: x.proc, esito: x.esito, stelle: x.rating, data: x.dt, revocatoSospeso: x.isNeg, anacEur: fmtEur(x.anacEur), rnaEur: fmtEur(x.rnaEur) })) };
      }
      if (a === 'inpa_concorsi') {
        const r = await FA.searchInpaConcorsi(query, { reg: region || '', limit: 15 });
        return { ok: true, archive: 'inpa_concorsi_all', indexedTotal: r.indexedTotal, indexedOpen: r.indexedOpen, indexedClosed: r.indexedClosed, trovati: r.total, totalePosti: r.totalPosti, top: r.rows.map(x => ({ stato: x.st, ente: x.ente, reg: x.reg, paCat: x.paCat, posti: x.posti, scadenza: x.scad, titolo: x.tit, url: x.url })) };
      }
      if (a === 'eu_lobby') {
        const r = await FA.searchEuLobby(query, { limit: 15 });
        return { ok: true, archive: 'eu_transparency_register', indexedTotal: r.indexedTotal, italyTotal: r.indexedIT, trovati: r.total, spesaMediaTotale: fmtEur(r.totalSpend), top: r.rows.map(x => ({ id: x.id, nome: x.nome, paese: x.ctry, citta: x.city, categoria: x.cat, spesaLobbyAnno: x.spendMax > 0 ? `${fmtEur(x.spendMin)}–${fmtEur(x.spendMax)}` : '—', passPE: x.ep, fte: x.fte, anacEur: fmtEur(x.anacEur), ftsEur: fmtEur(x.ftsEur), lobbyCamera: x.inCam, url: x.url })) };
      }
      if (a === 'bancaditalia') {
        const r = await FA.searchBancaItalia(query, { limit: 15 });
        return { ok: true, archive: 'bancaditalia_sanzioni_pg', indexedTotal: r.indexedTotal, totaleAml: r.totalAmlAll, trovati: r.total, top: r.rows.map(x => ({ data: x.dt, tipo: x.tipo, ente: x.ente, categoria: x.cat, titolo: x.tit, url: x.url })) };
      }
      if (a === 'rna_misure') {
        const r = await FA.searchRnaMisure(query, { limit: 15 });
        return { ok: true, archive: 'rna_misure_2017_2026', indexedTotal: r.indexedTotal, adHocTotali: r.totalAdHocAll, trovati: r.total, top: r.rows.map(x => ({ car: x.car, data: x.dt, autorita: x.auth, tipo: x.tipo, titolo: x.tit, beneficiario: x.ben, url: x.url })) };
      }
      if (a === 'albi_pretori') {
        const r = await FA.searchAlbiPretori(query, { limit: 15 });
        return { ok: true, archive: 'albi_pretori_all', indexedTotal: r.indexedTotal, trovati: r.total, top: r.rows.map(x => ({ data: x.dt, fonte: x.src, comune: x.com, prov: x.prov, reg: x.reg, titolo: x.tit, url: x.url })) };
      }
      if (a === 'albi_dir') {
        const r = await FA.searchAlbiDir(query, { reg: region || '', limit: 12 });
        return { ok: true, archive: 'albi_pretori_7896', indexedTotal: r.indexedTotal, trovati: r.total, top: r.rows.map(x => ({ comune: x.com, prov: x.prov, reg: x.reg, dominio: x.domain, cms: x.cms, alboUrl: x.alboUrl, atUrl: x.atUrl, pec: x.pec, hasRss: x.hasRss })) };
      }
      if (a === 'consob') {
        const r = await FA.searchConsob(query, { limit: 15 });
        return { ok: true, archive: 'consob_sanzioni_pg', indexedTotal: r.indexedTotal, trovati: r.total, top: r.rows.map(x => ({ delibera: x.num, societa: x.ente, categoria: x.cat, titolo: x.tit, url: x.url })) };
      }
      if (a === 'atenei_ustat') {
        const U = window.ATENEI_USTAT_DATA;
        if (!U) return { ok: false, error: 'MUR USTAT non caricato' };
        const ql = String(query || '').toLowerCase();
        const rows = (U.atenei || []).filter(x => !ql || `${x.nome} ${x.reg}`.toLowerCase().includes(ql)).slice(0, 15);
        return { ok: true, archive: 'mur_ustat_atenei', meta: U.meta, trovati: rows.length, top: rows.map(x => ({ ateneo: x.nome, reg: x.reg, tasse24: fmtEur(x.gettito24), deltaPct: x.deltaGettitoPct, ruolo: x.ruoloTot, contratti: x.contrTot, precariatoPct: x.precariatoPct })) };
      }
      if (a === 'idrogeo') {
        const I = window.IDROGEO_SUMMARY;
        if (!I) return { ok: false, error: 'ISPRA IdroGEO non caricato' };
        const ql = String(query || '').toLowerCase();
        const rows = (I.topExposed || []).filter(x => !ql || `${x.n} ${x.p} ${x.r}`.toLowerCase().includes(ql)).slice(0, 15);
        return { ok: true, archive: 'ispra_idrogeo_7512', meta: I.meta, trovati: rows.length, top: rows };
      }
      if (a === 'anomalie_incrociate') {
        const AN = window.ANOMALIE_INCROCIATE_DATA;
        if (!AN) return { ok: false, error: 'Radar Anomalie non caricato' };
        const ql = String(query || '').toLowerCase();
        const filt = (arr) => (arr || []).filter(x => !ql || JSON.stringify(x).toLowerCase().includes(ql)).slice(0, 8);
        return { ok: true, archive: 'anomalie_incrociate', meta: AN.meta, triangoloLobbyFondi: filt(AN.triangoloLobbyFondi), sanzionatiAnac: filt(AN.sanzionatiAnac), neoEts: filt(AN.neoEtsSproporzione), partecipateCritiche: filt(AN.partecipateCritiche), comuniMultiRischio: filt(AN.comuniMultiRischio) };
      }
      // 'all' or CF11 lookup across all full archives
      const c11 = String(query || '').match(/\b(\d{11})\b/);
      if (c11) return { ok: true, archive: 'all_by_cf', ...(await FA.queryCode11All(c11[1])) };
      const [p, d, s, ru, rna, pl, fts, rl, eul, bi, cs, alb] = await Promise.all([
        FA.searchPartecipate(query, { limit: 5 }).catch(() => null),
        FA.searchDonazioni(query, { limit: 5 }).catch(() => null),
        FA.searchSovvenzioni(query, { limit: 6 }).catch(() => null),
        FA.searchRunts(query, { limit: 5 }).catch(() => null),
        FA.searchRnaAiutiPg(query, { limit: 5 }).catch(() => null),
        FA.searchPerlapa(query, { limit: 5 }).catch(() => null),
        FA.searchEuFts(query, { limit: 5 }).catch(() => null),
        FA.searchRatingLegalita(query, { limit: 5 }).catch(() => null),
        FA.searchEuLobby(query, { limit: 5 }).catch(() => null),
        FA.searchBancaItalia(query, { limit: 5 }).catch(() => null),
        FA.searchConsob(query, { limit: 5 }).catch(() => null),
        FA.searchAlbiPretori(query, { limit: 5 }).catch(() => null),
      ]);
      const qlAll = String(query || '').toLowerCase();
      const ustatHits = (window.ATENEI_USTAT_DATA && window.ATENEI_USTAT_DATA.atenei || []).filter(x => `${x.nome} ${x.reg}`.toLowerCase().includes(qlAll)).slice(0, 4);
      const anomHits = (window.ANOMALIE_INCROCIATE_DATA && window.ANOMALIE_INCROCIATE_DATA.triangoloLobbyFondi || []).filter(x => `${x.nome} ${x.cf}`.toLowerCase().includes(qlAll)).slice(0, 4);
      return { ok: true, archive: 'all', partecipate: p ? p.rows : [], donazioni: d ? d.rows : [], sovvenzioni: s ? s.rows : [], runts: ru ? ru.rows : [], rnaAiuti: rna ? rna.rows : [], perlapa: pl ? pl.rows : [], euFts: fts ? fts.rows : [], ratingLegalita: rl ? rl.rows : [], euLobby: eul ? eul.rows : [], bancaItaliaSanzioni: bi ? bi.rows : [], consobSanzioni: cs ? cs.rows : [], albiPretoriAtti: alb ? alb.rows : [], murUstatAtenei: ustatHits, anomalieIncrociate: anomHits };
    } catch (e) {
      return { ok: false, error: String(e && e.message || e) };
    }
  }

  async function toolSearchTar10k(query, cat, region) {
    if (!window.GIURISPRUDENZA_SEARCH || typeof window.GIURISPRUDENZA_SEARCH.search !== 'function') {
      return toolGetGiustiziaBandi('tar', query);
    }
    try {
      const res = await window.GIURISPRUDENZA_SEARCH.search(query || '', { cat: cat || '', reg: region || '', limit: 12 });
      return {
        ok: true,
        archivioIntegraleTotale: res.indexedTotal,
        trovate: res.total,
        accolti: res.accolti,
        respinti: res.respinti,
        conCig: res.withCig,
        top: res.rows.map(r => ({
          corte: r.court,
          data: r.dt,
          numero: `${r.num}/${r.yr}`,
          categoria: r.cat,
          esito: r.esito,
          comune: r.comune || '',
          cig: r.cig || '',
          oggetto: (r.ogg || '').slice(0, 150),
        })),
      };
    } catch (e) {
      return toolGetGiustiziaBandi('tar', query);
    }
  }

  async function toolSearch5x1000(query, region) {
    if (!window.CINQUEMILLE_SEARCH || typeof window.CINQUEMILLE_SEARCH.search !== 'function') {
      return { ok: false, error: 'Archivio integrale 80.610 enti 5×1000 non caricato.' };
    }
    try {
      const res = await window.CINQUEMILLE_SEARCH.search(query || '', { reg: region || '', limit: 15 });
      return {
        ok: true,
        annoFinanziario: res.af,
        entiIndicizzatiTotali: res.indexedTotal,
        trovati: res.total,
        totaleEurFmt: fmtEur(res.totalEur),
        totaleScelte: res.totalScelte,
        top: res.rows.map(r => ({
          cf: r.cf,
          nome: r.nome,
          regione: r.reg,
          comune: `${r.comune} (${r.pr})`,
          categoria: r.cat,
          scelte: r.scelte,
          importo5x1000: fmtEur(r.eur),
          importoEurNum: r.eur,
        })),
      };
    } catch (e) {
      return { ok: false, error: String(e && e.message || e) };
    }
  }

  async function toolSearchCig6m(regionSlug, keywords, enteCf, impresaPiva) {
    const slugMap = {
      lazio: 'lazio', roma: 'lazio', lombardia: 'lombardia', milano: 'lombardia', campania: 'campania', napoli: 'campania',
      sicilia: 'sicilia', palermo: 'sicilia', veneto: 'veneto', venezia: 'veneto', piemonte: 'piemonte', torino: 'piemonte',
      toscana: 'toscana', firenze: 'toscana', puglia: 'puglia', bari: 'puglia', calabria: 'calabria', sardegna: 'sardegna',
      liguria: 'liguria', genova: 'liguria', marche: 'marche', abruzzo: 'abruzzo', umbria: 'umbria', basilicata: 'basilicata',
      molise: 'molise', trento: 'trentino-alto-adige', trentino: 'trentino-alto-adige', bolzano: 'trentino-alto-adige',
      emilia: 'emilia-romagna', bologna: 'emilia-romagna', friuli: 'friuli-venezia-giulia', aosta: 'valle-d-aosta',
      nazionale: 'nazionale', centrale: 'nazionale',
    };
    const rLow = norm(regionSlug || '');
    let sreg = 'nazionale';
    for (const [k, v] of Object.entries(slugMap)) {
      if (rLow.includes(k)) { sreg = v; break; }
    }
    const params = { sreg, sq: String(keywords || '').trim(), ssa: String(enteCf || '').trim(), swin: String(impresaPiva || '').trim() };
    if (window.ALEPH_SEARCH && window.ALEPH_SEARCH.open) {
      window.ALEPH_SEARCH.open(params, 'cig');
    } else if (window.CIG_SEARCH && window.CIG_SEARCH.init) {
      if (window.OSS_API) window.OSS_API.switchTab('cerca');
      window.CIG_SEARCH.init(params);
    }
    let direct = null;
    if (window.CIG_SEARCH && typeof window.CIG_SEARCH.queryDirect === 'function') {
      try {
        const timeoutP = new Promise(resolve => setTimeout(() => resolve(null), 12000));
        direct = await Promise.race([
          window.CIG_SEARCH.queryDirect({ ...params, limit: 10 }),
          timeoutP,
        ]);
      } catch (_) {}
    }
    return {
      ok: true,
      openedLiveSearch: true,
      shard: sreg,
      keywords: params.sq,
      ente: params.ssa,
      impresa: params.swin,
      kpi: direct ? direct.kpi : null,
      topWinners: direct ? direct.topWinners : [],
      topRows: direct ? direct.topRows : [],
      elapsedMs: direct ? direct.elapsedMs : null,
      capped: direct ? direct.capped : false,
    };
  }

  async function extractTextFromUploadedFile(file) {
    if (!file) return '';
    const name = String(file.name || '').toLowerCase();
    if (!name.endsWith('.pdf')) {
      return (await file.text()).slice(0, 60000);
    }
    const buf = await file.arrayBuffer();
    const bytes = new Uint8Array(buf);
    const latin = new TextDecoder('latin1').decode(bytes);
    const chunks = [];

    const extractPdfOps = (s) => {
      // Extract literal strings from Tj and TJ operators
      const rxTj = /\(([^()\\]*(?:\\.[^()\\]*)*)\)\s*Tj/g;
      let m;
      while ((m = rxTj.exec(s)) !== null) {
        const cleaned = m[1].replace(/\\([()\\])/g, '$1').replace(/\\n/g, ' ').replace(/\\r/g, ' ').replace(/\\t/g, ' ');
        if (cleaned.trim()) chunks.push(cleaned);
      }
      const rxArr = /\[([^\]]+)\]\s*TJ/g;
      while ((m = rxArr.exec(s)) !== null) {
        const parts = [];
        const innerRx = /\(([^()\\]*(?:\\.[^()\\]*)*)\)/g;
        let im;
        while ((im = innerRx.exec(m[1])) !== null) {
          parts.push(im[1].replace(/\\([()\\])/g, '$1'));
        }
        if (parts.length) chunks.push(parts.join(''));
      }
    };

    extractPdfOps(latin);

    // Also decompress FlateDecode streams natively via DecompressionStream (zero external libs!)
    if (typeof DecompressionStream === 'function') {
      const streamRx = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
      let sm;
      let count = 0;
      while ((sm = streamRx.exec(latin)) !== null && count < 40) {
        count++;
        const startIdx = sm.index + sm[0].indexOf('\n') + 1;
        const rawLen = sm[1].length;
        if (rawLen < 8 || rawLen > 2_000_000) continue;
        const slice = bytes.subarray(startIdx, startIdx + rawLen);
        if (slice[0] !== 0x78) continue; // zlib header check
        try {
          const ds = new DecompressionStream('deflate');
          const outBuf = await new Response(new Blob([slice]).stream().pipeThrough(ds)).arrayBuffer();
          const dec = new TextDecoder('latin1').decode(new Uint8Array(outBuf));
          extractPdfOps(dec);
        } catch (_) {}
      }
    }

    let full = chunks.join(' ').replace(/\s+/g, ' ').trim();
    if (full.length < 40) {
      // Fallback: harvest readable ASCII runs (P.IVA, CIG, CUP, entity headers)
      full = (latin.match(/[A-Za-z0-9À-ÿ.,;:\/'’\-€% ]{6,}/g) || []).join(' ').replace(/\s+/g, ' ').trim();
    }
    return full.slice(0, 60000);
  }

  let lastDocAudit = null;

  function toolAnalyzeExternalDocument(rawText, filename) {
    const CF16_RX = /\b[A-Z]{6}[0-9]{2}[A-EHLMPR-T][0-9]{2}[A-Z][0-9]{3}[A-Z]\b/g;
    const cf16Matches = String(rawText || '').match(CF16_RX) || [];
    const safeText = String(rawText || '').replace(CF16_RX, '[CF-PF-OSCURATO]');

    // 1. Extract 11-digit P.IVA / CF PG
    const pivaSet = new Set();
    const pivaRx = /\b(\d{11})\b/g;
    let m;
    while ((m = pivaRx.exec(safeText)) !== null) {
      const v = m[1];
      if (!/^0{11}$|^9{11}$|^(19|20)\d{9}$/.test(v)) pivaSet.add(v);
      if (pivaSet.size >= 25) break;
    }

    // 2. Extract 10-char CIG codes (explicit "CIG ..." or standard ANAC prefixes)
    const cigSet = new Set();
    const cigExpRx = /\bCIG[\s.:#\-]*([A-Z0-9]{10})\b/gi;
    while ((m = cigExpRx.exec(safeText)) !== null) {
      const c = m[1].toUpperCase();
      if (/[0-9]/.test(c)) cigSet.add(c);
    }
    const cigStdRx = /\b([ZB][0-9A-F]{9})\b/g;
    while ((m = cigStdRx.exec(safeText)) !== null && cigSet.size < 20) cigSet.add(m[1].toUpperCase());

    // 3. Extract 15-char CUP codes
    const cupSet = new Set();
    const cupRx = /\b([A-Z][0-9]{2}[A-Z][0-9]{11})\b/g;
    while ((m = cupRx.exec(safeText)) !== null && cupSet.size < 15) cupSet.add(m[1]);

    // 4. Extract named PG companies & PA entities
    const entNames = new Set();
    const pgRx = /\b([A-Z][A-Z0-9'’&.\-\s]{2,42}\s+(?:S\.?P\.?A\.?|S\.?R\.?L\.?|S\.?C\.?A\.?R\.?L\.?|SOC\.?\s*COOP\.?|COOPERATIVA|CONSORZIO|FONDAZIONE|S\.?A\.?S\.?|S\.?N\.?C\.?))\b/gi;
    while ((m = pgRx.exec(safeText)) !== null && entNames.size < 12) {
      const clean = m[1].replace(/\s+/g, ' ').trim();
      if (clean.length >= 6) entNames.add(clean);
    }
    const paRx = /\b((?:COMUNE\s+DI|REGIONE|UNIVERSIT[AÀ]['’]?(?:\s+DEGLI\s+STUDI)?\s+DI|ASL|A\.?S\.?L\.?|AZIENDA\s+SANITARIA\s+LOCALE|MINISTERO\s+DE[A-Z']+)[A-ZÀ-Ù'’\-\s]{2,36})/gi;
    while ((m = paRx.exec(safeText)) !== null && entNames.size < 16) {
      const clean = m[1].replace(/\s+/g, ' ').trim();
      if (clean.length >= 6) entNames.add(clean);
    }

    // 5. Cross-check ALL extracted identifiers across platform databases!
    const findings = [];
    const seenKey = new Set();
    const pushFinding = (key, obj) => { if (!seenKey.has(key)) { seenKey.add(key); findings.push(obj); } };

    const osList = (window.OPENSANCTIONS_DATA && window.OPENSANCTIONS_DATA.crossMatches) || [];
    const agList = (window.AGCM_CDC_DATA && window.AGCM_CDC_DATA.entityCross) || [];
    const radar = window.ANAC_RADAR || {};
    const mp = window.MEF_PARTECIPATE || {};
    const dp = [...((window.DONAZIONI_PARTITI_DATA && window.DONAZIONI_PARTITI_DATA.anacCross) || []), ...((window.DONAZIONI_PARTITI_DATA && window.DONAZIONI_PARTITI_DATA.topDonors) || [])];
    const lb = (window.POLITICA_BILANCIO_DATA && window.POLITICA_BILANCIO_DATA.lobbyCross) || [];

    const checkCode = (code) => {
      const o = osList.find(x => x.itCf === code);
      if (o) pushFinding(`os_${code}`, { sev: 'ALTA', fonte: 'OpenSanctions / EU EDES', soggetto: `${o.name} (${code})`, dettaglio: `${o.dataset} — ${o.sanctions} · Appalti ANAC: ${fmtEur(o.itEur || 0)}` });
      const ag = agList.find(x => x.cf === code);
      if (ag) pushFinding(`ag_${code}`, { sev: 'ALTA', fonte: 'Antitrust AGCM', soggetto: `${ag.nome} (${code})`, dettaglio: `Procedimenti: ${(ag.casesRif || []).join(', ')} · Appalti ANAC: ${fmtEur(ag.anacEur || 0)}` });
      const sup = (radar.suppliers || []).find(s => s.cf === code);
      if (sup) pushFinding(`sup_${code}`, { sev: 'MEDIA', fonte: 'ANAC Top Fornitori 10a', soggetto: `${sup.n} (P.IVA ${code})`, dettaglio: `${fmtEur(sup.eur)} su ${fmtInt(sup.cnt)} CIG in ${sup.ents} enti PA (score ${sup.sc || 0})` });
      const ent = (radar.entities || []).find(e => e.cf === code);
      if (ent) pushFinding(`ent_${code}`, { sev: 'INFO', fonte: 'ANAC Ente PA 10a', soggetto: `${ent.n} (CF ${code})`, dettaglio: `${fmtEur(ent.eur)} su ${fmtInt(ent.cnt)} CIG · ${ent.dPct}% senza gara · ${ent.spC} cluster RF1` });
      const rf1 = (radar.splits || []).filter(s => s.cfSa === code || s.cfW === code);
      if (rf1.length) pushFinding(`rf1_${code}`, { sev: 'ALTA', fonte: 'ANAC RF1 Diretti Ripetuti', soggetto: `${rf1[0].sa} → ${rf1[0].w}`, dettaglio: `${rf1.length} cluster RF1 trovati (es. ${rf1[0].cnt} diretti · ${fmtEur(rf1[0].tot)} · CIG ${rf1[0].cig})` });
      const loss = (mp.losses || []).find(x => x.cf === code);
      if (loss) pushFinding(`mp_${code}`, { sev: 'MEDIA', fonte: 'MEF Partecipate TUSP', soggetto: `${loss.n} (${code})`, dettaglio: `${loss.lYrs} anni in perdita · Ris. 2023 ${fmtEur(loss.r23 || 0)} · Socio: ${loss.topS}` });
      const don = dp.find(d => (d.anacCf || d.cf) === code);
      if (don) {
        const dFams = (don.families || don.fams || []).map(f => Array.isArray(f) ? f[0] : f).filter(Boolean);
        pushFinding(`don_${code}`, { sev: 'MEDIA', fonte: 'Donazioni Partiti PG (L. 3/19)', soggetto: `${don.nome} (${code})`, dettaglio: `Donati ${fmtEur(don.donEur ?? don.eur ?? 0)} a ${dFams.join(', ')} · Appalti ANAC: ${fmtEur(don.anacEur || 0)}` });
      }
      const lob = lb.find(l => l.anacCf === code);
      if (lob) pushFinding(`lob_${code}`, { sev: 'MEDIA', fonte: 'Lobbying Camera × ANAC', soggetto: `${lob.nome} (${code})`, dettaglio: `Iscritto Registro Lobby Camera (${lob.cat}) · Appalti ANAC: ${fmtEur(lob.anacEur || 0)}` });
      const tesRows = (window.TESORETTO_ODG_DATA && window.TESORETTO_ODG_DATA.rows) || [];
      const tesHit = tesRows.find(r => (r.cfs || []).includes(code));
      if (tesHit) pushFinding(`tes_${code}`, { sev: tesHit.z5 ? 'ALTA' : 'MEDIA', fonte: `Tesoretto OdG (${tesHit.law})`, soggetto: `${tesHit.ben} (${code})`, dettaglio: `Contributo ${fmtEur(tesHit.tot)} · ${tesHit.z5 ? '⚠ € 0 nel 5×1000 AdE (su 80.610 enti)' : (tesHit.eur5 != null ? `5×1000: ${fmtEur(tesHit.eur5)} (${tesHit.ratio5}×)` : tesHit.cat)} · ${(tesHit.fin || '').slice(0, 90)}` });
    };

    pivaSet.forEach(checkCode);
    const pivaValidations = Array.from(pivaSet).map(validateItalianPiva).filter(Boolean);

    // Cross-check extracted CIGs against ANAC RF1 splits, atypical cases & TAR rulings
    cigSet.forEach(cig => {
      const sp = (radar.splits || []).find(s => String(s.cig || '').toUpperCase() === cig);
      if (sp) pushFinding(`cig_sp_${cig}`, { sev: 'ALTA', fonte: 'ANAC RF1 (CIG)', soggetto: `CIG ${cig} · ${sp.sa} → ${sp.w}`, dettaglio: `${sp.cnt} affidamenti diretti ripetuti (${fmtEur(sp.tot)}) · ${sp.ogg}` });
      const cs = (radar.cases || []).find(c => String(c.cig || '').toUpperCase() === cig);
      if (cs) pushFinding(`cig_cs_${cig}`, { sev: 'MEDIA', fonte: 'ANAC Bandi Atipici (CIG)', soggetto: `CIG ${cig} · ${cs.sa}`, dettaglio: `${fmtEur(cs.eur)} · ${cs.why || cs.flg || ''} · ${(cs.ogg || '').slice(0, 90)}` });
      const tr = ((window.GIURISPRUDENZA_DATA && window.GIURISPRUDENZA_DATA.rulings) || []).find(r => String(r.cig || '').toUpperCase() === cig);
      if (tr) pushFinding(`cig_tr_${cig}`, { sev: 'ALTA', fonte: 'Sentenza TAR/CdS (CIG)', soggetto: `CIG ${cig} · ${tr.court} ${tr.num}/${tr.yr}`, dettaglio: `${tr.esito} — ${(tr.obj || '').slice(0, 100)}` });
    });

    // Cross-check extracted company & PA names
    entNames.forEach(nm => {
      const deep = toolInspectEntityDeep(nm);
      if (deep && deep.found) {
        if (deep.opensanctionsEdes && deep.opensanctionsEdes.length) {
          const o = deep.opensanctionsEdes[0];
          pushFinding(`os_nm_${o.itCf || o.name}`, { sev: 'ALTA', fonte: 'OpenSanctions / EU EDES', soggetto: `${o.name}${o.itCf ? ' (' + o.itCf + ')' : ''}`, dettaglio: `${o.dataset} — ${o.sanctions} · ANAC: ${fmtEur(o.itEur || 0)}` });
        }
        if (deep.agcmAntitrust && deep.agcmAntitrust.length) {
          const ag = deep.agcmAntitrust[0];
          pushFinding(`ag_nm_${ag.cf || ag.nome}`, { sev: 'ALTA', fonte: 'Antitrust AGCM', soggetto: `${ag.nome}${ag.cf ? ' (' + ag.cf + ')' : ''}`, dettaglio: `Casi ${(ag.casesRif || []).join(', ')} · ANAC: ${fmtEur(ag.anacEur || 0)}` });
        }
        if (deep.fornitoreAnac && deep.cf) {
          pushFinding(`sup_nm_${deep.cf}`, { sev: 'MEDIA', fonte: 'ANAC Top Fornitori 10a', soggetto: `${deep.nome} (${deep.cf})`, dettaglio: `${deep.fornitoreAnac.volume10aFmt} su ${fmtInt(deep.fornitoreAnac.nCig)} CIG in ${deep.fornitoreAnac.entiServiti} enti` });
        } else if (deep.appaltiAnac && deep.cf) {
          pushFinding(`ent_nm_${deep.cf}`, { sev: 'INFO', fonte: 'ANAC Ente PA 10a', soggetto: `${deep.nome} (CF ${deep.cf})`, dettaglio: `${deep.appaltiAnac.volume10aFmt} su ${fmtInt(deep.appaltiAnac.nCig)} CIG · Score ${deep.appaltiAnac.rischioScore}/10 · ${deep.appaltiAnac.direttiRipetutiClusterCnt} RF1` });
        }
      }
    });

    const sevOrder = { ALTA: 0, MEDIA: 1, INFO: 2 };
    findings.sort((a, b) => (sevOrder[a.sev] ?? 9) - (sevOrder[b.sev] ?? 9));

    lastDocAudit = {
      filename: filename || 'Documento / Delibera incollata',
      charsAnalyzed: safeText.length,
      cf16RedactedCount: cf16Matches.length,
      pivas: Array.from(pivaSet),
      pivaValidations,
      cigs: Array.from(cigSet),
      cups: Array.from(cupSet),
      entities: Array.from(entNames),
      findings,
    };
    return { ok: true, ...lastDocAudit };
  }

  // =========================================================================
  // 1C. HIGH-RES EDITORIAL CHART RENDERER (Chart.js -> PNG for Sheet/DOCX/PDF)
  // =========================================================================
  const CHART_PALETTE = ['#1d4ed8', '#0f766e', '#b91c1c', '#b45309', '#6d28d9', '#0284c7', '#059669', '#dc2626', '#475569', '#0b1f3a'];
  const CHART_COLOR_WORDS = {
    rosso: '#b91c1c', red: '#b91c1c', bordeaux: '#881337',
    blu: '#1d4ed8', blue: '#1d4ed8', navy: '#0b1f3a', azzurro: '#0284c7',
    verde: '#047857', green: '#047857', petrolio: '#0f766e',
    viola: '#6d28d9', arancione: '#c2410c', oro: '#b45309', giallo: '#ca8a04',
    nero: '#0f172a', grigio: '#475569',
  };

  function resolveChartColor(c, fallbackIdx) {
    if (!c) return CHART_PALETTE[fallbackIdx % CHART_PALETTE.length];
    const s = String(c).trim();
    if (/^#[0-9a-f]{3,6}$/i.test(s) || /^rgb/i.test(s)) return s;
    return CHART_COLOR_WORDS[s.toLowerCase().replace(/\s+/g, '')] || CHART_PALETTE[fallbackIdx % CHART_PALETTE.length];
  }

  function parseItalianNum(raw) {
    if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
    const s = String(raw == null ? '' : raw).trim();
    if (!s) return NaN;
    const isMld = /\bmld\b|miliard/i.test(s);
    const isM = !isMld && /(?:^|\s|\d)m\b|milion/i.test(s);
    const m = s.match(/-?\d{1,3}(?:\.\d{3})*(?:,\d+)?|-?\d+(?:[.,]\d+)?/);
    if (!m) return NaN;
    let tok = m[0];
    if (tok.includes('.') && tok.includes(',')) tok = tok.replace(/\./g, '').replace(',', '.');
    else if (tok.includes(',')) tok = tok.replace(',', '.');
    else if (/^\-?\d{1,3}(\.\d{3})+$/.test(tok)) tok = tok.replace(/\./g, '');
    let n = Number(tok);
    if (!Number.isFinite(n)) return NaN;
    if (isMld) n *= 1000; // normalize to M if mixed with M
    return n;
  }

  function renderEditorialChartDataUrl(spec) {
    if (!window.Chart) throw new Error('Libreria Chart.js non caricata');
    const cTypeRaw = String(spec.chart_type || 'bar').trim();
    const isHoriz = cTypeRaw === 'horizontalBar';
    const cjsType = isHoriz ? 'bar' : (['bar', 'line', 'pie', 'doughnut'].includes(cTypeRaw) ? cTypeRaw : 'bar');
    const labels = (Array.isArray(spec.labels) ? spec.labels : []).map(x => String(x == null ? '' : x).slice(0, 38));
    if (!labels.length) throw new Error('Servono almeno 2 etichette per generare il grafico.');

    const rawDatasets = Array.isArray(spec.datasets) && spec.datasets.length
      ? spec.datasets
      : [{ label: spec.dataset_label || spec.unit || 'Valore', values: Array.isArray(spec.values) ? spec.values : [], color: spec.color || '' }];

    const customColors = Array.isArray(spec.colors) ? spec.colors : [];
    const isCircular = cjsType === 'pie' || cjsType === 'doughnut';
    const unit = String(spec.unit || '').trim();

    const datasets = rawDatasets.map((ds, di) => {
      const vals = (Array.isArray(ds.values) ? ds.values : []).map(v => {
        const n = parseItalianNum(v);
        return Number.isFinite(n) ? n : 0;
      });
      const baseCol = resolveChartColor(ds.color || customColors[di] || spec.color, di);
      return {
        label: String(ds.label || `Serie ${di + 1}`),
        data: vals,
        backgroundColor: isCircular
          ? labels.map((_, li) => resolveChartColor(customColors[li], li))
          : (cjsType === 'line' ? baseCol + '22' : (rawDatasets.length === 1 && customColors.length > 1 ? labels.map((_, li) => resolveChartColor(customColors[li], li)) : baseCol)),
        borderColor: isCircular ? '#ffffff' : baseCol,
        borderWidth: isCircular ? 2 : (cjsType === 'line' ? 3 : 0),
        borderRadius: cjsType === 'bar' ? 5 : 0,
        tension: cjsType === 'line' ? 0.25 : 0,
        fill: cjsType === 'line' && rawDatasets.length === 1,
        pointRadius: cjsType === 'line' ? 4 : 0,
      };
    });

    // 1. Render Chart.js on offscreen canvas
    const chartW = 1300, chartH = 560;
    const cCan = document.createElement('canvas');
    cCan.width = chartW;
    cCan.height = chartH;
    const cCtx = cCan.getContext('2d');
    const chartInst = new window.Chart(cCtx, {
      type: cjsType,
      data: { labels, datasets },
      options: {
        responsive: false,
        animation: false,
        devicePixelRatio: 1,
        indexAxis: isHoriz ? 'y' : 'x',
        layout: { padding: { top: 10, right: 24, bottom: 10, left: 10 } },
        plugins: {
          legend: {
            display: isCircular || datasets.length > 1,
            position: isCircular ? 'right' : 'top',
            labels: { font: { family: 'system-ui, Segoe UI, sans-serif', size: 14, weight: '600' }, color: '#1e293b', boxWidth: 14, padding: 14 },
          },
          tooltip: { enabled: false },
        },
        scales: isCircular ? {} : {
          x: {
            grid: { color: isHoriz ? '#e2e8f0' : 'transparent' },
            ticks: { font: { size: 13 }, color: '#334155', callback: (v, i) => isHoriz ? `${v}${unit ? ' ' + unit : ''}` : (labels[i] || v) },
          },
          y: {
            beginAtZero: true,
            grid: { color: isHoriz ? 'transparent' : '#e2e8f0' },
            ticks: { font: { size: 13 }, color: '#334155', callback: (v, i) => isHoriz ? (labels[i] || v) : `${v}${unit ? ' ' + unit : ''}` },
          },
        },
      },
    });
    chartInst.update('none');

    // 2. Compose clean FT-style editorial card canvas (1400x820)
    const W = 1400, H = 820;
    const outCan = document.createElement('canvas');
    outCan.width = W;
    outCan.height = H;
    const ctx = outCan.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);

    const accent = resolveChartColor(spec.color || customColors[0], 0);
    ctx.fillStyle = accent;
    ctx.fillRect(48, 30, 88, 5);

    ctx.fillStyle = '#64748b';
    ctx.font = '700 14px system-ui, Segoe UI, sans-serif';
    ctx.fillText('OSSERVATORIO SPESA PUBBLICA ITALIA  ·  GRAFICO VERIFICATO SU DATI UFFICIALI', 48, 58);

    ctx.fillStyle = '#0b1f3a';
    ctx.font = '700 28px Georgia, "Times New Roman", serif';
    ctx.fillText(String(spec.title || 'Grafico Analitico').slice(0, 82), 48, 96);

    const subStr = [spec.subtitle || '', unit ? `Unità: ${unit}` : ''].filter(Boolean).join('  ·  ');
    if (subStr) {
      ctx.fillStyle = '#475569';
      ctx.font = '400 17px system-ui, Segoe UI, sans-serif';
      ctx.fillText(subStr.slice(0, 115), 48, 126);
    }

    ctx.drawImage(cCan, 50, 152, chartW, chartH);

    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(48, 742);
    ctx.lineTo(W - 48, 742);
    ctx.stroke();

    ctx.fillStyle = '#64748b';
    ctx.font = 'italic 14px system-ui, Segoe UI, sans-serif';
    const footSrc = `Fonte: ${spec.source || 'Osservatorio Spesa Pubblica Italia (Open Data ufficiali)'}`;
    ctx.fillText(footSrc.slice(0, 125), 48, 770);
    if (spec.filters_desc) {
      ctx.fillText(`Filtri: ${String(spec.filters_desc).slice(0, 125)}`, 48, 794);
    }

    chartInst.destroy();
    return { imageDataUrl: outCan.toDataURL('image/png'), imgAspect: W / H };
  }

  // =========================================================================
  // 1D. LIVE SCREEN CONTEXT, FOIA GENERATOR & LEGAL PRE-PUBLICATION AUDIT
  // =========================================================================
  function buildLiveScreenContextForAi() {
    if (!window.OSS_API || !window.OSS_API.getScreenContext) return '';
    const sc = window.OSS_API.getScreenContext();
    if (!sc) return '';
    const isVis = (el) => {
      if (!el || el.offsetParent === null) return false;
      if (el.closest('#oss-agent-drawer, #oss-ai-drawer, .oss-ag-drawer, .oss-ag-modal')) return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    };
    const cleanTxt = (s, max = 140) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, max);

    const lines = ['\n\n=== STATO LIVE DELLO SCHERMO UTENTE (DOM VISIBILE IN QUESTO ISTANTE) ==='];
    const crumbEl = document.querySelector('#oss-shell-crumb, .oss-breadcrumb');
    const crumb = crumbEl ? cleanTxt(crumbEl.textContent, 120) : '';
    lines.push(`Vista attiva: ${sc.activeTab}${sc.anacSubView ? ' / ' + sc.anacSubView : ''}${sc.politicaSubTab ? ' / ' + sc.politicaSubTab : ''}${sc.expSubView ? ' / ' + sc.expSubView : ''}${crumb ? ` (Breadcrumb: ${crumb})` : ''}`);

    // Active visible sub-tabs / pills / headings
    const mainRoot = document.querySelector('.oss-main-content, main, #app-main') || document.body;
    const activePills = Array.from(mainRoot.querySelectorAll('.oss-ctx-pill.active, .seg-btn.active, .tab-btn.active, button.btn-primary[data-uni-st], button.btn-primary[data-c5s]'))
      .filter(isVis)
      .map(el => cleanTxt(el.textContent, 65))
      .filter(Boolean);
    if (activePills.length) lines.push(`Schede / Sotto-viste attive sullo schermo: ${Array.from(new Set(activePills)).slice(0, 6).join(' · ')}`);

    const headings = Array.from(mainRoot.querySelectorAll('h1, h2, h3, h4'))
      .filter(isVis)
      .map(el => cleanTxt(el.textContent, 100))
      .filter(Boolean);
    if (headings.length) lines.push(`Titoli visibili in pagina: ${Array.from(new Set(headings)).slice(0, 5).join(' | ')}`);

    const flt = [
      sc.region ? `Regione=${sc.region}` : '',
      sc.year ? `Anno=${sc.year}` : '',
      sc.proxy ? `Indicatore=${sc.proxy}` : '',
      sc.alephQuery ? `Ricerca Aleph="${sc.alephQuery}"` : '',
    ].filter(Boolean);
    // Also collect visible non-empty filter inputs/selects inside the active view
    const visInputs = Array.from(mainRoot.querySelectorAll('input[type="text"], input[type="search"], select'))
      .filter(el => isVis(el) && !el.closest('.oss-topbar, header'))
      .map(el => {
        if (el.tagName === 'SELECT') {
          const opt = el.options && el.options[el.selectedIndex];
          const v = opt ? cleanTxt(opt.textContent, 40) : '';
          return v && !/^tutt|^qualsiasi/i.test(v) ? v : '';
        }
        const v = cleanTxt(el.value, 50);
        return v ? `filtro="${v}"` : '';
      })
      .filter(Boolean);
    if (flt.length || visInputs.length) lines.push(`Filtri attivi visibili: ${Array.from(new Set(flt.concat(visInputs))).slice(0, 8).join(' · ')}`);

    // Visible tables: exact column headers + first 5 visible rows so "cosa vogliono dire queste colonne?" is 100% grounded!
    const visTables = Array.from(mainRoot.querySelectorAll('table')).filter(isVis).slice(0, 2);
    if (visTables.length) {
      lines.push('TABELLE VISIBILI ORA SULLO SCHERMO:');
      visTables.forEach((tbl, ti) => {
        const hdrs = Array.from(tbl.querySelectorAll('thead th')).map(th => cleanTxt(th.textContent, 60)).filter(Boolean);
        if (hdrs.length) {
          lines.push(`- Tabella #${ti + 1} — Colonne esatte (${hdrs.length}): ${hdrs.join(' | ')}`);
        }
        const bodyRows = Array.from(tbl.querySelectorAll('tbody tr')).slice(0, 5);
        bodyRows.forEach((tr, ri) => {
          const cells = Array.from(tr.querySelectorAll('td')).map(td => cleanTxt(td.textContent, 55));
          if (cells.length) lines.push(`  Riga ${ri + 1}: ${cells.join(' | ')}`);
        });
      });
    }

    if (sc.comparedComuni && sc.comparedComuni.length) lines.push(`Comuni nel Confronto: ${sc.comparedComuni.join(', ')}`);

    // Open drawers in foreground (Comune, Politica/Tesoretto, Università/Bandi/TAR)
    if (sc.drawerOpen && sc.drawerTitle) {
      lines.push(`>>> SCHEDA APERTA IN PRIMO PIANO (DRAWER COMUNE): ${sc.drawerTitle}${sc.drawerSub ? ' — ' + sc.drawerSub : ''}`);
      if (sc.drawerComune) {
        const dc = sc.drawerComune;
        lines.push(`Dati Comune aperto: CF=${dc.cf}, Pop=${fmtInt(dc.pop)}, Entrate25=${fmtEur(dc.totE)}, Uscite25=${fmtEur(dc.totU)}, DebitoPCC=${dc.deb25 != null ? fmtEur(dc.deb25) : 'n/d'}, TMR=${dc.tmr25 != null ? dc.tmr25 + 'gg' : 'n/d'}, Recidiva=${dc.recAny}/9`);
      }
    }
    const polDr = document.querySelector('#pol-drawer-backdrop.open #pol-dr-head');
    if (polDr) lines.push(`>>> SCHEDA APERTA IN PRIMO PIANO (POLITICA/BILANCIO): ${cleanTxt(polDr.textContent, 180)}`);
    const uniDr = document.querySelector('#uni-detail-bd.open #uni-detail-head');
    if (uniDr) lines.push(`>>> SCHEDA APERTA IN PRIMO PIANO (UNIVERSITÀ/CONCORSI): ${cleanTxt(uniDr.textContent, 180)}`);

    lines.push('REGOLA SCHERMATA LIVE: Se l\'utente chiede "cosa vogliono dire queste colonne", "spiega questa tabella", "cos\'è questo numero" o usa dimostrativi ("questo/questa/qui"), rispondi ESCLUSIVAMENTE riferendoti alle colonne, titoli e righe reali elencati sopra in questo blocco (MAI a ricerche passate o sezioni non visibili!).');
    return lines.join('\n');
  }
  window.OSS_GET_LIVE_SCREEN_CTX = buildLiveScreenContextForAi;

  function toolGenerateFoiaDraft(args) {
    const a = args || {};
    const sc = (window.OSS_API && window.OSS_API.getScreenContext) ? window.OSS_API.getScreenContext() : null;
    const rep = (window.OSS_REPORTS_API && window.OSS_REPORTS_API.getFullContext) ? window.OSS_REPORTS_API.getFullContext(null, 15) : null;

    let query = String(a.ente || '').trim();
    if (!query && sc && sc.drawerOpen && sc.drawerTitle) query = sc.drawerTitle.replace(/\s*\([^)]*\)\s*$/, '').trim();
    if (!query && rep && rep.title) {
      const m = rep.title.match(/[—\-:]\s*(.+)$/);
      query = (m ? m[1] : rep.title).replace(/\([^)]*\)/g, '').trim();
    }
    if (!query) return { ok: false, error: 'Indica il nome dell\'ente o apri prima una scheda/report per generare l\'istanza FOIA.' };

    const deep = toolInspectEntityDeep(query);
    const comMatch = ((window.APP_DATA && window.APP_DATA.comuni) || []).find(c => norm(c.ente) === norm(query) || norm(query).includes(norm(c.ente)));
    const enteName = (deep && deep.found && deep.nome) || (comMatch && `${comMatch.ente} (${comMatch.sigla || comMatch.prov})`) || query;
    const cf = (deep && deep.cf) || (comMatch && comMatch.cf) || '';
    const ipaRec = (cf && window.OSS_API && window.OSS_API.lookupIpaPec) ? window.OSS_API.lookupIpaPec(cf) : null;
    const pec = (ipaRec && (ipaRec.pec || ipaRec.p)) || 'PEC istituzionale da verificare su indicepa.gov.it';
    const addr = (ipaRec && (ipaRec.addr || ipaRec.a)) || '';

    // Collect concrete evidence items (RF1 direct awards, CIGs, suppliers) from args, deep audit, or active report
    const items = [];
    if (Array.isArray(a.cigs) && a.cigs.length) {
      items.push(`- Determine di affidamento, verbali di gara, relazioni RUP e atti di liquidazione relativi ai seguenti codici CIG: ${a.cigs.join(', ')}.`);
    }
    const rf1Ex = (deep && deep.appaltiAnac && deep.appaltiAnac.esempiDirettiRipetutiRf1) || [];
    rf1Ex.slice(0, 5).forEach(x => {
      items.push(`- Determine di affidamento diretto, attestazioni sul rispetto del principio di rotazione (art. 49 D.Lgs. 36/2023) e verifica assenza di frazionamento artificioso per i ${x.nAffidamenti} affidamenti dell'anno ${x.anno} in favore di ${x.fornitore} (P.IVA ${x.piva}, totale ${fmtEur(x.totaleEur)}, oggetto: "${x.oggetto}").`);
    });
    if (!items.length && a.focus) {
      items.push(`- Atti, determine dirigenziali, contratti e prospetti di liquidazione relativi a: ${a.focus}.`);
    }
    if (!items.length) {
      items.push(`- Elenco completo delle determine di affidamento diretto e procedure negoziate senza bando degli ultimi 24 mesi, con relativi codici CIG, importi aggiudicati e motivazioni di scelta del contraente.`);
      items.push(`- Prospetto aggiornato dello stock di debito commerciale scaduto verso fornitori (PCC MEF) e relative relazioni dell'Organo di Revisione.`);
    }

    const todayIt = new Date().toLocaleDateString('it-IT');
    const subject = `Istanza di accesso civico generalizzato (FOIA) ex art. 5, comma 2, D.Lgs. 33/2013 — ${a.focus || 'Trasparenza appalti e affidamenti'} (${enteName})`;
    const bodyText = [
      `Spett.le ${enteName}`,
      `Alla c.a. del Responsabile della Prevenzione della Corruzione e della Trasparenza (RPCT) e dell'Ufficio URP / Protocollo`,
      `Invio a mezzo PEC: ${pec}`,
      '',
      `OGGETTO: ${subject}`,
      '',
      `Il/La sottoscritto/a [NOME COGNOME / REDAZIONE], ai sensi dell'art. 5, comma 2, del D.Lgs. 14 marzo 2013, n. 33 (e s.m.i.), in materia di accesso civico generalizzato (FOIA),`,
      '',
      `PREMESSO`,
      `che dall'analisi dei dati pubblici ufficiali ANAC BDNCP, Banca d'Italia SIOPE e MEF-RGS PCC risultano elementi di rilevante interesse pubblico relativi alla gestione degli affidamenti e della spesa presso ${enteName}${cf ? ` (CF ${cf})` : ''};`,
      '',
      `CHIEDE`,
      `di poter accedere ed ottenere copia in formato digitale aperto (PDF/CSV) della seguente documentazione:`,
      ...items,
      '',
      `MODALITÀ DI RISCONTRO`,
      `Si richiede l'invio gratuito della documentazione in formato elettronico all'indirizzo PEC [PROPRIA_PEC] entro il termine perentorio di 30 giorni dalla ricezione della presente (art. 5, comma 6, D.Lgs. 33/2013).`,
      '',
      `Distinti saluti,`,
      `Luogo e data: __________________, ${todayIt}`,
      `Firma: __________________________`,
    ].join('\n');

    lastFoiaDraft = {
      ente: enteName, cf, pec, addr, subject, bodyText,
      filename: `Istanza_FOIA_${enteName.replace(/[^a-zA-Z0-9]+/g, '_').slice(0, 32)}`,
    };
    if (a.auto_download_docx && window.DocxExport && window.DocxExport.downloadFoiaLetter) {
      window.DocxExport.downloadFoiaLetter(lastFoiaDraft);
    }
    return {
      ok: true,
      ente: enteName,
      cf,
      pecUfficialeIndicePa: pec,
      nDocumentiRichiesti: items.length,
      oggetto: subject,
      anteprimaTesto: bodyText.slice(0, 900),
      downloadedDocx: Boolean(a.auto_download_docx),
    };
  }

  function runDeterministicLegalAudit(rep) {
    if (!rep) return { ok: false, error: 'Nessun report attivo in Report Studio da revisionare.' };
    const RISKY_TERMS = [
      { rx: /\bcorruzion[ei]\b/i, term: 'corruzione', tip: 'Sostituisci con "indicatori statistici di rischio" o "anomalie procedurali da verificare sugli atti"' },
      { rx: /\btruff[ae]\b/i, term: 'truffa', tip: 'Evita qualificazioni penali: usa "scostamento statistico" o "criticità documentale"' },
      { rx: /\billecit[oaie]\b/i, term: 'illecito', tip: 'Usa "irregolarità potenziale" solo se preceduto da "da verificare sugli atti" (escluso il disclaimer)' },
      { rx: /\b(mazzett[ae]|tangent[ei]|bustarell[ae])\b/i, term: 'mazzette/tangenti', tip: 'Termine ad altissimo rischio querela senza sentenza passata in giudicato' },
      { rx: /\b(frode|frodi|fraudolent[oaie])\b/i, term: 'frode', tip: 'Sostituisci con "anomalia contabile/procedurale rilevata su open data"' },
      { rx: /\b(collusion[ei]|cartello\s+criminale|mafios[oaie])\b/i, term: 'collusione/mafioso', tip: 'Cita solo provvedimenti ufficiali AGCM o decreti DPR ex art. 143 TUEL con data e numero' },
      { rx: /\b(illegale|illegali|reato|reati|colpevole|colpevoli|rubat[oaie])\b/i, term: 'reato/illegale', tip: 'Riformula in chiave descrittiva/statistica citando esclusivamente la fonte ufficiale' },
    ];
    const CF16_RX = /\b[A-Z]{6}[0-9]{2}[A-EHLMPR-T][0-9]{2}[A-Z][0-9]{3}[A-Z]\b/;
    const issues = [];
    const okChecks = [];
    let score = 100;

    const scanText = (where, txt) => {
      const s = String(txt || '');
      if (!s.trim()) return;
      if (CF16_RX.test(s)) {
        issues.push({ sev: 'CRITICO GDPR', where, msg: 'Rilevato possibile Codice Fiscale di persona fisica (16 caratteri): rimuovere subito per conformità GDPR 0-PF.' });
        score -= 35;
      }
      // Ignore standard disclaimer phrase "non accertamenti di illeciti"
      const cleaned = s.replace(/non\s+(costituiscono\s+)?accertament[io]\s+di\s+illecit[io]/gi, '');
      for (const r of RISKY_TERMS) {
        if (r.rx.test(cleaned)) {
          issues.push({ sev: 'RISCHIO LEGALE', where, msg: `Termine assertivo "${r.term}" — ${r.tip}.` });
          score -= 12;
        }
      }
    };

    scanText('Titolo', rep.title);
    scanText('Sottotitolo', rep.subtitle);
    scanText('Sintesi introduttiva', rep.summary);

    const blocks = rep.blocks || [];
    let missingSrc = 0;
    let missingFlt = 0;
    let hasPrimaryIds = false;
    blocks.forEach((b, i) => {
      const loc = `Parte #${i + 1} (${(b.title || '').slice(0, 32)})`;
      scanText(loc, `${b.title} ${b.note}`);
      if (!b.source || !b.source.trim()) {
        missingSrc += 1;
        issues.push({ sev: 'FONTE MANCANTE', where: loc, msg: 'Manca l\'indicazione esplicita della fonte istituzionale (es. ANAC BDNCP, SIOPE, MEF PCC).' });
        score -= 8;
      }
      if (!b.filtersDesc || !b.filtersDesc.trim()) {
        missingFlt += 1;
        issues.push({ sev: 'PERIMETRO', where: loc, msg: 'Mancano i filtri/perimetro di estrazione: aggiungili per massima trasparenza verso l\'ufficio legale.' });
        score -= 4;
      }
      const blob = JSON.stringify({ note: b.note, rows: b.rows, flt: b.filtersDesc });
      if (/\b(\d{11}|CIG|RF1|CF\s+\d|L\.\s*\d+|TAR|DPR)\b/i.test(blob)) hasPrimaryIds = true;
    });

    const fullTxt = `${rep.summary || ''} ${rep.footerNote || ''} ${blocks.map(b => b.note || '').join(' ')}`;
    const hasDisclaimer = /indicatori\s+statistici|natura\s+statistica|non\s+costituiscono\s+accertament|non\s+accertamenti\s+di\s+illecit/i.test(fullTxt);
    if (!hasDisclaimer) {
      issues.push({ sev: 'CAUTELA METODOLOGICA', where: 'Nota finale / Sintesi', msg: 'Manca la clausola metodologica esplicita ("indicatori statistici descrittivi su Open Data, non accertamenti di illeciti").' });
      score -= 10;
    } else {
      okChecks.push('Clausola cautelativa metodologica presente nel documento.');
    }
    if (missingSrc === 0 && blocks.length > 0) okChecks.push(`Tutte le ${blocks.length} parti riportano una fonte ufficiale esplicita.`);
    if (missingFlt === 0 && blocks.length > 0) okChecks.push(`Tutte le ${blocks.length} parti riportano filtri e perimetro dati.`);
    if (hasPrimaryIds) okChecks.push('Presenti identificativi primari verificabili (CF/P.IVA, CIG, norme o sentenze).');
    if (!issues.some(x => x.sev === 'CRITICO GDPR')) okChecks.push('Controllo GDPR 0-CF16 superato (0 codici fiscali di persone fisiche).');

    return {
      ok: true,
      reportTitle: rep.title,
      totalParts: blocks.length,
      readinessScore: Math.max(0, Math.min(100, score)),
      issuesCount: issues.length,
      issues,
      okChecks,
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
        case 'get_municipi_data': return toolGetMunicipiData(a.city || '', a.sub || '');
        case 'get_partecipate_data': return toolGetPartecipate(a.query || '', a.region || '');
        case 'get_pnrr_eu_data': return toolGetPnrrEu(a.query || '', a.region || '');
        case 'get_concessioni_demanio_data': return toolGetConcessioniDemanio(a.query || '', a.region || '', a.kind || '');
        case 'get_sovvenzioni_data': return toolGetSovvenzioni(a.topic || 'all', a.query || '', a.region || '');
        case 'get_comune_benchmark': return toolGetComuneBenchmark(a.comune || a.query || '');
        case 'search_cig_6m': return toolSearchCig6m(a.region || '', a.query || '', a.ente_cf || '', a.impresa_piva || '');
        case 'search_5x1000_80k': return toolSearch5x1000(a.query || '', a.region || '');
        case 'search_tar_10k': return toolSearchTar10k(a.query || '', a.cat || '', a.region || '');
        case 'search_full_archives': return toolSearchFullArchives(a.archive || 'all', a.query || '', a.region || '');
        case 'analyze_external_document': return toolAnalyzeExternalDocument(a.text || '', a.filename || '');
        case 'navigate_ui': {
          const t = String(a.target || '').toLowerCase();
          if (t === 'reports' && repApi) repApi.open();
          else if (t === 'aleph' && window.ALEPH_SEARCH) window.ALEPH_SEARCH.open(a.query || '', 'aleph');
          else if (t === 'sanita' && window.OSS_SHELL) window.OSS_SHELL.navigateTo({ tab: 'appalti', sv: 'sanita' });
          else if (t === 'municipi' && window.OSS_SHELL) window.OSS_SHELL.navigateTo({ tab: 'appalti', sv: 'municipi' });
          else if (t === 'mappa' && window.OSS_SHELL) window.OSS_SHELL.navigateTo({ tab: 'overview' });
          else if (t === 'tar' && window.OSS_API) window.OSS_API.jumpToPolitica('giurisprudenza', a.query || '');
          else if (t === 'ted' && window.OSS_API) window.OSS_API.jumpToPolitica('tedsanctions', a.query || '', 'tenders');
          else if (t === 'agcm' && window.OSS_API) window.OSS_API.jumpToPolitica('agcm', a.query || '');
          else if (t === 'mafia' && window.OSS_API) window.OSS_API.jumpToPolitica('mafiaamm', a.query || '');
          else if (t === 'donazioni' && window.OSS_API) window.OSS_API.jumpToPolitica('donazioni', a.query || '');
          else if (t === 'tesoretto' && window.OSS_API) window.OSS_API.jumpToPolitica('tesoretto', a.query || '');
          else if (t === 'manovra' && window.OSS_API) window.OSS_API.jumpToPolitica('allocs', a.query || '');
          else if (t === 'universita' && window.UNIVERSITA_UI) window.UNIVERSITA_UI.open('bandi', a.query || '');
          else if (t === 'anomalie' && window.OSS_SHELL) window.OSS_SHELL.navigateTo({ tab: 'anomalie' });
          else if (t === 'albi' && window.OSS_SHELL) window.OSS_SHELL.navigateTo({ tab: 'albi' });
          return { navigated: t, query: a.query || '' };
        }
        case 'report_get_state': return repApi ? { active: repApi.getFullContext ? repApi.getFullContext(null, 8) : repApi.getActive(), focusedTarget, allReports: repApi.list() } : { error: 'Report Studio non disponibile' };
        case 'report_create': {
          if (!repApi) return { error: 'Report Studio non disponibile' };
          const id = repApi.create(a.title, a.subtitle, a.summary);
          focusedTarget = null;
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
            filtersDesc: a.filters_desc || a.filtersDesc || '',
            source: a.source || 'Osservatorio Spesa Pubblica Italia (Open Data ufficiali)',
          });
          repApi.open(res.repId);
          updateReportBar();
          return { ok: true, ...res };
        }
        case 'report_update_section': {
          if (!repApi) return { error: 'Report Studio non disponibile' };
          const idx = Number(a.index);
          const patch = {};
          if (a.title != null) patch.title = a.title;
          if (a.note != null) patch.note = a.note;
          if (a.badge != null) patch.badge = a.badge;
          if (a.source != null) patch.source = a.source;
          if (a.filters_desc != null || a.filtersDesc != null) patch.filtersDesc = a.filters_desc != null ? a.filters_desc : a.filtersDesc;
          if (Array.isArray(a.kpis)) patch.kpis = a.kpis;
          if (Array.isArray(a.headers)) patch.headers = a.headers;
          if (Array.isArray(a.rows)) patch.rows = a.rows;
          const ok = repApi.updateBlock(null, idx, patch);
          updateReportBar();
          return { ok, index: idx, savedOnDocument: ok, nextStep: ok ? 'Modifica salvata dal vivo sul documento. Rispondi ora brevemente all utente confermando la modifica, senza chiamare altri tool.' : 'Sezione non trovata.' };
        }
        case 'report_add_chart': {
          if (!repApi) return { error: 'Report Studio non disponibile' };
          const rendered = renderEditorialChartDataUrl(a);
          const cleanSpec = {
            chart_type: a.chart_type || 'bar',
            title: a.title || 'Grafico Dati',
            subtitle: a.subtitle || '',
            unit: a.unit || '',
            labels: a.labels || [],
            values: a.values || [],
            datasets: a.datasets || [],
            dataset_label: a.dataset_label || '',
            color: a.color || '',
            colors: a.colors || [],
            source: a.source || 'Osservatorio Spesa Pubblica Italia (Open Data ufficiali)',
            filters_desc: a.filters_desc || a.filtersDesc || '',
          };
          if (a.index != null && Number.isInteger(Number(a.index))) {
            const idx = Number(a.index);
            const ok = repApi.updateBlock(null, idx, {
              title: a.title || undefined,
              note: a.note != null ? a.note : undefined,
              source: a.source || undefined,
              filtersDesc: a.filters_desc || a.filtersDesc || undefined,
              imageDataUrl: rendered.imageDataUrl,
              imgAspect: rendered.imgAspect,
              chartSpec: cleanSpec,
            });
            updateReportBar();
            return { ok, index: idx, updatedChart: true, nextStep: ok ? 'Grafico aggiornato dal vivo sul documento (incluso in Word/PDF). Conferma brevemente all utente.' : 'Sezione non trovata.' };
          }
          const res = repApi.addBlock(null, {
            kind: 'chart',
            title: a.title || 'Grafico Analitico',
            badge: a.badge || `Grafico · ${cleanSpec.chart_type}`,
            imageDataUrl: rendered.imageDataUrl,
            imgAspect: rendered.imgAspect,
            chartSpec: cleanSpec,
            note: a.note || '',
            filtersDesc: cleanSpec.filters_desc,
            source: cleanSpec.source,
          });
          repApi.open(res.repId);
          updateReportBar();
          return { ok: true, ...res, chartAdded: true, nextStep: 'Grafico inserito dal vivo nel Report Studio (incluso in Word/PDF). Conferma brevemente all utente.' };
        }
        case 'report_set_style': {
          if (!repApi || !repApi.setStyle) return { error: 'Report Studio non disponibile' };
          const COLOR_MAP = {
            rosso: '#b91c1c', red: '#b91c1c', bordeaux: '#881337', cremisi: '#9f1239',
            blu: '#1d4ed8', blue: '#1d4ed8', navy: '#0b1f3a', azzurro: '#0284c7',
            verde: '#047857', green: '#047857', smeraldo: '#059669',
            viola: '#6d28d9', purple: '#6d28d9',
            arancione: '#c2410c', orange: '#c2410c', oro: '#b45309', ocra: '#b45309', giallo: '#a16207',
            nero: '#0f172a', black: '#0f172a', grigio: '#475569', gray: '#475569',
            giallochiaro: '#fefce8', bluchiaro: '#eff6ff', rossochiaro: '#fef2f2', verdechiaro: '#ecfdf5', grigiochiaro: '#f8fafc',
          };
          const normCol = (v) => {
            if (!v) return undefined;
            const s = String(v).trim();
            if (/^#[0-9a-f]{6}$/i.test(s)) return s;
            const key = s.toLowerCase().replace(/\s+/g, '');
            return COLOR_MAP[key] || undefined;
          };
          const patch = {};
          if (a.reset) patch.reset = true;
          if (a.title_color) patch.titleColor = normCol(a.title_color);
          if (a.heading_color) patch.headingColor = normCol(a.heading_color);
          if (a.accent_color) patch.accentColor = normCol(a.accent_color);
          if (a.bg_tint) patch.bgTint = normCol(a.bg_tint);
          if (a.font_family && ['serif', 'sans', 'mono'].includes(a.font_family)) patch.fontFamily = a.font_family;
          if (a.font_size && ['compact', 'normal', 'large'].includes(a.font_size)) patch.fontSize = a.font_size;
          if (a.title_align && ['left', 'center'].includes(a.title_align)) patch.titleAlign = a.title_align;
          const secIdx = (a.target === 'section' && a.index != null) ? Number(a.index) : undefined;
          const ok = repApi.setStyle(null, patch, secIdx);
          return { ok, applied: patch, target: secIdx != null ? `section#${secIdx}` : 'report', nextStep: ok ? 'Stile applicato dal vivo (visibile sul documento e incluso in Word/PDF). Conferma brevemente all utente.' : 'Nessun report attivo.' };
        }
        case 'generate_foia_draft': return toolGenerateFoiaDraft(a);
        case 'review_report_legal': {
          const rep = repApi && repApi.getFullContext ? repApi.getFullContext(null, 12) : null;
          return runDeterministicLegalAudit(rep);
        }
        case 'watchlist_manage': {
          const ac = window.ALERTS_CENTER;
          if (!ac) return { error: 'Centro Alert & Watchlist non disponibile' };
          const act = String(a.action || 'add').toLowerCase();
          const terms = Array.isArray(a.terms) ? a.terms.map(t => String(t || '').trim()).filter(Boolean) : [];
          if (act === 'list') {
            return { ok: true, watched: terms.map(t => ({ term: t, active: ac.isWatched(t) })) };
          }
          const changed = [];
          for (const t of terms) {
            const cur = ac.isWatched(t);
            if (act === 'add' && !cur) { ac.toggleWatch(t, t); changed.push(t); }
            else if (act === 'remove' && cur) { ac.toggleWatch(t, t); changed.push(t); }
          }
          let markedSeen = 0;
          if (act === 'add' && a.only_new && ac.markMatchesSeen) {
            markedSeen = ac.markMatchesSeen(terms);
          }
          return { ok: true, action: act, changed, totalRequested: terms.length, onlyNew: Boolean(a.only_new), historicalMarkedSeen: markedSeen };
        }
        case 'control_platform_view': {
          const api = window.OSS_API;
          if (!api) return { error: 'OSS_API non disponibile' };
          const act = String(a.action || 'open_drawer');
          const ents = Array.isArray(a.entities) ? a.entities : (a.query ? [a.query] : []);
          if (act === 'compare_comuni') return api.compareComuniByNames(ents);
          if (act === 'open_drawer' && ents[0]) return api.openEntityByQuery(ents[0]);
          return { ok: false, error: 'Azione non riconosciuta o enti mancanti' };
        }
        case 'report_delete_or_export': {
          if (!repApi) return { error: 'Report Studio non disponibile' };
          if (a.action === 'delete') {
            const idx = Number(a.index);
            const ok = repApi.deleteBlock(null, idx);
            if (focusedTarget === idx) focusedTarget = null;
            else if (typeof focusedTarget === 'number' && focusedTarget > idx) focusedTarget -= 1;
            updateReportBar();
            return { ok, deleted: idx };
          }
          if (a.action === 'docx') return { ok: repApi.exportDocx() };
          if (a.action === 'pdf') return { ok: repApi.exportPdf() };
          if (a.action === 'set_title') { const ok = repApi.setMeta(null, { title: a.value }); updateReportBar(); return { ok }; }
          if (a.action === 'set_summary') { const ok = repApi.setMeta(null, { summary: a.value }); updateReportBar(); return { ok }; }
          if (a.action === 'set_footer') { const ok = repApi.setMeta(null, { footerNote: a.value }); updateReportBar(); return { ok }; }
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
    { name: 'get_giustizia_bandi', description: 'Interroga sentenze TAR/CdS 2017–2026 (kind="tar"), bandi aperti UE TED (kind="ted"), Antitrust & Consumatore AGCM 1.020 casi 2005–26 €6,75 Mld (kind="agcm"), Corte dei Conti 11.094 atti Controllo & Giurisdizione + statistiche ufficiali su 213.951 atti (kind="corte_conti"), Delibere Vigilanza & Sanzioni ANAC 3.984 atti 2016–2026 (kind="anac_delibere"), scioglimenti mafia Art. 143 (kind="mafia"), sanzioni/EDES OpenSanctions (kind="opensanctions"), o concorsi universitari MUR & sentenze TAR accademiche (kind="universita").', parameters: { type: 'object', properties: { kind: { type: 'string', enum: ['tar', 'ted', 'agcm', 'corte_conti', 'anac_delibere', 'mafia', 'opensanctions', 'universita'] }, query: { type: 'string' } }, required: ['kind'] } },
    { name: 'get_politica_data', description: 'Interroga 12 Leggi di Bilancio 2016–27 su 6 governi Renzi→Meloni (11.285 commi, topic="manovra"), Fondo Mancette / Tesoretto Parlamentare (1.417 beneficiari · € 377,86M su 2025–27 + 24 Abbonati Multi-Anno + sommario 1.450 OdG Camera 2016–25, incrociati con 5×1000 e RUNTS 175k, topic="tesoretto"), Donazioni Partiti 100% (PG+PF anonimo aggregato) & 2×1000 (topic="donazioni") o Lobbying Camera (topic="lobby").', parameters: { type: 'object', properties: { topic: { type: 'string', enum: ['manovra', 'tesoretto', 'donazioni', 'lobby'] }, query: { type: 'string' } }, required: ['topic'] } },
    { name: 'get_municipi_data', description: 'Interroga i 113.311 atti, appalti ANAC, concessioni e delibere dei singoli Municipi, Quartieri, Municipalità e Circoscrizioni delle 10 Città Metropolitane italiane (Roma 15 Municipi, Milano 9, Bologna 6, Napoli 10, Torino 8, Genova 9, Firenze 5, Bari 5, Palermo 8, Venezia 6).', parameters: { type: 'object', properties: { city: { type: 'string', description: 'Città metropolitana (es. Roma, Milano, Bologna, Napoli, Torino, Genova, Firenze, Bari, Palermo, Venezia). Vuoto per panoramica nazionale.' }, sub: { type: 'string', description: 'Singolo Municipio/Quartiere opzionale (es. Municipio I, Municipio X, Municipio 1, Quartiere Navile).' } } } },
    { name: 'get_partecipate_data', description: 'Interroga il censimento MEF TUSP di 7.979 società partecipate pubbliche: società in perdita per 4+ anni, gusci con 0 dipendenti o più amministratori che dipendenti, partecipate di un Comune/Regione e incroci con appalti ANAC.', parameters: { type: 'object', properties: { query: { type: 'string', description: 'Nome Comune, PA socia o società partecipata' }, region: { type: 'string', description: 'Regione opzionale' } } } },
    { name: 'get_pnrr_eu_data', description: 'Interroga cantieri PNRR/PNC, 334.301 subappalti ANAC, 1,39M progetti Fondi UE OpenCoesione (14–20 e 21–27), progetti bloccati e imprese con doppio flusso UE+ANAC.', parameters: { type: 'object', properties: { query: { type: 'string', description: 'Nome ente, impresa o tema opzionale' }, region: { type: 'string', description: 'Regione italiana opzionale' } } } },
    { name: 'get_concessioni_demanio_data', description: 'Interroga 84.000+ concessioni pubbliche e PPP (impianti sportivi, chioschi, parcheggi, energia, gare dirette/1-offerente), Demanio Marittimo (canoni/mq) e sussidi agricoli UE FEASR/PSR.', parameters: { type: 'object', properties: { query: { type: 'string', description: 'Ente, concessionario o parola chiave (es. sport, spiagge, chioschi)' }, region: { type: 'string', description: 'Regione italiana opzionale' }, kind: { type: 'string', enum: ['all', 'concessioni', 'demanio', 'feasr'] } } } },
    { name: 'get_sovvenzioni_data', description: 'Interroga contributi regionali Art. 26–27 su 20/20 Regioni 2017–2026, Aiuti di Stato Individuali RNA MiMIT 2017–26 (10,29M aiuti PG · €643,71 Mld · 1,68M imprese PG · 611.625 ricercabili per P.IVA, topic="rna"), Consulenze Esterne PA PerlaPA 2014–26 solo PG (6.460 incarichi / 3.027 società €75,17 M, topic="perlapa") e 90.630 enti del 5×1000 AF 2024 + delta 2023 con Test di Sproporzione (topic="cinquemille").', parameters: { type: 'object', properties: { topic: { type: 'string', enum: ['all', 'regionali', 'rna', 'perlapa', 'cinquemille'] }, query: { type: 'string' }, region: { type: 'string' } } } },
    { name: 'get_comune_benchmark', description: 'Restituisce i Gemelli Statistici (cluster omogenei per popolazione/territorio), i punteggi di qualità servizi SOSE e raccolta differenziata ISPRA, i redditi medi IRPEF e il ciclo elettorale di qualsiasi dei 7.896 Comuni italiani.', parameters: { type: 'object', properties: { comune: { type: 'string', description: 'Nome del Comune italiano (es. Bologna, Roma, Napoli, Trento)' } }, required: ['comune'] } },
    { name: 'search_cig_6m', description: 'Apre ed esegue in diretta una ricerca full-text SQLite FTS5 sul motore integrale dei 6 Milioni di CIG ANAC (2017–2026) filtrando per Regione, parole chiave nell oggetto (es. asfalt* OR strad*), CF Ente o P.IVA Impresa, E RESTITUISCE in chat i KPI aggregati e i primi 10 CIG reali estratti dal database.', parameters: { type: 'object', properties: { region: { type: 'string', description: 'Regione o città (es. Lazio, Roma, Campania, Nazionale)' }, query: { type: 'string', description: 'Parole chiave oggetto/CIG (es. asfalt* OR strad*)' }, ente_cf: { type: 'string', description: 'CF Ente Appaltante opzionale' }, impresa_piva: { type: 'string', description: 'P.IVA impresa vincitrice opzionale' } } } },
    { name: 'search_5x1000_80k', description: 'Interroga l archivio INTEGRALE di TUTTI i 92.294 enti italiani del 5×1000 (Agenzia delle Entrate AF 2024 + confronto storico AF 2023 con delta %) per nome, Codice Fiscale 11 cifre, Comune o Regione.', parameters: { type: 'object', properties: { query: { type: 'string', description: 'Nome associazione/fondazione, CF 11 cifre o Comune (es. "Cuori Blu", "96038950018", "Beth El")' }, region: { type: 'string', description: 'Regione italiana opzionale (es. LAZIO, PIEMONTE, LOMBARDIA)' } }, required: ['query'] } },
    { name: 'search_tar_10k', description: 'Interroga l archivio INTEGRALE di TUTTE le 46.289 sentenze amministrative 2017–2026 (10 anni) su spesa pubblica da tutti i 31 TAR e Consiglio di Stato (OpenGA) per parola chiave, Comune, CIG, materia o Regione.', parameters: { type: 'object', properties: { query: { type: 'string', description: 'Parola chiave nell oggetto ricorso, Comune, CIG o tribunale (es. "interdittiva", "balneari", "payback", "Consip")' }, region: { type: 'string', description: 'Regione italiana o NAZIONALE (CDS) opzionale' } }, required: ['query'] } },
    { name: 'search_full_archives', description: 'Interroga gli archivi INTEGRALI 100% senza tagli: RUNTS 175.130 ETS (archive="runts"), Aiuti di Stato Individuali RNA 2017–26 PG 10 anni / 611.625 imprese €643,71 Mld (archive="rna_aiuti"), Misure & Aiuti Ad Hoc RNA 2017–26 9.344 misure / 652 Ad Hoc (archive="rna_misure"), Fondi UE Diretti Bruxelles FTS 2014–25 12 anni / 68.101 grant / 10.699 PG €25,57 Mld (archive="eu_fts"), Registro Trasparenza Lobbying UE Bruxelles 1.201 org. IT €83,12M/anno + top 600 UE (archive="eu_lobby"), Sanzioni Banca d Italia Vigilanza & AML 2022–26 153 provvedimenti PG / 40 AML (archive="bancaditalia"), Sanzioni CONSOB PG (archive="consob"), Albi Pretori Live 8.570 atti (archive="albi_pretori") & Directory 7.896 Comuni (archive="albi_dir"), MUR USTAT Finanze & Precariato 100 Atenei (archive="atenei_ustat"), Rischio Idrogeologico ISPRA IdroGEO 7.512 Comuni (archive="idrogeo"), Radar Top Anomalie Incrociate 1.323 segnali & Grafo Follow the Money (archive="anomalie_incrociate"), Beni Confiscati ANBSC 49.643 beni (archive="beni_confiscati"), Rating Legalità AGCM 18.264 PG (archive="rating_legalita"), Concorsi PA inPA 16.909 bandi (archive="inpa_concorsi"), Corte dei Conti 11.094 atti (archive="corte_conti"), Delibere ANAC 3.984 atti (archive="anac_delibere"), PerlaPA 6.460 consulenze PG (archive="perlapa"), OdG Camera 1.450 (archive="odg_storici"), 7.979 partecipate MEF (archive="partecipate"), 2.748 donatori PG (archive="donazioni"), 116.138 sovvenzioni 20 Regioni (archive="sovvenzioni"), 2.905 progetti UE bloccati (archive="eu_stalled"), bandi UE TED (archive="ted") o tutti insieme per P.IVA/CF (archive="all").', parameters: { type: 'object', properties: { archive: { type: 'string', enum: ['all', 'runts', 'rna_aiuti', 'rna_misure', 'eu_fts', 'eu_lobby', 'bancaditalia', 'consob', 'albi_pretori', 'albi_dir', 'atenei_ustat', 'idrogeo', 'anomalie_incrociate', 'beni_confiscati', 'rating_legalita', 'inpa_concorsi', 'corte_conti', 'anac_delibere', 'perlapa', 'odg_storici', 'partecipate', 'donazioni', 'sovvenzioni', 'eu_stalled', 'ted'] }, query: { type: 'string', description: 'Nome ente/società, P.IVA/CF 11 cifre, Comune o parola chiave' }, region: { type: 'string' } }, required: ['archive', 'query'] } },
    { name: 'analyze_external_document', description: 'Analizza il testo di una delibera, determina, bando o PDF esterno allegato/incollato dall utente (100% client-side con oscuramento automatico GDPR 0-CF16): estrae P.IVA, codici CIG, CUP, società e PA e li incrocia subito con OpenSanctions/EDES, AGCM, ANAC RF1, MEF Partecipate, Donazioni Partiti e Lobbying Camera.', parameters: { type: 'object', properties: { text: { type: 'string', description: 'Testo del documento/delibera da incrociare' }, filename: { type: 'string', description: 'Nome file opzionale' } }, required: ['text'] } },
    { name: 'navigate_ui', description: 'Apre una vista della piattaforma in diretta sullo schermo dell utente.', parameters: { type: 'object', properties: { target: { type: 'string', enum: ['reports', 'aleph', 'sanita', 'municipi', 'mappa', 'tar', 'ted', 'agcm', 'mafia', 'donazioni', 'manovra', 'tesoretto', 'universita', 'anomalie', 'albi'] }, query: { type: 'string' } }, required: ['target'] } },
    { name: 'report_get_state', description: 'Legge lo stato completo del Report attivo in Report Studio (titolo, sintesi, tutte le parti con KPI, righe, note, fonte e filtri catturati).', parameters: { type: 'object', properties: {} } },
    { name: 'report_create', description: 'Crea un nuovo Report in Report Studio e lo apre dal vivo sullo schermo.', parameters: { type: 'object', properties: { title: { type: 'string' }, subtitle: { type: 'string' }, summary: { type: 'string' } }, required: ['title'] } },
    { name: 'report_add_section', description: 'Aggiunge una nuova parte al report attivo in Report Studio con KPI reali, tabella dati, commento analitico, fonte ufficiale e filtri applicati.', parameters: { type: 'object', properties: { title: { type: 'string' }, badge: { type: 'string' }, kpis: { type: 'array', items: { type: 'object', properties: { label: { type: 'string' }, value: { type: 'string' } } } }, headers: { type: 'array', items: { type: 'string' } }, rows: { type: 'array', items: { type: 'array', items: { type: 'string' } } }, note: { type: 'string' }, source: { type: 'string' }, filters_desc: { type: 'string', description: 'Filtri o criteri di estrazione con cui i dati sono stati ricavati' } }, required: ['title'] } },
    { name: 'report_update_section', description: 'Modifica IN PLACE una parte esistente del documento continuo (index parte da 0): titolo, testo/nota analitica, fonte o filtri.', parameters: { type: 'object', properties: { index: { type: 'integer' }, title: { type: 'string' }, note: { type: 'string' }, source: { type: 'string' }, filters_desc: { type: 'string' } }, required: ['index'] } },
    { name: 'report_add_chart', description: 'Genera un GRAFICO editoriale ad alta risoluzione con Chart.js (barre, barre orizzontali, linee, torta, ciambella) su DATI REALI estratti dai tool e lo inserisce nel Report Studio (incluso automaticamente in Word .DOCX e PDF). Se passi index (0-based), aggiorna/trasforma il grafico nella sezione esistente!', parameters: { type: 'object', properties: { chart_type: { type: 'string', enum: ['bar', 'horizontalBar', 'line', 'pie', 'doughnut'], description: 'Tipo di grafico (horizontalBar consigliato per classifiche ASL/Municipi/Fornitori)' }, title: { type: 'string', description: 'Titolo del grafico' }, subtitle: { type: 'string', description: 'Sottotitolo descrittivo opzionale' }, unit: { type: 'string', description: 'Unità di misura (es. € M, atti, %, punti LEA)' }, labels: { type: 'array', items: { type: 'string' }, description: 'Etichette asse/categorie' }, values: { type: 'array', items: { type: 'number' }, description: 'Valori numerici reali (per grafico a serie singola)' }, dataset_label: { type: 'string' }, datasets: { type: 'array', description: 'Opzionale per confronti multi-serie (es. Lazio vs Lombardia)', items: { type: 'object', properties: { label: { type: 'string' }, values: { type: 'array', items: { type: 'number' } }, color: { type: 'string' } } } }, color: { type: 'string', description: 'Colore principale opzionale (rosso, blu, verde, bordeaux, viola o #RRGGBB)' }, colors: { type: 'array', items: { type: 'string' } }, note: { type: 'string', description: 'Commento analitico sotto il grafico' }, source: { type: 'string', description: 'Fonte ufficiale dei dati' }, filters_desc: { type: 'string', description: 'Filtri/perimetro dei dati' }, index: { type: 'integer', description: 'Opzionale: indice (0-based) di una sezione esistente per aggiungervi o trasformarne il grafico' } }, required: ['chart_type', 'title', 'labels'] } },
    { name: 'report_set_style', description: 'Modifica lo STILE VISIVO (colori, font, allineamento, dimensione testo, sfondo) del report o di una singola sezione — applicato dal vivo sul documento e mantenuto in Word (.DOCX) e PDF. Usalo SEMPRE quando l utente chiede "titolo in rosso", "titoli in blu", "font sans-serif", "centra il titolo", "evidenzia questa sezione", "ripristina stile".', parameters: { type: 'object', properties: { target: { type: 'string', enum: ['report', 'section'] }, index: { type: 'integer', description: 'Indice sezione (parte da 0) solo se target="section"' }, title_color: { type: 'string', description: 'Colore titolo principale (o titolo sezione): nome italiano (rosso, blu, verde, nero, viola, arancione, bordeaux, navy) o hex #RRGGBB' }, heading_color: { type: 'string', description: 'Colore titoli delle sezioni (nome italiano o #RRGGBB)' }, accent_color: { type: 'string', description: 'Colore accento bordi/KPI/numeri (nome italiano o #RRGGBB)' }, bg_tint: { type: 'string', description: 'Sfondo leggero di evidenziazione per una sezione (es. #fefce8, #eff6ff, #fef2f2, #ecfdf5)' }, font_family: { type: 'string', enum: ['serif', 'sans', 'mono'] }, font_size: { type: 'string', enum: ['compact', 'normal', 'large'] }, title_align: { type: 'string', enum: ['left', 'center'] }, reset: { type: 'boolean', description: 'true per ripristinare lo stile editoriale predefinito' } } } },
    { name: 'report_delete_or_export', description: 'Elimina una parte (action="delete"), aggiorna titolo/sintesi/nota finale (set_title / set_summary / set_footer) oppure scarica Word (docx) o PDF (pdf).', parameters: { type: 'object', properties: { action: { type: 'string', enum: ['delete', 'docx', 'pdf', 'set_title', 'set_summary', 'set_footer'] }, index: { type: 'integer' }, value: { type: 'string' } }, required: ['action'] } },
    { name: 'ask_user_options', description: 'Mostra all utente una scheda interattiva a scelta multipla (radio/checkbox + campo Altro) per farsi guidare passo-passo su un inchiesta o un report complesso prima di eseguirlo. Usa 1–3 domande chiare con opzione "(Consigliato)" per prima.', parameters: { type: 'object', properties: { intro: { type: 'string', description: 'Breve frase introduttiva (1 riga)' }, questions: { type: 'array', items: { type: 'object', properties: { question: { type: 'string' }, is_multi_select: { type: 'boolean' }, options: { type: 'array', items: { type: 'string' } } }, required: ['question', 'options'] } } }, required: ['questions'] } },
    { name: 'generate_foia_draft', description: 'Genera una bozza completa di Istanza di Accesso Civico Generalizzato (FOIA, art. 5 c. 2 D.Lgs. 33/2013) mirata sui CIG RF1, fornitori e anni reali di un ente, con indirizzo PEC ufficiale IndicePA (9.237 PEC) e opzione di download immediato in Word .DOCX.', parameters: { type: 'object', properties: { ente: { type: 'string', description: 'Nome dell ente (Comune, Università, ASL, Ministero). Se omesso usa la scheda aperta o il report attivo.' }, focus: { type: 'string', description: 'Oggetto specifico della richiesta documentale' }, cigs: { type: 'array', items: { type: 'string' }, description: 'Eventuali codici CIG specifici da citare' }, auto_download_docx: { type: 'boolean', description: 'true per scaricare subito il file .DOCX della lettera FOIA' } } } },
    { name: 'review_report_legal', description: 'Esegue un audit redazionale e legale pre-pubblicazione sull intero report attivo in Report Studio: verifica tono prudente (rischio querela/diffamazione), presenza di fonti e filtri su ogni parte, clausola metodologica e conformità GDPR 0-CF16.', parameters: { type: 'object', properties: {} } },
    { name: 'watchlist_manage', description: 'Aggiunge o rimuove Comuni, Imprese/P.IVA o parole chiave nella Watchlist del Centro Alert per il monitoraggio automatico. Passa only_new=true se l utente vuole azzerare lo storico e ricevere l allarme solo sui NUOVI bandi/atti da oggi in poi.', parameters: { type: 'object', properties: { action: { type: 'string', enum: ['add', 'remove', 'list'] }, terms: { type: 'array', items: { type: 'string' } }, only_new: { type: 'boolean', description: 'true per segnare subito come letti gli eventi passati e partire da badge 0 solo sui nuovi' } }, required: ['action', 'terms'] } },
    { name: 'control_platform_view', description: 'Controlla la piattaforma al posto dell utente: apre la scheda dettagliata (drawer) di un Comune/Ente/Impresa (action="open_drawer") oppure mette 2–4 Comuni fianco a fianco nella vista Confronto (action="compare_comuni").', parameters: { type: 'object', properties: { action: { type: 'string', enum: ['open_drawer', 'compare_comuni'] }, entities: { type: 'array', items: { type: 'string' }, description: 'Nomi o CF/P.IVA dei Comuni/Enti' } }, required: ['action', 'entities'] } },
  ];

  // =========================================================================
  // 1B. FULL REPORT + SOURCE + FILTERS PROVENANCE CONTEXT BUILDER FOR AI
  // =========================================================================
  function buildFullReportContextForAi(compact) {
    const repApi = window.OSS_REPORTS_API;
    if (!repApi || !repApi.getFullContext) return '';
    const rep = repApi.getFullContext(null, compact ? 4 : 8);
    if (!rep) return '';
    const lines = [
      '\n\n=== CONTESTO COMPLETO DEL REPORT ATTIVO IN REPORT STUDIO ===',
      `Titolo: ${rep.title || 'Senza titolo'}`,
    ];
    if (rep.subtitle) lines.push(`Sottotitolo: ${rep.subtitle}`);
    if (rep.author) lines.push(`Autore: ${rep.author}`);
    if (rep.summary) lines.push(`Sintesi introduttiva attuale:\n${rep.summary.slice(0, compact ? 480 : 900)}`);
    lines.push(`Totale parti nel documento: ${(rep.blocks || []).length}`);

    for (const b of (rep.blocks || [])) {
      const isTarget = typeof focusedTarget === 'number' && focusedTarget === b.index;
      const isCompactOther = compact && focusedTarget !== null && !isTarget;
      lines.push(`\n--- PARTE #${b.index + 1} (index=${b.index})${isTarget ? ' [>>> SELEZIONATA PER MODIFICA <<<]' : ''} ---`);
      lines.push(`Titolo: ${b.title}`);
      if (b.badge && !isCompactOther) lines.push(`Categoria: ${b.badge}`);
      if (b.source) lines.push(`Fonte ufficiale: ${b.source}`);
      if (b.filtersDesc) lines.push(`Filtri / Criteri estrazione: ${b.filtersDesc}`);
      if (!isCompactOther && b.provenance && typeof b.provenance === 'object') {
        const pBits = Object.entries(b.provenance)
          .filter(([k, v]) => v && k !== 'capturedAt' && k !== 'origin')
          .map(([k, v]) => `${k}=${v}`);
        if (pBits.length) lines.push(`Contesto piattaforma catturato: ${pBits.join(', ')}`);
      }
      if (b.kpis && b.kpis.length) {
        lines.push(`KPI: ${b.kpis.map(k => `${k.label}=${k.value}`).join(' | ')}`);
      }
      if (!isCompactOther && b.headers && b.headers.length && b.rows && b.rows.length) {
        lines.push(`Tabella (${b.rowsTotal} righe totali, prime ${b.rows.length}): [${b.headers.join(' | ')}]`);
        for (const r of b.rows) {
          lines.push(`  • ${r.map(v => String(v == null ? '' : v).slice(0, 60)).join(' | ')}`);
        }
      } else if (isCompactOther && b.rowsTotal) {
        lines.push(`Tabella: ${b.rowsTotal} righe (${(b.headers || []).slice(0, 4).join(', ')})`);
      }
      if (b.note && b.note.trim()) {
        lines.push(`Testo / Nota attuale: ${b.note.trim().slice(0, isCompactOther ? 160 : (compact ? 420 : 900))}`);
      } else if (!isCompactOther) {
        lines.push(`Testo / Nota attuale: (vuoto)`);
      }
    }

    if (focusedTarget === 'summary') {
      lines.push('\n>>> DIRETTIVA PRIORITARIA: l\'utente sta modificando la SINTESI INTRODUTTIVA (Executive Summary). Rielaborala integrando tutte le parti, i numeri reali e le fonti del report qui sopra, e applicala DAL VIVO chiamando report_delete_or_export(action="set_summary", value="...").');
    } else if (typeof focusedTarget === 'number' && rep.blocks && rep.blocks[focusedTarget]) {
      const tb = rep.blocks[focusedTarget];
      lines.push(`\n>>> DIRETTIVA PRIORITARIA: l'utente ha selezionato la PARTE #${focusedTarget + 1} (index=${focusedTarget}, "${tb.title}") per modifica. Conosci l'intero report, la sua fonte (${tb.source || 'n/d'}) e i suoi filtri (${tb.filtersDesc || 'n/d'}). Applica la modifica richiesta DAL VIVO chiamando report_update_section(index=${focusedTarget}, title="...", note="...") preservando tutti i numeri reali e integrando il testo nel flusso del documento.`);
    }
    return lines.join('\n');
  }

  function handleLocalSectionEdit(raw, low, call) {
    const repApi = window.OSS_REPORTS_API;
    if (!repApi || !repApi.getFullContext) return null;
    const rep = repApi.getFullContext(null, 8);
    if (!rep) return null;

    // Allow regular DB search/create when user explicitly asks to fetch new external data even if a section is pinned
    const isFreshDbQuery = /\b(crea un nuovo|cerca nei|controlla\s+[a-z]|confronta\s+[a-z]+.*con\s+[a-z]+|bandi aperti|scioglimenti mafia)\b/.test(low);
    if (isFreshDbQuery && !/(questa|sezione|parte|sintesi|riscriv|integr|miglior|sintetizz|spiega\s+font)/.test(low)) {
      return null;
    }

    // Detect explicit target in prompt OR active pinned target
    let target = focusedTarget;
    const secNumM = low.match(/\b(?:sezione|parte|capitolo|blocco)\s*#?\s*(\d+)\b/);
    if (secNumM) {
      const idx = Number(secNumM[1]) - 1;
      if (rep.blocks && rep.blocks[idx]) target = idx;
    } else if (/\b(sintesi|executive\s+summary|introduzione|sommario)\b/.test(low) && /(riscriv|aggiorn|genera|scriv|miglior|sintetizz|integr|modifica)/.test(low)) {
      target = 'summary';
    }

    if (target == null) return null;

    // 1) Executive Summary editing with full report + provenance context
    if (target === 'summary') {
      const blocks = rep.blocks || [];
      const srcSet = [...new Set(blocks.map(b => b.source).filter(Boolean))];
      const highlights = blocks.map((b, i) => {
        const kStr = (b.kpis || []).slice(0, 2).map(k => `${k.label}: ${k.value}`).join(', ');
        const rStr = (!kStr && b.rows && b.rows[0]) ? b.rows[0].slice(0, 3).join(' — ') : '';
        return `(${i + 1}) ${b.title}${kStr ? ` [${kStr}]` : (rStr ? ` [${rStr}]` : '')}`;
      });
      const shortStyle = /(breve|sintetizz|3 punti|concis)/.test(low);
      let newSum = '';
      if (shortStyle) {
        newSum = `Sintesi esecutiva — ${rep.title}:\n` + blocks.slice(0, 4).map((b, i) => {
          const k = (b.kpis || []).slice(0, 2).map(x => `${x.label} ${x.value}`).join(' · ');
          return `• ${b.title}${k ? `: ${k}` : ''}${b.source ? ` (${b.source})` : ''}.`;
        }).join('\n');
      } else {
        newSum = `Il presente dossier ("${rep.title}") integra ${blocks.length} ${blocks.length === 1 ? 'sezione analitica' : 'sezioni analitiche'} costruite su dati ufficiali open-data` +
          (srcSet.length ? ` (${srcSet.slice(0, 4).join('; ')})` : '') + '. ' +
          (highlights.length ? `Il percorso esamina in sequenza: ${highlights.join('; ')}. ` : '') +
          `Tutti gli indicatori riportati hanno natura descrittiva e statistica su archivi pubblici ufficiali e costituiscono la base verificabile per ulteriori approfondimenti documentali.`;
      }
      call('report_delete_or_export', { action: 'set_summary', value: newSum });
      return {
        text: `Ho aggiornato dal vivo la **Sintesi introduttiva** integrando tutte le **${blocks.length} parti** del documento e le relative fonti ufficiali.\n\n> ${newSum.slice(0, 380)}${newSum.length > 380 ? '…' : ''}`,
        tools: [],
        actions: [
          { label: 'Sintetizza in punti elenco', prompt: 'Sintetizza la sintesi introduttiva in 3 punti concisi' },
          { label: 'Scarica Word (.DOCX)', prompt: 'Esporta report in Word' },
        ],
      };
    }

    // 2) Section-specific editing with full report + source + filters context
    if (typeof target === 'number' && rep.blocks && rep.blocks[target]) {
      const b = rep.blocks[target];
      const prevB = target > 0 ? rep.blocks[target - 1] : null;
      const nextB = target < rep.blocks.length - 1 ? rep.blocks[target + 1] : null;
      const kpiTxt = (b.kpis || []).map(k => `${k.label}: ${k.value}`).join('; ');
      const topRowsTxt = (b.rows || []).slice(0, 3).map(r => r.filter(Boolean).slice(0, 4).join(' · ')).join('; ');
      const srcTxt = b.source || 'Osservatorio Spesa Pubblica Italia (Open Data ufficiali)';
      const fltTxt = b.filtersDesc || (b.provenance ? Object.entries(b.provenance).filter(([k, v]) => v && k !== 'capturedAt' && k !== 'origin').map(([k, v]) => `${k}: ${v}`).join(', ') : '');

      let newNote = '';
      let modeLabel = 'rielaborata in stile editoriale integrato';

      if (/(spiega|font|filtr|metodolog|provenienz|da dove)/.test(low)) {
        modeLabel = 'arricchita con nota su fonte e filtri';
        newNote = `Nota su fonte e perimetro dati — I risultati di questa parte ("${b.title}") provengono da: ${srcTxt}. ` +
          (fltTxt ? `I dati sono stati estratti applicando i seguenti filtri e criteri di selezione: ${fltTxt}. ` : '') +
          (b.rowsTotal ? `La tabella incorpora ${b.rowsTotal} righe estratte direttamente dal dataset verificato. ` : '') +
          (kpiTxt ? `Gli indicatori sintetici rilevati (${kpiTxt}) ` : 'Gli indicatori rilevati ') +
          `rappresentano segnali statistici descrittivi su archivi pubblici ufficiali e vanno letti insieme alle altre ${Math.max(0, rep.blocks.length - 1)} parti del dossier "${rep.title}".`;
      } else if (/(sintetizz|3 punti|punti elenco|riduci|breve|concis)/.test(low)) {
        modeLabel = 'sintetizzata in punti chiave';
        const pts = [];
        if (kpiTxt) pts.push(`• Evidenza principale: ${kpiTxt}.`);
        if (topRowsTxt) pts.push(`• Casi / voci di maggior peso (${b.rowsTotal} righe): ${topRowsTxt}.`);
        pts.push(`• Perimetro e fonte: ${srcTxt}${fltTxt ? ` (filtri: ${fltTxt})` : ''}.`);
        newNote = pts.join('\n');
      } else if (/(integra|armonizz|raccord|collega|resto del report|flusso|unico)/.test(low)) {
        modeLabel = 'integrata nel flusso narrativo del report';
        const bridgeIn = prevB ? `In continuità con la parte precedente ("${prevB.title}"), questa sezione` : `All'interno del dossier "${rep.title}", questa sezione`;
        const bridgeOut = nextB ? ` Questo quadro prepara l'analisi successiva dedicata a "${nextB.title}".` : ` Questi riscontri completano il quadro probatorio del documento.`;
        newNote = `${bridgeIn} esamina "${b.title}"` +
          (kpiTxt ? `, evidenziando i seguenti valori chiave: ${kpiTxt}.` : '.') +
          (topRowsTxt ? ` Tra le evidenze più rilevanti estratte dalla tabella figurano: ${topRowsTxt}.` : '') +
          ` I dati sono tratti da ${srcTxt}` + (fltTxt ? ` con perimetro "${fltTxt}"` : '') + '.' + bridgeOut;
      } else {
        // Editorial journalistic rewrite incorporating user's instruction + full context
        const existingClean = (b.note || '').trim();
        const bridgeIn = prevB ? `Dopo aver inquadrato "${prevB.title}", ` : '';
        newNote = `${bridgeIn}l'analisi su "${b.title}" mette a fuoco i riscontri estratti da ${srcTxt}` +
          (fltTxt ? ` (${fltTxt})` : '') + '. ' +
          (kpiTxt ? `I numeri centrali fotografano: ${kpiTxt}. ` : '') +
          (topRowsTxt ? `Nel dettaglio tabellare emergono in particolare: ${topRowsTxt}. ` : '') +
          (existingClean && existingClean.length < 360 ? `${existingClean} ` : '') +
          (nextB ? `Il quadro si raccorda direttamente con la parte successiva ("${nextB.title}").` : `I dati costituiscono un segnale oggettivo da verificare sugli atti originali dell'ente.`);
      }

      call('report_update_section', { index: target, note: newNote });
      return {
        text: `Ho aggiornato dal vivo la **Parte #${target + 1} ("${b.title}")** — ${modeLabel}, tenendo conto di tutto il report${fltTxt ? `, dei filtri (*${fltTxt.slice(0, 110)}*)` : ''} e della fonte (*${srcTxt}*).\n\n> ${newNote.slice(0, 380)}${newNote.length > 380 ? '…' : ''}\n\n*Tip: per riscritture libere creative su istruzioni molto specifiche, puoi anche passare a **Ollama (${cfg.ollamaModel || 'qwen2.5:7b'})** o **Gemini** da \`⚙ Motore AI\` — riceve automaticamente tutto questo contesto!*`,
        tools: [],
        actions: [
          { label: 'Integra col resto del report', prompt: 'Integra questa parte nel flusso narrativo del resto del report' },
          { label: 'Spiega fonte e filtri', prompt: 'Spiega chiaramente fonte e filtri di questa parte' },
          { label: 'Sintetizza in 3 punti', prompt: 'Sintetizza questa parte in 3 punti elenco' },
          { label: 'Aggiorna anche la Sintesi', prompt: 'Aggiorna la sintesi introduttiva includendo tutte le parti del report' },
        ],
      };
    }
    return null;
  }

  // =========================================================================
  // 2. LOCAL FREE INTERACTIVE ENGINE (0 API KEY · MULTI-TURN REPORT CO-AUTHOR)
  // =========================================================================
  async function runLocalEngine(userText) {
    const raw = userText.trim();
    const low = norm(raw);
    const toolsUsed = [];
    const actions = [];
    const call = (name, args) => { toolsUsed.push(`${name}(${Object.values(args || {}).filter(Boolean).join(', ').slice(0, 32)})`); return executeTool(name, args); };

    // A00. External Document / PDF / Delibera Cross-Check (uploaded file OR pasted text with P.IVA/CIG)
    const isDocUpload = /^\[DOCUMENTO ALLEGATO:\s*([^\]]+)\]/i.test(raw);
    const wantsDocCheck = isDocUpload
      || (/\b(deliber[ae]|determin[ae]|documento|verbale|atto\s+allegato|questo\s+testo|incrocia\s+quest)\b/.test(low) && (raw.length >= 120 || /\b\d{11}\b|\bCIG\b/i.test(raw)))
      || (raw.length >= 260 && (/\b\d{11}\b/.test(raw) || /\bCIG[\s.:#\-]*[A-Z0-9]{10}\b/i.test(raw)));
    if (wantsDocCheck) {
      const fnM = raw.match(/^\[DOCUMENTO ALLEGATO:\s*([^\]]+)\]/i);
      const fname = fnM ? fnM[1].trim() : 'Testo / Delibera incollata';
      const bodyOnly = fnM ? raw.slice(fnM[0].length).trim() : raw;
      const doc = call('analyze_external_document', { text: bodyOnly, filename: fname });
      const lines = [
        `📄 **Verifica Incrociata Documento — \`${doc.filename}\`** (${fmtInt(doc.charsAnalyzed)} caratteri analizzati · 100% locale${doc.cf16RedactedCount ? ` · **${doc.cf16RedactedCount} CF persone fisiche oscurati automaticamente (GDPR)**` : ' · GDPR 0-CF16'}):`,
        `- **Identificativi estratti:** **${doc.pivas.length}** P.IVA/CF PG${doc.pivas.length ? ` (\`${doc.pivas.slice(0, 5).join('`, `')}\`)` : ''} · **${doc.cigs.length}** CIG${doc.cigs.length ? ` (\`${doc.cigs.slice(0, 5).join('`, `')}\`)` : ''} · **${doc.cups.length}** CUP · **${doc.entities.length}** società/enti nominati`,
      ];
      if (doc.findings && doc.findings.length) {
        lines.push(`\n**Riscontri trovati nelle 30+ banche dati ufficiali (${doc.findings.length}):**`);
        doc.findings.slice(0, 8).forEach(f => {
          lines.push(`- **[${f.sev}] ${f.fonte}** — **${f.soggetto}**: ${f.dettaglio}`);
        });
      } else {
        lines.push(`\nNessun riscontro diretto di allerta (EDES, AGCM, RF1, Partecipate in perdita, Donazioni) per gli identificativi estratti. Puoi comunque cercare i codici CIG/P.IVA estratti nei 6 Milioni di CIG ANAC.`);
      }
      return {
        text: lines.join('\n'),
        tools: toolsUsed,
        actions: [
          doc.findings.length ? {
            label: '✦ Inserisci verifica nel Report Studio',
            fn: () => {
              const repApi = window.OSS_REPORTS_API;
              if (!repApi) return;
              if (!repApi.getActive()) repApi.create(`Verifica Documento — ${doc.filename}`, 'Incrocio automatico OpenSanctions, AGCM, ANAC RF1, Partecipate e Donazioni', `Analisi client-side su ${doc.filename} (${doc.pivas.length} P.IVA, ${doc.cigs.length} CIG estratti): rilevati ${doc.findings.length} riscontri nelle banche dati ufficiali.`);
              repApi.addBlock(null, {
                kind: 'table',
                badge: 'Audit Documento Esterno',
                title: `Incrocio Multi-Archivio — ${doc.filename}`,
                headers: ['Priorità', 'Banca Dati', 'Soggetto / CIG', 'Evidenza Rilevata'],
                rows: doc.findings.map(f => [f.sev, f.fonte, f.soggetto, f.dettaglio]),
                note: `Elaborazione 100% locale nel browser su testo allegato/incollato (${doc.cf16RedactedCount} CF persone fisiche oscurati automaticamente per conformità GDPR 0-PF).`,
                source: 'Osservatorio Spesa Pubblica Italia (EDES, AGCM, ANAC, MEF TUSP, Parlamento)',
                filtersDesc: `Documento: ${doc.filename} · P.IVA: ${doc.pivas.length} · CIG: ${doc.cigs.length}`,
              });
              repApi.open();
            },
          } : null,
          doc.cigs[0] ? { label: `Cerca CIG ${doc.cigs[0]} nei 6M ANAC →`, prompt: `Cerca nei 6 milioni di CIG ${doc.cigs[0]}` } : null,
          doc.pivas[0] ? { label: `Dossier P.IVA ${doc.pivas[0]}`, prompt: `Analizza ${doc.pivas[0]}` } : null,
        ].filter(Boolean),
      };
    }

    // A. Report management commands (interactive editing!)
    if (/(esporta|scarica).*(word|docx)/.test(low)) {
      const ok = call('report_delete_or_export', { action: 'docx' }).ok;
      return { text: ok ? 'Ho avviato il download del tuo report in formato **Word (.DOCX)** modificabile.' : 'Non c\'è ancora nessun report pronto da esportare. Dimmi un tema (es. *"Crea un report su Sanità Lazio"*) e lo costruiamo subito insieme!', tools: toolsUsed, actions };
    }
    if (/(esporta|scarica).*pdf/.test(low)) {
      const ok = call('report_delete_or_export', { action: 'pdf' }).ok;
      return { text: ok ? 'Ho avviato il download del tuo report in formato **PDF** pronto per la distribuzione.' : 'Non c\'è ancora nessun report attivo da esportare.', tools: toolsUsed, actions };
    }
    const delM = low.match(/(elimina|rimuovi|cancella)\s+(sezione|capitolo|blocco|parte)\s+(\d+)/);
    if (delM) {
      const idx = Math.max(0, Number(delM[3]) - 1);
      const r = call('report_delete_or_export', { action: 'delete', index: idx });
      return { text: r.ok ? `Ho eliminato la **parte ${idx + 1}** dal report attivo e aggiornato il documento.` : `Non ho trovato la parte ${idx + 1} nel report attivo.`, tools: toolsUsed, actions };
    }
    const titleM = raw.match(/(?:cambia|imposta|aggiorna)\s+(?:il\s+)?titolo(?:\s+in)?\s*[:"]?\s*(.+)$/i);
    if (titleM && !/\b(rosso|blu|verde|nero|viola|arancione|bordeaux|azzurro|grigio|oro|ocra|colore|centr[ao]|font|serif|sans|stile)\b/i.test(titleM[1])) {
      const newT = titleM[1].replace(/["']+$/g, '').trim();
      call('report_delete_or_export', { action: 'set_title', value: newT });
      return { text: `Titolo del report aggiornato dal vivo in: **${newT}**.`, tools: toolsUsed, actions };
    }

    // A0b. Legal Pre-Publication Audit / Check Redazionale
    if (/\b(check\s+legale|controll[oa]\s+legale|verific[ah]\s+legale|audit\s+legale|pre.?pubblicazion|rischio\s+legale|revisione\s+(critica|legale)|avvocato\s+del\s+diavolo|querel|diffamazion|prontezza\s+legale)\b/.test(low)) {
      const aud = call('review_report_legal', {});
      if (!aud || !aud.ok) return { text: aud?.error || 'Apri o crea prima un report in Report Studio per eseguire il Check Legale.', tools: toolsUsed, actions };
      const lines = [
        `**⚖ Check Redazionale & Rischio Legale — "${aud.reportTitle}"**`,
        `- **Indice Prontezza Legale:** **${aud.readinessScore}/100** (${aud.totalParts} parti analizzate · ${aud.issuesCount} segnalazioni)`,
      ];
      if (aud.issues && aud.issues.length) {
        lines.push('\n**Segnalazioni da sistemare prima della pubblicazione:**');
        aud.issues.slice(0, 8).forEach(it => lines.push(`- **[${it.sev}] ${it.where}:** ${it.msg}`));
      } else {
        lines.push('\n✅ **Nessuna criticità legale o terminologica rilevata** nel documento!');
      }
      if (aud.okChecks && aud.okChecks.length) {
        lines.push('\n**Verifiche superate:**');
        aud.okChecks.forEach(ok => lines.push(`- ✓ ${ok}`));
      }
      return {
        text: lines.join('\n'),
        tools: toolsUsed,
        actions: [
          { label: 'Imposta stato: In Verifica Legale', fn: () => { const s = document.getElementById('rep-ed-status'); if (s) { s.value = 'verifica'; s.dispatchEvent(new Event('change')); } } },
          { label: '+ Inserisci clausola cautelativa in calce', fn: () => { window.OSS_REPORTS_API?.setMeta(null, { footerNote: 'Nota metodologica e garanzia GDPR 0-PF: tutti gli indicatori di anomalia (RF1–RF6, scostamenti SIOPE/PCC, incroci multi-archivio) hanno natura esclusivamente statistica e descrittiva su Open Data ufficiali e non costituiscono accertamenti di illeciti. Ogni dato va riscontrato sugli atti originali dell\'amministrazione tramite i codici CIG, CF/P.IVA e portali indicati.' }); } },
          { label: 'Scarica Word con Appendice Legale', prompt: 'Esporta report in Word' },
        ],
      };
    }

    // A0c. Tailored FOIA Draft Generator (D.Lgs. 33/2013 + PEC IndicePA + .DOCX!)
    if (/\b(foia|accesso\s+civico|istanza\s+di\s+accesso|richiesta\s+atti)\b/.test(low)) {
      const enteM = raw.match(/(?:per|a|presso|su|verso|di)\s+(?:il\s+comune\s+di\s+|l['’]|la\s+|il\s+)?([A-ZÀ-Ùa-zà-ù0-9'\-\s]{3,48})(?:\s+su|\s+per|$)/i);
      let enteQ = enteM ? enteM[1].replace(/\b(questo\s+(comune|ente)|questa\s+scheda|il\s+dossier|il\s+report)\b/gi, '').trim() : '';
      const foia = call('generate_foia_draft', { ente: enteQ, auto_download_docx: /\b(scarica|word|docx)\b/.test(low) });
      if (!foia || !foia.ok) return { text: foia?.error || 'Indica il nome dell\'ente (es. *"Scrivi istanza FOIA per La Sapienza"*).', tools: toolsUsed, actions };
      return {
        text: `**✉ Bozza Istanza FOIA pronta (art. 5 c. 2 D.Lgs. 33/2013) — ${foia.ente}**\n- **PEC Ufficiale IndicePA:** \`${foia.pecUfficialeIndicePa}\`${foia.cf ? ` · CF \`${foia.cf}\`` : ''}\n- **Atti richiesti:** ${foia.nDocumentiRichiesti} richieste mirate (con CIG/fornitori/anni reali rilevati)\n\n> ${foia.anteprimaTesto.slice(0, 460)}…`,
        tools: toolsUsed,
        actions: [
          { label: '⬇ Scarica Istanza FOIA (.DOCX)', fn: () => { if (lastFoiaDraft && window.DocxExport) window.DocxExport.downloadFoiaLetter(lastFoiaDraft); } },
          { label: '+ Inserisci bozza FOIA nel Report', fn: () => { if (lastFoiaDraft && window.OSS_REPORTS_API) { window.OSS_REPORTS_API.addBlock(null, { kind: 'text', badge: 'Istanza FOIA · D.Lgs. 33/2013', title: `Bozza Istanza FOIA — ${lastFoiaDraft.ente}`, note: lastFoiaDraft.bodyText, source: `IndicePA PEC (${lastFoiaDraft.pec}) · ANAC BDNCP`, filtersDesc: `Destinatario: ${lastFoiaDraft.ente} (CF ${lastFoiaDraft.cf || 'n/d'})` }); window.OSS_REPORTS_API.open(); } } },
        ],
      };
    }

    // A0d. Watchlist / Alert Management by AI (natural phrasing + alias & entity CF resolution!)
    const wantsAlert = /\b(watchlist|metti\s+sotto\s+monitoraggio|monitora|segui\s+alert|aggiungi\s+agli?\s+alert)\b/.test(low)
      || (/\b(alert|avvisami|notificami|avviso|notifica)\b/.test(low) && /\b(crea\w*|imposta|attiva|metti|aggiungi|fai|fammi|per|su|quando|se|rimuovi|togli|elimina)\b/.test(low));
    if (wantsAlert) {
      const isRemove = /\b(rimuovi|togli|elimina|disattiva)\b/.test(low);
      // Extract clean target phrase after boilerplate like "creami un alert per i bandi sospetti che escono da unitrento"
      let cleaned = raw
        .replace(/.*?\b(?:watchlist|monitoraggio|monitora|alert|avvisami|notificami)\b\s*/i, '')
        .replace(/^(?:per|su|sui|sulle|sulla|sul|di|del|della|dei|degli|delle|che|quando|se|:)\s+/gi, '')
        .replace(/\b(?:i\s+|gli\s+|le\s+)?(?:bandi|appalti|concorsi|gare|affidamenti|atti)(\s+(?:sospett[ie]|anomal[ie]|nuov[ie]|apert[ie]))?\b/gi, ' ')
        .replace(/\b(?:che\s+)?(?:escono|usciranno|pubblicat[ie]|bandit[ie]|emess[ie]|relativ[ie])\b/gi, ' ')
        .replace(/\b(?:da|dal|dalla|dell['’]|di|su|presso|per|in|a)\b/gi, ' ')
        .replace(/[?!."']/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

      const rawTerms = cleaned ? cleaned.split(/,| e /i).map(s => s.trim()).filter(s => s.length >= 2) : [];
      if (!rawTerms.length) {
        const sc = window.OSS_API?.getScreenContext?.();
        if (sc && sc.drawerOpen && sc.drawerTitle) rawTerms.push(sc.drawerTitle.replace(/\s*\([^)]*\)$/, '').trim());
      }

      if (rawTerms.length) {
        // Resolve nicknames/aliases (e.g. "unitrento" -> "UNIVERSITA' DEGLI STUDI DI TRENTO" + CF "00340520220")
        const resolvedTerms = [];
        const resolvedEntities = [];
        for (const rt of rawTerms) {
          const deep = toolInspectEntityDeep(rt);
          if (deep && deep.found && deep.nome) {
            const cleanShort = deep.nome.replace(/^UNIVERSITA['’]?\s+DEGLI\s+STUDI\s+DI\s+/i, 'Università di ');
            resolvedEntities.push({ nome: deep.nome, cf: deep.cf || '', rf1Cnt: deep.appaltiAnac?.direttiRipetutiClusterCnt || 0 });
            if (!resolvedTerms.includes(deep.nome)) resolvedTerms.push(deep.nome);
            if (cleanShort !== deep.nome && !resolvedTerms.includes(cleanShort)) resolvedTerms.push(cleanShort);
            if (deep.cf && !resolvedTerms.includes(deep.cf)) resolvedTerms.push(deep.cf);
          } else {
            const exp = expandAliases(rt);
            if (!resolvedTerms.includes(exp)) resolvedTerms.push(exp);
          }
        }

        const wantsOnlyNew = /\b(solo\s+(?:i\s+)?nuov|da\s+oggi|solo\s+futur|ignora\s+(?:lo\s+)?storic|senza\s+(?:lo\s+)?storic|non\s+.*passat)\b/.test(low);
        const wres = call('watchlist_manage', { action: isRemove ? 'remove' : 'add', terms: resolvedTerms, only_new: wantsOnlyNew });
        const liveMatches = (window.ALERTS_CENTER && window.ALERTS_CENTER.getMatchesForTerms)
          ? window.ALERTS_CENTER.getMatchesForTerms(resolvedTerms)
          : [];
        const rf1Hits = liveMatches.filter(e => e.src === 'ANAC RF1 Diretti Ripetuti');
        const tedHits = liveMatches.filter(e => e.src === 'TED Bandi Aperti UE');
        const murHits = liveMatches.filter(e => e.src === 'MUR Concorsi Università');
        const otherHits = liveMatches.filter(e => !['ANAC RF1 Diretti Ripetuti', 'TED Bandi Aperti UE', 'MUR Concorsi Università'].includes(e.src));

        const entTitle = resolvedEntities.length ? resolvedEntities.map(e => `**${e.nome}**${e.cf ? ` (\`CF ${e.cf}\`)` : ''}`).join(', ') : `**${resolvedTerms.join(', ')}**`;
        const lines = isRemove
          ? [`Ho rimosso ${entTitle} dalla tua **Watchlist Alert**.`]
          : [
              `✅ **Alert attivato su ${entTitle}!**${wantsOnlyNew ? ' *(Modalità: **Solo nuovi da oggi** — badge a 0)*' : ''}`,
              `Monitoraggio attivo su: **ANAC RF1 (bandi/diretti sospetti)**, **Bandi Aperti UE (TED)**, **Concorsi MUR**, **Sentenze TAR/CdS** e **AGCM/Manovre**.`,
              wantsOnlyNew
                ? `\n**Storico archiviato come già letto:** ${wres.historicalMarkedSeen || liveMatches.length} segnali pregressi silenziati — il pallino rosso si accenderà **solo** sui nuovi bandi/atti pubblicati da oggi in poi.`
                : `\n**Segnali già trovati oggi (${liveMatches.length} totali):**`,
              ...(!wantsOnlyNew ? [
                `- **ANAC RF1 Diretti Ripetuti (bandi sospetti):** **${rf1Hits.length}** segnalazioni${rf1Hits.length ? ` (es. ${rf1Hits[0].title})` : ''}`,
                `- **Bandi UE Aperti (TED):** **${tedHits.length}** gare`,
                `- **Concorsi Universitari MUR Aperti:** **${murHits.length}** bandi`,
                `- **Altri eventi (TAR, AGCM, RNA, Manovra):** **${otherHits.length}**`,
              ] : []),
              `\n*L'alert entra automaticamente nel badge rosso in alto, nel **Digest Mattutino (.HTML)** e nella pipeline Slack/RSS ad ogni aggiornamento CI.*`,
            ];
        return {
          text: lines.join('\n'),
          tools: toolsUsed,
          actions: [
            { label: `Apri Centro Alert (${liveMatches.length} match) →`, fn: () => window.ALERTS_CENTER?.openModal?.('watch') },
            (!isRemove && !wantsOnlyNew && liveMatches.length > 0) ? { label: '✓ Solo nuovi da oggi (azzera storico)', fn: () => { window.ALERTS_CENTER?.markMatchesSeen?.(resolvedTerms); } } : null,
            resolvedEntities[0] ? { label: `✦ Crea Dossier su ${resolvedEntities[0].nome.slice(0, 22)}`, prompt: `Crea un dossier investigativo su ${resolvedEntities[0].nome}` } : null,
            resolvedEntities[0] ? { label: '✉ Prepara Istanza FOIA', prompt: `Prepara bozza FOIA per ${resolvedEntities[0].nome}` } : null,
          ].filter(Boolean),
        };
      }
    }

    // A0e. Control UI: Compare Comuni side-by-side or Open Drawer
    const cmpComM = raw.match(/\b(?:confronta|metti\s+a\s+confronto|confronto\s+(?:tra|fra)|compara)\s+(?:i\s+comuni\s+(?:di\s+)?)?([A-ZÀ-Ùa-zà-ù'\-\s]{2,26})\s+(?:e|con|vs)\s+([A-ZÀ-Ùa-zà-ù'\-\s]{2,26})/i);
    if (cmpComM && !/\b(sanit|lea|asl|gettonist|serviz|sose|irpef|gemell)\b/.test(low)) {
      const cA = cmpComM[1].trim(), cB = cmpComM[2].replace(/[?!.]+$/, '').trim();
      const cRes = call('control_platform_view', { action: 'compare_comuni', entities: [cA, cB] });
      if (cRes && cRes.ok) {
        return {
          text: `Ho aperto la vista **Confronto Comuni** fianco a fianco con: **${cRes.compared.join(' vs ')}**.`,
          tools: toolsUsed,
          actions: [{ label: 'Apri Report Studio', nav: { target: 'reports' } }],
        };
      }
    }
    const openDrM = raw.match(/\b(?:apri|mostra)\s+(?:la\s+)?scheda\s+(?:di\s+|del\s+comune\s+di\s+|dell['’])?([A-ZÀ-Ùa-zà-ù0-9'\-\s]{2,36})/i);
    if (openDrM) {
      const oRes = call('control_platform_view', { action: 'open_drawer', entities: [openDrM[1].trim()] });
      if (oRes && oRes.ok) {
        return {
          text: `Ho aperto sullo schermo la scheda dettagliata di **${oRes.label}**${oRes.cf ? ` (\`CF ${oRes.cf}\`)` : ''}. Dimmi se vuoi creare un report o una bozza FOIA su questo ente!`,
          tools: toolsUsed,
          actions: [{ label: '✉ Prepara Istanza FOIA', prompt: `Prepara bozza FOIA per ${oRes.label}` }],
        };
      }
    }

    // A0f. Screen-aware pronoun resolution ("questo comune / questa scheda / cosa c'è di strano qui")
    if (/\b(questo\s+(comune|ente)|questa\s+(scheda|asl|impresa)|qui\b|cosa\s+sto\s+guardando|che\s+vedi)\b/.test(low)) {
      const sc = window.OSS_API?.getScreenContext?.();
      if (sc && sc.drawerOpen && sc.drawerTitle) {
        const cleanDr = sc.drawerTitle.replace(/\s*\([^)]*\)\s*$/, '').trim();
        return await runLocalEngine(raw.replace(/\b(questo\s+(?:comune|ente)|questa\s+(?:scheda|asl|impresa)|qui)\b/gi, cleanDr));
      }
    }

    // A0. Interactive Guided Investigation Cascade (Antigravity-style multiple-choice card!)
    const isChoiceAnswer = /^scelte\s+confermate\s+per\s+procedere\s*:/i.test(raw);
    if (isChoiceAnswer) {
      // Execute the tailored investigation based on user's confirmed card choices!
      const wantsChart = /grafico|barre|torta|chart/i.test(raw);
      const wantsCompare = /confronto|lombardia|campania/i.test(raw);
      const wantsRedTitle = /rosso|bordeaux/i.test(raw);
      if (/municipi.*roma|roma.*municipi/i.test(raw)) {
        const res = await runLocalEngine('Crea un report sui Municipi di Roma');
        if (wantsChart) await runLocalEngine('fammi un grafico a barre sui Municipi di Roma');
        if (wantsRedTitle) call('report_set_style', { target: 'report', title_color: 'bordeaux' });
        return {
          text: `Perfetto, ho costruito il **dossier guidato sui 15 Municipi di Roma** secondo le tue scelte${wantsChart ? ' (con grafico Chart.js ad alta risoluzione incluso)' : ''}.\n\n${res.text}`,
          tools: (res.tools || []).concat(toolsUsed),
          actions: [
            { label: 'Trasforma grafico in torta', prompt: 'Trasforma il grafico in torta' },
            { label: 'Scarica Word (.DOCX)', prompt: 'Esporta report in Word' },
            { label: 'Scarica PDF', prompt: 'Esporta report in PDF' },
          ],
        };
      }
      if (/appalti|sapienza|rf1|diretti/i.test(raw)) {
        const res = await runLocalEngine('Crea un dossier investigativo sui bandi sospetti presso La Sapienza');
        if (wantsRedTitle) call('report_set_style', { target: 'report', title_color: 'rosso' });
        return {
          text: `Ho generato il **Dossier Investigativo Appalti (RF1–RF6)** su misura secondo le tue scelte.\n\n${res.text}`,
          tools: (res.tools || []).concat(toolsUsed),
          actions: [
            { label: 'Scarica Word (.DOCX)', prompt: 'Esporta report in Word' },
            { label: 'Scarica PDF', prompt: 'Esporta report in PDF' },
          ],
        };
      }
      if (/donazioni|partiti/i.test(raw)) {
        const res = await runLocalEngine('Crea un report sulle donazioni ai partiti');
        if (wantsChart) await runLocalEngine('fammi un grafico sulle donazioni ai partiti');
        return {
          text: `Ho costruito il **Dossier Finanziamenti Partiti (PG) × Appalti ANAC** secondo le tue scelte${wantsChart ? ' con grafico a ciambella incluso' : ''}.\n\n${res.text}`,
          tools: (res.tools || []).concat(toolsUsed),
          actions: [
            { label: 'Scarica Word (.DOCX)', prompt: 'Esporta report in Word' },
            { label: 'Scarica PDF', prompt: 'Esporta report in PDF' },
          ],
        };
      }
      // Default: Sanità Regionale (Lazio / Campania / confronto)
      const regTarget = /campania/i.test(raw) ? 'Campania' : (/lombardia/i.test(raw) && !wantsCompare ? 'Lombardia' : 'Lazio');
      const res = await runLocalEngine(`Crea un report sulla sanità del ${regTarget}`);
      if (wantsCompare) await runLocalEngine(`Aggiungi al report il confronto sanità ${regTarget} vs ${regTarget === 'Lombardia' ? 'Lazio' : 'Lombardia'}`);
      if (wantsChart) await runLocalEngine(`Aggiungi un grafico sui gettonisti del ${regTarget}`);
      if (wantsRedTitle) call('report_set_style', { target: 'report', title_color: 'bordeaux' });
      return {
        text: `Ho costruito il **dossier guidato sulla Sanità (${regTarget})** secondo le opzioni scelte${wantsCompare ? ' + confronto interregionale' : ''}${wantsChart ? ' + grafico Chart.js ad alta risoluzione' : ''}.\n\n${res.text}`,
        tools: (res.tools || []).concat(toolsUsed),
        actions: [
          { label: '+ Aggiungi Top ASL', prompt: `Aggiungi al report le top ASL per gettonisti di ${regTarget}` },
          { label: 'Scarica Word (.DOCX)', prompt: 'Esporta report in Word' },
          { label: 'Scarica PDF', prompt: 'Esporta report in PDF' },
        ],
      };
    }

    if (/\b(guidami|inchiesta\s+guidata|progettiamo|impostiamo|passo.?passo|opzioni\s+a\s+cascata|grande\s+inchiesta)\b/.test(low)) {
      return {
        text: 'Ottimo! Rispondi a queste **2 scelte rapide** così imposto il dossier, i dati e i grafici esattamente sul taglio che ti serve:',
        tools: ['ask_user_options(Inchiesta guidata)'],
        questionCard: {
          answered: false,
          questions: [
            {
              question: '1. Su quale pista vuoi avviare l\'inchiesta?',
              is_multi_select: false,
              options: [
                '(Consigliato) Sanità Lazio — LEA, gettonisti (3136), privato e debiti ASL',
                'Sanità Campania — LEA, mobilità sanitaria e debiti fornitori PCC',
                'Roma — 15 Municipi (appalti, concessioni) + Bilancio SIOPE Roma Capitale',
                'Appalti a rischio (RF1–RF6) — Audit su grande ente PA (es. La Sapienza)',
                'Donazioni Partiti (Solo PG, L. 3/2019) × Appalti ANAC',
              ],
            },
            {
              question: '2. Quali elementi vuoi includere subito nel documento continuo?',
              is_multi_select: true,
              options: [
                '(Consigliato) Grafico editoriale ad alta risoluzione (Chart.js)',
                'Confronto interregionale (vs Lombardia / media)',
                'Stile editoriale con titolo in evidenza (bordeaux)',
              ],
            },
          ],
        },
        actions: [],
      };
    }

    // A1b. Visual styling commands (color, font, alignment, highlight, reset) — live + Word/PDF!
    const styleKw = /\b(rosso|bordeaux|blu|navy|azzurro|verde|viola|arancione|oro|ocra|giallo|nero|grigio|#[0-9a-f]{6}|serif|sans|mono|centr[ao]|alline[ao]|stile|colore|sfondo|evidenzia|grassetto|carattere|font|testo\s+piu\s+grande|compatto)\b/.test(low);
    const styleVerb = /\b(metti|colora|imposta|cambia|porta|rendi|centra|ripristina|reset|evidenzia|titolo\s+in|titoli\s+in|font\s+|stile\s+|colore\s+)\b/.test(low) || /^(titolo|titoli|sfondo|font|stile)\b/.test(low);
    if (styleKw && styleVerb && window.OSS_REPORTS_API && window.OSS_REPORTS_API.getActive()) {
      const args = { target: (typeof focusedTarget === 'number' && /(questa\s+(sezione|parte)|sfondo|evidenzia)/.test(low)) ? 'section' : 'report' };
      if (args.target === 'section') args.index = focusedTarget;
      if (/(ripristina|reset|predefinit|default|togli.*stile)/.test(low)) {
        args.reset = true;
      } else {
        const colMatch = low.match(/\b(bordeaux|rosso|blu|navy|azzurro|verde|viola|arancione|oro|ocra|giallo|nero|grigio)\b/) || raw.match(/(#[0-9a-f]{6})/i);
        const colVal = colMatch ? colMatch[1] : null;
        if (colVal) {
          if (/(sfondo|evidenzia)/.test(low)) {
            const tintMap = { giallo: '#fefce8', blu: '#eff6ff', azzurro: '#eff6ff', rosso: '#fef2f2', verde: '#ecfdf5', grigio: '#f8fafc' };
            args.bg_tint = tintMap[colVal.toLowerCase()] || colVal;
            if (typeof focusedTarget === 'number') { args.target = 'section'; args.index = focusedTarget; }
          } else if (/\btitoli\b/.test(low)) {
            args.heading_color = colVal;
          } else if (/(accento|bord|kpi|tema)/.test(low)) {
            args.accent_color = colVal;
          } else {
            args.title_color = colVal;
          }
        }
        if (/\bsans\b/.test(low)) args.font_family = 'sans';
        else if (/\bserif\b/.test(low)) args.font_family = 'serif';
        else if (/\bmono\b/.test(low)) args.font_family = 'mono';
        if (/(centr[ao])/.test(low)) args.title_align = 'center';
        else if (/(sinistra)/.test(low)) args.title_align = 'left';
        if (/(grande|aumenta)/.test(low)) args.font_size = 'large';
        else if (/(compatt|piccol)/.test(low)) args.font_size = 'compact';
      }
      const res = call('report_set_style', args);
      if (res && res.ok) {
        return {
          text: args.reset
            ? 'Ho ripristinato lo **stile editoriale predefinito** del documento.'
            : `Ho aggiornato lo **stile visivo** dal vivo sul documento (e sarà mantenuto anche in **Word .DOCX** e **PDF**).`,
          tools: toolsUsed,
          actions: [
            { label: 'Ripristina stile predefinito', prompt: 'Ripristina stile predefinito del report' },
            { label: 'Scarica Word (.DOCX)', prompt: 'Esporta report in Word' },
          ],
        };
      }
    }

    // A1c. Chart creation & transformation (Chart.js editorial PNG -> live in Report Studio + DOCX/PDF!)
    if (/\b(grafico|grafici|istogramma|torta|ciambella|barre|linee|diagramma)\b/.test(low)) {
      const wantType = /\b(torta|pie)\b/.test(low) ? 'pie'
        : (/\b(ciambella|doughnut|donut)\b/.test(low) ? 'doughnut'
          : (/\b(linee|linea|andamento|trend)\b/.test(low) ? 'line'
            : (/\b(orizzontal|classifica)\b/.test(low) ? 'horizontalBar' : 'bar')));
      const colMatch = low.match(/\b(bordeaux|rosso|blu|navy|azzurro|verde|viola|arancione|oro|ocra)\b/);
      const wantColor = colMatch ? colMatch[1] : '';

      // Case 1: Transform existing chart OR chartify a table in the focused/specified/active report section
      const repCtx = window.OSS_REPORTS_API && window.OSS_REPORTS_API.getFullContext ? window.OSS_REPORTS_API.getFullContext(null, 20) : null;
      const secM = low.match(/\b(?:sezione|parte|capitolo|blocco)\s*#?\s*(\d+)\b/);
      let targetIdx = secM ? (Number(secM[1]) - 1) : (typeof focusedTarget === 'number' ? focusedTarget : null);
      const isTransformReq = /\b(trasforma|converti|cambia)\b/.test(low);
      if (targetIdx == null && repCtx && repCtx.blocks && repCtx.blocks.length) {
        if (isTransformReq) {
          // Automatically find the most recent chart section in the active report!
          for (let i = repCtx.blocks.length - 1; i >= 0; i--) {
            if (repCtx.blocks[i].chartSpec) { targetIdx = i; break; }
          }
        } else if (/\b(del\s+report|nel\s+report|sui\s+dati\s+del\s+report|questo\s+report|tabella)\b/.test(low) || (!/\b(municipi|sanit|asl|gettonist|donazion|partit)\b/.test(low))) {
          // Auto-pick the first section with a numeric table to chartify!
          for (let i = repCtx.blocks.length - 1; i >= 0; i--) {
            if (repCtx.blocks[i].rows && repCtx.blocks[i].rows.length >= 2) { targetIdx = i; break; }
          }
        }
      }
      const targetBlk = (repCtx && targetIdx != null && repCtx.blocks && repCtx.blocks[targetIdx]) ? repCtx.blocks[targetIdx] : null;

      if (targetBlk && (targetBlk.chartSpec || (targetBlk.rows && targetBlk.rows.length >= 2 && (isTransformReq || /\b(quest[oa]|tabella|report|dati)\b/.test(low) || typeof focusedTarget === 'number')))) {
        let spec;
        const replaceInPlace = Boolean(targetBlk.chartSpec || isTransformReq || secM || typeof focusedTarget === 'number');
        if (targetBlk.chartSpec && targetBlk.chartSpec.labels && targetBlk.chartSpec.labels.length) {
          spec = { ...targetBlk.chartSpec, chart_type: wantType, index: targetIdx };
          if (wantColor) spec.color = wantColor;
        } else {
          // Auto-extract first label column + best numeric column from the section's real table!
          const hdrs = targetBlk.headers || [];
          const rows = (targetBlk.rows || []).slice(0, 12);
          let numCol = -1;
          for (let ci = 1; ci < hdrs.length; ci++) {
            const valid = rows.filter(r => Number.isFinite(parseItalianNum(r[ci])) && parseItalianNum(r[ci]) !== 0).length;
            if (valid >= 2) { numCol = ci; break; }
          }
          if (numCol >= 1) {
            const validRows = rows.filter(r => Number.isFinite(parseItalianNum(r[numCol])) && parseItalianNum(r[numCol]) !== 0);
            spec = {
              chart_type: wantType === 'bar' && validRows.length >= 6 ? 'horizontalBar' : wantType,
              title: `${targetBlk.title} (${hdrs[numCol] || 'Valori'})`,
              subtitle: `Visualizzazione grafica estratta dalla tabella della Parte #${targetIdx + 1}`,
              labels: validRows.map(r => String(r[0] || '').slice(0, 32)),
              values: validRows.map(r => parseItalianNum(r[numCol]) || 0),
              dataset_label: hdrs[numCol] || 'Valore',
              color: wantColor,
              source: targetBlk.source,
              filters_desc: targetBlk.filtersDesc,
            };
            if (replaceInPlace && targetBlk.chartSpec) spec.index = targetIdx;
          }
        }
        if (spec) {
          call('report_add_chart', spec);
          return {
            text: spec.index != null
              ? `Ho aggiornato/trasformato il **grafico (${spec.chart_type})** direttamente nella **Parte #${spec.index + 1}** usando i dati reali della sezione (incluso automaticamente in Word e PDF).`
              : `Ho generato e inserito nel **Report Studio** un nuovo **grafico (${spec.chart_type})** estratto dai dati reali della **Parte #${targetIdx + 1}** (incluso in Word e PDF).`,
            tools: toolsUsed,
            actions: [
              { label: 'Trasforma in torta', prompt: 'Trasforma il grafico in torta' },
              { label: 'Trasforma in barre orizzontali', prompt: 'Trasforma il grafico in barre orizzontali' },
              { label: 'Scarica Word (.DOCX)', prompt: 'Esporta report in Word' },
            ],
          };
        }
      }

      // Case 2: Chart on Municipi of a city (e.g. Roma, Milano, Napoli...)
      if (/\b(municipi[oa]?|municipalita|quartier[ei]|circoscrizion[ei])\b/.test(low)) {
        const cityList = ['roma', 'milano', 'bologna', 'napoli', 'torino', 'genova', 'firenze', 'bari', 'palermo', 'venezia'];
        const foundCity = cityList.find(c => low.includes(c)) || 'roma';
        const md = call('get_municipi_data', { city: foundCity, sub: '' });
        if (md && !md.error && md.tuttiMunicipi && md.tuttiMunicipi.length) {
          const subs = md.tuttiMunicipi.slice(0, 15);
          const useVol = /\b(euro|import|volum|spes|milion)\b/.test(low);
          const vals = subs.map(s => useVol ? Number((parseItalianNum(s.volumeFmt) || 0).toFixed(1)) : s.atti);
          const unit = useVol ? '€ M' : 'atti';
          const cType = wantType === 'bar' ? 'horizontalBar' : wantType;
          call('report_add_chart', {
            chart_type: cType,
            title: `${md.citta} — ${useVol ? 'Volume (€ M)' : 'Atti e Appalti'} per singolo ${md.tipoSuddivisioni}`,
            subtitle: `${fmtInt(md.attiAttribuitiSingoliMunicipi)} atti attribuiti su ${md.nSuddivisioni} ${md.tipoSuddivisioni}`,
            unit,
            labels: subs.map(s => s.nome),
            values: vals,
            dataset_label: useVol ? 'Volume (€ M)' : 'N. Atti',
            color: wantColor || 'blu',
            note: `Distribuzione sui ${md.nSuddivisioni} ${md.tipoSuddivisioni} di ${md.citta}. Nota: i bilanci SIOPE/PCC esistono solo a livello comunale unitario (CF ${md.cfComune}).`,
            source: `ANAC BDNCP (2017–2026) + Open Data ${md.citta}`,
            filters_desc: `Città: ${md.citta} · ${md.nSuddivisioni} ${md.tipoSuddivisioni} · Metrica: ${useVol ? 'Volume € M' : 'Numero atti'}`,
          });
          return {
            text: `Ho creato e inserito nel **Report Studio** il grafico **${cType}** sui **${md.nSuddivisioni} ${md.tipoSuddivisioni} di ${md.citta}** (${useVol ? 'volume € M' : 'numero atti/appalti'}) con dati ufficiali e fonte in calce.`,
            tools: toolsUsed,
            actions: [
              { label: 'Trasforma in grafico a torta', prompt: 'Trasforma il grafico in torta' },
              { label: 'Scarica Word (.DOCX)', prompt: 'Esporta report in Word' },
            ],
          };
        }
      }

      // Case 3: Chart on Sanità Regionale / Top ASL gettonisti o debiti
      const cRegs = detectRegions(raw);
      if (/\b(sanit|asl|gettonist|debit|lea|ospedal)\b/.test(low) || (cRegs.length > 0 && !/\b(donazion|partit)\b/.test(low))) {
        const regName = cRegs[0] || draftCtx.region || 'LAZIO';
        const d = call('get_sanita_region', { region: regName });
        if (d && !d.error && d.topAslGettonisti && d.topAslGettonisti.length) {
          const useDeb = /debit|pcc/.test(low);
          const list = useDeb ? d.topAslDebitiPcc : d.topAslGettonisti;
          const labels = list.map(e => e.nome.replace(/^AZIENDA\s+(SANITA\w*\s+LOCALE|OSPEDALIERA\w*)\s*/i, '').slice(0, 30));
          const vals = list.map(e => Number((parseItalianNum(useDeb ? e.debitoPcc : e.gettonisti) || 0).toFixed(2)));
          const cType = wantType === 'bar' ? 'horizontalBar' : wantType;
          call('report_add_chart', {
            chart_type: cType,
            title: `${d.regione} — Top ASL per ${useDeb ? 'Debito Fornitori PCC' : 'Medici Gettonisti (cod. 3136)'}`,
            subtitle: `SIOPE Sanità 2025 / MEF-RGS PCC · ${d.nAslOspedali} aziende sanitarie regionali`,
            unit: '€ M',
            labels,
            values: vals,
            dataset_label: useDeb ? 'Debito PCC (€ M)' : 'Gettonisti 2025 (€ M)',
            color: wantColor || (useDeb ? 'rosso' : 'blu'),
            note: `Classifica delle prime ${list.length} aziende sanitarie della Regione ${d.regione} per ${useDeb ? 'debito commerciale scaduto verso fornitori (PCC)' : 'spesa in medici gettonisti / personale interinale (codice SIOPE 3136)'}.`,
            source: 'Banca d\'Italia SIOPE Sanità 2025 · MEF-RGS PCC',
            filters_desc: `Regione: ${d.regione} · Top ${list.length} ASL per ${useDeb ? 'Debito PCC' : 'Gettonisti 3136'}`,
          });
          return {
            text: `Ho creato e inserito nel **Report Studio** il grafico **${cType}** sulle top ASL di **${d.regione}** (${useDeb ? 'Debito PCC' : 'Medici Gettonisti 2025'}).`,
            tools: toolsUsed,
            actions: [
              { label: 'Trasforma in torta', prompt: 'Trasforma il grafico in torta' },
              { label: 'Scarica Word (.DOCX)', prompt: 'Esporta report in Word' },
            ],
          };
        }
      }

      // Case 4: Chart on Donazioni Partiti PG
      if (/\b(donazion|partit|finanziat)\b/.test(low)) {
        const dp = call('get_politica_data', { topic: 'donazioni', query: '' });
        if (dp && dp.partiti && dp.partiti.length) {
          const topP = dp.partiti.slice(0, 8);
          const cType = wantType === 'bar' ? 'doughnut' : wantType;
          call('report_add_chart', {
            chart_type: cType,
            title: 'Erogazioni Liberali ai Partiti (Solo Persone Giuridiche · L. 3/2019)',
            subtitle: 'Distribuzione per partito / forza politica (importi in € M)',
            unit: '€ M',
            labels: topP.map(p => p.partito),
            values: topP.map(p => Number((parseItalianNum(p.totalePg) || 0).toFixed(2))),
            dataset_label: 'Totale PG (€ M)',
            color: wantColor,
            source: 'Parlamento Italiano — Elenchi Erogazioni Liberali L. 3/2019 (Solo PG)',
            filters_desc: 'Top 8 partiti per erogazioni da Persone Giuridiche (GDPR 0-PF)',
          });
          return {
            text: `Ho creato e inserito nel **Report Studio** il grafico **${cType}** sulle donazioni di Persone Giuridiche ai partiti politici.`,
            tools: toolsUsed,
            actions: [
              { label: 'Trasforma in barre orizzontali', prompt: 'Trasforma il grafico in barre orizzontali' },
              { label: 'Scarica Word (.DOCX)', prompt: 'Esporta report in Word' },
            ],
          };
        }
      }
    }

    // A2. Section-by-section & Executive Summary editing with full report + provenance context
    const secEditRes = handleLocalSectionEdit(raw, low, call);
    if (secEditRes) {
      secEditRes.tools = toolsUsed;
      return secEditRes;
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
            filters_desc: `Confronto Regioni: ${cmp.regioneA.regione} vs ${cmp.regioneB.regione} · Anni: NSG-LEA 2024 & SIOPE 2025`,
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
              filters_desc: `Regione: ${d.regione} · Perimetro: ${d.nAslOspedali} ASL/Ospedali · NSG-LEA 2024 & SIOPE 2025`,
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
              filters_desc: `Regione: ${d.regione} · Ordinamento: Top Gettonisti cod. 3136 (2025) su ${d.nAslOspedali} enti`,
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

    // C0. Municipi, Quartieri, Municipalità & Circoscrizioni (10 Città Metropolitane · 113.311 atti)
    if (/\b(municipi[oa]?|municipalita|quartier[ei]|circoscrizion[ei])\b/.test(low)) {
      const cityList = ['roma', 'milano', 'bologna', 'napoli', 'torino', 'genova', 'firenze', 'bari', 'palermo', 'venezia'];
      const foundCity = cityList.find(c => low.includes(c)) || (/\b(ostia|flaminio|parioli|prati|trastevere)\b/.test(low) ? 'roma' : '');
      const subM = raw.match(/\b(municipio|municipalit[àa]|quartiere|circoscrizione)\s+([ivxlcdm]+|\d{1,2}|[a-zà-ù\-]{3,24})/i);
      const foundSub = subM ? `${subM[1]} ${subM[2]}` : (low.includes('ostia') ? 'Municipio X' : '');
      const md = call('get_municipi_data', { city: foundCity, sub: foundSub });
      if (md.error) return { text: md.error, tools: toolsUsed, actions };

      if (!foundCity) {
        const rows = (md.citta || []).map(c => [c.citta, `${c.nSuddivisioni} ${c.tipo}`, fmtInt(c.attiTotali), fmtInt(c.attiAttribuitiMunicipi), c.volumeTotale]);
        if (wantsReport) {
          if (!window.OSS_REPORTS_API.getActive()) call('report_create', { title: 'Dossier Municipi & Atti Città Metropolitane (10 Città · 81 Suddivisioni)', subtitle: '113.311 atti, appalti ANAC, concessioni e delibere comunali', summary: `Copertura nazionale sub-comunale su ${md.meta.cittaCoperte} Città Metropolitane (${md.meta.totaleMunicipiQuartieri} Municipi/Quartieri): ${fmtInt(md.meta.attiTotali)} atti indicizzati di cui ${fmtInt(md.meta.attiSingoloMunicipio)} attribuiti a singolo Municipio.` });
          call('report_add_section', {
            title: 'Panoramica 10 Città Metropolitane & 81 Municipi',
            badge: 'Municipi & Quartieri · 113k Atti',
            kpis: [{ label: 'Città Metropolitane', value: String(md.meta.cittaCoperte) }, { label: 'Municipi / Quartieri', value: String(md.meta.totaleMunicipiQuartieri) }, { label: 'Atti indicizzati', value: fmtInt(md.meta.attiTotali) }, { label: 'Su singolo Municipio', value: fmtInt(md.meta.attiSingoloMunicipio) }],
            headers: ['Città', 'Suddivisioni', 'Atti Totali', 'Singoli Municipi', 'Volume'],
            rows,
            filters_desc: `Ambito: 10 Città Metropolitane · 81 suddivisioni · Agg. ${md.meta.aggiornatoAl || ''}`,
            source: 'ANAC BDNCP (2017–2026) + Open Data Comunali (Roma, Bologna, Milano, Firenze, Napoli, Venezia)',
          });
        }
        return {
          text: `**Municipi & Atti delle 10 Città Metropolitane** (${fmtInt(md.meta.attiTotali)} atti totali, **${fmtInt(md.meta.attiSingoloMunicipio)}** attribuiti a singoli Municipi/Quartieri):\n\n` +
            (md.citta || []).slice(0, 6).map(c => `- **${c.citta}** (${c.nSuddivisioni} ${c.tipo}): **${fmtInt(c.attiAttribuitiMunicipi)}** atti su singoli ${c.tipo} (${fmtInt(c.attiTotali)} totali · ${c.volumeTotale})`).join('\n') +
            (wantsReport ? '\n\n✅ Tabella inserita nel **Report Studio**!' : ''),
          tools: toolsUsed,
          actions: [
            { label: 'Focus: 15 Municipi di Roma', prompt: 'Crea un report sui Municipi di Roma' },
            { label: 'Focus: 9 Municipi di Milano', prompt: 'Analizza i Municipi di Milano' },
            { label: 'Apri vista Municipi →', nav: { target: 'municipi' } },
          ],
        };
      }

      const sel = md.municipioSelezionato;
      const subsRows = (md.tuttiMunicipi || []).map(s => [s.nome, fmtInt(s.atti), s.volumeFmt, fmtInt(s.concessioni), fmtInt(s.delibere)]);
      if (wantsReport) {
        const repTitle = sel ? `Dossier ${md.citta} — ${sel.nome}` : `Dossier ${md.tipoSuddivisioni} di ${md.citta} (${md.nSuddivisioni} suddivisioni)`;
        if (!window.OSS_REPORTS_API.getActive()) {
          call('report_create', {
            title: repTitle,
            subtitle: `${fmtInt(md.attiAttribuitiSingoliMunicipi)} atti attribuiti ai singoli ${md.tipoSuddivisioni} su ${fmtInt(md.attiTotaliComune)} totali (${md.volumeTotaleFmt})`,
            summary: `${md.citta} (CF ${md.cfComune}) conta ${fmtInt(md.attiTotaliComune)} atti/appalti indicizzati (${md.volumeTotaleFmt}), di cui ${fmtInt(md.attiAttribuitiSingoliMunicipi)} attribuiti ai singoli ${md.nSuddivisioni} ${md.tipoSuddivisioni}. ${sel ? `Focus su ${sel.nome}: ${fmtInt(sel.atti)} atti per ${sel.volumeFmt} (${fmtInt(sel.concessioni)} concessioni/affidamenti).` : ''} Nota: bilanci di cassa SIOPE e debiti PCC esistono per legge solo sul CF unitario del Comune.`,
          });
        }
        call('report_add_section', {
          title: sel ? `${sel.nome} nel confronto con gli altri ${md.tipoSuddivisioni} di ${md.citta}` : `Ripartizione per singolo ${md.tipoSuddivisioni} — ${md.citta}`,
          badge: `${md.citta} · ${md.nSuddivisioni} ${md.tipoSuddivisioni}`,
          kpis: sel
            ? [{ label: sel.nome + ' (Atti)', value: fmtInt(sel.atti) }, { label: sel.nome + ' (Volume)', value: sel.volumeFmt }, { label: 'Concessioni', value: fmtInt(sel.concessioni) }, { label: `Totale ${md.citta}`, value: fmtInt(md.attiAttribuitiSingoliMunicipi) }]
            : [{ label: md.tipoSuddivisioni, value: String(md.nSuddivisioni) }, { label: 'Atti su singoli', value: fmtInt(md.attiAttribuitiSingoliMunicipi) }, { label: 'Atti totali Comune', value: fmtInt(md.attiTotaliComune) }, { label: 'Volume complessivo', value: md.volumeTotaleFmt }],
          headers: [md.tipoSuddivisioni, 'N. Atti', 'Volume', 'Concessioni', 'Delibere'],
          rows: subsRows,
          note: `${md.notaCopertura} Principali temi: ${(md.topTemi || []).slice(0, 5).map(t => `${t.tema} (${fmtInt(t.atti)})`).join(', ')}.`,
          filters_desc: `Città: ${md.citta} (CF ${md.cfComune})${sel ? ' · Focus: ' + sel.nome : ''} · Fonti: ${(md.fonti || []).map(f => f.fonte).join(', ')}`,
          source: `ANAC BDNCP (2017–2026) + Open Data ${md.citta}`,
        });
        if (md.bilancioComuneSiopePcc) {
          const bc = md.bilancioComuneSiopePcc;
          call('report_add_section', {
            title: `Bilancio di Cassa SIOPE 2025 & Debiti PCC — Comune di ${md.citta} (CF ${bc.cf})`,
            badge: 'SIOPE 2025 · MEF-RGS PCC',
            kpis: [
              { label: 'Entrate SIOPE 2025', value: bc.entrateSiope2025 },
              { label: 'Uscite SIOPE 2025', value: bc.usciteSiope2025 },
              { label: 'Debito Scaduto PCC', value: bc.debitoScadutoPcc2025 },
              { label: 'Ritardo Pagamenti (TMR)', value: bc.ritardoMedioPcc2025 },
            ],
            headers: ['Indicatore di Bilancio (Livello Comunale)', 'Valore Ufficiale 2025'],
            rows: [
              ['Comune / Codice Fiscale', `${bc.ente} · CF ${bc.cf} (${bc.popolazione} ab.)`],
              ['Entrate totali di cassa (SIOPE 2025)', bc.entrateSiope2025],
              ['Uscite totali di cassa (SIOPE 2025)', bc.usciteSiope2025],
              ['Saldo di cassa 2025', bc.saldoCassa2025],
              ['Debito commerciale scaduto fornitori (PCC)', bc.debitoScadutoPcc2025],
              ['Tempo medio ritardo pagamenti (TMR PCC)', bc.ritardoMedioPcc2025],
              ['Opacità contabile U103 n.a.c.', bc.opacitaNacPct],
              ['Recidiva indicatori 2017–2025', bc.recidiva9Anni],
            ],
            note: bc.notaBilancioMunicipi,
            filters_desc: `Comune: ${bc.ente} (CF ${bc.cf}) · Esercizio SIOPE/PCC 2025 · Nota: i singoli ${md.tipoSuddivisioni} non hanno bilancio SIOPE separato`,
            source: 'Banca d\'Italia SIOPE 2025 · MEF-RGS Piattaforma Crediti Commerciali (PCC)',
          });
        }
      }
      const selRank = sel ? ((md.tuttiMunicipi || []).findIndex(s => s.nome === sel.nome) + 1) : 0;
      const bcTxt = md.bilancioComuneSiopePcc
        ? `\n\n**Bilancio SIOPE/PCC (nota legale obbligatoria):** i singoli ${md.tipoSuddivisioni} **non hanno un CF/bilancio SIOPE separato**; sul bilancio unitario del **Comune di ${md.citta}** (CF \`${md.bilancioComuneSiopePcc.cf}\`, 2025) risultano **Entrate ${md.bilancioComuneSiopePcc.entrateSiope2025}**, **Uscite ${md.bilancioComuneSiopePcc.usciteSiope2025}**, **Debito scaduto PCC ${md.bilancioComuneSiopePcc.debitoScadutoPcc2025}** (Tempo Medio di Ritardo pagamenti TMR: ${md.bilancioComuneSiopePcc.ritardoMedioPcc2025}).`
        : '';
      return {
        text: (sel
          ? `**${md.citta} — ${sel.nome}** (${selRank ? `${selRank}° su ${md.nSuddivisioni} ${md.tipoSuddivisioni} per numero di atti` : md.tipoSuddivisioni}): **${fmtInt(sel.atti)} atti/appalti** per **${sel.volumeFmt}** (**${fmtInt(sel.concessioni)}** concessioni/affidamenti${sel.delibere ? `, ${fmtInt(sel.delibere)} delibere` : ''}).\n\n`
          : `**${md.citta} — ${md.nSuddivisioni} ${md.tipoSuddivisioni}** (**${fmtInt(md.attiAttribuitiSingoliMunicipi)}** atti attribuiti ai singoli ${md.tipoSuddivisioni} su ${fmtInt(md.attiTotaliComune)} totali · ${md.volumeTotaleFmt}):\n\n`) +
          (md.tuttiMunicipi || []).slice(0, 6).map(s => `- **${s.nome}:** ${fmtInt(s.atti)} atti · **${s.volumeFmt}** (${fmtInt(s.concessioni)} concessioni)`).join('\n') +
          bcTxt +
          `\n\n*Fonti: ${(md.fonti || []).map(f => `${f.fonte} (${fmtInt(f.atti)})`).join(' · ')}.*` +
          (wantsReport ? '\n\n✅ Report creato dal vivo nel **Report Studio** (con tabella Municipi + bilancio SIOPE/PCC comunale)!' : ''),
        tools: toolsUsed,
        actions: [
          !wantsReport ? { label: `✦ Crea Report ${md.citta} Municipi`, prompt: `Crea un report sui Municipi di ${md.citta}${sel ? ' ' + sel.nome : ''}` } : { label: 'Scarica Word (.DOCX)', prompt: 'Esporta report in Word' },
          { label: `Apri vista Municipi ${md.citta} →`, nav: { target: 'municipi' } },
        ],
      };
    }

    // B9. Motore Universale Albi Pretori (7.896 Comuni), ISPRA IdroGEO (7.512), MUR USTAT (100 Atenei), CONSOB, Banca d'Italia AML, Lobby UE & Top Anomalie/Grafo
    const cleanLocalQ = (extraWords) => {
      let s = norm(raw).replace(/\b(mostrami|mostra|dimmi|fammi|elenca|trova|cerca|apri|vedere|vedi|quali|quale|chi|cosa|come|sono|hanno|fa|fanno|piu|meno|molto|tutti|tutte|il|lo|la|i|gli|le|l|un|uno|una|di|del|dello|della|dei|degli|delle|da|dal|dalla|in|nel|nella|su|sul|sulla|con|per|tra|fra|a|al|alla|e|ed|o|suo|sue)\b/gi, ' ');
      if (extraWords) s = s.replace(extraWords, ' ');
      return s.replace(/\s+/g, ' ').trim();
    };

    if (/\b(albo\s+pretorio|albi\s+pretori|albopop|determin[ae]\s+comunal|determine\s+a\s+contrarre)\b/.test(low)) {
      const cleanQ = cleanLocalQ(/\b(albo|albi|pretorio|pretori|albopop|determine|determina|comunali|comune|contrarre)\b/gi);
      let dirR = await call('search_full_archives', { archive: 'albi_dir', query: cleanQ });
      if (cleanQ && (!dirR.top || !dirR.top.length)) dirR = await call('search_full_archives', { archive: 'albi_dir', query: '' });
      const actR = await call('search_full_archives', { archive: 'albi_pretori', query: cleanQ });
      const lines = [
        `**Motore Universale Albi Pretori & Determine (7.896/7.896 Comuni · 8.570 atti indicizzati · GDPR 0-PF):**`,
        dirR.top && dirR.top.length ? `\n**Comuni trovati (${fmtInt(dirR.trovati)}):**\n` + dirR.top.slice(0, 5).map(c => `- **${c.comune} (${c.prov})** — dominio \`${c.dominio || 'n.d.'}\`${c.cms ? ` · CMS ${c.cms}` : ''}${c.hasRss ? ' · **AlboPOP RSS Live**' : ''}${c.pec ? ` · PEC \`${c.pec}\`` : ''}`).join('\n') : '',
        actR.top && actR.top.length ? `\n**Ultimi atti pubblici indicizzati (${fmtInt(actR.trovati)}):**\n` + actR.top.slice(0, 5).map(a => `- **${a.comune}** (${a.data || ''}, ${a.fonte}): ${a.titolo}`).join('\n') : '',
      ].filter(Boolean);
      return {
        text: lines.join('\n'),
        tools: toolsUsed,
        actions: [{ label: 'Apri Motore Albi Pretori (7.896 Comuni) →', nav: { target: 'albi' } }],
      };
    }

    if (/\b(idrogeo|frane|frana|alluvion|rischio\s+idrogeologic|dissesto\s+idrogeologic)\b/.test(low)) {
      const cleanQ = cleanLocalQ(/\b(idrogeo|ispra|rischio|dissesto|idrogeologico|idrogeologica|frane|frana|alluvioni|alluvione|comuni|comune|esposti|esposte)\b/gi);
      let ig = await call('search_full_archives', { archive: 'idrogeo', query: cleanQ });
      if (cleanQ && (!ig.top || !ig.top.length)) ig = await call('search_full_archives', { archive: 'idrogeo', query: '' });
      const im = ig.meta || {};
      return {
        text: `**Rischio Idrogeologico ISPRA IdroGEO (${fmtInt(im.comuniMatched || 7512)} Comuni italiani mappati · GDPR 0-PF):**\n- Popolazione esposta a **Frane P3+P4**: **${fmtInt(im.totalFranePopP34 || 1264272)}** abitanti\n- Popolazione esposta ad **Alluvioni P2 (media)**: **${fmtInt(im.totalAlluvPopP2 || 6693593)}** abitanti (**${fmtInt(im.totalAlluvPopP3 || 2352759)}** in fascia alta P3)\n\n**Principali Comuni esposti${cleanQ ? ' (' + cleanQ + ')' : ''}:**\n` +
          (ig.top || []).slice(0, 6).map(x => `- **${x.n} (${x.p}, ${x.r})**: **${fmtInt(x.totExpPop)}** ab. esposti (${x.expPct}%) — Frane P3+P4: ${x.frP34Pct}% sup. (${fmtInt(x.frPop)} ab.) · Alluvioni P2: ${x.allP2Pct}% sup. (${fmtInt(x.allPopP2)} ab.)`).join('\n'),
        tools: toolsUsed,
        actions: [{ label: 'Apri Mappa Italia (7.896 Comuni) →', nav: { target: 'mappa' } }],
      };
    }

    if (/\b(consob|banca\s+d'?italia|antiriciclaggio|\baml\b)\b/.test(low)) {
      const wantConsob = /\bconsob\b/.test(low);
      const cleanQ = cleanLocalQ(/\b(consob|banca|italia|sanzioni|sanzione|vigilanza|antiriciclaggio|aml)\b/gi);
      let res = await call('search_full_archives', { archive: wantConsob ? 'consob' : 'bancaditalia', query: cleanQ });
      if (cleanQ && (!res.top || !res.top.length)) res = await call('search_full_archives', { archive: wantConsob ? 'consob' : 'bancaditalia', query: '' });
      return {
        text: wantConsob
          ? `**CONSOB — Sanzioni Vigilanza Societaria (Solo PG · ${fmtInt(res.indexedTotal || 38)} provvedimenti · ${fmtInt(res.trovati)} trovati):**\n\n` + (res.top || []).slice(0, 7).map(x => `- **${x.societa}** (Delibera n. ${x.delibera} · ${x.categoria}): ${x.titolo}`).join('\n')
          : `**Banca d'Italia — Provvedimenti Sanzionatori Vigilanza & AML (Solo PG · ${fmtInt(res.indexedTotal || 153)} atti, di cui ${fmtInt(res.totaleAml || 40)} Antiriciclaggio AML):**\n\n` + (res.top || []).slice(0, 7).map(x => `- **${x.ente}** (${x.data} · ${x.tipo} · ${x.categoria}): ${x.titolo}`).join('\n'),
        tools: toolsUsed,
        actions: [{ label: 'Apri Sanzioni AGCM, Banca d\'Italia & CONSOB →', nav: { target: 'agcm' } }],
      };
    }

    if (/\b(ustat|precariato\s+docent|docenti\s+a\s+contratto|tasse\s+(universitar|student)|gettito\s+tasse\s+atene)\b/.test(low)) {
      const cleanQ = cleanLocalQ(/\b(mur|ustat|precariato|docenti|contratto|ruolo|tasse|universitarie|studenti|atenei|ateneo|universita|classifica)\b/gi);
      let us = await call('search_full_archives', { archive: 'atenei_ustat', query: cleanQ });
      if (cleanQ && (!us.top || !us.top.length)) us = await call('search_full_archives', { archive: 'atenei_ustat', query: '' });
      const um = us.meta || {};
      return {
        text: `**MUR USTAT — Finanze & Precariato Didattico (${fmtInt(um.ateneiCount || 100)} Atenei italiani · GDPR 0-PF):**\n- **Tasse studentesche 2024:** **${fmtEur(um.totalGettito24Eur || 4444590303)}**\n- **Docenti di ruolo (2024):** **${fmtInt(um.totalDocentiRuolo || 89786)}** vs **Docenti a contratto (2023/24):** **${fmtInt(um.totalDocentiContratto || 36652)}** (**${um.pctPrecariatoNazionale || 29.0}%** precariato nazionale)\n\n` +
          (us.top || []).slice(0, 6).map(x => `- **${x.ateneo}** (${x.reg}): Tasse 2024 **${x.tasse24}**${x.deltaPct != null ? ` (${x.deltaPct >= 0 ? '+' : ''}${x.deltaPct}%)` : ''} · Ruolo ${fmtInt(x.ruolo)} vs Contratto ${fmtInt(x.contratti)} (**${x.precariatoPct}% precariato**)`).join('\n'),
        tools: toolsUsed,
        actions: [{ label: 'Apri Finanze & Precariato Atenei (MUR USTAT) →', nav: { target: 'universita' } }],
      };
    }

    if (/\b(lobby\s*ue|lobbying\s*ue|bruxelles|registro\s+trasparenza\s+ue|pass\s+pe)\b/.test(low)) {
      const cleanQ = cleanLocalQ(/\b(lobby|lobbying|ue|europa|europeo|bruxelles|registro|trasparenza|pass|pe)\b/gi);
      let el = await call('search_full_archives', { archive: 'eu_lobby', query: cleanQ });
      if (cleanQ && (!el.top || !el.top.length)) el = await call('search_full_archives', { archive: 'eu_lobby', query: '' });
      return {
        text: `**Registro Trasparenza Lobbying UE Bruxelles (${fmtInt(el.italyTotal || 1201)} organizzazioni IT · € 83,12M/anno · ${fmtInt(el.trovati)} trovati):**\n\n` +
          (el.top || []).slice(0, 7).map(x => `- **${x.nome}** (${x.citta || x.paese} · ${x.categoria}): spesa ${x.spesaLobbyAnno} · ${x.passPE || 0} pass PE${x.anacEur && x.anacEur !== '—' ? ` · ANAC: ${x.anacEur}` : ''}${x.ftsEur && x.ftsEur !== '—' ? ` · UE FTS: ${x.ftsEur}` : ''}`).join('\n'),
        tools: toolsUsed,
        actions: [{ label: 'Apri Lobbying Camera & UE →', nav: { target: 'donazioni' } }],
      };
    }

    if (/\b(anomalie\s+incrociate|top\s+anomalie|follow\s+the\s+money|grafo\s+relazioni|triangolo\s+lobby|entity\s+resolution)\b/.test(low)) {
      const cleanQ = cleanLocalQ(/\b(top|anomalie|incrociate|radar|grafo|follow|the|money|triangolo|lobby|fondi|partiti|entity|resolution)\b/gi);
      let an = await call('search_full_archives', { archive: 'anomalie_incrociate', query: cleanQ });
      if (cleanQ && !(an.triangoloLobbyFondi && an.triangoloLobbyFondi.length)) an = await call('search_full_archives', { archive: 'anomalie_incrociate', query: '' });
      const am = an.meta || {};
      return {
        text: `**Radar "Top Anomalie Incrociate Italia" (${fmtInt(am.totalSignals || 1323)} segnali Entity Resolution su 45+ archivi · GDPR 0-PF):**\n- **Triangolo Lobby × Fondi × Partiti:** **${fmtInt(am.p4Count || 421)}** hub multi-archivio (45 visualizzabili nel Grafo HD)\n- **Sanzionati (AGCM/BdI/CONSOB/Rating) × ANAC:** **${fmtInt(am.p1Count || 127)}**\n- **Neo-ETS RUNTS / € 0 5×1000 × Manovra:** **${fmtInt(am.p2Count || 258)}**\n- **Partecipate Critiche × PerlaPA:** **${fmtInt(am.p3Count || 361)}**\n- **Comuni Multi-Rischio (Art. 143 × ANBSC × OSL × TAR × IdroGEO):** **${fmtInt(am.p5Count || 156)}**\n\n**Primi Hub Multi-Archivio:**\n` +
          (an.triangoloLobbyFondi || []).slice(0, 5).map(h => `- **${h.nome}** (**${h.nSources} archivi**: ${(h.sources || []).join(', ')}) — ANAC ${fmtEur(h.anacEur)} · UE FTS ${fmtEur(h.ftsEur)} · Donazioni ${fmtEur(h.donEur)}`).join('\n'),
        tools: toolsUsed,
        actions: [{ label: 'Apri Radar Anomalie & Grafo Follow the Money →', nav: { target: 'anomalie' } }],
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

    if (/\b(ted\b|bandi aperti|bandi ue|bandi europei|gare aperte|gare ue|gare europee|sopra soglia ue)/.test(low)) {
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

    // C1b0. Fondo Mancette / Tesoretto Parlamentare (8 OdG Camera 2027 + 4 OdG Senato 2026 + DAIT 2025–26 × RUNTS 175k)
    if (/\b(tesoretto|fondo\s+mancett|comma\s*772|comma\s*898|\bc\.?\s*772\b|\bc\.?\s*898\b|\bodg\b|ordini?\s+del\s+giorno)\b/.test(low) || (/\bmancett[ae]\b/.test(low) && /\b(772|898|fondo|dait|5x1000|zero|associazion|fondazion|parrocchi|ets|runts)\b/.test(low))) {
      const td = call('get_politica_data', { topic: 'tesoretto', query: raw });
      const sm = td.summary || {};
      const lines = [
        `**Fondo Mancette / Tesoretto Parlamentare (Manovre 2025, 2026 & 2027 — OdG Camera, OdG Senato & DAIT):**`,
        `- **Beneficiari ufficiali indicizzati:** **${fmtInt(sm.total_rows || 0)}** per **${fmtEur(sm.total_eur || 0)}** (tutti gli 8 OdG Camera Manovra 2027 \`A.C. 3174-bis-AR\` + i 4 OdG Senato Manovra 2026 \`G/1689/137–140/5\` = **96,3%** del fondo c. 772 su tutti i Ministeri + DAIT 2025–26)`,
        `- **Incrocio automatico con 5×1000 (80.610 enti) & RUNTS (175.130 ETS):** **${fmtInt(sm.zero_5x1000_count || 0)} enti privati** (**${fmtEur(sm.zero_5x1000_eur || 0)}**) hanno **€ 0 nel 5×1000**; **${fmtInt(sm.high_ratio_5x_count || 0)} enti** superano **5×**; **${fmtInt(sm.runts_matched_count || 0)}** presenti nel RUNTS (**${fmtInt(sm.runts_neo_count || 0)} Neo-ETS 2025–26**, **${fmtInt(sm.runts_canc_count || 0)} Cancellati RUNTS**).`,
      ];
      if (td.top && td.top.length) {
        lines.push(`\n**Principali beneficiari rilevati (${td.trovati} corrispondenze · ${td.totaleFiltrato}):**`);
        td.top.slice(0, 6).forEach(r => {
          lines.push(`- **${r.beneficiario}** (${r.categoria}${r.cfs.length ? ` · CF \`${r.cfs[0]}\`` : ''}): **${r.totale}** · 5×1000: ${r.cinquePerMille} · _${r.finalita.slice(0, 80)}_`);
        });
      }
      if (wantsReport && td.top && td.top.length) {
        if (!window.OSS_REPORTS_API.getActive()) {
          call('report_create', { title: 'Dossier Tesoretto & Fondo Mancette Parlamentari (Manovre 2025–2027)', subtitle: '8 OdG Camera 2027 + 4 OdG Senato 2026 + Decreti DAIT × 5×1000 (80.610 enti) × RUNTS (175.130 ETS)', summary: `Analisi su ${fmtInt(sm.total_rows || 0)} beneficiari ufficiali per ${fmtEur(sm.total_eur || 0)}, con incrocio integrale sul 5×1000 Agenzia delle Entrate (${fmtInt(sm.zero_5x1000_count || 0)} enti privati con € 0 nel 5×1000 per ${fmtEur(sm.zero_5x1000_eur || 0)}) e sul Registro Ufficiale RUNTS (${fmtInt(sm.runts_neo_count || 0)} Neo-ETS 2025–26, ${fmtInt(sm.runts_canc_count || 0)} Cancellati).` });
        }
        call('report_add_section', {
          title: `Beneficiari Fondo Tesoretto / OdG (${td.trovati} risultati · ${td.totaleFiltrato})`,
          badge: 'OdG Camera 2027 + Senato 2026 + DAIT × RUNTS',
          kpis: [
            { label: 'Beneficiari OdG/DAIT', value: fmtInt(sm.total_rows || 0) },
            { label: 'Totale Assegnato', value: fmtEur(sm.total_eur || 0) },
            { label: 'Privati € 0 nel 5×1000', value: `${fmtInt(sm.zero_5x1000_count || 0)} (${fmtEur(sm.zero_5x1000_eur || 0)})` },
          ],
          headers: ['Beneficiario', 'Categoria', 'CF/P.IVA', 'Contributo', '5×1000 AdE', 'Finalità'],
          rows: td.top.map(r => [r.beneficiario, r.categoria, r.cfs.join(', ') || '—', r.totale, r.cinquePerMille, r.finalita]),
          note: td.coverageNote || '',
          source: 'Camera A.C. 3174-bis-AR (8 OdG 2027) · Senato G/1689/137–140/5 (2026) · DAIT Interno × AdE 5×1000 × RUNTS 175k',
        });
      }
      return {
        text: lines.join('\n') + (wantsReport ? '\n\n✅ Tabella Tesoretto OdG inserita nel **Report Studio**!' : ''),
        tools: toolsUsed,
        actions: [
          !wantsReport ? { label: '✦ Crea Report Tesoretto c.772', prompt: 'Crea un report sul fondo mancette comma 772' } : { label: 'Scarica Word (.DOCX)', prompt: 'Esporta report in Word' },
          { label: 'Filtra solo € 0 nel 5×1000 (305)', prompt: 'Mostrami gli enti del tesoretto odg con zero 5x1000' },
          { label: 'Apri Tabella Tesoretto & OdG (1.162) →', nav: { target: 'tesoretto' } },
        ],
      };
    }

    // C1b. Leggi di Bilancio & Mancette Parlamentari (2019-2026)
    if (/\b(leggi?\s+di\s+bilancio|manovr[ae]|mancett[ae]|emendament[oi])\b/.test(low)) {
      const yrM = low.match(/\b(2019|2020|2021|2022|2023|2024|2025|2026)\b/);
      const qTerm = yrM ? yrM[1] : (regs[0] || '');
      const mn = call('get_politica_data', { topic: 'manovra', query: qTerm });
      if (wantsReport) {
        if (!window.OSS_REPORTS_API.getActive()) call('report_create', { title: `Dossier Leggi di Bilancio & Stanziamenti Nominali${qTerm ? ' (' + qTerm + ')' : ''}`, subtitle: 'Normattiva 2019–2026 · Emendamenti e Beneficiari', summary: `Analisi su ${mn.meta.manovre} Leggi di Bilancio (${mn.meta.stanziamenti} stanziamenti nominali): ${mn.trovati} voci corrispondenti al filtro${qTerm ? ' "' + qTerm + '"' : ''}.` });
        call('report_add_section', {
          title: `Stanziamenti Nominali in Legge di Bilancio${qTerm ? ' — ' + qTerm : ''}`,
          badge: 'Normattiva 2019–2026',
          headers: ['Anno', 'Comma', 'Beneficiario', 'Importo', 'Tipo', 'Oggetto'],
          rows: (mn.top || []).map(a => [String(a.anno), String(a.comma), a.beneficiario, a.importo, a.tipo, a.testo]),
          filters_desc: `Filtro: ${qTerm || 'Tutte le Manovre 2019–2026'} · Trovati ${mn.trovati} stanziamenti`,
          source: 'Normattiva — Leggi di Bilancio 2019–2026 & Fascicoli Emendamenti Camera/Senato',
        });
      }
      return {
        text: `**Leggi di Bilancio & Stanziamenti Nominali${qTerm ? ` (${qTerm})` : ''}:** **${mn.trovati}** voci trovate su ${mn.meta.stanziamenti} stanziamenti (8 manovre 2019–2026).\n\n` +
          (mn.top || []).slice(0, 6).map(a => `- **${a.beneficiario}** (Manovra ${a.anno}, c.${a.comma} · **${a.importo}**): ${a.testo}`).join('\n') +
          (wantsReport ? '\n\n✅ Tabella inserita nel **Report Studio**!' : ''),
        tools: toolsUsed,
        actions: [
          !wantsReport ? { label: '✦ Crea Report Manovre', prompt: `Crea un report sulla Legge di Bilancio ${qTerm || '2026'}` } : { label: 'Scarica Word (.DOCX)', prompt: 'Esporta report in Word' },
          { label: 'Apri Leggi di Bilancio →', nav: { target: 'manovra' } },
        ],
      };
    }

    // C1c. Registro Lobbying Camera dei Deputati x ANAC
    if (/\b(lobby|lobbist[aei]|rappresentanti\s+di\s+interessi)\b/.test(low)) {
      const lb = call('get_politica_data', { topic: 'lobby', query: '' });
      if (wantsReport) {
        if (!window.OSS_REPORTS_API.getActive()) call('report_create', { title: 'Dossier Registro Lobbying Camera × Appalti ANAC', subtitle: '369 Persone Giuridiche registrate alla Camera incrociate con 6M CIG', summary: `Analisi dei rappresentanti di interessi iscritti al Registro Lobbying della Camera dei Deputati titolari di contratti pubblici ANAC (${lb.trovati} soggetti incrociati).` });
        call('report_add_section', {
          title: 'Principali Lobbisti Camera con Appalti Pubblici ANAC',
          badge: 'Camera dei Deputati × ANAC',
          headers: ['Soggetto PG (Lobby)', 'Ruolo', 'Categoria', 'Appalti ANAC 10a', 'N. CIG'],
          rows: (lb.top || []).map(l => [l.nome, l.ruolo, l.categoria, l.appaltiAnac, fmtInt(l.nCig)]),
          source: 'Registro Rappresentanti di Interessi Camera dei Deputati · ANAC BDNCP',
        });
      }
      return {
        text: `**Registro Lobbying Camera × Appalti ANAC:** **${lb.trovati}** soggetti iscritti incrociati con contratti pubblici.\n\n` +
          (lb.top || []).slice(0, 6).map(l => `- **${l.nome}** (${l.categoria}): **${l.appaltiAnac}** su ${fmtInt(l.nCig)} CIG`).join('\n') +
          (wantsReport ? '\n\n✅ Tabella inserita nel **Report Studio**!' : ''),
        tools: toolsUsed,
        actions: [
          !wantsReport ? { label: '✦ Crea Report Lobby × ANAC', prompt: 'Crea un report sui lobbisti Camera con appalti' } : { label: 'Scarica Word (.DOCX)', prompt: 'Esporta report in Word' },
          { label: 'Apri Lobbying Camera →', nav: { target: 'donazioni' } },
        ],
      };
    }

    // C1d. Antitrust AGCM Cartelli & Gare Truccate
    if (/\b(agcm|antitrust|cartell[oi]|intesa\s+restrittiv|turbativa)\b/.test(low) && !/\b(ey\s+advisory|chi\s+e|dossier\s+su)\b/.test(low)) {
      const ag = call('get_giustizia_bandi', { kind: 'agcm', query: '' });
      if (wantsReport) {
        if (!window.OSS_REPORTS_API.getActive()) call('report_create', { title: 'Dossier Sanzioni Antitrust AGCM × Appalti Pubblici ANAC', subtitle: `${ag.meta.totalCases} provvedimenti AGCM (${ag.meta.totalSanzEur}) incrociati con 6M CIG`, summary: `Analisi delle imprese sanzionate dall'Autorità Garante della Concorrenza e del Mercato (AGCM) per cartelli o intese su gare pubbliche titolari di contratti ANAC.` });
        call('report_add_section', {
          title: 'Principali Imprese Sanzionate AGCM con Appalti ANAC',
          badge: `AGCM · ${ag.meta.totalCases} casi`,
          headers: ['Impresa (PG)', 'P.IVA', 'Procedimenti AGCM', 'Appalti ANAC 10a'],
          rows: (ag.topImprese || []).map(e => [e.nome, e.piva, e.casi, e.appaltiAnac]),
          source: 'Autorità Garante della Concorrenza e del Mercato (AGCM) · ANAC BDNCP',
        });
      }
      return {
        text: `**Sanzioni Antitrust AGCM × Appalti ANAC:** **${ag.meta.totalCases}** provvedimenti (di cui **${ag.meta.procCases}** su appalti pubblici, **${ag.meta.totalSanzEur}** di multe totali).\n\n` +
          (ag.topImprese || []).slice(0, 6).map(e => `- **${e.nome}** (P.IVA \`${e.piva}\` · casi ${e.casi}): Appalti ANAC **${e.appaltiAnac}**`).join('\n') +
          (wantsReport ? '\n\n✅ Tabella inserita nel **Report Studio**!' : ''),
        tools: toolsUsed,
        actions: [
          !wantsReport ? { label: '✦ Crea Report Antitrust AGCM', prompt: 'Crea un report sui cartelli Antitrust AGCM' } : { label: 'Scarica Word (.DOCX)', prompt: 'Esporta report in Word' },
          { label: 'Apri Antitrust AGCM →', nav: { target: 'agcm' } },
        ],
      };
    }

    // C1e. Società Partecipate MEF TUSP (perdite 4+ anni, gusci 0 dipendenti)
    if (/\b(partecipat[ae]|tusp|gusci|zero\s+dipendenti|0\s+dipendenti|in\s+perdita)\b/.test(low)) {
      const cityList = ['roma', 'milano', 'napoli', 'torino', 'bologna', 'firenze', 'genova', 'palermo', 'bari', 'venezia', 'trento', 'catania', 'verona'];
      const qCity = cityList.find(c => low.includes(c)) || '';
      const mp = call('get_partecipate_data', { query: qCity, region: regs[0] || '' });
      if (mp && !mp.error) {
        const lines = [
          `**Società Partecipate Pubbliche (MEF TUSP · ${fmtInt(mp.meta.totaleSocieta)} società):** **${fmtInt(mp.meta.inPerdita4Anni)}** in perdita per 4+ anni su **${fmtInt(mp.meta.comuniAbbinati)}** Comuni abbinati.`,
        ];
        if (mp.enteTrovato) {
          const e = mp.enteTrovato;
          lines.push(`\n**Focus Ente — ${e.ente}** (\`CF ${e.cf}\`): **${e.nPartecipate}** partecipate · **${e.inPerdita4Anni}** in perdita 4+ anni · **${e.gusciZeroDipendenti}** gusci 0 dipendenti · **${e.patrimonioNegativo}** con patrimonio negativo · Appalti ANAC: **${e.appaltiAnac}**.`);
        }
        if (mp.topInPerdita && mp.topInPerdita.length) {
          lines.push(`\n**Principali società in perdita pluriennale:**`);
          mp.topInPerdita.slice(0, 5).forEach(x => lines.push(`- **${x.societa}** (socio: ${x.socioPrincipale}, ${x.regione}): ${x.anniPerdita} anni in perdita · Ris. 2023 **${x.risultato23}** · ${x.dipendenti} dip. / ${x.amministratori} amm.`));
        }
        if (mp.topGusciZeroDipendenti && mp.topGusciZeroDipendenti.length) {
          lines.push(`\n**Gusci senza dipendenti / più amministratori che dipendenti:**`);
          mp.topGusciZeroDipendenti.slice(0, 4).forEach(x => lines.push(`- **${x.societa}** (${x.socioPrincipale}): **${x.dipendenti} dipendenti** vs **${x.amministratori} amministratori** · Fatturato ${x.fatturato}`));
        }
        if (wantsReport) {
          if (!window.OSS_REPORTS_API.getActive()) call('report_create', { title: `Dossier Società Partecipate MEF TUSP${qCity ? ' — ' + qCity.toUpperCase() : (regs[0] ? ' — ' + regs[0] : '')}`, subtitle: 'Censimento MEF 7.979 Partecipate · Perdite pluriennali & Gusci 0 dipendenti', summary: lines.slice(0, 2).join(' ') });
          call('report_add_section', {
            title: `Partecipate in Perdita e Gusci TUSP${qCity ? ' — ' + qCity.toUpperCase() : ''}`,
            badge: 'MEF TUSP · 7.979 Società',
            headers: ['Società Partecipata', 'Socio Principale', 'Regione', 'Anni Perdita', 'Ris. 2023', 'Dip. / Amm.'],
            rows: (mp.topInPerdita || []).map(x => [x.societa, x.socioPrincipale, x.regione, String(x.anniPerdita), x.risultato23, `${x.dipendenti} / ${x.amministratori}`]),
            source: 'MEF Dipartimento del Tesoro — Censimento Partecipazioni Pubbliche (TUSP)',
          });
        }
        return {
          text: lines.join('\n') + (wantsReport ? '\n\n✅ Tabella inserita nel **Report Studio**!' : ''),
          tools: toolsUsed,
          actions: [
            !wantsReport ? { label: '✦ Crea Report Partecipate', prompt: `Crea un report sulle società partecipate ${qCity || regs[0] || ''}` } : { label: 'Scarica Word (.DOCX)', prompt: 'Esporta report in Word' },
            { label: 'Apri Partecipate MEF →', fn: () => window.OSS_SHELL?.navigateTo({ tab: 'appalti', sv: 'partecipate' }) },
          ],
        };
      }
    }

    // C1f. PNRR, 334k Subappalti & Fondi UE OpenCoesione
    if (/\b(pnrr|subappalt[oi]|opencoesion|fondi\s+ue|fondi\s+europei|doppio\s+flusso)\b/.test(low)) {
      const pe = call('get_pnrr_eu_data', { query: '', region: regs[0] || '' });
      const lines = [
        `**PNRR, Subappalti ANAC & Fondi UE OpenCoesione${regs[0] ? ` — ${regs[0]}` : ''}:**`,
        `- **PNRR/PNC:** **${fmtInt(pe.metaPnrr.pnrrCigsTotal || 0)} CIG** · **Subappalti ANAC:** **${fmtInt(pe.metaPnrr.subAuthTotal || 0)}** autorizzazioni`,
        `- **Fondi UE OpenCoesione:** **${fmtInt(pe.metaEuOpenCoesione.progettiTotali || 0)}** progetti · Ciclo 14–20: **${pe.metaEuOpenCoesione.finanziato14_20}** (pagato **${pe.metaEuOpenCoesione.pagato14_20Pct}**) · Ciclo 21–27: **${pe.metaEuOpenCoesione.finanziato21_27}**`,
      ];
      if (pe.regioneOpenCoesione) {
        const ro = pe.regioneOpenCoesione;
        lines.push(`\n**Focus ${ro.regione}:** **${fmtInt(ro.progetti14_20)}** progetti 14–20 (${ro.finanziato14_20}, pagato **${ro.pagato14_20Pct}**) · **${fmtInt(ro.progettiBloccati)}** progetti bloccati per **${ro.valoreBloccati}**.`);
      }
      if (pe.progettiUeBloccati && pe.progettiUeBloccati.length) {
        lines.push(`\n**Principali progetti UE bloccati / a basso avanzamento:**`);
        pe.progettiUeBloccati.slice(0, 4).forEach(x => lines.push(`- **${x.attuatore}** (\`CUP ${x.cup}\`, ${x.finanziato}, pagato ${x.pagatoPct}): ${x.titolo}`));
      }
      if (pe.topEntiSubappalti && pe.topEntiSubappalti.length) {
        lines.push(`\n**Top Enti per Subappalti ANAC:** ${pe.topEntiSubappalti.slice(0, 4).map(x => `**${x.ente}** (${fmtInt(x.nSubappalti)} subappalti · ${x.volume})`).join(' · ')}`);
      }
      if (wantsReport) {
        if (!window.OSS_REPORTS_API.getActive()) call('report_create', { title: `Dossier PNRR, Subappalti & Fondi UE${regs[0] ? ' — ' + regs[0] : ''}`, subtitle: 'ANAC Subappalti (334k) + OpenCoesione 1,39M Progetti UE', summary: lines.slice(1, 3).join(' ') });
        call('report_add_section', {
          title: `Progetti UE Bloccati & Subappalti${regs[0] ? ' — ' + regs[0] : ''}`,
          badge: 'PNRR · OpenCoesione UE',
          headers: ['CUP', 'Attuatore', 'Regione', 'Finanziato', 'Pagato %', 'Progetto'],
          rows: (pe.progettiUeBloccati || []).map(x => [x.cup, x.attuatore, x.regione, x.finanziato, x.pagatoPct, x.titolo]),
          source: 'OpenCoesione (1,39M progetti) · ANAC BDNCP PNRR & Subappalti',
        });
      }
      return {
        text: lines.join('\n') + (wantsReport ? '\n\n✅ Tabella inserita nel **Report Studio**!' : ''),
        tools: toolsUsed,
        actions: [
          !wantsReport ? { label: '✦ Crea Report PNRR & UE', prompt: `Crea un report PNRR e fondi UE ${regs[0] || ''}` } : { label: 'Scarica Word (.DOCX)', prompt: 'Esporta report in Word' },
          { label: 'Apri PNRR & OpenCoesione →', fn: () => window.OSS_SHELL?.navigateTo({ tab: 'appalti', sv: 'pnrr' }) },
        ],
      };
    }

    // C1g. Concessioni & PPP (84k), Demanio Marittimo & Agricoltura FEASR
    if (/\b(concession[ei]|balnear[ei]|demanio|spiagg[ei]|feasr|\bpsr\b|impianti\s+sportiv|chiosch[io]|project\s+financing|\bppp\b)\b/.test(low)) {
      const kw = low.includes('sport') ? 'sport' : (low.includes('chiosc') ? 'chiosc' : (low.includes('spiagg') || low.includes('balnear') ? 'spiagg' : ''));
      const cd = call('get_concessioni_demanio_data', { query: kw, region: regs[0] || '', kind: 'all' });
      const lines = [
        `**Concessioni Pubbliche, Demanio Marittimo & FEASR${regs[0] ? ` — ${regs[0]}` : ''}:**`,
        `- **Concessioni & PPP ANAC:** **${fmtInt(cd.metaConcessioni.totaleConcessioni || 0)}** concessioni per **${cd.metaConcessioni.volumeTotale}** (${fmtInt(cd.metaConcessioni.affidamentiDiretti || 0)} affidamenti diretti)`,
        `- **Demanio Marittimo:** **${fmtInt(cd.demanioMarittimo.concessioniTotali)}** concessioni censite · Canoni totali **${cd.demanioMarittimo.canoniTotali}** (canone medio **${cd.demanioMarittimo.canoneMedioMq}**)`,
        `- **Agricoltura UE FEASR/PSR:** **${fmtInt(cd.agricolturaFeasr.progettiTotali)}** progetti (**${cd.agricolturaFeasr.finanziatoTotale}**)`,
      ];
      if (cd.topCasiConcessioni && cd.topCasiConcessioni.length) {
        lines.push(`\n**Principali concessioni rilevate:**`);
        cd.topCasiConcessioni.slice(0, 5).forEach(c => lines.push(`- **${c.ente}** → **${c.concessionario}** (${c.anno}, **${c.valore}**${c.diretta ? ' · *Diretta*' : ''}): ${c.oggetto}`));
      }
      if (wantsReport) {
        if (!window.OSS_REPORTS_API.getActive()) call('report_create', { title: `Dossier Concessioni Pubbliche & Demanio${regs[0] ? ' — ' + regs[0] : ''}`, subtitle: '84.000+ Concessioni/PPP ANAC + Demanio Marittimo + FEASR', summary: lines.slice(1, 3).join(' ') });
        call('report_add_section', {
          title: `Principali Concessioni & PPP${regs[0] ? ' — ' + regs[0] : ''}`,
          badge: 'Concessioni & Demanio',
          headers: ['Anno', 'Ente', 'Concessionario', 'Settore', 'Valore', 'Diretta'],
          rows: (cd.topCasiConcessioni || []).map(c => [String(c.anno), c.ente, c.concessionario, c.settore, c.valore, c.diretta ? 'SÌ' : 'No']),
          source: 'ANAC BDNCP (84k Concessioni & PPP) · MIT Demanio Marittimo · AGEA FEASR',
        });
      }
      return {
        text: lines.join('\n') + (wantsReport ? '\n\n✅ Tabella inserita nel **Report Studio**!' : ''),
        tools: toolsUsed,
        actions: [
          !wantsReport ? { label: '✦ Crea Report Concessioni', prompt: `Crea un report su concessioni e demanio ${regs[0] || ''}` } : { label: 'Scarica Word (.DOCX)', prompt: 'Esporta report in Word' },
          { label: 'Apri Concessioni & PPP →', fn: () => window.OSS_SHELL?.navigateTo({ tab: 'appalti', sv: 'concessioni' }) },
        ],
      };
    }

    // C1h-bis. Consulenze Esterne PA (PerlaPA solo PG), Corte dei Conti & Delibere Vigilanza/Sanzioni ANAC
    if (/\b(perlapa|consulenz[ae]|incarichi\s+estern)\b/.test(low)) {
      const sv = call('get_sovvenzioni_data', { topic: 'perlapa', query: '', region: '' });
      const pl = sv && sv.consulenzePaPerlapa;
      if (pl && pl.meta) {
        const lines = [
          `**Consulenze & Incarichi Esterni PA (PerlaPA — Dipartimento Funzione Pubblica, solo PG GDPR 0-PF):**`,
          `- **Archivio indicizzato (2018–2026):** **${fmtInt(pl.meta.incarichiPg)} incarichi** a **${fmtInt(pl.meta.societaPgUniche)} società/enti PG** da **${fmtInt(pl.meta.paCommittenti)} PA** per **${pl.meta.compensiTotali}**.`,
          ...(pl.topSocieta || []).slice(0, 6).map(x => `- **${x.societa}** (\`P.IVA ${x.cf}\`): **${x.compensi}** (${x.nIncarichi} incarichi da ${x.nPa} PA)`),
        ];
        return { text: lines.join('\n'), tools: toolsUsed, actions: [{ label: 'Apri Consulenze PA PerlaPA →', fn: () => window.OSS_SHELL?.navigateTo({ tab: 'appalti', sv: 'politica', ptab: 'rna' }) }] };
      }
    }
    if (/\b(corte\s+dei\s+conti|danno\s+erariale|sezione\s+controllo)\b/.test(low)) {
      const cc = call('get_giustizia_bandi', { kind: 'corte_conti', query: regs[0] || '' });
      const lines = [
        `**Corte dei Conti — Controllo & Giurisdizione${regs[0] ? ` (${regs[0]})` : ''}:**`,
        `- **Atti reali indicizzati (GDPR 0-PF):** **${fmtInt((cc.meta && cc.meta.totalDocs) || 1533)}** (su **${fmtInt((cc.meta && cc.meta.totalArchiveDocs) || 213944)}** atti pubblici totali su \`banchedati.corteconti.it\`).`,
        ...(cc.top || []).slice(0, 6).map(d => `- **[${d.canale} · ${d.dt || d.yr}]** **${d.sezione}** (n. ${d.numero}) — *${d.tema}* (${d.esito}): ${d.estratto}`),
      ];
      return { text: lines.join('\n'), tools: toolsUsed, actions: [{ label: 'Apri Corte dei Conti →', fn: () => window.OSS_SHELL?.navigateTo({ tab: 'appalti', sv: 'politica', ptab: 'agcm' }) }] };
    }
    if (/\b(deliber[ae]\s+anac|sanzion[ei]\s+anac|vigilanza\s+anac|provvediment[oi]\s+d\s*ordine)\b/.test(low)) {
      const ad = call('get_giustizia_bandi', { kind: 'anac_delibere', query: '' });
      const lines = [
        `**Delibere Ufficiali di Vigilanza & Sanzioni ANAC:**`,
        `- **Totale indicizzati:** **${fmtInt((ad.meta && ad.meta.totalIndexed) || 1566)} provvedimenti** (**${fmtInt((ad.meta && ad.meta.sanzioniOrdiniCnt) || 223)}** sanzioni/ordini · **${fmtInt((ad.meta && ad.meta.conflittiCnt) || 183)}** conflitti/inconferibilità).`,
        ...(ad.top || []).slice(0, 6).map(x => `- **[${x.categoria} · ${x.data}]** **${x.titolo}**: ${x.estratto}`),
      ];
      return { text: lines.join('\n'), tools: toolsUsed, actions: [{ label: 'Apri Delibere & Sanzioni ANAC →', fn: () => window.OSS_SHELL?.navigateTo({ tab: 'appalti', sv: 'politica', ptab: 'agcm' }) }] };
    }

    // C1h. Sovvenzioni 20 Regioni (Parrocchie, Sagre, Associazioni), RNA Aiuti di Stato & 5x1000 (inclusa ricerca integrale 80.610 enti!)
    if (/\b(parrocchi[ae]|sagr[ae]|pro\s*loco|sovvenzion[ei]|contributi\s+regional|5x1000|5\s*per\s*mille|aiuti\s+di\s+stato|\brna\b)\b/.test(low)) {
      const topic = /\b(5x1000|5\s*per\s*mille)\b/.test(low) && !/\b(parrocchi|sagr|regional)/.test(low) ? 'cinquemille'
        : (/\b(aiuti\s+di\s+stato|\brna\b)\b/.test(low) ? 'rna' : 'all');
      if (topic === 'cinquemille') {
        const q5Clean = low
          .replace(/\b(quanto|quanti|quante|prende|prendono|riceve|ricevono|nel|del|dal|su|sul|sulla|per|cerca|trova|mostra|mostrami|verifica|controlla|5x1000|5|mille|associazione|fondazione|ente|enti|ets|onlus|aps|odv|cinque)\b/g, ' ')
          .replace(/\s+/g, ' ').trim();
        const toks5 = q5Clean.split(' ').filter(t => t.length >= 2 && !IT_STOP.has(t));
        if (toks5.length >= 1 && window.CINQUEMILLE_SEARCH) {
          const r5 = await call('search_5x1000_80k', { query: toks5.join(' '), region: regs[0] || '' });
          if (r5 && r5.ok && r5.trovati > 0) {
            const lines5 = [
              `**Archivio Integrale 5×1000 AdE (${fmtInt(r5.entiIndicizzatiTotali)} enti · AF ${r5.annoFinanziario}) — "${toks5.join(' ')}":**`,
              `- **Trovati:** **${fmtInt(r5.trovati)} enti** per **${r5.totaleEurFmt}** (${fmtInt(r5.totaleScelte)} scelte dei contribuenti)`,
              '',
              ...r5.top.slice(0, 8).map(e => `- **${e.nome}** (\`CF ${e.cf}\` · ${e.comune}, ${e.regione}): **${e.importo5x1000}** (${fmtInt(e.scelte)} scelte · _${e.categoria}_)`),
            ];
            return {
              text: lines5.join('\n'),
              tools: toolsUsed,
              actions: [
                { label: 'Apri Ricerca Integrale 80.610 enti 5×1000 →', fn: () => window.OSS_API && window.OSS_API.jumpToPolitica('cinquemille', toks5.join(' '), 'all80k') },
              ],
            };
          }
        }
      }
      const sv = call('get_sovvenzioni_data', { topic, query: '', region: regs[0] || '' });
      const lines = [`**Sovvenzioni Regionali (Art. 26–27), RNA & 5×1000${regs[0] ? ` — ${regs[0]}` : ''}:**`];
      if (sv.sovvenzioniRegionali) {
        const sr = sv.sovvenzioniRegionali;
        lines.push(`- **Contributi 20/20 Regioni:** **${fmtInt(sr.meta.attiPgTotali || 0)}** atti a Persone Giuridiche (**${sr.meta.valoreTotale}**, di cui **${fmtInt(sr.meta.parrocchieCnt || 0)}** a parrocchie/enti religiosi).`);
        if (sr.topParrocchie && sr.topParrocchie.length) {
          lines.push(`- **Parrocchie/Enti religiosi:** ` + sr.topParrocchie.slice(0, 3).map(x => `**${x.beneficiario}** (${x.regione} ${x.anno}, **${x.importo}**)`).join(' · '));
        }
        if (sr.topSagreProLoco && sr.topSagreProLoco.length) {
          lines.push(`- **Sagre & Pro Loco:** ` + sr.topSagreProLoco.slice(0, 3).map(x => `**${x.beneficiario}** (${x.regione} ${x.anno}, **${x.importo}**)`).join(' · '));
        }
      }
      if (sv.cinquePerMille) {
        const c5 = sv.cinquePerMille;
        lines.push(`- **5×1000 Nazionale (${c5.meta.anno || ''}):** **${fmtInt(c5.meta.entiTotali || 0)}** enti · **${c5.meta.valoreTotale}** distribuiti.`);
        if (c5.testSproporzione && c5.testSproporzione.length) {
          lines.push(`- **Test di Sproporzione (Contributi pubblici / 5×1000):** ` + c5.testSproporzione.slice(0, 3).map(x => `**${x.ente}** (${x.contributoPubblico} vs ${x.importo5x1000} di 5×1000 = **${x.rapportoSproporzione}**)`).join(' · '));
        }
      }
      if (sv.aiutiStatoRna && sv.aiutiStatoRna.topAdHoc && sv.aiutiStatoRna.topAdHoc.length) {
        lines.push(`- **Aiuti di Stato RNA Ad-Hoc (MiMIT):** **${fmtInt(sv.aiutiStatoRna.meta.adHocTotal || 0)}** aiuti fuori regime (es. **${sv.aiutiStatoRna.topAdHoc[0].beneficiario}** — ${sv.aiutiStatoRna.topAdHoc[0].titolo}).`);
      }
      return {
        text: lines.join('\n'),
        tools: toolsUsed,
        actions: [
          { label: 'Apri Sovvenzioni 20 Regioni →', fn: () => window.OSS_SHELL?.navigateTo({ tab: 'appalti', sv: 'politica', ptab: 'regionali' }) },
          { label: 'Apri 5×1000 & Sproporzione →', fn: () => window.OSS_SHELL?.navigateTo({ tab: 'appalti', sv: 'politica', ptab: 'cinquemille' }) },
        ],
      };
    }

    // C1i. Gemelli Statistici, Qualità Servizi SOSE/ISPRA & Redditi IRPEF Comune
    if (/\b(gemell[oi]|sose|ispra|irpef|raccolta\s+differenziat|addizionale)\b/.test(low)) {
      const comM = raw.match(/\b(?:di|del\s+comune\s+di|per|su)\s+([A-ZÀ-Ùa-zà-ù'\-]{3,28})(?:\s+e\b|\s+confronta|\s+su|$)/i);
      const cityQ = comM ? comM[1].trim() : (['roma', 'milano', 'napoli', 'bologna', 'torino', 'firenze', 'genova', 'palermo', 'bari', 'venezia', 'trento'].find(c => low.includes(c)) || 'Bologna');
      const bm = call('get_comune_benchmark', { comune: cityQ });
      if (bm && !bm.error) {
        const lines = [
          `**Benchmark & Gemelli Statistici — ${bm.comune}** (${bm.regione} · ${bm.popolazione} ab. · \`CF ${bm.cf}\`):`,
          `- **Bilancio SIOPE 2025:** Entrate **${bm.bilancioSiope2025.entrate}** · Uscite **${bm.bilancioSiope2025.uscite}** · Debito PCC **${bm.bilancioSiope2025.debitoPcc}** (TMR ${bm.bilancioSiope2025.tmrGg})`,
        ];
        if (bm.serviziSoseIspra) lines.push(`- **Servizi SOSE & ISPRA:** Raccolta differenziata **${bm.serviziSoseIspra.raccoltaDifferenziataPct}** · Output SOSE: **${bm.serviziSoseIspra.soseOutput}**`);
        if (bm.fiscoIrpef) lines.push(`- **Fisco & IRPEF:** Reddito medio **${bm.fiscoIrpef.redditoMedioIrpef}** · Addizionale comunale: **${bm.fiscoIrpef.addizionaleIrpef}**`);
        if (bm.gemelliStatistici && bm.gemelliStatistici.length) {
          lines.push(`\n**Comuni Gemelli Statistici (stesso cluster demografico/strutturale \`${bm.clusterGemelli}\`):**`);
          bm.gemelliStatistici.forEach(g => lines.push(`- **${g.comune}** (${g.popolazione} ab.): Spesa **${g.usciteProCapite}** · Debito PCC **${g.debitoPcc}** · TMR ${g.tmrGg}`));
        }
        return {
          text: lines.join('\n'),
          tools: toolsUsed,
          actions: [
            { label: `Apri scheda ${bm.comune} →`, fn: () => window.OSS_API?.openEntityByQuery(cityQ) },
            { label: 'Apri Gemelli & Servizi SOSE →', fn: () => window.OSS_SHELL?.navigateTo({ tab: 'explorer', esv: 'gemelli' }) },
          ],
        };
      }
    }

    // C1j. Ricerca Integrale Live nei 6 Milioni di CIG ANAC (SQLite FTS5 con lettura diretta risultati!)
    if (/\b(6\s*milioni|6m\s*cig|nei\s+cig|motore\s+cig|tutti\s+gli\s+appalti\s+di)\b/.test(low)) {
      const regKw = regs[0] || (['roma', 'milano', 'napoli', 'bologna', 'torino', 'firenze', 'genova', 'palermo', 'bari', 'venezia', 'trento'].find(c => low.includes(c)) || 'nazionale');
      const cigDirectM = raw.match(/\b([ZB][0-9A-F]{9}|[A-Z0-9]{10})\b/);
      const kwCleaned = cigDirectM && /\d/.test(cigDirectM[1])
        ? cigDirectM[1].toUpperCase()
        : raw
          .replace(/.*?\b(?:appalti\s+di|cig\s+(?:su|per|di)|cerca\s+(?:nei\s+6\s*milioni\s+di\s+cig)?)\b\s*/i, '')
          .replace(/\b(?:tutti\s+gli\s+appalti\s+di|a\s+roma|a\s+milano|a\s+napoli|in\s+lazio|in\s+campania|in\s+lombardia|nel\s+lazio|su|di|per|del|della|dei|a)\b/gi, ' ')
          .replace(/[?!."']/g, ' ').replace(/\s+/g, ' ').trim();
      const ftsTerms = /^[A-Z0-9]{10}$/.test(kwCleaned)
        ? kwCleaned
        : kwCleaned.split(' ').filter(w => w.length >= 4 && !GENERIC_QUERY_WORDS.has(norm(w))).slice(0, 3).map(w => w.slice(0, 6) + '*').join(' OR ');
      setBusyStatus(`Interrogo SQLite FTS5 (${regKw.toUpperCase()}) via HTTP Range…`);
      const sr = await call('search_cig_6m', { region: regKw, query: ftsTerms || kwCleaned || 'strad* OR asfalt*', ente_cf: '', impresa_piva: '' });
      const lines = [
        `🔍 **Risultati diretti 6 Milioni di CIG ANAC (SQLite FTS5 · shard \`${sr.shard.toUpperCase()}\`)** — query \`${sr.keywords}\`${sr.elapsedMs ? ` in **${sr.elapsedMs} ms**` : ''}:`,
      ];
      if (sr.kpi) {
        lines.push(`- **Trovati:** **${sr.capped ? 'oltre ' : ''}${fmtInt(sr.kpi.totaleCig)} CIG** per **${sr.kpi.valoreTotaleFmt}** · **Diretti:** ${fmtInt(sr.kpi.direttiCnt)} (${sr.kpi.direttiEurFmt}) · **1-Offerente:** ${fmtInt(sr.kpi.offerenteUnicoCnt)} · **Soglia 97–100%:** ${fmtInt(sr.kpi.soglia97_100Cnt)}`);
        if (sr.topRows && sr.topRows.length) {
          lines.push(`\n**Principali CIG estratti dal database SQLite:**`);
          sr.topRows.slice(0, 6).forEach(r => {
            lines.push(`- **\`${r.cig}\`** (${r.anno} · **${r.importoFmt}**${r.flags ? ` · _${r.flags}_` : ''}): **${r.ente}** → ${r.impresa} · ${r.oggetto.slice(0, 80)}`);
          });
        }
        if (wantsReport && sr.topRows && sr.topRows.length) {
          if (!window.OSS_REPORTS_API.getActive()) {
            call('report_create', { title: `Estrazione 6M CIG ANAC — ${sr.shard.toUpperCase()} (${sr.keywords})`, subtitle: `${fmtInt(sr.kpi.totaleCig)} CIG per ${sr.kpi.valoreTotaleFmt}`, summary: `Ricerca integrale SQLite FTS5 sullo shard ${sr.shard.toUpperCase()} per "${sr.keywords}": rilevati ${fmtInt(sr.kpi.totaleCig)} CIG per ${sr.kpi.valoreTotaleFmt}, di cui ${fmtInt(sr.kpi.direttiCnt)} affidamenti diretti e ${fmtInt(sr.kpi.offerenteUnicoCnt)} gare a offerente unico.` });
          }
          call('report_add_section', {
            title: `Top CIG Estratti (6M ANAC · ${sr.shard.toUpperCase()})`,
            badge: `SQLite FTS5 · ${fmtInt(sr.kpi.totaleCig)} CIG`,
            kpis: [
              { label: 'CIG trovati', value: `${sr.capped ? '≥' : ''}${fmtInt(sr.kpi.totaleCig)}` },
              { label: 'Valore Totale', value: sr.kpi.valoreTotaleFmt },
              { label: 'Affidamenti Diretti', value: fmtInt(sr.kpi.direttiCnt) },
              { label: '1-Offerente (RF2)', value: fmtInt(sr.kpi.offerenteUnicoCnt) },
            ],
            headers: ['CIG', 'Anno', 'Ente Appaltante', 'Impresa Vincitrice', 'Importo', 'Flag'],
            rows: sr.topRows.map(r => [r.cig, String(r.anno), r.ente, r.impresa, r.importoFmt, r.flags || '—']),
            filters_desc: `Shard: ${sr.shard.toUpperCase()} · Query FTS5: ${sr.keywords}`,
            source: 'ANAC BDNCP — Archivio Integrale 6M CIG (2017–2026)',
          });
          lines.push(`\n✅ Tabella CIG inserita nel **Report Studio**!`);
        }
      } else {
        lines.push(`\nHo aperto la ricerca in diretta sullo schermo (puoi filtrare per anno, soglia 97–100%, affidamenti diretti o esportare CSV).`);
      }
      return {
        text: lines.join('\n'),
        tools: toolsUsed,
        actions: [
          (!wantsReport && sr.topRows && sr.topRows.length) ? {
            label: '✦ Inserisci Top CIG nel Report Studio',
            fn: () => {
              const repApi = window.OSS_REPORTS_API;
              if (!repApi) return;
              if (!repApi.getActive()) repApi.create(`Estrazione 6M CIG ANAC — ${sr.shard.toUpperCase()}`, `Query: ${sr.keywords} · ${fmtInt(sr.kpi.totaleCig)} CIG (${sr.kpi.valoreTotaleFmt})`, `Ricerca integrale SQLite FTS5 su 6M CIG ANAC.`);
              repApi.addBlock(null, {
                kind: 'table',
                badge: `6M CIG · ${sr.shard.toUpperCase()}`,
                title: `Top CIG Estratti — ${sr.keywords}`,
                headers: ['CIG', 'Anno', 'Ente Appaltante', 'Impresa Vincitrice', 'Importo', 'Flag'],
                rows: sr.topRows.map(r => [r.cig, String(r.anno), r.ente, r.impresa, r.importoFmt, r.flags || '—']),
                filtersDesc: `Shard: ${sr.shard.toUpperCase()} · Query FTS5: ${sr.keywords}`,
                source: 'ANAC BDNCP — Archivio Integrale 6M CIG (2017–2026)',
              });
              repApi.open();
            },
          } : null,
        ].filter(Boolean),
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

    if (/\b(tar\b|sentenz|giurisprudenz|interdittiv|consiglio di stato)/.test(low) && !/\b(comune\s+di|analizza\s+il\s+comune|dossier\s+su|chi\s+e)\b/.test(low)) {
      const kwCleaned = low
        .replace(/.*?\b(?:tar|sentenz[ae]|giurisprudenz[ae]|consiglio\s+di\s+stato)\b\s*/i, '')
        .replace(/^(?:su|sui|sulle|sulla|sul|per|di|del|della|dei|degli|delle|in|a|riguardo(\s+a)?)\s+/gi, '')
        .replace(/\b(?:report|dossier|aggiungi|inserisci|crea|mostra|cerca|trova|trovami|fammi)\b/gi, ' ')
        .replace(/\s+/g, ' ').trim();
      const kw = low.includes('interdittiv') ? 'interdittiv'
        : low.includes('payback') ? 'payback'
        : low.includes('balnear') ? 'balnear'
        : (kwCleaned.length >= 3 && kwCleaned.length <= 36 ? kwCleaned : (low.includes('sanit') ? 'sanit' : low.includes('appalt') ? 'appalt' : ''));
      const g = await call('search_tar_10k', { query: kw, region: regs[0] || '' });
      if (wantsReport) {
        if (!window.OSS_REPORTS_API.getActive()) call('report_create', { title: `Dossier Giurisprudenza Amministrativa (TAR & Consiglio di Stato)`, subtitle: 'OpenGA 31/31 Corti Amministrative 2017–2026 (archivio integrale 46.289 sentenze)', summary: `Estratte ${fmtInt(g.trovate)} sentenze di interesse pubblico su ${fmtInt(g.archivioIntegraleTotale || 46289)} indicizzate (${g.accolti != null ? `${fmtInt(g.accolti)} accolti, ${fmtInt(g.respinti)} respinti` : 'appalti, antimafia, sanità e demanio'}).` });
        call('report_add_section', {
          title: `Sentenze TAR / Consiglio di Stato (2017–2026)${kw ? ' — ' + kw : ''}`,
          badge: `OpenGA · 31/31 Corti (${fmtInt(g.trovate)} trovate)`,
          headers: ['Tribunale', 'N./Anno', 'Categoria', 'Esito', 'Oggetto'],
          rows: g.top.map(r => [r.corte, r.numero, r.categoria, r.esito, r.oggetto]),
          source: 'Giustizia Amministrativa OpenGA (archivio integrale 46.289 sentenze 2017–2026)',
        });
      }
      return {
        text: `**Sentenze TAR & Consiglio di Stato (Archivio Integrale OpenGA · ${fmtInt(g.archivioIntegraleTotale || 46289)} sentenze 2017–2026):** trovate **${fmtInt(g.trovate)}** pronunce${kw ? ` su "${kw}"` : ''}${g.accolti != null ? ` (**${fmtInt(g.accolti)} accolti** · ${fmtInt(g.respinti)} respinti · ${fmtInt(g.conCig || 0)} con CIG)` : ''}.\n\n` + g.top.slice(0, 5).map(r => `- **${r.corte} ${r.numero}** (${r.esito}${r.cig ? ` · CIG \`${r.cig}\`` : ''}): ${r.oggetto}`).join('\n') + (wantsReport ? '\n\n✅ Tabella sentenze inserita nel **Report Studio**!' : ''),
        tools: toolsUsed,
        actions: [
          !wantsReport ? { label: '+ Aggiungi al Report', prompt: `Aggiungi al report le sentenze TAR${kw ? ' su ' + kw : ''}` } : { label: 'Scarica Word (.DOCX)', prompt: 'Esporta report in Word' },
          { label: 'Apri Giurisprudenza TAR (46.289) →', nav: { target: 'tar', query: kw } },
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

    if (deep && deep.found && deep.isCompany) {
      const lines = [`**Dossier Impresa (Persona Giuridica) — ${deep.nome}**${deep.cf ? ` (\`P.IVA ${deep.cf}\`)` : ''}:`];
      if (deep.opensanctionsEdes && deep.opensanctionsEdes.length) {
        const o = deep.opensanctionsEdes[0];
        lines.push(`\n- **ALLERTA ESCLUSIONE / SANZIONI (${o.dataset}):** **${o.name}** — ${o.sanctions || 'Elencata in lista internazionale'} · Appalti ANAC Italia: **${fmtEur(o.itEur || 0)}**`);
      }
      if (deep.agcmAntitrust && deep.agcmAntitrust.length) {
        const a = deep.agcmAntitrust[0];
        lines.push(`- **Antitrust AGCM:** coinvolta nei procedimenti **${(a.casesRif || []).join(', ')}** · Appalti ANAC: **${fmtEur(a.anacEur || 0)}**`);
      } else {
        lines.push(`- **Antitrust AGCM:** nessuna sanzione cartello rilevata nei procedimenti indicizzati`);
      }
      if (deep.fornitoreAnac) {
        lines.push(`- **Appalti Pubblici ANAC (2017–2026):** **${deep.fornitoreAnac.volume10aFmt}** su **${fmtInt(deep.fornitoreAnac.nCig)} CIG** presso **${deep.fornitoreAnac.entiServiti}** enti PA`);
      }
      if (deep.splitsRf1Archivio && deep.splitsRf1Archivio.length) {
        lines.push(`- **Cluster RF1 Diretti Ripetuti come fornitore:** **${deep.splitsRf1Archivio.length}** segnalazioni (es. ${deep.splitsRf1Archivio[0].ente}, ${deep.splitsRf1Archivio[0].totaleFmt})`);
      }
      return {
        text: lines.join('\n'),
        tools: toolsUsed,
        actions: [
          deep.cf ? { label: 'Apri Dossier Unificato Impresa →', fn: () => window.OSS_API?.openUnifiedSupplierDossier?.(deep.cf, deep.nome) } : null,
          { label: `✦ Crea Report su ${deep.nome.slice(0, 22)}`, prompt: `Crea un dossier su ${deep.nome}` },
        ].filter(Boolean),
      };
    }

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
          title: `Quadro Indicatori di Rischio ANAC (RF1–RF6) — ${deep.nome}`,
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
          filters_desc: `Ente: ${deep.nome} (CF ${deep.cf}) · Periodo: 2017–2026 (${fmtInt(a.nCig)} CIG) · Red Flag RF1–RF6`,
          source: 'ANAC BDNCP Open Data (2017–2026)',
        });
        if (a.esempiDirettiRipetutiRf1 && a.esempiDirettiRipetutiRf1.length) {
          call('report_add_section', {
            title: `Casi Prioritari di Affidamenti Diretti Ripetuti (RF1) — ${deep.nome}`,
            badge: 'Solo PG · P.IVA · GDPR 0-CF',
            headers: ['Fornitore (PG)', 'P.IVA', 'Anno', 'N. Diretti', 'Totale Annuo', 'Max Singolo', 'Oggetto'],
            rows: a.esempiDirettiRipetutiRf1.map(x => [x.fornitore, x.piva, String(x.anno), String(x.nAffidamenti), fmtEur(x.totaleEur), fmtEur(x.maxSingoloEur), x.oggetto]),
            note: `Verificare l'eventuale frazionamento artificioso o la congruità della soglia legale (€ 140.000 servizi/forniture, € 150.000 lavori) sugli atti originali di affidamento.`,
            filters_desc: `Ente: ${deep.nome} (CF ${deep.cf}) · Filtro RF1: ≥3 diretti/anno stesso fornitore PG (escl. Accordi Quadro)`,
            source: 'ANAC BDNCP (cluster RF1 filtrati, esclusi Accordi Quadro)',
          });
        }
        if (a.top3Fornitori && a.top3Fornitori.length) {
          call('report_add_section', {
            title: `Principali Fornitori & Bilancio SIOPE — ${deep.nome}`,
            badge: 'Top Fornitori & Cassa 2025',
            headers: ['Fornitore (PG)', 'P.IVA', 'N. CIG', 'Totale Aggiudicato', 'Quota %'],
            rows: a.top3Fornitori.map(x => [x.fornitore, x.piva, String(x.nCig), fmtEur(x.totaleEur), `${x.quotaPct}%`]),
            note: deep.bilancioSiope2025 ? `Bilancio di cassa SIOPE 2025 (1 anno): Entrate ${fmtEur(deep.bilancioSiope2025.entrate25Eur)} · Uscite ${fmtEur(deep.bilancioSiope2025.uscite25Eur)}.` : '',
            filters_desc: `Ente: ${deep.nome} (CF ${deep.cf}) · Top 3 fornitori ANAC 2017–2026 + Cassa SIOPE 2025`,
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

    const totalFound = hit.comuni.length + hit.entiPa.length + hit.macroEnti.length + hit.imprese.length + hit.opensanctions.length + hit.agcm.length + hit.giurisprudenza.length + hit.tedBandi.length + (hit.tesorettoOdg ? hit.tesorettoOdg.length : 0) + hit.manovra.length + hit.donazioni.length + hit.mafia143.length;

    if (!totalFound) {
      if (hit.pivaValidation) {
        const pv = hit.pivaValidation;
        if (pv.valid) {
          // Live automatic SQLite fallback across 6M CIG ANAC (regional shard derived from IVA office + nazionale) + 80.610 5x1000 SQLite!
          let liveCig = null;
          let liveShard = pv.shardAnac || 'nazionale';
          if (window.CIG_SEARCH && typeof window.CIG_SEARCH.queryDirect === 'function') {
            try {
              setBusyStatus(`Interrogo SQLite 6M CIG (${liveShard.toUpperCase()}) su ${pv.code}…`);
              const tOut = new Promise(r => setTimeout(() => r(null), 5500));
              liveCig = await Promise.race([
                window.CIG_SEARCH.queryDirect({ sreg: liveShard, sq: '', ssa: '', swin: pv.code, limit: 8 }),
                tOut,
              ]);
              if ((!liveCig || !liveCig.kpi || !liveCig.kpi.totaleCig) && liveShard !== 'nazionale') {
                const tOut2 = new Promise(r => setTimeout(() => r(null), 4500));
                const natCig = await Promise.race([
                  window.CIG_SEARCH.queryDirect({ sreg: 'nazionale', sq: '', ssa: '', swin: pv.code, limit: 8 }),
                  tOut2,
                ]);
                if (natCig && natCig.kpi && natCig.kpi.totaleCig > 0) { liveCig = natCig; liveShard = 'nazionale'; }
              }
              if (liveCig && liveCig.kpi && liveCig.kpi.totaleCig > 0) {
                toolsUsed.push(`search_cig_6m(${liveShard}, ${pv.code})`);
              }
            } catch (_) {}
          }
          let live5x = null;
          let fullByCf = null;
          if (window.FULL_ARCHIVES && typeof window.FULL_ARCHIVES.queryCode11All === 'function') {
            try {
              setBusyStatus(`Verifico ${pv.code} su TUTTI gli archivi integrali (175k RUNTS · 345k RNA PG · 93k Regioni · 80k 5×1000 · PerlaPA · Partecipate · Partiti)…`);
              const tAll = new Promise(r => setTimeout(() => r(null), 5000));
              fullByCf = await Promise.race([window.FULL_ARCHIVES.queryCode11All(pv.code), tAll]);
              if (fullByCf && fullByCf.cinquePerMille) { live5x = [fullByCf.cinquePerMille]; toolsUsed.push(`search_5x1000_80k(${pv.code})`); }
              if (fullByCf && (fullByCf.runts || fullByCf.rnaAiuti || fullByCf.perlapa || fullByCf.partecipata || fullByCf.donazione || fullByCf.sovvenzioni)) toolsUsed.push(`search_full_archives(all, ${pv.code})`);
            } catch (_) {}
          } else if (window.CINQUEMILLE_SEARCH && typeof window.CINQUEMILLE_SEARCH.queryByCf === 'function') {
            try {
              setBusyStatus(`Verifico ${pv.code} nell'archivio integrale 5×1000 (80.610 enti)…`);
              const t5 = new Promise(r => setTimeout(() => r(null), 4500));
              live5x = await Promise.race([window.CINQUEMILLE_SEARCH.queryByCf(pv.code), t5]);
              if (live5x && live5x.length) toolsUsed.push(`search_5x1000_80k(${pv.code})`);
            } catch (_) {}
          }

          const extraLines = [];
          if (fullByCf && fullByCf.runts) {
            const fr = fullByCf.runts;
            extraLines.push(`\n- **✅ Trovato nel Registro Ufficiale RUNTS (175.130 ETS):** **${fr.nome}** (${fr.com || ''}, ${fr.pr || ''}) — **${fr.canc ? `CANCELLATO (${fr.canc})` : 'ISCRITTO'}** · Repertorio \`#${fr.rep}\` dal **${fr.dt || '—'}** (${fr.sez || 'ETS'})`);
          }
          if (fullByCf && fullByCf.rnaAiuti) {
            const ra = fullByCf.rnaAiuti;
            extraLines.push(`\n- **✅ Trovato negli Aiuti di Stato Individuali RNA MiMIT (2017–2026 · 10 anni · 611.625 PG):** **${ra.ben}** (${ra.reg}) — **${fmtInt(ra.cnt)} aiuti** per **${fmtEur(ra.el)}** elemento aiuto (**${fmtEur(ra.nom)}** nominale · ultimo: ${ra.lastDt} · concedente: ${ra.topAuth})`);
          }
          if (fullByCf && fullByCf.perlapa) {
            const pp = fullByCf.perlapa;
            extraLines.push(`\n- **✅ Trovato nelle Consulenze Esterne PA PerlaPA (2014–2026 · 6.460 incarichi PG):** **${fmtInt(pp.total)} incarichi** per **${fmtEur(pp.totalEur)}** (es. ${pp.rows[0].pa} ${pp.rows[0].yr}: ${fmtEur(pp.rows[0].eur)})`);
          }
          if (fullByCf && fullByCf.euFts) {
            const ef = fullByCf.euFts;
            extraLines.push(`\n- **✅ Trovato nei Fondi UE Diretti Bruxelles FTS (2014–2025 · 10.699 PG Italia):** **${ef.nome}** (${ef.reg}) — **${fmtEur(ef.eur)}** (${ef.cnt} grant ${ef.years} · ${ef.prog})`);
          }
          if (fullByCf && fullByCf.ratingLegalita) {
            const rl = fullByCf.ratingLegalita;
            extraLines.push(`\n- **✅ Trovato nel Rating di Legalità AGCM (18.264 imprese PG):** **${rl.nome}** — **${rl.esito}** ${rl.rating ? `(${rl.rating})` : ''} · Proc. \`${rl.proc}\` (${rl.dt})`);
          }
          if (fullByCf && fullByCf.partecipata) {
            const fp = fullByCf.partecipata;
            extraLines.push(`\n- **✅ Trovato nelle 7.979 Società Partecipate MEF TUSP:** **${fp.nome}** (${fp.reg}) — Socio principale: **${fp.topS || 'PA'}** (${fp.soci} soci · ${fp.add ?? '—'} dip. / ${fp.amm ?? '—'} amm.${fp.lYrs ? ` · ${fp.lYrs} anni perdita` : ''}${fp.anacEur ? ` · ANAC: ${fmtEur(fp.anacEur)}` : ''})`);
          }
          if (fullByCf && fullByCf.donazione) {
            const fd = fullByCf.donazione;
            extraLines.push(`\n- **✅ Trovato nei 2.748 Finanziatori PG ai Partiti (L. 3/2019):** **${fd.nome}** — **${fmtEur(fd.donEur)}** a **${fd.families}** (${fd.years})${fd.anacEur ? ` · Appalti ANAC: ${fmtEur(fd.anacEur)}` : ''}`);
          }
          if (fullByCf && fullByCf.sovvenzioni) {
            const fs = fullByCf.sovvenzioni;
            extraLines.push(`\n- **✅ Trovato nei Contributi Regionali Art. 26–27 (20/20 Regioni · 2017–2026):** **${fmtInt(fs.total)} atti** per **${fmtEur(fs.totalEur)}** (es. ${fs.rows[0].reg} ${fs.rows[0].yr}: ${fs.rows[0].ben} · ${fmtEur(fs.rows[0].eur)})`);
          }
          if (live5x && live5x.length) {
            const e5 = live5x[0];
            extraLines.push(`\n- **✅ Trovato nell'Archivio Integrale 5×1000 AdE (AF 2024 + 2023 · 92.294 enti):** **${e5.nome}** (${e5.comune}, ${e5.reg}) — **${fmtEur(e5.eur)}** (${fmtInt(e5.scelte)} scelte${e5.deltaPct != null ? ` · Δ23→24 ${e5.deltaPct >= 0 ? '+' : ''}${e5.deltaPct}%` : ''} · ${e5.cat})`);
          }
          if (liveCig && liveCig.kpi && liveCig.kpi.totaleCig > 0) {
            extraLines.push(`\n- **✅ Trovato nei 6 Milioni di CIG ANAC (shard \`${liveShard.toUpperCase()}\`, fuori dai Top 798):** **${fmtInt(liveCig.kpi.totaleCig)} contratti** per **${liveCig.kpi.valoreTotaleFmt}** (${fmtInt(liveCig.kpi.direttiCnt)} diretti):`);
            (liveCig.topRows || []).slice(0, 5).forEach(r => {
              extraLines.push(`  • \`${r.cig}\` (${r.anno} · **${r.importoFmt}**): **${r.ente}** — ${r.oggetto.slice(0, 75)}`);
            });
          }

          return {
            text: `**Verifica deterministica codice \`${pv.code}\`:**\n` +
              `- **Validità matematica (Luhn):** ✅ **VALIDO** (cifra di controllo \`${pv.checkDigit}\` verificata)\n` +
              `- **Tipologia & Ufficio:** **${pv.tipo}** · Ufficio/Provincia \`${pv.officeCode}\` = **${pv.provincia}**\n` +
              `- **Profilo serie:** ${pv.nota}` +
              (extraLines.length ? '\n' + extraLines.join('\n') : `\n\n**Esito incrocio integrale (incl. SQLite 6M CIG \`${liveShard.toUpperCase()}\`, 80.610 enti 5×1000 e 1.162 beneficiari Tesoretto & OdG 2025–2027):** 0 contratti pubblici 2017–2026 come impresa vincitrice, 0 riscontri nel 5×1000 2023 e 0 riscontri negli OdG Camera 2027 e decreti DAIT 2025–2026.`) +
              `\n\n**Perché può mancare anche se è una P.IVA valida?**\n` +
              `1. Se è un ente di **costituzione recente** (serie progressiva alta), non compare ancora negli archivi storici 5×1000 2023 né nello storico appalti ANAC.\n` +
              `2. Per la Manovra 2026 (L. 199/2025 c. 772) le quote gestite da altri Ministeri (MUR, MiC, MIT, Sport, Lavoro) sono pubblicate nei rispettivi decreti ministeriali.\n` +
              `3. Puoi verificarlo nei **6M CIG ANAC**, consultare la tabella **Tesoretto & OdG (1.162)** o generare una **Istanza FOIA PEC** al Ministero competente.`,
            tools: toolsUsed,
            actions: [
              { label: 'Apri Tabella Tesoretto & OdG (1.162) →', nav: { target: 'tesoretto' } },
              { label: 'Prepara Istanza FOIA al Ministero (MUR/MEF)', prompt: `Prepara istanza FOIA per il Ministero dell'Università e della Ricerca sui decreti attuativi comma 772 L. 199/2025 per CF ${pv.code}` },
              { label: `Cerca ${pv.code} nei 6M CIG ANAC →`, nav: { target: 'aleph', query: pv.code } },
            ],
          };
        }
        return {
          text: `**Verifica deterministica codice \`${pv.code}\`:** ⚠️ **NON VALIDO**\n- ${pv.nota}\n\nVerifica eventuali errori di trascrizione (cifra di controllo attesa: \`${pv.expectedCheckDigit}\`) oppure cerca per **denominazione sociale** dell'ente/impresa.`,
          tools: toolsUsed,
          actions: [
            { label: 'Apri Tabella Tesoretto & OdG (1.162) →', nav: { target: 'tesoretto' } },
            { label: 'Cerca nei 6M CIG ANAC →', nav: { target: 'aleph', query: targetQ } },
          ],
        };
      }
      // Automatic live fallback across ALL 80,610 Italian 5x1000 entities before declaring 0 hits!
      if (targetQ.length >= 3 && window.CINQUEMILLE_SEARCH) {
        try {
          setBusyStatus(`Cerco "${targetQ}" nell'archivio integrale 5×1000 (92.294 enti AF 2024 + 2023)…`);
          const r5 = await call('search_5x1000_80k', { query: targetQ, region: '' });
          if (r5 && r5.ok && r5.trovati > 0) {
            return {
              text: `**Trovato nell'Archivio Integrale 5×1000 AdE (${fmtInt(r5.entiIndicizzatiTotali)} enti · AF ${r5.annoFinanziario} + 2023) per "${targetQ}":**\n` +
                `- **Corrispondenze:** **${fmtInt(r5.trovati)} enti** (${r5.totaleEurFmt} · ${fmtInt(r5.totaleScelte)} scelte)\n\n` +
                r5.top.slice(0, 6).map(e => `- **${e.nome}** (\`CF ${e.cf}\` · ${e.comune}, ${e.regione}): **${e.importo5x1000}** (${fmtInt(e.scelte)} scelte · _${e.categoria}_)`).join('\n'),
              tools: toolsUsed,
              actions: [
                { label: 'Apri Ricerca Integrale 92.294 enti →', fn: () => window.OSS_API && window.OSS_API.jumpToPolitica('cinquemille', targetQ, 'all80k') },
                r5.top[0] ? { label: `Verifica CF ${r5.top[0].cf} nei 6M CIG →`, nav: { target: 'aleph', query: r5.top[0].cf } } : null,
              ].filter(Boolean),
            };
          }
        } catch (_) {}
      }
      return {
        text: `Non ho trovato corrispondenze dirette per **"${targetQ}"** nelle banche dati istantanee.\n\nPuoi provare con:\n- un nome di **Regione** (es. *"Crea un report su Sanità Lazio"*)\n- un **Comune**, **Università**, **Impresa** o **P.IVA** (es. *"Dossier su EY Advisory"*, *"Università di Trento"*, *"Roma"*)\n- il **Fondo Mancette / Tesoretto** (es. *"Chi ha preso soldi dal fondo mancette comma 772?"*)\n- oppure attivare **Gemini 3.5 Flash-Lite (BYOK)** o **Ollama locale** dal tasto \`⚙ Motore AI\` in alto per ragionamento libero multi-step!`,
        tools: toolsUsed,
        actions: [
          { label: 'Apri Tesoretto & OdG (1.162) →', nav: { target: 'tesoretto' } },
          { label: 'Cerca nei 6M CIG ANAC →', nav: { target: 'aleph', query: targetQ } },
          { label: 'Prova: Fondo Mancette Comma 772', prompt: 'Chi ha preso soldi dal fondo mancette comma 772?' },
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
    if (hit.tesorettoOdg && hit.tesorettoOdg.length) {
      const ts = hit.tesorettoOdg[0];
      lines.push(`- **Tesoretto & OdG (${ts.norma}):** **${ts.beneficiario}** (${ts.categoria}${ts.cfs.length ? ` · CF \`${ts.cfs[0]}\`` : ''}) — **${ts.importoTotale}** · 5×1000: ${ts.cinquePerMille} · _${ts.finalita}_`);
      kpis.push({ label: 'Tesoretto OdG', value: ts.importoTotale });
      rows.push([`Tesoretto OdG (${ts.norma})`, ts.beneficiario, `${ts.cinquePerMille} · ${ts.finalita}`, ts.importoTotale]);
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
      const liveSys = SYSTEM_PROMPT + buildLiveScreenContextForAi() + buildFullReportContextForAi(false);
      setBusyStatus(step === 0 ? `Invio richiesta a ${model}…` : `Step ${step + 1}: ragiono sui dati estratti…`);
      const resp = await fetch(url, {
        method: 'POST',
        signal: activeAbort ? activeAbort.signal : undefined,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: liveSys }] },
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
        if (fn === 'ask_user_options' && Array.isArray(args.questions) && args.questions.length) {
          toolsUsed.push(`ask_user_options(${args.questions.length} domande)`);
          return {
            text: args.intro || 'Prima di procedere, confermami le scelte qui sotto così imposto il lavoro esattamente come desideri:',
            questionCard: { answered: false, questions: args.questions },
            tools: toolsUsed,
            actions: [],
          };
        }
        const lbl = `${fn}(${Object.values(args).slice(0, 2).join(', ').slice(0, 32)})`;
        toolsUsed.push(lbl);
        setBusyStatus(`Eseguo ${fn}…`, lbl);
        const out = sanitizeForLlm(await executeTool(fn, args));
        frParts.push({ functionResponse: { name: fn, response: { result: out } } });
      }
      contents.push({ role: 'user', parts: frParts });
    }
    return { text: 'Ho completato le interrogazioni richieste e aggiornato la piattaforma.', tools: toolsUsed, actions: buildPostReportActions() };
  }

  async function runOpenAiAgent() {
    const isOllama = cfg.provider === 'ollama';
    const isProxy = cfg.provider === 'newsroom_proxy';
    const proxyEp = (cfg.proxyUrl || (window.OSS_NEWSROOM ? window.OSS_NEWSROOM.getAiProxyUrl() : '')).trim();
    const endpoint = isOllama
      ? `${cfg.ollamaUrl.replace(/\/$/, '')}/v1/chat/completions`
      : (isProxy ? proxyEp : 'https://api.openai.com/v1/chat/completions');
    if (isProxy && !endpoint) throw new Error('Proxy AI Redazione non configurato (inserisci l\'URL endpoint in ⚙ Motore AI).');
    const headers = { 'Content-Type': 'application/json' };
    if (!isOllama && !isProxy) headers['Authorization'] = `Bearer ${cfg.apiKey}`;
    if (isProxy && window.OSS_NEWSROOM && window.OSS_NEWSROOM.getConfig().bearerToken) {
      headers['Authorization'] = `Bearer ${window.OSS_NEWSROOM.getConfig().bearerToken}`;
    }
    const lastUserRaw = (messages.filter(m => m.role === 'user').slice(-1)[0] || {}).text || '';
    const looksLikePseudoToolDump = (txt) => /\b(report_create|report_add_section|report_update_section|get_municipi_data|inspect_entity_deep)\s*\(\s*\{/i.test(String(txt || ''));

    // HYBRID GROUNDED MODE FOR LOCAL OLLAMA (7B models):
    // Small local models hallucinate numbers or print pseudo-code `report_create({...})` when given 13 JSON tool schemas.
    // On general queries/report creation (focusedTarget === null), run deterministic extraction + report creation FIRST
    // so numbers and Report Studio actions are 100% real and verified, then let Ollama write a concise journalistic commentary!
    if (isOllama && focusedTarget === null) {
      setBusyStatus('Estraggo dati reali dai database e aggiorno Report Studio…');
      const localRes = await runLocalEngine(lastUserRaw);
      if (localRes && localRes.questionCard) return localRes;
      const hasGroundedData = localRes && localRes.text && !localRes.text.includes('Non ho trovato corrispondenze dirette');
      if (hasGroundedData) {
        setBusyStatus(`Chiamo ${cfg.ollamaModel || 'qwen2.5:7b'} per sintesi giornalistica sui dati verificati…`);
        const ragSys = [
          'Sei il Co-Autore Giornalistico dell\'Osservatorio Spesa Pubblica Italia.',
          'REGOLE ASSOLUTE:',
          '1. Rispondi in italiano chiaro, giornalistico e sintetico (max 160 parole).',
          '2. USA ESCLUSIVAMENTE i numeri, le posizioni in classifica, gli enti e le avvertenze presenti nei DATI REALI VERIFICATI qui sotto. NON fare confronti a memoria e NON inventare MAI cifre.',
          '3. Il Report Studio è GIÀ stato aggiornato automaticamente: NON stampare MAI codice, JSON o chiamate tipo report_create(...) o report_add_section(...).',
          '4. Se i dati includono una nota legale (es. i Municipi non hanno bilancio SIOPE separato dal Comune) o i dati di bilancio del Comune, riportali ESPLICITAMENTE nella risposta.',
          '\n=== DATI REALI VERIFICATI ESTRATTI DALLA PIATTAFORMA ===\n' + localRes.text,
        ].join('\n');
        let ragResp = await fetch(endpoint, {
          method: 'POST',
          signal: activeAbort ? activeAbort.signal : undefined,
          headers,
          body: JSON.stringify({
            model: cfg.ollamaModel || 'qwen2.5:7b',
            messages: [
              { role: 'system', content: ragSys },
              { role: 'user', content: lastUserRaw },
            ],
            temperature: 0.15,
            max_tokens: 700,
          }),
        });
        if (ragResp.ok) {
          const rj = await ragResp.json();
          const rtxt = (rj.choices && rj.choices[0] && rj.choices[0].message && rj.choices[0].message.content) || '';
          if (rtxt.trim() && !looksLikePseudoToolDump(rtxt)) {
            return {
              text: rtxt.trim(),
              tools: localRes.tools || [],
              actions: localRes.actions && localRes.actions.length ? localRes.actions : buildPostReportActions(),
            };
          }
        }
        // Guaranteed zero-hallucination fallback if Ollama emitted pseudo-code or failed
        return {
          text: localRes.text,
          tools: localRes.tools || [],
          actions: localRes.actions && localRes.actions.length ? localRes.actions : buildPostReportActions(),
        };
      }
    }

    const sysExtra = isOllama ? '\nNOTA: Sii conciso e diretto (max 150–220 parole per risposta). NON scrivere MAI chiamate tool come testo semplice (`report_create(...)` ecc.): usa solo il meccanismo nativo tool_calls.' : '';
    const repCtx = buildLiveScreenContextForAi() + buildFullReportContextForAi(isOllama);
    const hist = buildCleanHistory(false);
    const lastUserLow = norm((hist.slice(-1)[0] && hist.slice(-1)[0].content) || '');
    const needsDbTools = !isOllama || focusedTarget === null || /\b(cerca|controlla|incrocia|database|archivi|confronta|aggiungi.*sezione|aggiungi.*capitolo|nuovi dati)\b/.test(lastUserLow);
    // When editing a pinned section on Ollama, the live full report + source + filters are ALREADY in system prompt:
    // keep only the current turn so we stay well inside Ollama's 4096-token default context window!
    const trimHist = (isOllama && focusedTarget !== null) ? hist.slice(-1) : hist;
    const chatMsgs = [{ role: 'system', content: SYSTEM_PROMPT + sysExtra + repCtx }].concat(trimHist);
    const activeSchemas = !needsDbTools
      ? TOOL_SCHEMAS.filter(t => ['report_update_section', 'report_set_style', 'report_add_chart', 'report_delete_or_export'].includes(t.name))
      : ((isOllama && focusedTarget !== null)
        ? TOOL_SCHEMAS.filter(t => ['report_update_section', 'report_set_style', 'report_add_chart', 'report_delete_or_export', 'report_add_section', 'inspect_entity_deep', 'search_platform'].includes(t.name))
        : TOOL_SCHEMAS);
    const oaTools = activeSchemas.map(t => ({ type: 'function', function: t }));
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
          max_tokens: isOllama ? 1100 : 2048,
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
          const localCtx = await runLocalEngine(lastU);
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
        const rawOut = msg.content || 'Completato.';
        // Guardrail: never leak raw pseudo-tool JSON text (e.g. "report_create({...})") to the user!
        if (looksLikePseudoToolDump(rawOut)) {
          const safeFb = await runLocalEngine(lastUserRaw);
          return { text: safeFb.text, tools: toolsUsed.concat(safeFb.tools || []), actions: safeFb.actions || buildPostReportActions() };
        }
        return { text: rawOut, tools: toolsUsed, actions: buildPostReportActions() };
      }
      for (const tc of msg.tool_calls) {
        const fn = tc.function.name;
        let args = {};
        try { args = JSON.parse(tc.function.arguments || '{}'); } catch (_) {}
        if (fn === 'ask_user_options' && Array.isArray(args.questions) && args.questions.length) {
          toolsUsed.push(`ask_user_options(${args.questions.length} domande)`);
          return {
            text: args.intro || 'Prima di procedere, confermami le scelte qui sotto così imposto il lavoro esattamente come desideri:',
            questionCard: { answered: false, questions: args.questions },
            tools: toolsUsed,
            actions: [],
          };
        }
        const lbl = `${fn}(${Object.values(args).slice(0, 2).join(', ').slice(0, 32)})`;
        toolsUsed.push(lbl);
        setBusyStatus(`Eseguo ${fn}…`, lbl);
        const out = sanitizeForLlm(await executeTool(fn, args));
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
    if (cfg.provider === 'newsroom_proxy') return 'Proxy AI Redazione (Server aziendale)';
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
        <button type="button" id="oss-ag-attach-btn" class="oss-ag-attach-btn" title="Allega un PDF, delibera, determina o testo (.pdf, .txt, .csv) per incrociare subito P.IVA, CIG e società con le 30+ banche dati (100% locale, GDPR 0-CF16)">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21.4 11.1 L12.2 20.3 C10 22.5 6.4 22.5 4.2 20.3 C2 18.1 2 14.5 4.2 12.3 L13.4 3.1 C14.9 1.6 17.3 1.6 18.8 3.1 C20.3 4.6 20.3 7 18.8 8.5 L9.6 17.7 C8.8 18.5 7.6 18.5 6.8 17.7 C6 16.9 6 15.7 6.8 14.9 L15.2 6.5"/></svg>
        </button>
        <input type="file" id="oss-ag-file-input" accept=".pdf,.txt,.csv,.json,.md,.xml,.html" style="display:none;" />
        <textarea id="oss-ag-input" rows="2" placeholder="Chiedi un'indagine, incolla una delibera o allega un PDF (📎)..."></textarea>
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
    const attachBtn = panel.querySelector('#oss-ag-attach-btn');
    const fileInp = panel.querySelector('#oss-ag-file-input');
    if (attachBtn && fileInp) {
      attachBtn.onclick = () => fileInp.click();
      fileInp.onchange = async () => {
        const f = fileInp.files && fileInp.files[0];
        fileInp.value = '';
        if (!f) return;
        try {
          const extracted = await extractTextFromUploadedFile(f);
          if (!extracted || extracted.length < 10) {
            messages.push({ role: 'assistant', text: `⚠️ Non sono riuscito a estrarre testo leggibile da \`${f.name}\` (potrebbe essere un PDF scansionato come immagine: copia/incolla il testo qui in chat e lo incrocio subito!).` });
            renderMessages();
            return;
          }
          await submitPrompt(`[DOCUMENTO ALLEGATO: ${f.name}]\n${extracted}`);
        } catch (err) {
          messages.push({ role: 'assistant', text: `⚠️ Errore lettura file \`${f.name}\`: ${err.message || err}` });
          renderMessages();
        }
      };
    }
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
          <option value="newsroom_proxy" ${cfg.provider === 'newsroom_proxy' ? 'selected' : ''}>5. Proxy AI Redazione (Newsroom Pro · 0 API key nei browser)</option>
        </select>
        ${cfg.provider === 'newsroom_proxy' ? `
          <input id="ag-px-url" type="text" value="${esc(cfg.proxyUrl || (window.OSS_NEWSROOM ? window.OSS_NEWSROOM.getAiProxyUrl() : ''))}" placeholder="https://api.redazione.it/osservatorio/v1/chat/completions" style="padding:6px 8px; border:1px solid var(--ed-border-strong); border-radius:7px; font-size:12px;" />
          <input id="ag-mod" type="text" value="${esc(cfg.model)}" placeholder="Modello server (es. gpt-4o-mini / gemini / qwen)" style="padding:6px 8px; border:1px solid var(--ed-border-strong); border-radius:7px; font-size:12px;" />
        ` : ''}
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
      const px = box.querySelector('#ag-px-url'); if (px) cfg.proxyUrl = px.value.trim();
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
    if (!rep) {
      focusedTarget = null;
      bar.style.display = 'none';
      return;
    }
    // Validate focusedTarget against current blocks
    if (typeof focusedTarget === 'number' && (!rep.blocks || !rep.blocks[focusedTarget])) {
      focusedTarget = null;
    }
    let focusHtml = '';
    if (focusedTarget === 'summary') {
      focusHtml = `
        <div class="oss-ag-focus-bar" id="oss-ag-focus-bar">
          <div class="oss-ag-focus-head">
            <span class="oss-ag-focus-tag">✦ Modifica mirata · Sintesi introduttiva</span>
            <button type="button" class="oss-ag-focus-clear" id="ag-focus-clr" title="Torna al contesto dell'intero report">✕ Tutto il report</button>
          </div>
          <div class="oss-ag-focus-prov"><span>L'AI legge tutte le <strong>${rep.blocks.length} parti</strong> del documento, le fonti e i filtri per scrivere una sintesi coerente.</span></div>
          <div class="oss-ag-focus-chips">
            <button type="button" class="oss-ag-focus-chip" data-ag-qf="Aggiorna la sintesi introduttiva integrando tutte le parti, i numeri reali e le fonti del report">Aggiorna da tutto il report</button>
            <button type="button" class="oss-ag-focus-chip" data-ag-qf="Sintetizza la sintesi introduttiva in 3 punti chiave">Sintetizza in 3 punti</button>
          </div>
        </div>`;
    } else if (typeof focusedTarget === 'number') {
      const b = rep.blocks[focusedTarget];
      focusHtml = `
        <div class="oss-ag-focus-bar" id="oss-ag-focus-bar">
          <div class="oss-ag-focus-head">
            <span class="oss-ag-focus-tag">✦ Modifica mirata · Parte #${focusedTarget + 1}</span>
            <button type="button" class="oss-ag-focus-clear" id="ag-focus-clr" title="Torna al contesto dell'intero report">✕ Tutto il report</button>
          </div>
          <div class="oss-ag-focus-title">${esc(b.title || 'Sezione senza titolo')}</div>
          <div class="oss-ag-focus-prov">
            ${b.source ? `<span><strong>Fonte:</strong> ${esc(b.source)}</span>` : ''}
            ${b.filtersDesc ? `<span><strong>Filtri:</strong> ${esc(b.filtersDesc)}</span>` : ''}
          </div>
          <div class="oss-ag-focus-chips">
            <button type="button" class="oss-ag-focus-chip" data-ag-qf="Integra questa parte nel flusso narrativo del resto del report">Integra col report</button>
            <button type="button" class="oss-ag-focus-chip" data-ag-qf="Riscrivi questa parte in stile giornalistico chiaro e fluido">Stile giornalistico</button>
            <button type="button" class="oss-ag-focus-chip" data-ag-qf="Sintetizza questa parte in 3 punti chiave">Sintetizza</button>
            <button type="button" class="oss-ag-focus-chip" data-ag-qf="Spiega chiaramente fonte e filtri da cui provengono questi dati">Spiega fonte e filtri</button>
          </div>
        </div>`;
    }
    bar.style.display = 'flex';
    bar.innerHTML = `
      <div class="oss-ag-repbar-row">
        <div style="min-width:0; flex:1;">
          <div style="font-size:10px; font-weight:800; color:var(--ed-accent); text-transform:uppercase;">Report attivo in co-scrittura (${rep.blocks.length} ${rep.blocks.length === 1 ? 'parte' : 'parti'})</div>
          <div style="font-size:12px; font-weight:700; color:var(--ed-ink); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${esc(rep.title)}</div>
        </div>
        <div style="display:flex; gap:4px; flex-shrink:0;">
          <button type="button" class="btn btn-outline btn-sm" id="ag-rb-open" style="padding:3px 7px;font-size:11px;">Studio</button>
          <button type="button" class="btn btn-outline btn-sm" id="ag-rb-docx" style="padding:3px 7px;font-size:11px;">.DOCX</button>
          <button type="button" class="btn btn-outline btn-sm" id="ag-rb-pdf" style="padding:3px 7px;font-size:11px;">.PDF</button>
        </div>
      </div>
      ${focusHtml}
    `;
    bar.querySelector('#ag-rb-open').onclick = () => window.OSS_REPORTS_API.open();
    bar.querySelector('#ag-rb-docx').onclick = () => window.OSS_REPORTS_API.exportDocx();
    bar.querySelector('#ag-rb-pdf').onclick = () => window.OSS_REPORTS_API.exportPdf();
    const clrBtn = bar.querySelector('#ag-focus-clr');
    if (clrBtn) {
      clrBtn.onclick = () => {
        focusedTarget = null;
        if (window.OSS_REPORTS_API && window.OSS_REPORTS_API.setAiFocusedSection) window.OSS_REPORTS_API.setAiFocusedSection(null);
        updateReportBar();
        const inp = document.getElementById('oss-ag-input');
        if (inp) inp.placeholder = "Chiedi un'indagine o costruisci un report passo-passo (es. 'Crea un report sulla sanità del Lazio')...";
      };
    }
    bar.querySelectorAll('[data-ag-qf]').forEach(btn => {
      btn.onclick = () => submitPrompt(btn.dataset.agQf);
    });
  }

  function focusReportSection(target) {
    focusedTarget = (target === 'summary' || typeof target === 'number') ? target : null;
    if (window.OSS_REPORTS_API && window.OSS_REPORTS_API.setAiFocusedSection) {
      window.OSS_REPORTS_API.setAiFocusedSection(focusedTarget);
    }
    toggle(true);
    updateReportBar();
    const inp = document.getElementById('oss-ag-input');
    if (inp) {
      if (focusedTarget === 'summary') {
        inp.placeholder = 'Chiedi all\'AI come riscrivere o aggiornare la Sintesi introduttiva...';
      } else if (typeof focusedTarget === 'number') {
        inp.placeholder = `Chiedi all'AI come modificare la Parte #${focusedTarget + 1} (ha tutto il report, fonte e filtri)...`;
      } else {
        inp.placeholder = 'Chiedi all\'AI su tutto il report (es. armonizza, aggiungi capitolo, controlla dati)...';
      }
      setTimeout(() => inp.focus(), 140);
    }
  }

  function refreshReportContext() {
    updateReportBar();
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
            <button type="button" class="oss-try-chip" data-agp="Avvia un'inchiesta guidata passo-passo con scelte multiple">✦ Avvia un'inchiesta guidata (scelte a cascata)</button>
            <button type="button" class="oss-try-chip" data-agp="Crea un report sulla sanità del Lazio">✦ Crea un report sulla Sanità del Lazio</button>
            <button type="button" class="oss-try-chip" data-agp="Crea un dossier su EY Advisory">✦ Dossier investigativo su EY Advisory (EDES)</button>
            <button type="button" class="oss-try-chip" data-agp="Crea un report sui Municipi di Roma">✦ Report 15 Municipi di Roma + Bilancio SIOPE</button>
            <button type="button" class="oss-try-chip" data-agp="Crea un report sulle donazioni ai partiti">✦ Report Donazioni Partiti (PG) × Appalti ANAC</button>
          </div>
        </div>
      `;
      box.querySelectorAll('[data-agp]').forEach(b => { b.onclick = () => submitPrompt(b.dataset.agp); });
      return;
    }

    const renderQuestionCard = (qc, mi) => {
      if (!qc || !Array.isArray(qc.questions) || !qc.questions.length) return '';
      if (qc.answered) {
        return `<div class="oss-ag-qcard answered"><div class="oss-ag-qsum"><strong>✓ Scelte confermate:</strong><br/>${esc(qc.summary || '').replace(/\n/g, '<br/>')}</div></div>`;
      }
      return `
        <div class="oss-ag-qcard" data-qcard="${mi}">
          ${qc.questions.map((q, qi) => {
            const isMulti = Boolean(q.is_multi_select);
            const inpType = isMulti ? 'checkbox' : 'radio';
            const grpName = `oss_qc_${mi}_${qi}`;
            return `
              <div class="oss-ag-qblock" data-qblk="${mi}:${qi}">
                <div class="oss-ag-qtitle">${esc(q.question || `Domanda ${qi + 1}`)}${isMulti ? '<span class="oss-ag-qhint">(più scelte)</span>' : ''}</div>
                <div class="oss-ag-qopts">
                  ${(q.options || []).map((opt, oi) => `
                    <label class="oss-ag-qopt ${oi === 0 ? 'selected' : ''}">
                      <input type="${inpType}" name="${grpName}" value="${esc(opt)}" ${oi === 0 ? 'checked' : ''} />
                      <span>${esc(opt)}</span>
                    </label>`).join('')}
                  <input type="text" class="oss-ag-qother" data-qother="${mi}:${qi}" placeholder="Altro (opzionale)..." />
                </div>
              </div>`;
          }).join('')}
          <div class="oss-ag-qfoot">
            <button type="button" class="btn btn-outline btn-sm" data-qrec="${mi}" style="font-size:11px;">Usa consigliati</button>
            <button type="button" class="oss-ag-send-btn" data-qsub="${mi}" style="padding:6px 12px; font-size:12px;">Conferma e procedi →</button>
          </div>
        </div>`;
    };

    const elapsed = busyStart ? Math.max(0, Math.round((Date.now() - busyStart) / 1000)) : 0;
    box.innerHTML = messages.map((m, mi) => `
      <div class="oss-ag-msg role-${m.role}">
        ${m.tools && m.tools.length ? `<div class="oss-ag-tools">${m.tools.map(t => `<span class="oss-ag-tool-pill">⚙ ${esc(t)}</span>`).join('')}</div>` : ''}
        <div class="oss-ag-bubble">${renderMdLite(m.text)}</div>
        ${m.questionCard ? renderQuestionCard(m.questionCard, mi) : ''}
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

    // Interactive Question Card listeners
    box.querySelectorAll('.oss-ag-qopt input').forEach(inp => {
      inp.onchange = () => {
        const blk = inp.closest('.oss-ag-qblock');
        if (!blk) return;
        blk.querySelectorAll('.oss-ag-qopt').forEach(lbl => {
          const cb = lbl.querySelector('input');
          lbl.classList.toggle('selected', Boolean(cb && cb.checked));
        });
      };
    });
    const submitQCard = (mi, useDefaults) => {
      const m = messages[mi];
      if (!m || !m.questionCard || m.questionCard.answered) return;
      const cardEl = box.querySelector(`[data-qcard="${mi}"]`);
      const sumLines = [];
      m.questionCard.questions.forEach((q, qi) => {
        const picks = [];
        if (useDefaults) {
          if (q.options && q.options[0]) picks.push(q.options[0]);
        } else if (cardEl) {
          const blk = cardEl.querySelector(`[data-qblk="${mi}:${qi}"]`);
          if (blk) {
            blk.querySelectorAll('input:checked').forEach(el => picks.push(el.value));
            const oth = (blk.querySelector(`[data-qother="${mi}:${qi}"]`)?.value || '').trim();
            if (oth) picks.push(oth);
          }
          if (!picks.length && q.options && q.options[0]) picks.push(q.options[0]);
        }
        sumLines.push(`• ${q.question}: ${picks.join(' + ')}`);
      });
      m.questionCard.answered = true;
      m.questionCard.summary = sumLines.join('\n');
      submitPrompt(`Scelte confermate per procedere:\n${sumLines.join('\n')}`);
    };
    box.querySelectorAll('[data-qsub]').forEach(b => { b.onclick = () => submitQCard(Number(b.dataset.qsub), false); });
    box.querySelectorAll('[data-qrec]').forEach(b => { b.onclick = () => submitQCard(Number(b.dataset.qrec), true); });

    box.querySelectorAll('[data-ag-act]').forEach(b => {
      b.onclick = () => {
        const [mi, ai] = b.dataset.agAct.split(':').map(Number);
        const act = messages[mi] && messages[mi].actions && messages[mi].actions[ai];
        if (!act) return;
        if (act.fn && typeof act.fn === 'function') act.fn();
        else if (act.prompt) submitPrompt(act.prompt);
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
      if (window.OSS_LAZY && window.OSS_LAZY.ensureAll) {
        await window.OSS_LAZY.ensureAll();
      }
      let out;
      if (cfg.provider === 'gemini' && cfg.apiKey) {
        out = await runGeminiAgent();
      } else if ((cfg.provider === 'openai' && cfg.apiKey) || cfg.provider === 'ollama' || cfg.provider === 'newsroom_proxy') {
        out = await runOpenAiAgent();
      } else {
        out = await runLocalEngine(txt);
      }
      messages.push({ role: 'assistant', text: out.text, tools: out.tools || [], actions: out.actions || [], questionCard: out.questionCard || null });
    } catch (err) {
      if (err && err.name === 'AbortError') {
        messages.push({ role: 'assistant', text: 'Generazione interrotta. Puoi riformulare la domanda oppure passare al **Motore Locale** o **Gemini 3.5 Flash-Lite** (molto più veloce di Ollama locale).' });
      } else {
        // Clear diagnostic when BYOK LLM fails (e.g. Ollama CORS or missing key) + graceful fallback
        const fb = await runLocalEngine(txt);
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
    // 3. Drawer 1-click "✦ Analizza con AI" contextual trigger
    const drAiBtn = document.getElementById('dr-btn-ai');
    if (drAiBtn && !drAiBtn.dataset.ossWired) {
      drAiBtn.dataset.ossWired = '1';
      drAiBtn.onclick = () => {
        const sc = window.OSS_API && window.OSS_API.getScreenContext ? window.OSS_API.getScreenContext() : null;
        const target = (sc && sc.drawerTitle) ? sc.drawerTitle.replace(/\s*\([^)]*\)\s*$/, '').trim() : '';
        toggle(true);
        if (target) {
          submitPrompt(`Analizza in profondità ${target} incrociando appalti ANAC, bilanci, debiti PCC, sentenze TAR e sanzioni`);
        }
      };
    }
  }

  function runLegalReview() {
    toggle(true);
    submitPrompt('Fai un check redazionale e rischio legale completo di questo report');
  }

  function init() {
    ensurePanel();
    injectTriggers();
  }

  window.OSS_AGENT = { init, toggle, submitPrompt, executeTool, focusReportSection, refreshReportContext, buildFullReportContextForAi, buildLiveScreenContextForAi, runLegalReview };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
