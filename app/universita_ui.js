/* ============================================================================
 * Osservatorio Spesa Pubblica Italia — Modulo Concorsi Universitari (Livelli 1–3)
 * - Livello 1 (Pubblico, 0-PF): 858 bandi MUR aperti (8 canali) + storico 14.122
 *   chiamate I/II fascia per Ateneo (Art. 24 interni vs Art. 18 aperti) + link MUR
 * - Livello 2 (Pubblico, 0-PF): Sentenze TAR & Consiglio di Stato 2025–2026 su
 *   concorsi universitari, ASN, dottorati, ricercatori (OpenGA 31/31 Corti)
 * - Livello 3 (Zero-Server Client-Side): Audit singolo concorso con OpenAlex API
 *   diretta dal browser (disambiguazione manuale ORCID/Affiliazione anti-omonimia,
 *   matrice Co-Authorship Commissari x Candidati con DOI, confronto Bibliometria vs
 *   Punteggio Titoli/Orale, Check "Bando Fotografia", Toggle Anonimizzazione per
 *   pubblicazione/social, Report Studio e Bozza Accesso Atti L. 241/90 via PEC)
 * ============================================================================ */
(function () {
  'use strict';

  const CH_LABELS = {
    profcalls: 'Professori I/II',
    jobs: 'Ricercatori RTT/RTD',
    doctorate: 'Dottorati',
    contratti: 'Contratti Ricerca',
    postdoc: 'Post-Doc',
    incarichi: 'Incarichi Ricerca',
    assegni: 'Assegni',
    tecno: 'Tecnologi',
  };

  let state = {
    subtab: 'bandi', // bandi | tar | audit
    chFilter: 'all',
    procFilter: 'all',
    bandiQ: '',
    ateneoQ: '',
    tarCat: 'all',
    tarEsito: 'all',
    tarQ: '',
    // Level 3 zero-server audit state (RAM only — never persisted remotely!)
    audit: {
      ateneo: '',
      pec: '',
      codiceBando: '',
      ruolo: 'Ricercatore RTT / RTDB',
      bandoUrl: '',
      bandoText: '',
      anonymize: false,
      commissari: [
        { name: '', oaId: '', oaName: '', orcid: '', affil: '', works: 0, cites: 0, hIndex: 0, candidates: null, searching: false },
        { name: '', oaId: '', oaName: '', orcid: '', affil: '', works: 0, cites: 0, hIndex: 0, candidates: null, searching: false },
        { name: '', oaId: '', oaName: '', orcid: '', affil: '', works: 0, cites: 0, hIndex: 0, candidates: null, searching: false },
      ],
      candidati: [
        { name: '', titoli: '', orale: '', winner: true, oaId: '', oaName: '', orcid: '', affil: '', works: 0, cites: 0, hIndex: 0, candidates: null, searching: false },
        { name: '', titoli: '', orale: '', winner: false, oaId: '', oaName: '', orcid: '', affil: '', works: 0, cites: 0, hIndex: 0, candidates: null, searching: false },
      ],
      running: false,
      error: '',
      result: null, // { matrix: [...], biblio: [...], photoFlags: [...] }
    },
    chartInst: null,
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function norm(s) {
    return String(s == null ? '' : s)
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  }

  function fmtInt(n) { return Math.round(Number(n) || 0).toLocaleString('it-IT'); }

  function fmtEur(n) {
    const v = Number(n) || 0;
    if (v >= 1e9) return '€ ' + (v / 1e9).toFixed(2).replace('.', ',') + ' Mld';
    if (v >= 1e6) return '€ ' + (v / 1e6).toFixed(1).replace('.', ',') + ' M';
    if (v >= 1e3) return '€ ' + Math.round(v).toLocaleString('it-IT');
    return v ? '€ ' + v : '—';
  }

  function getData() { return window.UNIVERSITA_CONCORSI_DATA || null; }

  // =========================================================================
  // OPENALEX CLIENT-SIDE LIVE API (100% BROWSER -> api.openalex.org, CORS *)
  // =========================================================================
  async function oaSearchAuthor(name) {
    const q = String(name || '').trim();
    if (q.length < 3) return [];
    const url = `https://api.openalex.org/authors?search=${encodeURIComponent(q)}&per-page=6`;
    const r = await fetch(url);
    if (!r.ok) throw new Error(`OpenAlex HTTP ${r.status}`);
    const j = await r.json();
    return (j.results || []).map(a => {
      const id = String(a.id || '').replace('https://openalex.org/', '');
      const inst = (a.last_known_institutions && a.last_known_institutions[0]) || (a.affiliations && a.affiliations[0] && a.affiliations[0].institution) || null;
      return {
        oaId: id,
        oaName: a.display_name || q,
        orcid: a.orcid ? String(a.orcid).replace('https://orcid.org/', '') : '',
        affil: inst ? `${inst.display_name || ''}${inst.country_code ? ' (' + inst.country_code + ')' : ''}` : 'Affiliazione non indicata',
        instId: inst ? String(inst.id || '') : '',
        works: Number(a.works_count || 0),
        cites: Number(a.cited_by_count || 0),
        hIndex: Number((a.summary_stats && a.summary_stats.h_index) || 0),
      };
    });
  }

  async function oaFetchCoauthoredWorks(oaIdA, oaIdB) {
    if (!oaIdA || !oaIdB) return { count: 0, works: [] };
    if (oaIdA === oaIdB) return { count: 0, works: [], samePerson: true };
    const filter = `authorships.author.id:${encodeURIComponent(oaIdA)},authorships.author.id:${encodeURIComponent(oaIdB)}`;
    const url = `https://api.openalex.org/works?filter=${filter}&per-page=15&sort=publication_year:desc`;
    const r = await fetch(url);
    if (!r.ok) throw new Error(`OpenAlex Works HTTP ${r.status}`);
    const j = await r.json();
    const count = Number((j.meta && j.meta.count) || 0);
    const works = (j.results || []).map(w => ({
      title: w.title || 'Pubblicazione senza titolo',
      year: w.publication_year || '—',
      doi: w.doi || (w.id || ''),
      venue: (w.primary_location && w.primary_location.source && w.primary_location.source.display_name) || '',
      cites: Number(w.cited_by_count || 0),
    }));
    return { count, works };
  }

  function analyzeBandoFotografia(text) {
    const raw = String(text || '').trim();
    if (!raw) return [];
    const flags = [];
    const low = raw.toLowerCase();
    // 1. Check short deadline window if two dates appear
    const dates = [...raw.matchAll(/\b(\d{1,2})[\/.\-](\d{1,2})[\/.\-](20\d{2})\b/g)].map(m => {
      const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
      return isNaN(d.getTime()) ? null : d;
    }).filter(Boolean).sort((a, b) => a - b);
    if (dates.length >= 2) {
      const diffDays = Math.round((dates[dates.length - 1] - dates[0]) / 86400000);
      if (diffDays > 0 && diffDays <= 18) {
        flags.push({ sev: 'high', title: `Finestra temporale stretta (~${diffDays} giorni tra le date rilevate)`, detail: 'Verificare data pubblicazione in G.U. / Albo vs termine presentazione domande (art. 18/24 L. 240/2010).' });
      }
    }
    // 2. Art. 24 c. 5/6 internal procedure
    if (/art\.?\s*24\b.{0,25}(comma|c\.|co\.)\s*(5|6)\b|procedura\s+valutativa/i.test(raw)) {
      flags.push({ sev: 'med', title: 'Procedura valutativa riservata a personale interno (Art. 24 c. 5/6)', detail: 'Non è un concorso aperto a esterni ma una valutazione interna di RTDB/PA già in servizio presso l\'ateneo.' });
    }
    // 3. Narrow experience / hyper-specific requirement patterns
    if (/(comprovata|documentata|specifica)\s+esperienza.{0,60}(almeno\s+\d+\s+(mesi|anni)|presso\s+|nel\s+progetto|sul\s+software|nella\s+tecnica)/i.test(raw)) {
      flags.push({ sev: 'high', title: 'Requisito di esperienza altamente specifico ("bando fotografia" da verificare)', detail: 'Rilevata clausola di esperienza molto circoscritta: verificare nel bando se il requisito è proporzionato al profilo scientifico del SSD o ritagliato su un singolo curriculum.' });
    }
    // 4. Low publication cap or specific language/software
    const maxPub = raw.match(/massimo\s+(?:di\s+)?(\d{1,2})\s+pubblicazioni/i);
    if (maxPub && Number(maxPub[1]) <= 6) {
      flags.push({ sev: 'med', title: `Tetto pubblicazioni molto basso (max ${maxPub[1]} pubblicazioni)`, detail: 'Un tetto molto ristretto riduce il peso differenziale tra candidati con lunga produzione scientifica e candidati junior.' });
    }
    // 5. High oral weight vs titles
    const titPts = raw.match(/titoli[^0-9]{0,25}(\d{1,2})\s*(?:punti|\/100)/i);
    const oraPts = raw.match(/(?:colloquio|orale|discussione)[^0-9]{0,25}(\d{1,2})\s*(?:punti|\/100)/i);
    if (titPts && oraPts && Number(oraPts[1]) >= Number(titPts[1])) {
      flags.push({ sev: 'high', title: `Peso della prova orale (${oraPts[1]} pt) ≥ titoli (${titPts[1]} pt)`, detail: 'Un peso elevato del colloquio discrezionale rispetto ai titoli scientifici aumenta il margine di ribaltamento della graduatoria.' });
    }
    // 6. Specific project / PRIN / PNRR code in requirements
    if (/\b(prin|pnrr|erc|horizon|cup\s+[a-z0-9]{15})\b/i.test(low)) {
      flags.push({ sev: 'info', title: 'Riferimento a progetto finanziato (PNRR / PRIN / ERC / CUP)', detail: 'Posizione legata a fondi progettuali specifici: verificare coerenza tra oggetto del progetto e criteri di selezione.' });
    }
    if (!flags.length) {
      flags.push({ sev: 'info', title: 'Nessun segnale automatico di clausola restrittiva rilevato nel testo incollato', detail: 'Verifica comunque manualmente i criteri della griglia nel Verbale 1 (prima dell\'apertura delle domande).' });
    }
    return flags;
  }

  // =========================================================================
  // RENDER ENGINE
  // =========================================================================
  function render() {
    const root = document.getElementById('tab-universita');
    if (!root) return;
    const D = getData();
    if (!D) {
      root.innerHTML = '<div class="card"><p style="color:#64748b;">Dataset Concorsi Universitari non caricato (`universita_concorsi.js`).</p></div>';
      return;
    }
    const m = D.meta;
    root.innerHTML = `
      <div class="card" style="margin-bottom:14px; border-left:4px solid #1d4ed8;">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:12px; flex-wrap:wrap;">
          <div>
            <div style="font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:0.06em; color:#1d4ed8;">Osservatorio Università &amp; Ricerca · Livelli 1–3 (GDPR 0-PF)</div>
            <h2 style="margin:4px 0 6px; font-size:21px; font-family:var(--ed-serif,Georgia,serif); color:#0f172a;">Concorsi Universitari, Chiamate MUR, Sentenze TAR &amp; Audit Verbali OpenAlex</h2>
            <p style="margin:0; font-size:13px; color:#475569; max-width:900px; line-height:1.5;">
              Monitoraggio pubblico su <strong>${fmtInt(m.openBandiTot)} bandi MUR aperti oggi</strong> (8 canali ufficiali), storico di <strong>${fmtInt(m.histProfTot)} chiamate docenti I/II fascia</strong>, <strong>${fmtInt(m.tarTot)} sentenze TAR &amp; Consiglio di Stato (2025–2026)</strong> sui concorsi accademici, più <strong>Audit Verbali &amp; Co-Authorship 100% client-side su OpenAlex</strong> (zero-server, anti-omonimia ORCID).
            </p>
          </div>
          <div style="font-size:11px; color:#64748b; text-align:right;">
            <div>Aggiornato: <strong>${esc(m.builtAt)}</strong></div>
            <div style="color:#047857; font-weight:600; margin-top:2px;">✓ GDPR 0-PF · 0 nomi candidati salvati</div>
          </div>
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(195px, 1fr)); gap:10px; margin-top:14px;">
          <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:11px 13px;">
            <div style="font-size:11px; color:#64748b; font-weight:600; text-transform:uppercase;">Bandi MUR Aperti Oggi</div>
            <div style="font-size:22px; font-weight:800; color:#0f172a; margin:2px 0;">${fmtInt(m.openBandiTot)}</div>
            <div style="font-size:11.5px; color:#475569;">8 canali ufficiali (Docenti, RTT, Dottorati, Post-Doc)</div>
          </div>
          <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:11px 13px;">
            <div style="font-size:11px; color:#64748b; font-weight:600; text-transform:uppercase;">Storico Chiamate Prof. (MUR)</div>
            <div style="font-size:22px; font-weight:800; color:#1d4ed8; margin:2px 0;">${fmtInt(m.histProfTot)}</div>
            <div style="font-size:11.5px; color:#475569;">${fmtInt(m.histArt18)} Art. 18 aperti · ${fmtInt(m.histArt24)} Art. 24 interni*</div>
          </div>
          <div style="background:#fef2f2; border:1px solid #fecaca; border-radius:10px; padding:11px 13px;">
            <div style="font-size:11px; color:#991b1b; font-weight:600; text-transform:uppercase;">Sentenze TAR/CdS Concorsi</div>
            <div style="font-size:22px; font-weight:800; color:#b91c1c; margin:2px 0;">${fmtInt(m.tarTot)}</div>
            <div style="font-size:11.5px; color:#991b1b;"><strong>${fmtInt(m.tarAccolti)} accolti/annullati (${m.tarAccoltiPct}%)</strong></div>
          </div>
          <div style="background:#ecfdf5; border:1px solid #a7f3d0; border-radius:10px; padding:11px 13px;">
            <div style="font-size:11px; color:#065f46; font-weight:600; text-transform:uppercase;">Audit Verbali &amp; PEC Atenei</div>
            <div style="font-size:22px; font-weight:800; color:#047857; margin:2px 0;">${fmtInt(m.ateneiConPec)} PEC</div>
            <div style="font-size:11.5px; color:#065f46;">OpenAlex live 100% browser + FOIA L. 241/90</div>
          </div>
        </div>

        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:14px; border-top:1px solid #e2e8f0; padding-top:12px;">
          <button type="button" class="btn ${state.subtab === 'bandi' ? 'btn-primary' : 'btn-outline'}" data-uni-st="bandi">1. Bandi MUR &amp; Classifica Atenei (${fmtInt(m.openBandiTot)})</button>
          <button type="button" class="btn ${state.subtab === 'tar' ? 'btn-primary' : 'btn-outline'}" data-uni-st="tar">2. Sentenze TAR / CdS Concorsi (${fmtInt(m.tarTot)})</button>
          <button type="button" class="btn ${state.subtab === 'audit' ? 'btn-primary' : 'btn-outline'}" data-uni-st="audit">3. Audit Singolo Concorso (OpenAlex · Zero-Server)</button>
        </div>
      </div>

      <div id="uni-subtab-body"></div>
    `;

    root.querySelectorAll('[data-uni-st]').forEach(btn => {
      btn.onclick = () => { state.subtab = btn.dataset.uniSt; render(); };
    });

    const body = document.getElementById('uni-subtab-body');
    if (state.subtab === 'bandi') renderBandiTab(body, D);
    else if (state.subtab === 'tar') renderTarTab(body, D);
    else renderAuditTab(body, D);
  }

  // =========================================================================
  // LEVEL 1: BANDI MUR APERTI + ATENEI AGGREGATI
  // =========================================================================
  function renderBandiTab(body, D) {
    const qB = norm(state.bandiQ);
    const filteredBandi = (D.openBandi || []).filter(b => {
      if (state.chFilter !== 'all' && b.ch !== state.chFilter) return false;
      if (state.procFilter !== 'all' && b.proc !== state.procFilter) return false;
      if (qB && !norm(`${b.ateneo} ${b.titolo} ${b.ssd} ${b.cup}`).includes(qB)) return false;
      return true;
    });

    const qA = norm(state.ateneoQ);
    const filteredAtenei = (D.atenei || []).filter(a => !qA || norm(`${a.ateneo} ${a.reg} ${a.pec}`).includes(qA));

    body.innerHTML = `
      <div class="card" style="margin-bottom:14px;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:10px;">
          <div>
            <h3 style="margin:0; font-size:16px;">Bandi Universitari Aperti Oggi (Portale Ufficiale MUR)</h3>
            <div style="font-size:12px; color:#64748b;">Ogni riga rimanda direttamente all'atto ufficiale su <code>bandi.mur.gov.it</code> (0 nomi di persone fisiche nei nostri archivi).</div>
          </div>
          <div style="display:flex; gap:6px; align-items:center;">
            <input id="uni-bandi-q" type="search" value="${esc(state.bandiQ)}" placeholder="Filtra per Ateneo, SSD (es. PSIC, MED, GIUR), CUP..." style="padding:7px 11px; border:1px solid #cbd5e1; border-radius:8px; font-size:12.5px; min-width:260px;" />
            <select id="uni-proc-sel" style="padding:7px 9px; border:1px solid #cbd5e1; border-radius:8px; font-size:12.5px;">
              <option value="all" ${state.procFilter === 'all' ? 'selected' : ''}>Tutte le procedure</option>
              <option value="art18" ${state.procFilter === 'art18' ? 'selected' : ''}>Solo Art. 18 (Aperti a esterni)</option>
              <option value="art24" ${state.procFilter === 'art24' ? 'selected' : ''}>Solo Art. 24 (Valutativi interni)</option>
            </select>
          </div>
        </div>

        <div style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:12px;">
          <button type="button" class="btn btn-sm ${state.chFilter === 'all' ? 'btn-primary' : 'btn-outline'}" data-uni-ch="all">Tutti (${D.openBandi.length})</button>
          ${(D.channels || []).map(c => `<button type="button" class="btn btn-sm ${state.chFilter === c.key ? 'btn-primary' : 'btn-outline'}" data-uni-ch="${c.key}">${esc(CH_LABELS[c.key] || c.label)} (${c.open})</button>`).join('')}
        </div>

        <div style="font-size:12px; color:#475569; margin-bottom:8px;">Mostrati <strong>${Math.min(80, filteredBandi.length)}</strong> di <strong>${fmtInt(filteredBandi.length)}</strong> bandi corrispondenti (ordinati per scadenza più vicina).</div>
        <div style="overflow-x:auto;">
          <table class="data-table" style="width:100%; font-size:12.5px;">
            <thead>
              <tr>
                <th style="width:92px;">Scadenza</th>
                <th style="width:170px;">Ateneo</th>
                <th style="width:125px;">Canale / Proc.</th>
                <th>Titolo Bando &amp; Settore (SSD / GSD)</th>
                <th style="width:58px; text-align:center;">Posti</th>
                <th style="width:130px; text-align:right;">Atto Ufficiale</th>
              </tr>
            </thead>
            <tbody>
              ${filteredBandi.slice(0, 80).map(b => `
                <tr>
                  <td style="white-space:nowrap; font-weight:600; color:#0f172a;">${esc(b.scad || '—')}</td>
                  <td><strong>${esc(b.ateneo)}</strong></td>
                  <td>
                    <span style="display:inline-block; padding:2px 7px; border-radius:999px; font-size:11px; font-weight:600; background:#eff6ff; color:#1d4ed8;">${esc(CH_LABELS[b.ch] || b.ch)}</span>
                    ${b.proc === 'art24' ? '<div style="margin-top:3px;"><span style="display:inline-block; padding:1px 6px; border-radius:999px; font-size:10.5px; font-weight:700; background:#fef3c7; color:#92400e;">Art. 24 Interni</span></div>' : ''}
                    ${b.proc === 'art18' ? '<div style="margin-top:3px;"><span style="display:inline-block; padding:1px 6px; border-radius:999px; font-size:10.5px; font-weight:600; background:#ecfdf5; color:#065f46;">Art. 18 Aperto</span></div>' : ''}
                  </td>
                  <td>
                    <div style="font-weight:600; color:#0f172a; line-height:1.35;">${esc(b.titolo)}</div>
                    ${b.ssd ? `<div style="font-size:11.5px; color:#475569; margin-top:2px;">SSD: ${esc(b.ssd)}</div>` : ''}
                    ${b.cup ? `<div style="font-size:11px; color:#0369a1; margin-top:2px;">CUP PNRR/UE: <code>${esc(b.cup)}</code></div>` : ''}
                  </td>
                  <td style="text-align:center; font-weight:700;">${b.posti}</td>
                  <td style="text-align:right; white-space:nowrap;">
                    <a href="${esc(b.url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="text-decoration:none;">Bando MUR ↗</a>
                  </td>
                </tr>
              `).join('') || '<tr><td colspan="6" style="text-align:center; padding:18px; color:#64748b;">Nessun bando aperto corrisponde ai filtri.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:10px;">
          <div>
            <h3 style="margin:0; font-size:16px;">Classifica Aggregata Atenei · Chiamate Docenti MUR, Ricorsi TAR &amp; PEC</h3>
            <div style="font-size:12px; color:#64748b; max-width:760px;">
              *Nota metodologica: sul portale MUR <code>profcalls</code> gli atenei pubblicano obbligatoriamente le selezioni aperte <strong>Art. 18</strong>, mentre solo una parte pubblica anche le procedure valutative riservate agli interni (<strong>Art. 24 c. 5/6</strong>), che spesso compaiono solo sugli Albi di Ateneo. Dati 100% aggregati per istituzione.
            </div>
          </div>
          <input id="uni-ateneo-q" type="search" value="${esc(state.ateneoQ)}" placeholder="Cerca Ateneo o Regione..." style="padding:7px 11px; border:1px solid #cbd5e1; border-radius:8px; font-size:12.5px; min-width:220px;" />
        </div>

        <div style="overflow-x:auto;">
          <table class="data-table" style="width:100%; font-size:12.5px;">
            <thead>
              <tr>
                <th>Ateneo</th>
                <th style="text-align:right;">Storico Prof. MUR</th>
                <th style="text-align:right;">Art. 18 Aperti</th>
                <th style="text-align:right;">Art. 24 Interni*</th>
                <th style="text-align:right;">Bandi Aperti Oggi</th>
                <th style="text-align:right;">TAR Concorsi (Acc.)</th>
                <th style="text-align:right;">Appalti ANAC 10a</th>
                <th style="text-align:right;">Azioni</th>
              </tr>
            </thead>
            <tbody>
              ${filteredAtenei.slice(0, 60).map(a => `
                <tr>
                  <td>
                    <strong>${esc(a.ateneo)}</strong>
                    ${a.pec ? `<div style="font-size:11px; color:#64748b;">PEC: <code>${esc(a.pec)}</code></div>` : ''}
                  </td>
                  <td style="text-align:right; font-weight:700;">${fmtInt(a.histProfTot)}</td>
                  <td style="text-align:right; color:#047857;">${fmtInt(a.art18)}</td>
                  <td style="text-align:right; ${a.art24 > 0 ? 'color:#b45309; font-weight:700;' : 'color:#94a3b8;'}">${fmtInt(a.art24)}${a.pctArt24 != null && a.art24 > 0 ? ` (${a.pctArt24}%)` : ''}</td>
                  <td style="text-align:right; font-weight:600;">${fmtInt(a.openTot)}</td>
                  <td style="text-align:right;">${a.tarTot ? `<strong>${a.tarTot}</strong>${a.tarAcc ? ` <span style="color:#b91c1c;">(${a.tarAcc} acc.)</span>` : ''}` : '—'}</td>
                  <td style="text-align:right;">${a.anacEur ? fmtEur(a.anacEur) : '—'}</td>
                  <td style="text-align:right; white-space:nowrap;">
                    <button type="button" class="btn btn-outline btn-sm" data-uni-audit-at="${esc(a.ateneo)}" data-uni-audit-pec="${esc(a.pec || '')}">Audit / FOIA →</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    body.querySelector('#uni-bandi-q').oninput = (e) => { state.bandiQ = e.target.value; renderBandiTab(body, D); };
    body.querySelector('#uni-proc-sel').onchange = (e) => { state.procFilter = e.target.value; renderBandiTab(body, D); };
    body.querySelector('#uni-ateneo-q').oninput = (e) => { state.ateneoQ = e.target.value; renderBandiTab(body, D); };
    body.querySelectorAll('[data-uni-ch]').forEach(btn => {
      btn.onclick = () => { state.chFilter = btn.dataset.uniCh; renderBandiTab(body, D); };
    });
    body.querySelectorAll('[data-uni-audit-at]').forEach(btn => {
      btn.onclick = () => {
        state.audit.ateneo = btn.dataset.uniAuditAt;
        state.audit.pec = btn.dataset.uniAuditPec;
        state.subtab = 'audit';
        render();
      };
    });
  }

  // =========================================================================
  // LEVEL 2: SENTENZE TAR & CONSIGLIO DI STATO CONCORSI UNIVERSITARI (OpenGA)
  // =========================================================================
  function renderTarTab(body, D) {
    const q = norm(state.tarQ);
    const list = (D.tarRulings || []).filter(r => {
      if (state.tarCat !== 'all' && r.cat !== state.tarCat) return false;
      if (state.tarEsito !== 'all' && r.esGrp !== state.tarEsito) return false;
      if (q && !norm(`${r.court} ${r.num} ${r.cat} ${r.esito} ${r.ateneo} ${r.obj}`).includes(q)) return false;
      return true;
    });

    body.innerHTML = `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; flex-wrap:wrap; margin-bottom:12px;">
          <div>
            <h3 style="margin:0; font-size:16px;">Giurisprudenza TAR &amp; Consiglio di Stato sui Concorsi Universitari (OpenGA 2025–2026)</h3>
            <div style="font-size:12px; color:#64748b;">
              Fonte ufficiale <strong>OpenGA (31/31 Corti Amministrative)</strong> — provvedimenti già anonimizzati all'origine dalla Giustizia Amministrativa.
            </div>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="btn btn-outline btn-sm" id="uni-tar-add-rep">+ Aggiungi al Report Studio</button>
            <a href="https://www.giustizia-amministrativa.it/web/guest/dcsnprr" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="text-decoration:none;">Motore Sentenze GA ↗</a>
          </div>
        </div>

        <div style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:10px;">
          <button type="button" class="btn btn-sm ${state.tarCat === 'all' ? 'btn-primary' : 'btn-outline'}" data-tar-cat="all">Tutte (${D.tarRulings.length})</button>
          ${(D.tarSummary.byCat || []).map(c => `<button type="button" class="btn btn-sm ${state.tarCat === c.cat ? 'btn-primary' : 'btn-outline'}" data-tar-cat="${esc(c.cat)}">${esc(c.cat)} (${c.cnt})</button>`).join('')}
        </div>

        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin-bottom:12px;">
          <select id="uni-tar-esito" style="padding:7px 10px; border:1px solid #cbd5e1; border-radius:8px; font-size:12.5px;">
            <option value="all" ${state.tarEsito === 'all' ? 'selected' : ''}>Tutti gli esiti</option>
            <option value="Accolto / Annullato" ${state.tarEsito === 'Accolto / Annullato' ? 'selected' : ''}>Solo Accolti / Annullati (${D.meta.tarAccolti})</option>
            <option value="Respinto / Inamm." ${state.tarEsito === 'Respinto / Inamm.' ? 'selected' : ''}>Solo Respinti / Inammissibili (${D.meta.tarRespinti})</option>
            <option value="Altro / Interlocutorio" ${state.tarEsito === 'Altro / Interlocutorio' ? 'selected' : ''}>Altro / Interlocutori</option>
          </select>
          <input id="uni-tar-q" type="search" value="${esc(state.tarQ)}" placeholder="Cerca: incompatibilità, commissione, titoli, dottorato, Sapienza, ASN..." style="padding:7px 11px; border:1px solid #cbd5e1; border-radius:8px; font-size:12.5px; flex:1; min-width:240px;" />
          <span style="font-size:12px; color:#475569;"><strong>${fmtInt(list.length)}</strong> sentenze trovate</span>
        </div>

        <div style="overflow-x:auto;">
          <table class="data-table" style="width:100%; font-size:12.5px;">
            <thead>
              <tr>
                <th style="width:88px;">Data</th>
                <th style="width:160px;">Corte &amp; N.</th>
                <th style="width:140px;">Categoria</th>
                <th style="width:130px;">Esito</th>
                <th>Oggetto del Ricorso (OpenGA)</th>
              </tr>
            </thead>
            <tbody>
              ${list.slice(0, 90).map(r => {
                const esCol = r.esGrp === 'Accolto / Annullato' ? 'background:#fef2f2;color:#b91c1c;' : (r.esGrp === 'Respinto / Inamm.' ? 'background:#f1f5f9;color:#475569;' : 'background:#eff6ff;color:#1d4ed8;');
                return `
                  <tr>
                    <td style="white-space:nowrap;">${esc(r.dt || r.yr)}</td>
                    <td><strong>${esc(r.court)}</strong><div style="font-size:11px; color:#64748b;">N. ${esc(r.num)}</div></td>
                    <td><span style="font-size:11.5px; font-weight:600; color:#1e293b;">${esc(r.cat)}</span>${r.ateneo ? `<div style="font-size:11px; color:#1d4ed8;">${esc(r.ateneo)}</div>` : ''}</td>
                    <td><span style="display:inline-block; padding:2px 7px; border-radius:999px; font-size:11px; font-weight:700; ${esCol}">${esc(r.esito || r.esGrp)}</span></td>
                    <td style="line-height:1.4; color:#334155;">${esc(r.obj)}</td>
                  </tr>
                `;
              }).join('') || '<tr><td colspan="5" style="text-align:center; padding:18px; color:#64748b;">Nessuna sentenza trovata.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    `;

    body.querySelectorAll('[data-tar-cat]').forEach(btn => {
      btn.onclick = () => { state.tarCat = btn.dataset.tarCat; renderTarTab(body, D); };
    });
    body.querySelector('#uni-tar-esito').onchange = (e) => { state.tarEsito = e.target.value; renderTarTab(body, D); };
    body.querySelector('#uni-tar-q').oninput = (e) => { state.tarQ = e.target.value; renderTarTab(body, D); };
    body.querySelector('#uni-tar-add-rep').onclick = () => {
      if (!window.OSS_REPORTS_API) return;
      if (!window.OSS_REPORTS_API.getActive()) {
        window.OSS_REPORTS_API.create('Dossier Giurisprudenza Concorsi Universitari (TAR & CdS)', 'OpenGA 31/31 Corti Amministrative 2025–2026', `Estratte ${list.length} sentenze su concorsi universitari (${D.meta.tarAccolti} accolti/annullati su ${D.meta.tarTot} totali = ${D.meta.tarAccoltiPct}%).`);
      }
      window.OSS_REPORTS_API.addBlock(null, {
        title: `Sentenze TAR / CdS Concorsi Universitari${state.tarCat !== 'all' ? ' — ' + state.tarCat : ''}`,
        badge: 'OpenGA 2025–2026 · GDPR 0-PF',
        kpis: [
          { label: 'Sentenze filtrate', value: fmtInt(list.length) },
          { label: 'Accolti / Annullati (tot)', value: `${D.meta.tarAccolti} (${D.meta.tarAccoltiPct}%)` },
        ],
        headers: ['Data', 'Corte / N.', 'Categoria', 'Esito', 'Oggetto'],
        rows: list.slice(0, 15).map(r => [r.dt, `${r.court} ${r.num}`, r.cat, r.esito, r.obj.slice(0, 110)]),
        source: 'Giustizia Amministrativa OpenGA (31/31 Corti, 2025–2026)',
      });
      window.OSS_REPORTS_API.open();
    };
  }

  // =========================================================================
  // LEVEL 3: ZERO-SERVER CLIENT-SIDE AUDIT (OpenAlex + Verbali + FOIA PEC)
  // =========================================================================
  function renderAuditTab(body, D) {
    const au = state.audit;
    const pecList = D.pecDirectory || [];

    const personRowHtml = (listKey, idx, p) => `
      <div style="border:1px solid #e2e8f0; border-radius:9px; padding:10px; background:#ffffff; margin-bottom:8px;">
        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
          <span style="font-size:11px; font-weight:700; color:#64748b; min-width:92px;">${listKey === 'commissari' ? `Commissario ${idx + 1}` : `Candidato ${String.fromCharCode(65 + idx)}`}</span>
          <input type="text" data-au-field="${listKey}:${idx}:name" value="${esc(p.name)}" placeholder="Nome Cognome (es. Giorgio Parisi)" style="flex:1; min-width:170px; padding:6px 9px; border:1px solid #cbd5e1; border-radius:7px; font-size:12.5px;" />
          ${listKey === 'candidati' ? `
            <input type="number" step="0.1" data-au-field="candidati:${idx}:titoli" value="${esc(p.titoli)}" placeholder="Pt. Titoli" title="Punteggio Titoli da Verbale" style="width:86px; padding:6px 8px; border:1px solid #cbd5e1; border-radius:7px; font-size:12.5px;" />
            <input type="number" step="0.1" data-au-field="candidati:${idx}:orale" value="${esc(p.orale)}" placeholder="Pt. Orale" title="Punteggio Orale / Discussione da Verbale" style="width:86px; padding:6px 8px; border:1px solid #cbd5e1; border-radius:7px; font-size:12.5px;" />
            <label style="font-size:11.5px; display:flex; align-items:center; gap:4px; cursor:pointer; color:#0f172a;">
              <input type="checkbox" data-au-win="${idx}" ${p.winner ? 'checked' : ''} /> Vincitore
            </label>
          ` : ''}
          <button type="button" class="btn btn-outline btn-sm" data-au-lookup="${listKey}:${idx}" ${p.searching ? 'disabled' : ''}>${p.searching ? 'Cerco…' : '🔍 Disambigua OpenAlex'}</button>
          <button type="button" class="btn btn-outline btn-sm" data-au-del="${listKey}:${idx}" title="Rimuovi riga" style="color:#b91c1c;">×</button>
        </div>

        ${p.oaId ? `
          <div style="margin-top:6px; padding:6px 9px; background:#ecfdf5; border:1px solid #a7f3d0; border-radius:7px; font-size:11.5px; color:#065f46; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
            <div>
              <strong>✓ Confermato:</strong> ${esc(p.oaName)} · <span>${esc(p.affil)}</span>
              ${p.orcid ? ` · ORCID <code>${esc(p.orcid)}</code>` : ''}
              · <strong>${fmtInt(p.works)}</strong> paper · <strong>${fmtInt(p.cites)}</strong> cit. · <strong>h=${p.hIndex}</strong>
            </div>
            <a href="https://openalex.org/${esc(p.oaId)}" target="_blank" rel="noopener" style="color:#047857; font-weight:600;">OpenAlex ↗</a>
          </div>
        ` : ''}

        ${Array.isArray(p.candidates) ? `
          <div style="margin-top:6px; padding:8px; background:#f8fafc; border:1px solid #cbd5e1; border-radius:7px;">
            <div style="font-size:11px; font-weight:700; color:#334155; margin-bottom:5px;">Seleziona manualmente il profilo corretto (verifica anti-omonimia tramite Affiliazione / ORCID):</div>
            ${p.candidates.length ? p.candidates.map((c, ci) => `
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding:5px 7px; border-bottom:1px solid #e2e8f0; font-size:12px;">
                <div>
                  <strong>${esc(c.oaName)}</strong> — <span style="color:#475569;">${esc(c.affil)}</span>
                  ${c.orcid ? ` · <code>ORCID ${esc(c.orcid)}</code>` : ''}
                  <span style="color:#1d4ed8; font-weight:600;"> · ${fmtInt(c.works)} paper · ${fmtInt(c.cites)} cit. · h=${c.hIndex}</span>
                </div>
                <button type="button" class="btn btn-primary btn-sm" data-au-pick="${listKey}:${idx}:${ci}">Seleziona ✓</button>
              </div>
            `).join('') : '<div style="font-size:12px; color:#64748b;">Nessun profilo trovato su OpenAlex. Prova con cognome + iniziale o controlla l\'ortografia.</div>'}
          </div>
        ` : ''}
      </div>
    `;

    body.innerHTML = `
      <div class="card" style="margin-bottom:14px; background:#f0fdf4; border:1px solid #86efac;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
          <div style="font-size:12.5px; color:#14532d; line-height:1.45;">
            <strong>🔒 Modalità Zero-Server (100% locale nel tuo browser):</strong> i nomi di commissari/candidati e i testi dei verbali restano solo nella RAM del tuo PC — non vengono mai salvati online né inviati a nostri server. La verifica anti-omonimia su <strong>OpenAlex / ORCID</strong> è manuale e l'output esportabile può essere <strong>anonimizzato con un click</strong>.
          </div>
          <button type="button" class="btn btn-outline btn-sm" id="uni-au-demo" style="background:#fff; white-space:nowrap;">Carica Esempio Didattico →</button>
        </div>
      </div>

      <div class="card" style="margin-bottom:14px;">
        <h3 style="margin:0 0 10px; font-size:16px;">Step A — Estremi del Bando &amp; Ateneo (per FOIA / Riferimento Atto)</h3>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(210px, 1fr)); gap:9px;">
          <div>
            <label style="font-size:11.5px; font-weight:600; color:#475569;">Ateneo (autocompleta PEC IndicePA)</label>
            <input id="au-ateneo" list="uni-pec-datalist" value="${esc(au.ateneo)}" placeholder="es. Università La Sapienza..." style="width:100%; padding:7px 9px; border:1px solid #cbd5e1; border-radius:7px; font-size:12.5px;" />
            <datalist id="uni-pec-datalist">
              ${pecList.map(u => `<option value="${esc(u.nome)}">${esc(u.pec)}</option>`).join('')}
            </datalist>
          </div>
          <div>
            <label style="font-size:11.5px; font-weight:600; color:#475569;">PEC Ufficiale Ateneo (IndicePA)</label>
            <input id="au-pec" value="${esc(au.pec)}" placeholder="protocollo@pec..." style="width:100%; padding:7px 9px; border:1px solid #cbd5e1; border-radius:7px; font-size:12.5px;" />
          </div>
          <div>
            <label style="font-size:11.5px; font-weight:600; color:#475569;">Codice Bando / D.R.</label>
            <input id="au-cod" value="${esc(au.codiceBando)}" placeholder="es. D.R. n. 156/2026 · SSD ..." style="width:100%; padding:7px 9px; border:1px solid #cbd5e1; border-radius:7px; font-size:12.5px;" />
          </div>
          <div>
            <label style="font-size:11.5px; font-weight:600; color:#475569;">URL Bando Ufficiale (MUR / Albo)</label>
            <input id="au-url" value="${esc(au.bandoUrl)}" placeholder="https://bandi.mur.gov.it/..." style="width:100%; padding:7px 9px; border:1px solid #cbd5e1; border-radius:7px; font-size:12.5px;" />
          </div>
        </div>
      </div>

      <div class="card" style="margin-bottom:14px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
          <h3 style="margin:0; font-size:16px;">Step B — Commissione Giudicatrice &amp; Candidati (con Disambiguazione OpenAlex)</h3>
          <span style="font-size:11.5px; color:#64748b;">Clicca <strong>🔍 Disambigua OpenAlex</strong> su ciascun nome per evitare omonimie</span>
        </div>

        <div style="font-size:12px; font-weight:700; color:#1e293b; margin:6px 0;">1. Membri della Commissione</div>
        ${au.commissari.map((c, i) => personRowHtml('commissari', i, c)).join('')}
        <button type="button" class="btn btn-outline btn-sm" id="au-add-comm" style="margin-bottom:14px;">+ Aggiungi Commissario</button>

        <div style="font-size:12px; font-weight:700; color:#1e293b; margin:6px 0;">2. Candidati &amp; Punteggi dal Verbale (Titoli vs Orale)</div>
        ${au.candidati.map((c, i) => personRowHtml('candidati', i, c)).join('')}
        <button type="button" class="btn btn-outline btn-sm" id="au-add-cand" style="margin-bottom:14px;">+ Aggiungi Candidato</button>

        <div style="margin-top:6px;">
          <label style="font-size:12px; font-weight:700; color:#1e293b; display:block; margin-bottom:4px;">3. (Opzionale) Incolla testo del Bando / Verbale per Check "Bando Fotografia"</label>
          <textarea id="au-bando-txt" rows="3" placeholder="Incolla qui requisiti, date o griglia criteri dal PDF del bando (es. 'comprovata esperienza di almeno 24 mesi...', 'massimo 6 pubblicazioni', 'titoli 30 punti, colloquio 70 punti')..." style="width:100%; padding:8px 10px; border:1px solid #cbd5e1; border-radius:8px; font-size:12.5px;">${esc(au.bandoText)}</textarea>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin-top:12px;">
          <label style="font-size:12.5px; font-weight:600; color:#0f172a; display:flex; align-items:center; gap:6px; cursor:pointer;">
            <input type="checkbox" id="au-anon-chk" ${au.anonymize ? 'checked' : ''} /> Anonimizza tutti i nomi nei risultati (<code>Commissario 1</code>, <code>Candidato A</code>) per pubblicazione / social
          </label>
          <button type="button" class="btn btn-primary" id="au-run-btn" ${au.running ? 'disabled' : ''}>${au.running ? 'Interrogo OpenAlex API in diretta…' : '▶ Esegui Audit OpenAlex (Co-Authorship + Bibliometria vs Verbale)'}</button>
        </div>
        ${au.error ? `<div style="margin-top:10px; padding:8px 11px; background:#fef2f2; border:1px solid #fecaca; border-radius:8px; color:#991b1b; font-size:12.5px;">${esc(au.error)}</div>` : ''}
      </div>

      <div id="uni-audit-results"></div>
    `;

    // Wire inputs
    body.querySelector('#au-ateneo').onchange = (e) => {
      au.ateneo = e.target.value;
      const hit = pecList.find(u => norm(u.nome) === norm(au.ateneo) || norm(u.nome).includes(norm(au.ateneo)));
      if (hit && hit.pec) { au.pec = hit.pec; const pi = body.querySelector('#au-pec'); if (pi) pi.value = hit.pec; }
    };
    body.querySelector('#au-pec').oninput = (e) => { au.pec = e.target.value; };
    body.querySelector('#au-cod').oninput = (e) => { au.codiceBando = e.target.value; };
    body.querySelector('#au-url').oninput = (e) => { au.bandoUrl = e.target.value; };
    body.querySelector('#au-bando-txt').oninput = (e) => { au.bandoText = e.target.value; };
    body.querySelector('#au-anon-chk').onchange = (e) => { au.anonymize = e.target.checked; if (au.result) renderAuditResults(D); };

    body.querySelectorAll('[data-au-field]').forEach(inp => {
      inp.oninput = (e) => {
        const [lk, idx, field] = inp.dataset.auField.split(':');
        au[lk][Number(idx)][field] = e.target.value;
      };
    });
    body.querySelectorAll('[data-au-win]').forEach(chk => {
      chk.onchange = (e) => { au.candidati[Number(chk.dataset.auWin)].winner = e.target.checked; };
    });
    body.querySelectorAll('[data-au-del]').forEach(btn => {
      btn.onclick = () => {
        const [lk, idx] = btn.dataset.auDel.split(':');
        if (au[lk].length > 1) { au[lk].splice(Number(idx), 1); renderAuditTab(body, D); }
      };
    });
    body.querySelector('#au-add-comm').onclick = () => {
      au.commissari.push({ name: '', oaId: '', oaName: '', orcid: '', affil: '', works: 0, cites: 0, hIndex: 0, candidates: null, searching: false });
      renderAuditTab(body, D);
    };
    body.querySelector('#au-add-cand').onclick = () => {
      au.candidati.push({ name: '', titoli: '', orale: '', winner: false, oaId: '', oaName: '', orcid: '', affil: '', works: 0, cites: 0, hIndex: 0, candidates: null, searching: false });
      renderAuditTab(body, D);
    };

    // Disambiguate on OpenAlex
    body.querySelectorAll('[data-au-lookup]').forEach(btn => {
      btn.onclick = async () => {
        const [lk, idx] = btn.dataset.auLookup.split(':');
        const p = au[lk][Number(idx)];
        if (!p.name || p.name.trim().length < 3) { au.error = 'Inserisci almeno Nome e Cognome prima di cercare su OpenAlex.'; renderAuditTab(body, D); return; }
        au.error = '';
        p.searching = true;
        renderAuditTab(body, D);
        try {
          p.candidates = await oaSearchAuthor(p.name);
        } catch (err) {
          au.error = `Errore OpenAlex: ${err.message}`;
        }
        p.searching = false;
        renderAuditTab(body, D);
      };
    });
    body.querySelectorAll('[data-au-pick]').forEach(btn => {
      btn.onclick = () => {
        const [lk, idx, ci] = btn.dataset.auPick.split(':');
        const p = au[lk][Number(idx)];
        const chosen = p.candidates && p.candidates[Number(ci)];
        if (chosen) {
          Object.assign(p, chosen);
          p.candidates = null;
          renderAuditTab(body, D);
        }
      };
    });

    // Educational demo using well-known public Nobel/senior physics profiles from OpenAlex (purely illustrative scores!)
    body.querySelector('#uni-au-demo').onclick = async () => {
      au.ateneo = "UNIVERSITA' DEGLI STUDI DI ROMA LA SAPIENZA";
      const sap = pecList.find(u => norm(u.nome).includes('sapienza'));
      au.pec = sap ? sap.pec : 'protocollosapienza@cert.uniroma1.it';
      au.codiceBando = 'ESEMPIO DIDATTICO (punteggi simulati · bibliometria reale OpenAlex)';
      au.bandoUrl = 'https://bandi.mur.gov.it/';
      au.bandoText = 'Avviso pubblicato il 02/12/2026 con scadenza 15/12/2026. Richiesta comprovata esperienza di almeno 24 mesi nella tecnica specifica. Massimo 6 pubblicazioni valutabili. Titoli 30 punti, colloquio 70 punti.';
      au.anonymize = true;
      au.commissari = [
        { name: 'Giorgio Parisi', oaId: '', oaName: '', orcid: '', affil: '', works: 0, cites: 0, hIndex: 0, candidates: null, searching: false },
        { name: 'Federico Ricci-Tersenghi', oaId: '', oaName: '', orcid: '', affil: '', works: 0, cites: 0, hIndex: 0, candidates: null, searching: false },
      ];
      au.candidati = [
        { name: 'Francesco Zamponi', titoli: '26', orale: '30', winner: true, oaId: '', oaName: '', orcid: '', affil: '', works: 0, cites: 0, hIndex: 0, candidates: null, searching: false },
        { name: 'Marc Mézard', titoli: '28', orale: '22', winner: false, oaId: '', oaName: '', orcid: '', affil: '', works: 0, cites: 0, hIndex: 0, candidates: null, searching: false },
      ];
      au.running = true;
      au.error = '';
      renderAuditTab(body, D);
      try {
        for (const p of [...au.commissari, ...au.candidati]) {
          const hits = await oaSearchAuthor(p.name);
          if (hits.length) Object.assign(p, hits[0]);
        }
        await runAuditComputation();
      } catch (err) {
        au.error = `Errore OpenAlex demo: ${err.message}`;
      }
      au.running = false;
      renderAuditTab(body, D);
    };

    body.querySelector('#au-run-btn').onclick = async () => {
      au.error = '';
      const validComm = au.commissari.filter(c => c.oaId);
      const validCand = au.candidati.filter(c => c.oaId || c.name.trim());
      if (!validCand.length) {
        au.error = 'Inserisci almeno un candidato e confermalo con 🔍 Disambigua OpenAlex.';
        renderAuditTab(body, D);
        return;
      }
      // Warn if user forgot to disambiguate names
      const unconf = [...au.commissari, ...au.candidati].filter(p => p.name.trim() && !p.oaId);
      if (unconf.length) {
        au.error = `Prima di calcolare la co-authorship, clicca "🔍 Disambigua OpenAlex" per confermare l'identità (anti-omonimia) di: ${unconf.map(x => x.name).join(', ')}.`;
        renderAuditTab(body, D);
        return;
      }
      au.running = true;
      renderAuditTab(body, D);
      try {
        await runAuditComputation();
      } catch (err) {
        au.error = `Errore durante interrogazione OpenAlex: ${err.message}`;
      }
      au.running = false;
      renderAuditTab(body, D);
    };

    if (au.result) renderAuditResults(D);
  }

  async function runAuditComputation() {
    const au = state.audit;
    const comms = au.commissari.filter(c => c.oaId);
    const cands = au.candidati.filter(c => c.oaId);
    const matrix = [];
    for (let ci = 0; ci < comms.length; ci++) {
      for (let ki = 0; ki < cands.length; ki++) {
        const res = await oaFetchCoauthoredWorks(comms[ci].oaId, cands[ki].oaId);
        const sameInst = Boolean(comms[ci].instId && cands[ki].instId && comms[ci].instId === cands[ki].instId);
        matrix.push({
          commIdx: ci,
          candIdx: ki,
          count: res.count,
          works: res.works,
          sameInst,
        });
      }
    }
    const photoFlags = analyzeBandoFotografia(au.bandoText);
    // Compute objective descriptive signals on Titles vs Oral reversal
    const biblio = cands.map((c, idx) => {
      const t = parseFloat(c.titoli);
      const o = parseFloat(c.orale);
      const tot = (isNaN(t) ? 0 : t) + (isNaN(o) ? 0 : o);
      return { idx, titoli: isNaN(t) ? null : t, orale: isNaN(o) ? null : o, tot: (isNaN(t) && isNaN(o)) ? null : tot, works: c.works, cites: c.cites, hIndex: c.hIndex, winner: c.winner };
    });
    const alerts = [];
    const totalCo = matrix.reduce((s, m) => s + m.count, 0);
    if (totalCo > 0) {
      alerts.push(`Rilevate ${totalCo} co-pubblicazioni complessive tra membri della commissione e candidati su OpenAlex (verificare se superano i limiti di collaborazione scientifica intensa definiti dalla giurisprudenza TAR/CdS).`);
    }
    const win = biblio.find(b => b.winner);
    if (win && win.titoli != null && win.orale != null) {
      for (const other of biblio) {
        if (other.idx === win.idx || other.titoli == null || other.orale == null) continue;
        if (other.cites > win.cites * 1.5 && other.titoli >= win.titoli && win.tot > other.tot) {
          alerts.push(`Ribaltamento all'orale rilevato: il candidato con citazioni superiori (${fmtInt(other.cites)} vs ${fmtInt(win.cites)}) era avanti nei titoli (${other.titoli} vs ${win.titoli}) ma è stato superato nel punteggio totale (${win.tot} vs ${other.tot}) grazie all'orale (${win.orale} vs ${other.orale}).`);
        }
      }
    }
    au.result = { matrix, biblio, photoFlags, alerts };
  }

  function renderAuditResults(D) {
    const box = document.getElementById('uni-audit-results');
    if (!box || !state.audit.result) return;
    const au = state.audit;
    const res = au.result;
    const comms = au.commissari.filter(c => c.oaId);
    const cands = au.candidati.filter(c => c.oaId);
    const cLabel = (i) => au.anonymize ? `Commissario ${i + 1}` : (comms[i].oaName || comms[i].name);
    const kLabel = (i) => au.anonymize
      ? `Candidato ${String.fromCharCode(65 + i)}${cands[i].winner ? ' (Vincitore)' : ''}`
      : `${cands[i].oaName || cands[i].name}${cands[i].winner ? ' ★' : ''}`;

    const foiaText = `OGGETTO: Istanza di accesso agli atti ex art. 22 L. 241/1990 e accesso civico generalizzato (FOIA) ex art. 5 co. 2 D.Lgs. 33/2013 — Procedura concorsuale ${au.codiceBando || '[inserire codice D.R.]'}\n\nAl Magnifico Rettore e al Responsabile della Prevenzione della Corruzione e della Trasparenza (RPCT)\n${au.ateneo || '[Denominazione Ateneo]'}\nPEC: ${au.pec || '[PEC Ateneo]'}\n\nCon la presente si chiede il rilascio in formato digitale (PDF ricercabile) dei seguenti atti pubblici relativi alla procedura in oggetto:\n1. Verbale n. 1 di predeterminazione dei criteri di valutazione dei titoli, delle pubblicazioni e della prova orale;\n2. Verbali successivi di valutazione analitica dei punteggi attribuiti ai candidati (oscurati eventuali dati sensibili di terzi ex GDPR);\n3. Dichiarazioni di assenza di cause di incompatibilità e conflitto di interessi rese dai componenti della commissione giudicatrice ex artt. 51-52 c.p.c. e art. 11 D.P.R. 487/1994.\n\nSi resta in attesa di riscontro entro il termine di legge di 30 giorni.\nRiferimento bando pubblico: ${au.bandoUrl || 'Portale MUR / Albo di Ateneo'}`;

    box.innerHTML = `
      <div class="card" style="margin-bottom:14px; border-left:4px solid #0f172a;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:10px;">
          <div>
            <h3 style="margin:0; font-size:17px;">Esito Audit Concorso — ${esc(au.ateneo || 'Ateneo')} ${au.anonymize ? '<span style="font-size:11px; background:#0f172a; color:#fff; padding:2px 7px; border-radius:999px; margin-left:6px;">ANONIMIZZATO</span>' : ''}</h3>
            <div style="font-size:12px; color:#64748b;">Dati bibliometrici e co-authorship verificati in diretta su OpenAlex API (solo fatti oggettivi descrittivi).</div>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="btn btn-primary btn-sm" id="au-add-report">+ Inserisci Scheda nel Report Studio</button>
            <button type="button" class="btn btn-outline btn-sm" id="au-copy-foia">Copia Bozza FOIA (PEC)</button>
          </div>
        </div>

        ${res.alerts.length ? `
          <div style="padding:10px 12px; background:#fffbeb; border:1px solid #fcd34d; border-radius:8px; margin-bottom:12px; font-size:12.5px; color:#78350f;">
            <strong>Segnali oggettivi rilevati per verifica redazionale:</strong>
            <ul style="margin:6px 0 0 18px; padding:0;">${res.alerts.map(a => `<li>${esc(a)}</li>`).join('')}</ul>
          </div>
        ` : ''}

        <h4 style="margin:10px 0 6px; font-size:14px;">1. Matrice Co-Authorship &amp; Affiliazione (Commissari × Candidati · OpenAlex)</h4>
        <div style="overflow-x:auto; margin-bottom:14px;">
          <table class="data-table" style="width:100%; font-size:12.5px;">
            <thead>
              <tr>
                <th>Commissario</th>
                <th>Candidato</th>
                <th style="text-align:center;">Paper Co-firmati</th>
                <th style="text-align:center;">Stessa Istituzione</th>
                <th>Pubblicazioni Co-firmate (DOI cliccabili)</th>
              </tr>
            </thead>
            <tbody>
              ${res.matrix.map(cell => {
                const badge = cell.count >= 5 ? 'background:#fef2f2;color:#b91c1c;' : (cell.count > 0 ? 'background:#fef3c7;color:#92400e;' : 'background:#ecfdf5;color:#065f46;');
                return `
                  <tr>
                    <td><strong>${esc(cLabel(cell.commIdx))}</strong>${!au.anonymize ? `<div style="font-size:11px; color:#64748b;">${esc(comms[cell.commIdx].affil)}</div>` : ''}</td>
                    <td><strong>${esc(kLabel(cell.candIdx))}</strong>${!au.anonymize ? `<div style="font-size:11px; color:#64748b;">${esc(cands[cell.candIdx].affil)}</div>` : ''}</td>
                    <td style="text-align:center;"><span style="display:inline-block; padding:3px 9px; border-radius:999px; font-weight:800; ${badge}">${cell.count}</span></td>
                    <td style="text-align:center;">${cell.sameInst ? '<span style="color:#b45309; font-weight:700;">SÌ (stesso ente)</span>' : '<span style="color:#64748b;">No</span>'}</td>
                    <td style="font-size:11.5px;">
                      ${cell.works.length ? cell.works.slice(0, 4).map(w => `<div style="margin-bottom:2px;">• (${esc(w.year)}) <a href="${esc(w.doi)}" target="_blank" rel="noopener">${esc(w.title.slice(0, 78))} ↗</a></div>`).join('') : '<span style="color:#94a3b8;">Nessuna co-pubblicazione rilevata su OpenAlex</span>'}
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>

        <h4 style="margin:10px 0 6px; font-size:14px;">2. Confronto Produzione Scientifica Reale (OpenAlex) vs Punteggio Verbale (Titoli &amp; Orale)</h4>
        <div style="display:grid; grid-template-columns:minmax(280px, 1.3fr) minmax(240px, 1fr); gap:14px; align-items:start; margin-bottom:14px;">
          <div style="overflow-x:auto;">
            <table class="data-table" style="width:100%; font-size:12.5px;">
              <thead>
                <tr>
                  <th>Candidato</th>
                  <th style="text-align:right;">Paper</th>
                  <th style="text-align:right;">Citazioni</th>
                  <th style="text-align:right;">h-index</th>
                  <th style="text-align:right;">Pt. Titoli</th>
                  <th style="text-align:right;">Pt. Orale</th>
                  <th style="text-align:right;">Totale</th>
                </tr>
              </thead>
              <tbody>
                ${res.biblio.map(b => `
                  <tr style="${b.winner ? 'background:#eff6ff;' : ''}">
                    <td><strong>${esc(kLabel(b.idx))}</strong></td>
                    <td style="text-align:right;">${fmtInt(b.works)}</td>
                    <td style="text-align:right; font-weight:700;">${fmtInt(b.cites)}</td>
                    <td style="text-align:right;">${b.hIndex}</td>
                    <td style="text-align:right;">${b.titoli != null ? b.titoli : '—'}</td>
                    <td style="text-align:right;">${b.orale != null ? b.orale : '—'}</td>
                    <td style="text-align:right; font-weight:800;">${b.tot != null ? b.tot.toFixed(1) : '—'}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:9px; padding:10px;">
            <div style="font-size:11.5px; font-weight:700; color:#334155; margin-bottom:6px;">Confronto visivo (Citazioni scalate vs Titoli &amp; Orale)</div>
            <canvas id="uni-audit-chart" height="170"></canvas>
          </div>
        </div>

        ${res.photoFlags.length ? `
          <h4 style="margin:10px 0 6px; font-size:14px;">3. Check Testo Bando ("Bando Fotografia" &amp; Criteri)</h4>
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(240px, 1fr)); gap:8px; margin-bottom:14px;">
            ${res.photoFlags.map(f => {
              const st = f.sev === 'high' ? 'background:#fef2f2;border-color:#fecaca;color:#991b1b;' : (f.sev === 'med' ? 'background:#fffbeb;border-color:#fde68a;color:#92400e;' : 'background:#f8fafc;border-color:#e2e8f0;color:#334155;');
              return `<div style="padding:9px 11px; border:1px solid; border-radius:8px; font-size:12px; ${st}"><strong>${esc(f.title)}</strong><div style="margin-top:3px; opacity:0.9;">${esc(f.detail)}</div></div>`;
            }).join('')}
          </div>
        ` : ''}

        <h4 style="margin:10px 0 6px; font-size:14px;">4. Bozza Istanza Accesso agli Atti (L. 241/90 &amp; FOIA) — PEC IndicePA</h4>
        <textarea id="au-foia-box" rows="6" readonly style="width:100%; padding:9px 11px; border:1px solid #cbd5e1; border-radius:8px; font-family:ui-monospace,Consolas,monospace; font-size:11.5px; background:#f8fafc;">${esc(foiaText)}</textarea>
      </div>
    `;

    // Render Chart.js comparison if available
    const canvas = document.getElementById('uni-audit-chart');
    if (canvas && window.Chart && res.biblio.length) {
      if (state.chartInst) { try { state.chartInst.destroy(); } catch (_) {} }
      const maxCites = Math.max(1, ...res.biblio.map(b => b.cites));
      const maxScore = Math.max(30, ...res.biblio.map(b => Math.max(b.titoli || 0, b.orale || 0)));
      state.chartInst = new window.Chart(canvas.getContext('2d'), {
        type: 'bar',
        data: {
          labels: res.biblio.map(b => kLabel(b.idx).slice(0, 22)),
          datasets: [
            { label: 'Citazioni OpenAlex (scalate)', data: res.biblio.map(b => Math.round((b.cites / maxCites) * maxScore * 10) / 10), backgroundColor: '#1d4ed8' },
            { label: 'Punteggio Titoli', data: res.biblio.map(b => b.titoli || 0), backgroundColor: '#059669' },
            { label: 'Punteggio Orale', data: res.biblio.map(b => b.orale || 0), backgroundColor: '#d97706' },
          ],
        },
        options: { responsive: true, plugins: { legend: { position: 'bottom', labels: { font: { size: 10 } } } }, scales: { y: { beginAtZero: true } } },
      });
    }

    box.querySelector('#au-copy-foia').onclick = () => {
      const ta = box.querySelector('#au-foia-box');
      if (ta) { navigator.clipboard && navigator.clipboard.writeText(ta.value); box.querySelector('#au-copy-foia').textContent = '✓ Bozza copiata!'; }
    };

    box.querySelector('#au-add-report').onclick = () => {
      if (!window.OSS_REPORTS_API) return;
      if (!window.OSS_REPORTS_API.getActive()) {
        window.OSS_REPORTS_API.create(
          `Audit Concorso Universitario — ${au.ateneo || 'Ateneo'}${au.anonymize ? ' (Anonimizzato)' : ''}`,
          `${au.codiceBando || 'Procedura concorsuale'} · Verifica OpenAlex & Verbale`,
          `Scheda analitica elaborata in locale (client-side) incrociando i punteggi del verbale con i dati bibliometrici e di co-authorship pubblici di OpenAlex. ${res.alerts.join(' ')}`
        );
      }
      window.OSS_REPORTS_API.addBlock(null, {
        title: `Co-Authorship Commissari × Candidati (${au.anonymize ? 'Anonimizzato' : 'Verifica Locale'})`,
        badge: 'OpenAlex Live · Fatti Descrittivi',
        headers: ['Commissario', 'Candidato', 'Paper Co-firmati', 'Stessa Istituzione'],
        rows: res.matrix.map(m => [cLabel(m.commIdx), kLabel(m.candIdx), String(m.count), m.sameInst ? 'SÌ' : 'No']),
        note: res.alerts.join(' ') || 'Matrice generata da profili OpenAlex confermati manualmente (verifica anti-omonimia).',
        source: `OpenAlex API · ${au.bandoUrl || 'Bando pubblico MUR/Ateneo'}`,
      });
      window.OSS_REPORTS_API.addBlock(null, {
        title: 'Confronto Bibliometria OpenAlex vs Punteggi Verbale',
        badge: 'Titoli vs Orale',
        headers: ['Candidato', 'Paper', 'Citazioni', 'h-index', 'Titoli', 'Orale', 'Totale'],
        rows: res.biblio.map(b => [kLabel(b.idx), fmtInt(b.works), fmtInt(b.cites), String(b.hIndex), b.titoli != null ? String(b.titoli) : '—', b.orale != null ? String(b.orale) : '—', b.tot != null ? b.tot.toFixed(1) : '—']),
        source: 'OpenAlex API · Verbale pubblico di concorso',
      });
      window.OSS_REPORTS_API.open();
    };
  }

  window.UNIVERSITA_UI = {
    render,
    open(subtab, query) {
      if (subtab) state.subtab = subtab;
      if (query) {
        if (subtab === 'tar') state.tarQ = query;
        else state.bandiQ = query;
      }
      if (window.OSS_SHELL && window.OSS_SHELL.navigateTo) {
        window.OSS_SHELL.navigateTo({ tab: 'universita' });
      }
      render();
    },
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(render, 300));
  else setTimeout(render, 300);
})();
