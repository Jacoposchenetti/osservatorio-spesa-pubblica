/* ============================================================================
 * Motore Tooltip Globale (hover + tastiera) per Osservatorio Spesa Pubblica
 * - Supporta attributi espliciti `data-tip` (+ opzionale `data-tip-title`)
 * - Converte gli attributi `title` lunghi/informativi in tooltip immediati
 * - Riconosce automaticamente sigle, ruoli, categorie e fonti della piattaforma
 * ============================================================================ */
(function () {
  'use strict';

  // Dizionario centralizzato di spiegazioni in italiano semplice (ruoli, categorie, fonti, sigle)
  const GLOSSARY = {
    // ── Ruoli & Categorie Registro Lobbying Camera ───────────────────────────
    'Iscritto Diretto': {
      t: 'Ruolo: Iscritto Diretto alla Camera',
      d: 'Azienda, ente o associazione iscritta in proprio al Registro dei Rappresentanti di Interessi della Camera dei Deputati per svolgere relazioni istituzionali presso i parlamentari nel proprio interesse.'
    },
    'Cliente di': {
      t: 'Ruolo: Cliente di società di lobbying',
      d: 'Azienda o organizzazione che non è iscritta direttamente, ma ha dato mandato a una società di consulenza / agenzia di public affairs iscritta al Registro Camera per rappresentare i propri interessi in Parlamento.'
    },
    'Imprese, gruppi di imprese e aziende': {
      t: 'Categoria Registro Camera: Imprese e gruppi',
      d: 'Società private, multinazionali o gruppi industriali/finanziari iscritti al Registro parlamentare per seguire leggi, decreti e norme di bilancio che riguardano il proprio settore.'
    },
    'Soggetti specializzati nella rappresentanza professionale di interessi di terzi': {
      t: 'Categoria Registro Camera: Società di lobbying / Public Affairs',
      d: 'Agenzie di consulenza, studi legali o società di relazioni istituzionali che svolgono attività di rappresentanza di interessi in Parlamento per conto di aziende clienti (indicate nella scheda Camera).'
    },
    'Associazioni di categoria o di tutela di interessi diffusi': {
      t: 'Categoria Registro Camera: Associazioni di categoria / interessi diffusi',
      d: 'Confederazioni di settore, associazioni industriali, commerciali, ambientali o civiche che rappresentano interessi collettivi di un comparto o della collettività.'
    },
    'Associazioni professionali': {
      t: 'Categoria Registro Camera: Associazioni professionali',
      d: 'Ordini, collegi o associazioni che rappresentano specifiche professioni (es. medici, ingegneri, avvocati, consulenti, psicologi).'
    },
    'Organizzazioni sindacali e datoriali': {
      t: 'Categoria Registro Camera: Sindacati e associazioni datoriali',
      d: 'Organizzazioni dei lavoratori o dei datori di lavoro che partecipano al confronto parlamentare su lavoro, contratti, fisco e welfare.'
    },
    'Organizzazioni non governative': {
      t: 'Categoria Registro Camera: ONG / Terzo Settore',
      d: 'Organizzazioni non governative, enti filantropici e del Terzo Settore impegnati su cooperazione, diritti, ambiente, sociale o sanità.'
    },
    "Associazioni di consumatori riconosciute ai sensi dell'art.137 del codice del consumo": {
      t: 'Categoria Registro Camera: Associazioni dei consumatori',
      d: 'Associazioni nazionali di tutela dei consumatori e degli utenti riconosciute dal Ministero delle Imprese e del Made in Italy (art. 137 D.Lgs. 206/2005).'
    },
    'Altro': {
      t: 'Categoria Registro Camera: Altro',
      d: 'Enti, fondazioni, consorzi o istituti che non ricadono nelle categorie standard del Registro Rappresentanti di Interessi della Camera.'
    },

    // ── Tipi Beneficiario Leggi di Bilancio ──────────────────────────────────
    'Comune': {
      t: 'Beneficiario: Singolo Comune / Unione',
      d: 'Stanziamento della Legge di Bilancio indirizzato esplicitamente a un singolo Comune o Comunità montana/di valle (non a un fondo nazionale aperto a tutti).'
    },
    'Regione / Territorio': {
      t: 'Beneficiario: Regione, Provincia o Città Metropolitana',
      d: 'Risorse assegnate in Legge di Bilancio direttamente a una specifica Regione, Provincia autonoma o Città Metropolitana (es. ricostruzione, sanità territoriale, trasporti locali).'
    },
    'Fondazione / Cultura / Associazione': {
      t: 'Beneficiario: Fondazione, Ente Culturale o Associazione',
      d: 'Contributo nominale in Legge di Bilancio destinato a una specifica fondazione, associazione, teatro, festival, museo, accademia o ente culturale/religioso.'
    },
    'Società / Partecipata / Impresa': {
      t: 'Beneficiario: Società, Partecipata pubblica o Impresa',
      d: 'Stanziamento o incremento di capitale/contratto di programma assegnato a una specifica società pubblica, partecipata (es. RFI, ANAS, SOGEI, Invitalia, CDP) o impresa.'
    },
    'Infrastrutture / Eventi / Territori': {
      t: 'Beneficiario: Grande Opera, Evento o Commissario Straordinario',
      d: 'Risorse destinate a una grande opera, grande evento o area commissariata nominata espressamente (es. Olimpiadi Milano-Cortina, Giubileo 2025, Ponte sullo Stretto, Ischia, Caivano, Bagnoli).'
    },
    'Università / Ricerca / Scuola': {
      t: 'Beneficiario: Università o Ente di Ricerca',
      d: 'Contributo diretto in Legge di Bilancio a un singolo ateneo o ente pubblico di ricerca (es. CNR, INFN, ENEA, singole Università).'
    },
    'Sanità / IRCCS / Ospedali': {
      t: 'Beneficiario: Ospedale, Policlinico o IRCCS',
      d: 'Finanziamento nominale a un singolo ospedale, policlinico, IRCCS o ente sanitario centrale (es. Bambino Gesù, Istituto Superiore di Sanità, AIFA).'
    },
    'Ente Nazionale / Previdenza': {
      t: 'Beneficiario: Ente Previdenziale o Agenzia Fiscale',
      d: 'Stanziamenti destinati a grandi enti statali centrali come INPS, INAIL, ISTAT, Agenzia delle Entrate o Demanio (puoi nasconderli con la casella dedicata per concentrarti su territori e micro-contributi).'
    },

    // ── Badge & Concetti Statistici (Bilancio / DiD) ─────────────────────────
    'MICRO': {
      t: 'Micro-stanziamento (≤ € 2 milioni)',
      d: 'Contributo nominale di importo contenuto (fino a 2 milioni € complessivi), tipicamente introdotto tramite emendamento parlamentare durante l’esame della Legge di Bilancio.'
    },
    'pluriennale': {
      t: 'Stanziamento pluriennale / a regime',
      d: 'La norma prevede finanziamenti su più anni consecutivi o "a decorrere dall’anno X" (in quest’ultimo caso l’importo mostrato stima i primi 3 anni del bilancio triennale).'
    },
    'Bipartisan': {
      t: 'Finanziato sotto 2 o più Governi diversi',
      d: 'Questo ente o territorio ha ricevuto stanziamenti nominali in Leggi di Bilancio approvate da almeno due governi di colore politico diverso tra 2019 e 2026.'
    },
    '1 Governo': {
      t: 'Finanziato sotto un solo Governo',
      d: 'Questo ente o territorio compare più volte nelle Leggi di Bilancio 2019–2026, ma solo durante la permanenza in carica di un unico governo.'
    },

    // ── Fonti Patrimonio PA & Municipi ───────────────────────────────────────
    'MEF_PA_2024': {
      t: 'Fonte: MEF "Patrimonio della PA" 2024',
      d: 'Banca dati ufficiale del Ministero dell’Economia (Dip. Tesoro) con 3,36 milioni di immobili pubblici e 578.189 concessioni, locazioni e comodati a terzi comunicati da 11.228 PA.'
    },
    'COMUNI_AT_ART30': {
      t: 'Fonte: Amministrazione Trasparente — Art. 30',
      d: 'Dati estratti dai portali comunali nella sezione "Beni immobili e gestione patrimonio" (art. 30 D.Lgs. 33/2013): immobili posseduti/detenuti e canoni di locazione o affitto versati/percepiti.'
    },
    'COMUNI_AT_ART26': {
      t: 'Fonte: Amministrazione Trasparente — Art. 26–27',
      d: 'Elenco pubblico dei beneficiari di sovvenzioni, contributi, sussidi e vantaggi economici superiori a € 1.000 erogati dal Comune (artt. 26–27 D.Lgs. 33/2013; nomi privati oscurati per GDPR).'
    },
    'ROMA_AT_ART30': {
      t: 'Fonte: Roma Capitale — Concessioni & Patrimonio (Nov 2025)',
      d: 'Elenchi ufficiali pubblicati da Roma Capitale su concessioni patrimoniali, immobili non-ERP e canoni di locazione aggiornati a novembre 2025.'
    },
    'ROMA_LITORALE_2025': {
      t: 'Fonte: Roma Capitale — Concessioni Demanio Marittimo Ostia 2025',
      d: 'Elenco ufficiale delle concessioni demaniali marittime del litorale di Ostia (Municipio X) con concessionario (PG), stabilimento e canone annuo.'
    },
    'ROMA_BENI_CONFISCATI': {
      t: 'Fonte: Roma Capitale — Beni Confiscati alle Mafie',
      d: 'Immobili sottratti alla criminalità organizzata (ANBSC) trasferiti al patrimonio di Roma Capitale e assegnati per finalità sociali o istituzionali.'
    },
    'ROMA_FITTI_PASSIVI': {
      t: 'Fonte: Roma Capitale — Fitti Passivi',
      d: 'Immobili di proprietà privata presi in affitto da Roma Capitale (canoni che il Comune paga a terzi per uffici, scuole o sedi).'
    },
    'BOLOGNA_OPENDATA': {
      t: 'Fonte: Open Data Comune di Bologna (CC-BY)',
      d: 'Archivio ufficiale Open Data del Comune di Bologna con 23.206 atti di concessione, contributi e vantaggi economici strutturati.'
    },
    'BOLOGNA_DELIBERE': {
      t: 'Fonte: Open Data Delibere Giunta & Consiglio Bologna',
      d: '8.403 deliberazioni ufficiali di Giunta, Consiglio Comunale e Quartieri pubblicate in formato aperto dal Comune di Bologna.'
    },
    'BOLOGNA_CONCESSIONI': {
      t: 'Fonte: Concessioni & Contributi Comune di Bologna',
      d: 'Atti di concessione e sovvenzioni del Comune di Bologna attribuiti ai 6 Quartieri.'
    },
    'FIRENZE_DELIBERE': {
      t: 'Fonte: Open Data Delibere Comune di Firenze',
      d: 'Deliberazioni ufficiali di Giunta, Consiglio e dei 5 Quartieri pubblicate dal Comune di Firenze.'
    },
    'MILANO_OPENDATA': {
      t: 'Fonte: Open Data Comune di Milano',
      d: 'Dataset ufficiali del Comune di Milano su edicole, occupazioni di suolo pubblico (OSP), impianti sportivi e concessioni suddivisi nei 9 Municipi.'
    },
    'NAPOLI_CM_OPENDATA': {
      t: 'Fonte: Città Metropolitana di Napoli (Open Data)',
      d: 'Elenco ufficiale delle locazioni attive e passive pubblicate dalla Città Metropolitana di Napoli.'
    },
    'NAPOLI_CM_LOCAZIONI': {
      t: 'Fonte: Città Metropolitana di Napoli — Locazioni',
      d: 'Contratti di locazione attiva/passiva della Città Metropolitana di Napoli.'
    },
    'ANAC_BDNCP': {
      t: 'Fonte: ANAC BDNCP (Appalti Pubblici)',
      d: 'Banca Dati Nazionale dei Contratti Pubblici dell’Autorità Nazionale Anticorruzione (licenza CC BY 4.0): bandi, affidamenti diretti, aggiudicazioni e importi ufficiali.'
    },
    'VENEZIA_ATTI': {
      t: 'Fonte: Comune di Venezia — Atti & Concessioni',
      d: 'Atti e appalti del Comune di Venezia attribuiti alle 6 Municipalità.'
    },

    // ── Gradi Trasparenza Portali Comunali ───────────────────────────────────
    'Open Data (ODS/CSV/XLSX)': {
      t: 'Trasparenza Ottima (Grado 4 — Open Data)',
      d: 'Il Comune pubblica i dati in formato aperto e riutilizzabile (CSV, ODS, XLSX, JSON), pienamente conforme all’art. 7 del D.Lgs. 33/2013.'
    },
    'Tabella HTML': {
      t: 'Trasparenza Buona (Grado 3 — Tabella web)',
      d: 'I dati sono leggibili in una tabella direttamente sulla pagina web del Comune, anche se non scaricabili in un file aperto CSV/ODS.'
    },
    'Solo PDF': {
      t: 'Trasparenza Parziale (Grado 2 — Solo PDF)',
      d: 'Il Comune pubblica solo file PDF (spesso scansioni), difficili da elaborare o confrontare automaticamente.'
    },
    'Sezione vuota / link': {
      t: 'Trasparenza Carente (Grado 1 — Vuota/solo link)',
      d: 'La pagina Amministrazione Trasparente esiste ma non contiene tabelle né allegati scaricabili con l’elenco dei beni o dei canoni.'
    },
    'Non scansionato': {
      t: 'Portale non accessibile a crawler automatici',
      d: 'Il sito del Comune non ha restituito la sezione (robots.txt restrittivo, firewall WAF anti-bot o URL non standard): puoi verificarlo manualmente dal link diretto.'
    },

    // ── Sigle & Stati trasversali (Patrimonio, Municipi, ANAC, Comuni, Sanità) ─
    'PG': {
      t: 'Persona Giuridica (Società / Associazione / Ente)',
      d: 'Soggetto collettivo dotato di partita IVA o codice fiscale a 11 cifre (S.p.A., S.r.l., cooperativa, associazione, fondazione). I dati delle persone giuridiche sono pubblicabili senza restrizioni GDPR.'
    },
    'PF': {
      t: 'Persona Fisica (oscurata per privacy GDPR)',
      d: 'Privato cittadino o ditta individuale: nome e codice fiscale a 16 caratteri sono oscurati automaticamente in tutta la piattaforma per il pieno rispetto del GDPR.'
    },
    'PA': {
      t: 'Pubblica Amministrazione',
      d: 'Ente pubblico (Comune, Regione, Ministero, ASL, Scuola, Università, Forze dell’Ordine) che utilizza l’immobile o riceve il trasferimento.'
    },
    'Adempiente': {
      t: 'Comune Adempiente MEF Patrimonio 2024',
      d: 'Il Comune ha trasmesso al Ministero dell’Economia (Portale Tesoro) l’elenco obbligatorio dei propri immobili e delle concessioni/affitti a terzi.'
    },
    'NON Adempiente': {
      t: 'Comune NON Adempiente MEF Patrimonio 2024',
      d: 'Il Comune non ha inviato la comunicazione obbligatoria al MEF "Patrimonio della PA" 2024 (D.L. 201/2011): puoi inviare un’istanza di Accesso Civico Semplice (FOIA) con 1 clic.'
    },
    'Scaduta': {
      t: 'Concessione / Contratto con data scadenza trascorsa',
      d: 'La data di scadenza dichiarata dall’ente è anteriore all’anno corrente: può indicare un rinnovo non ancora aggiornato, una proroga tecnica o un’occupazione con indennità.'
    },
    'robots.txt Disallow': {
      t: 'Portale con blocco automatico robots.txt',
      d: 'Il file robots.txt del sito comunale vieta la lettura automatica da parte di crawler: l’Osservatorio rispetta rigorosamente il blocco. Puoi consultarlo manualmente cliccando il link.'
    },
    'AT non trovata': {
      t: 'Sezione Amministrazione Trasparente non trovata',
      d: 'Il crawler non ha individuato il link standard ad "Amministrazione Trasparente" dalla home page del Comune (possibile URL non standard o portale esterno).'
    },
    'Centrodestra': {
      t: 'Area Sindaco: Centrodestra',
      d: 'Comune il cui Sindaco in carica (Anagrafe Amministratori Viminale DAIT) risulta collegato a liste o coalizioni di Centrodestra (FdI, Lega, FI, Noi Moderati, UDC, ecc.).'
    },
    'Centrosinistra': {
      t: 'Area Sindaco: Centrosinistra',
      d: 'Comune il cui Sindaco in carica (Anagrafe Amministratori Viminale DAIT) risulta collegato a liste o coalizioni di Centrosinistra (PD, AVS, Azione, IV, +Europa, ecc.).'
    },
    'Lista Civica': {
      t: 'Area Sindaco: Lista Civica',
      d: 'Comune guidato da una lista civica locale senza simbolo di partito nazionale registrato al Viminale (rappresentano oltre l’80% dei piccoli Comuni sotto i 15.000 abitanti).'
    },
    'Movimento 5 Stelle': {
      t: 'Area Sindaco: Movimento 5 Stelle',
      d: 'Comune il cui Sindaco in carica risulta eletto con lista espressamente riconducibile al Movimento 5 Stelle (senza coalizione con altri blocchi).'
    },
    'Autonomisti / Territoriali': {
      t: 'Area Sindaco: Liste Autonomiste / Territoriali',
      d: 'Comune guidato da partiti autonomisti o regionalisti (es. SVP in Alto Adige, PATT in Trentino, Union Valdôtaine, Partito Sardo d’Azione).'
    },

    // ── Sigle & Indicatori generali della piattaforma (Comuni, ANAC, Sanità, Partecipate) ─
    'RF1': { t: 'RF1 — Affidamenti diretti ripetuti', d: '≥ 3 procedure dirette distinte nello stesso anno allo stesso fornitore (esclusi Accordi Quadro, Convenzioni, farmaci e utenze).' },
    'RF2': { t: 'RF2 — Gara a offerente unico', d: 'Gare aperte (≥ € 40k) in cui presenta offerta 1 solo operatore economico: indicatore di bassa concorrenza o requisiti molto ristretti.' },
    'RF3': { t: 'RF3 — Concentrazione fornitore (≥ 45%)', d: 'Un’unica impresa (P.IVA) concentra almeno il 45% dell’intera spesa in appalti dell’ente pubblico (su enti ≥ € 1M).' },
    'RF4': { t: 'RF4 — Somma / Estrema urgenza', d: 'Affidamenti in deroga alle gare ordinarie invocando urgenza o emergenza per importi rilevanti.' },
    'RF5': { t: 'RF5 — Varianti e proroghe ripetute', d: 'Contratti modificati dopo l’aggiudicazione (≥ 5 CIG con varianti), spesso associati ad aumenti di costi o tempi.' },
    'RF6': { t: 'RF6 — Bandi lampo / Senza gara', d: 'Gare competitive ≥ € 150k aperte ≤ 10 giorni, oppure enti che affidano ≥ 80% della spesa senza gara (escl. Consip/In-House).' },
    'Lean 4': { t: 'Verifica formale matematica (Lean 4)', d: 'Indicatore certificato da un teorema formale verificato automaticamente dal dimostratore Lean 4 in centesimi interi esatti (0 approssimazioni).' },
    'Corte dei Conti': { t: 'Gestione Commissariale / OSL', d: 'Comune con Organo Straordinario di Liquidazione (dissesto finanziario) o procedura di riequilibrio pluriennale.' },
    'OSL': { t: 'Organo Straordinario di Liquidazione (Dissesto)', d: 'Commissario nominato per liquidare i debiti pregressi di un Comune in stato di dissesto finanziario (art. 252 TUEL).' },
    'PCC': { t: 'Piattaforma Crediti Commerciali (MEF-RGS)', d: 'Banca dati del Ministero dell’Economia che registra le fatture dei fornitori, i debiti scaduti e i tempi medi di pagamento/ritardo (TMR).' },
    'TMR': { t: 'Tempo Medio di Ritardo nei pagamenti (PCC)', d: 'Giorni medi di ritardo rispetto alla scadenza di legge (30 gg, 60 gg in sanità) con cui l’ente paga le fatture ai propri fornitori.' },
    'LEA': { t: 'Livelli Essenziali di Assistenza (NSG-LEA)', d: 'Punteggi ufficiali del Ministero della Salute (0–100; soglia di sufficienza = 60) su Prevenzione, Assistenza Distrettuale e Ospedaliera.' },
    'TUSP': { t: 'Testo Unico Società Partecipate (D.Lgs. 175/2016)', d: 'Legge che impone alle PA di razionalizzare o chiudere le società partecipate in perdita per 4 anni su 5, con 0 dipendenti o con più amministratori che dipendenti.' },
    'CIG': { t: 'Codice Identificativo Gara (ANAC)', d: 'Codice alfanumerico univoco assegnato da ANAC a ogni singolo appalto o affidamento pubblico italiano, verificabile sul portale BDNCP.' },
    'CUP': { t: 'Codice Unico di Progetto', d: 'Codice che identifica un’intera opera o investimento pubblico: permette di ricomporre più appalti (CIG) appartenenti allo stesso progetto.' },
    'SIOPE': { t: 'Sistema Informativo Operazioni Enti Pubblici', d: 'Banca dati della Banca d’Italia e del MEF che registra ogni singolo incasso e pagamento di cassa di Comuni, Regioni, Province, ASL e Ministeri.' },
    'FOIA': { t: 'Istanza di Accesso Civico (D.Lgs. 33/2013)', d: 'Richiesta gratuita che ogni cittadino può inviare via PEC a una PA per ottenere atti, contratti, concessioni o dati pubblici (risposta dovuta entro 30 giorni).' },
    'Chioschi, Edicole & Suolo Pubblico': { t: 'Tema: Chioschi, Edicole & Suolo Pubblico', d: 'Concessioni di occupazione di suolo pubblico (OSP), chioschi-bar, edicole, dehors e mercati gestiti dal Comune o dai singoli Municipi.' },
    'Impianti Sportivi': { t: 'Tema: Impianti Sportivi', d: 'Concessioni, bandi di gestione e manutenzioni di centri sportivi, palestre, piscine, campi da calcio e stadi comunali.' },
    'Patrimonio & Concessioni': { t: 'Tema: Patrimonio & Concessioni', d: 'Affitti, concessioni immobiliari, comodati gratuiti, fitti passivi e beni confiscati alle mafie.' },
    'Strade & Mobilità': { t: 'Tema: Strade & Mobilità', d: 'Appalti e delibere per rifacimento manto stradale, marciapiedi, illuminazione pubblica, ponti, parcheggi e piste ciclabili.' },
    'Verde, Parchi & Ambiente': { t: 'Tema: Verde, Parchi & Ambiente', d: 'Manutenzione parchi, giardini, alberature, aree verdi, rifiuti e decoro urbano.' },
  };

  function resolveAutoTip(el) {
    if (!el || el.nodeType !== 1) return null;
    // 1. Explicit data-tip attribute (highest priority)
    const dt = el.getAttribute('data-tip');
    if (dt) {
      return { t: el.getAttribute('data-tip-title') || '', d: dt, el };
    }
    // 2. Native title attribute (promoted to rich instant tooltip, avoiding duplicate browser popup)
    const natTitle = el.getAttribute('title');
    if (natTitle && natTitle.trim().length >= 8) {
      el.setAttribute('data-tip', natTitle.trim());
      el.removeAttribute('title');
      return { t: '', d: natTitle.trim(), el };
    }
    // 3. Auto-glossary match on concise UI elements (badges, cells, buttons, tags)
    const tag = el.tagName;
    if (tag === 'SPAN' || tag === 'TD' || tag === 'TH' || tag === 'BUTTON' || tag === 'CODE' || tag === 'OPTION') {
      const txt = (el.textContent || '').trim();
      if (txt && txt.length <= 95) {
        if (GLOSSARY[txt]) return { t: GLOSSARY[txt].t, d: GLOSSARY[txt].d, el };
        if (txt.startsWith('Cliente di ')) {
          return { t: GLOSSARY['Cliente di'].t, d: GLOSSARY['Cliente di'].d, el };
        }
        // Prefix match for truncated category strings (e.g. "Soggetti specializzati nella rappresentanza...")
        for (const k of Object.keys(GLOSSARY)) {
          if (k.length >= 16 && (txt.startsWith(k.slice(0, 22)) || k.startsWith(txt.replace(/…$/, '')))) {
            if (txt.length >= 12) return { t: GLOSSARY[k].t, d: GLOSSARY[k].d, el };
          }
        }
      }
    }
    return null;
  }

  let box = null;
  let showTimer = null;
  let activeEl = null;

  function ensureBox() {
    if (box) return box;
    box = document.createElement('div');
    box.id = 'oss-global-tooltip';
    box.className = 'oss-tooltip';
    box.setAttribute('role', 'tooltip');
    document.body.appendChild(box);
    return box;
  }

  function positionBox(x, y, targetEl) {
    const b = ensureBox();
    const pad = 12;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const bw = b.offsetWidth || 280;
    const bh = b.offsetHeight || 60;

    let left, top;
    if (x != null && y != null) {
      left = x + 14;
      top = y + 16;
    } else if (targetEl) {
      const r = targetEl.getBoundingClientRect();
      left = r.left + r.width / 2 - bw / 2;
      top = r.bottom + 8;
    } else {
      return;
    }
    if (left + bw + pad > vw) left = Math.max(pad, vw - bw - pad);
    if (left < pad) left = pad;
    if (top + bh + pad > vh) {
      top = (y != null ? y - bh - 14 : (targetEl ? targetEl.getBoundingClientRect().top - bh - 8 : pad));
    }
    if (top < pad) top = pad;

    b.style.left = Math.round(left) + 'px';
    b.style.top = Math.round(top) + 'px';
  }

  function showTip(info, x, y) {
    const b = ensureBox();
    const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    b.innerHTML = (info.t ? `<div class="oss-tt-title">${esc(info.t)}</div>` : '') +
      `<div class="oss-tt-body">${esc(info.d)}</div>`;
    b.classList.add('visible');
    positionBox(x, y, info.el);
  }

  function hideTip() {
    clearTimeout(showTimer);
    activeEl = null;
    if (box) box.classList.remove('visible');
  }

  function findTipTarget(startNode) {
    let cur = startNode;
    let depth = 0;
    while (cur && cur !== document.body && depth < 5) {
      const info = resolveAutoTip(cur);
      if (info) return info;
      cur = cur.parentElement;
      depth++;
    }
    return null;
  }

  document.addEventListener('mouseover', (e) => {
    const info = findTipTarget(e.target);
    if (!info) {
      if (activeEl) hideTip();
      return;
    }
    if (activeEl === info.el && box && box.classList.contains('visible')) return;
    activeEl = info.el;
    clearTimeout(showTimer);
    const mx = e.clientX, my = e.clientY;
    showTimer = setTimeout(() => {
      if (activeEl === info.el) showTip(info, mx, my);
    }, 90);
  });

  document.addEventListener('mousemove', (e) => {
    if (activeEl && box && box.classList.contains('visible')) {
      positionBox(e.clientX, e.clientY, activeEl);
    } else {
      const info = findTipTarget(e.target);
      if (info && activeEl !== info.el) {
        activeEl = info.el;
        clearTimeout(showTimer);
        const mx = e.clientX, my = e.clientY;
        showTimer = setTimeout(() => {
          if (activeEl === info.el) showTip(info, mx, my);
        }, 90);
      }
    }
  });

  document.addEventListener('mouseout', (e) => {
    if (!activeEl) return;
    const rel = e.relatedTarget;
    if (!rel || !activeEl.contains(rel)) {
      const nextInfo = findTipTarget(rel);
      if (!nextInfo || nextInfo.el !== activeEl) hideTip();
    }
  });

  document.addEventListener('focusin', (e) => {
    const info = findTipTarget(e.target);
    if (info) {
      activeEl = info.el;
      showTip(info, null, info.el);
    }
  });
  document.addEventListener('focusout', hideTip);
  window.addEventListener('scroll', hideTip, true);
  document.addEventListener('mousedown', hideTip);

  window.OSS_TOOLTIPS = {
    GLOSSARY,
    tipAttr(text, title) {
      const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      return `data-tip="${esc(text)}"${title ? ` data-tip-title="${esc(title)}"` : ''}`;
    },
    helpDot(text, title) {
      return `<span class="oss-help-dot" ${this.tipAttr(text, title)}>?</span>`;
    },
  };
})();
