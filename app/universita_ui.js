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
    chSet: [],       // multi-select channels (empty = all)
    procFilter: 'all',
    ateneoSel: '',   // exact Ateneo filter
    scadFilter: 'all', // all | 7d | 30d | gt30d
    minPosti: 0,
    onlyCup: false,
    filtersOpen: false,
    bandiQ: '',
    ateneoQ: '',
    tarCat: 'all',
    tarEsito: 'all',
    tarCourt: '',
    tarFiltersOpen: false,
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

  const FILTER_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>';
  const SEARCH_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px; opacity:0.6;"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>';

  function ensureUniStylesAndDrawer() {
    if (!document.getElementById('uni-ui-extra-css')) {
      const stEl = document.createElement('style');
      stEl.id = 'uni-ui-extra-css';
      stEl.textContent = `
        .uni-row-click { cursor: pointer; transition: background 0.12s ease; }
        .uni-row-click:hover { background: #f1f5f9 !important; }
        .uni-filter-panel { background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 10px; padding: 12px 14px; margin-bottom: 12px; }
        .uni-chip { display: inline-flex; align-items: center; gap: 5px; padding: 3px 9px; border-radius: 999px; font-size: 11.5px; font-weight: 600; background: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; }
        .uni-chip button { border: none; background: none; color: #1d4ed8; cursor: pointer; font-weight: 800; padding: 0 2px; line-height: 1; font-size: 13px; }
        #uni-detail-bd { position: fixed; inset: 0; background: rgba(15,23,42,0.48); z-index: 9950; display: none; justify-content: flex-end; backdrop-filter: blur(2px); }
        #uni-detail-bd.open { display: flex; }
        #uni-detail-panel { width: min(680px, 96vw); height: 100%; background: #ffffff; box-shadow: -10px 0 35px rgba(15,23,42,0.22); display: flex; flex-direction: column; overflow: hidden; }
        #uni-detail-head { padding: 16px 20px; border-bottom: 1px solid #e2e8f0; display: flex; gap: 12px; align-items: flex-start; background: #f8fafc; }
        #uni-detail-body { padding: 18px 20px; overflow-y: auto; flex: 1; display: flex; flex-direction: column; gap: 14px; }
        .uni-d-sec { border: 1px solid #e2e8f0; border-radius: 9px; padding: 12px 14px; background: #ffffff; }
        .uni-d-lbl { font-size: 10.5px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; margin-bottom: 6px; }
      `;
      document.head.appendChild(stEl);
    }
    let bd = document.getElementById('uni-detail-bd');
    if (!bd) {
      bd = document.createElement('div');
      bd.id = 'uni-detail-bd';
      bd.innerHTML = `<div id="uni-detail-panel" role="dialog" aria-modal="true"><div id="uni-detail-head"></div><div id="uni-detail-body"></div></div>`;
      bd.addEventListener('click', (e) => { if (e.target === bd) closeUniDrawer(); });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && bd.classList.contains('open')) closeUniDrawer(); });
      document.body.appendChild(bd);
    }
    return bd;
  }

  function closeUniDrawer() {
    const bd = document.getElementById('uni-detail-bd');
    if (bd) bd.classList.remove('open');
  }

  function findAteneoProfile(D, name) {
    if (!D || !D.atenei || !name) return null;
    const n = norm(name);
    return D.atenei.find(a => norm(a.ateneo) === n)
      || D.atenei.find(a => n.includes(norm(a.ateneo)) || norm(a.ateneo).includes(n))
      || null;
  }

  function daysUntilScad(scadStr, refStr) {
    if (!scadStr || !/^\d{4}-\d{2}-\d{2}/.test(scadStr)) return null;
    const d = new Date(scadStr.slice(0, 10) + 'T23:59:59');
    const ref = refStr && /^\d{4}-\d{2}-\d{2}/.test(refStr) ? new Date(refStr.slice(0, 10) + 'T00:00:00') : new Date();
    if (isNaN(d.getTime()) || isNaN(ref.getTime())) return null;
    return Math.ceil((d.getTime() - ref.getTime()) / 86400000);
  }

  function openBandoDrawer(b, D) {
    const bd = ensureUniStylesAndDrawer();
    const head = bd.querySelector('#uni-detail-head');
    const body = bd.querySelector('#uni-detail-body');
    const at = findAteneoProfile(D, b.ateneo);
    const refDate = (D.meta && D.meta.builtAt) ? D.meta.builtAt : '';
    const days = daysUntilScad(b.scad, refDate);
    const daysBadge = days == null ? '' : (days < 0
      ? `<span style="padding:2px 7px; border-radius:999px; font-size:11px; font-weight:700; background:#f1f5f9; color:#475569;">Scaduto</span>`
      : (days <= 7
        ? `<span style="padding:2px 7px; border-radius:999px; font-size:11px; font-weight:700; background:#fee2e2; color:#b91c1c;">Scade tra ${days} gg</span>`
        : `<span style="padding:2px 7px; border-radius:999px; font-size:11px; font-weight:700; background:#ecfdf5; color:#047857;">Scade tra ${days} gg</span>`));

    head.innerHTML = `
      <div style="flex:1; min-width:0;">
        <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center; margin-bottom:6px;">
          <span style="padding:2px 8px; border-radius:999px; font-size:11px; font-weight:700; background:#eff6ff; color:#1d4ed8;">${esc(CH_LABELS[b.ch] || b.ch)}</span>
          ${b.proc === 'art24' ? `<span style="padding:2px 8px; border-radius:999px; font-size:11px; font-weight:700; background:#fef3c7; color:#92400e;">Art. 24 Valutativo Interni</span>` : ''}
          ${b.proc === 'art18' ? `<span style="padding:2px 8px; border-radius:999px; font-size:11px; font-weight:700; background:#ecfdf5; color:#065f46;">Art. 18 Aperto a Esterni</span>` : ''}
          ${daysBadge}
          <span style="font-size:11px; color:#64748b; font-family:monospace;">ID: ${esc(b.id || '—')}</span>
        </div>
        <h3 style="margin:0; font-size:17px; color:#0f172a; line-height:1.3;">${esc(b.ateneo)}</h3>
        <div style="font-size:12px; color:#475569; margin-top:3px;">Scadenza ufficiale: <strong>${esc(b.scad || '—')}</strong> · Posti a bando: <strong>${b.posti || 1}</strong></div>
      </div>
      <button type="button" class="btn btn-outline btn-sm" id="uni-dr-close" style="font-size:15px; line-height:1; padding:5px 10px;">✕</button>
    `;

    body.innerHTML = `
      <div class="uni-d-sec">
        <div class="uni-d-lbl">Titolo &amp; Oggetto Completo del Bando (Portale Ufficiale MUR)</div>
        <div style="font-size:13.5px; font-weight:600; color:#0f172a; line-height:1.5;">${esc(b.titolo)}</div>
        <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:10px; font-size:12px;">
          ${b.ssd ? `<div style="padding:5px 9px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:7px;"><strong>SSD / GSD:</strong> ${esc(b.ssd)}</div>` : ''}
          ${b.cup ? `<div style="padding:5px 9px; background:#eff6ff; border:1px solid #bfdbfe; border-radius:7px; color:#0369a1;"><strong>CUP PNRR/UE:</strong> <code>${esc(b.cup)}</code></div>` : ''}
        </div>
      </div>

      ${at ? `
        <div class="uni-d-sec" style="background:#f8fafc;">
          <div class="uni-d-lbl">Profilo Storico Incrociato dell'Ateneo — ${esc(at.ateneo)}</div>
          <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; margin-bottom:8px;">
            <div style="background:#fff; border:1px solid #e2e8f0; border-radius:8px; padding:8px 10px;">
              <div style="font-size:10.5px; color:#64748b; font-weight:700;">CHIAMATE PROF. MUR</div>
              <div style="font-size:16px; font-weight:800; color:#0f172a;">${fmtInt(at.histProfTot)}</div>
              <div style="font-size:11px; color:#475569;">Art.18: ${fmtInt(at.art18)} · Art.24: ${fmtInt(at.art24)}${at.pctArt24 != null ? ` (${at.pctArt24}%)` : ''}</div>
            </div>
            <div style="background:#fff; border:1px solid #e2e8f0; border-radius:8px; padding:8px 10px;">
              <div style="font-size:10.5px; color:#64748b; font-weight:700;">RICORSI TAR CONCORSI</div>
              <div style="font-size:16px; font-weight:800; color:${at.tarAcc ? '#b91c1c' : '#0f172a'};">${fmtInt(at.tarTot)}</div>
              <div style="font-size:11px; color:#475569;">${at.tarAcc ? `${at.tarAcc} accolti/annullati` : '0 annullati 2025–26'}</div>
            </div>
            <div style="background:#fff; border:1px solid #e2e8f0; border-radius:8px; padding:8px 10px;">
              <div style="font-size:10.5px; color:#64748b; font-weight:700;">APPALTI ANAC 10 ANNI</div>
              <div style="font-size:16px; font-weight:800; color:#0f766e;">${at.anacEur ? fmtEur(at.anacEur) : '—'}</div>
              <div style="font-size:11px; color:#475569;">${at.siopeU25 ? 'SIOPE 25: ' + fmtEur(at.siopeU25) : 'Bandi aperti: ' + fmtInt(at.openTot)}</div>
            </div>
          </div>
          <div style="font-size:11.5px; color:#475569; display:flex; flex-wrap:wrap; gap:10px;">
            ${at.cf ? `<span><strong>CF Ateneo:</strong> <code>${esc(at.cf)}</code></span>` : ''}
            ${at.pec ? `<span><strong>PEC FOIA:</strong> <code>${esc(at.pec)}</code></span>` : ''}
          </div>
        </div>
      ` : ''}

      <div class="uni-d-sec">
        <div class="uni-d-lbl">Azioni Investigative (1 clic)</div>
        <div style="display:flex; flex-wrap:wrap; gap:8px;">
          ${b.url ? `<a href="${esc(b.url)}" target="_blank" rel="noopener" class="btn btn-primary btn-sm" style="text-decoration:none;">Apri Bando Ufficiale MUR ↗</a>` : ''}
          <button type="button" class="btn btn-outline btn-sm" id="uni-dr-audit">Avvia Audit OpenAlex / Verbale →</button>
          <button type="button" class="btn btn-outline btn-sm" id="uni-dr-ai">Analizza con AI ✦</button>
          ${b.cup ? `<button type="button" class="btn btn-outline btn-sm" id="uni-dr-cup">Cerca CUP nei 6M CIG →</button>` : ''}
          <button type="button" class="btn btn-outline btn-sm" id="uni-dr-alert">Segui Ateneo negli Alert</button>
          <button type="button" class="btn btn-outline btn-sm" id="uni-dr-rep">+ Aggiungi al Report</button>
        </div>
      </div>
    `;

    head.querySelector('#uni-dr-close').onclick = closeUniDrawer;
    body.querySelector('#uni-dr-audit').onclick = () => {
      state.audit.ateneo = (at && at.ateneo) || b.ateneo || '';
      state.audit.pec = (at && at.pec) || '';
      state.audit.codiceBando = b.id || '';
      state.audit.ruolo = CH_LABELS[b.ch] || b.ch || 'Concorso Universitario';
      state.audit.bandoUrl = b.url || '';
      state.audit.bandoText = `${b.titolo || ''}${b.ssd ? '\nSSD: ' + b.ssd : ''}${b.cup ? '\nCUP: ' + b.cup : ''}`;
      state.subtab = 'audit';
      closeUniDrawer();
      render();
    };
    body.querySelector('#uni-dr-ai').onclick = () => {
      closeUniDrawer();
      const prompt = `Analizza questo bando universitario MUR: "${b.titolo}" presso ${b.ateneo} (Canale: ${CH_LABELS[b.ch] || b.ch}, Procedura: ${b.proc || 'standard'}, SSD: ${b.ssd || 'n.d.'}, Posti: ${b.posti}, Scadenza: ${b.scad}${b.cup ? ', CUP: ' + b.cup : ''}). Incrocia con lo storico dell'ateneo, le sentenze TAR concorsi e i dati ANAC/SIOPE.`;
      if (window.OSS_AGENT && window.OSS_AGENT.ask) window.OSS_AGENT.ask(prompt);
      else if (window.OSS_AGENT && window.OSS_AGENT.open) window.OSS_AGENT.open(prompt);
    };
    const cupBtn = body.querySelector('#uni-dr-cup');
    if (cupBtn) cupBtn.onclick = () => {
      closeUniDrawer();
      if (window.CIG_SEARCH_UI && window.CIG_SEARCH_UI.search) window.CIG_SEARCH_UI.search(b.cup);
      else if (window.ALEPH_SEARCH && window.ALEPH_SEARCH.open) window.ALEPH_SEARCH.open(b.cup);
    };
    const alBtn = body.querySelector('#uni-dr-alert');
    if (alBtn) alBtn.onclick = () => {
      if (window.OSS_ALERTS && window.OSS_ALERTS.addWatch) {
        window.OSS_ALERTS.addWatch(b.ateneo);
        alBtn.textContent = '✓ Aggiunto agli Alert';
      } else if (window.OSS_ALERTS && window.OSS_ALERTS.open) {
        closeUniDrawer();
        window.OSS_ALERTS.open();
      }
    };
    const repBtn = body.querySelector('#uni-dr-rep');
    if (repBtn && window.OSS_REPORTS_API) {
      repBtn.onclick = () => {
        if (window.OSS_REPORTS_API.list && !window.OSS_REPORTS_API.list().length && window.OSS_REPORTS_API.create) {
          window.OSS_REPORTS_API.create(`Monitoraggio Concorsi — ${b.ateneo}`, 'Estratto bandi ufficiali MUR e profilo storico Ateneo (GDPR 0-PF).');
        }
        if (window.OSS_REPORTS_API.addSection) {
          window.OSS_REPORTS_API.addSection({
            title: `Bando MUR: ${b.ateneo} (${CH_LABELS[b.ch] || b.ch})`,
            badge: 'BANDI MUR',
            source: 'Portale Ufficiale bandi.mur.gov.it',
            headers: ['Campo', 'Valore'],
            rows: [
              ['Ateneo', b.ateneo],
              ['Canale / Procedura', `${CH_LABELS[b.ch] || b.ch}${b.proc ? ' (' + b.proc.toUpperCase() + ')' : ''}`],
              ['Titolo', b.titolo],
              ['SSD / GSD', b.ssd || '—'],
              ['Posti / Scadenza', `${b.posti || 1} posti · Scad. ${b.scad || '—'}`],
              ['CUP PNRR/UE', b.cup || '—'],
              ['PEC Ateneo (FOIA)', (at && at.pec) || '—'],
              ['Link Ufficiale MUR', b.url || '—'],
            ],
          });
          repBtn.textContent = '✓ Aggiunto al Report';
        }
      };
    }
    bd.classList.add('open');
  }

  function openAteneoDrawer(a, D) {
    const bd = ensureUniStylesAndDrawer();
    const head = bd.querySelector('#uni-detail-head');
    const body = bd.querySelector('#uni-detail-body');
    const aNorm = norm(a.ateneo);
    const openList = (D.openBandi || []).filter(b => norm(b.ateneo) === aNorm || norm(b.ateneo).includes(aNorm));
    const tarList = (D.tarRulings || []).filter(r => r.ateneo && (norm(r.ateneo) === aNorm || norm(r.ateneo).includes(aNorm)));

    head.innerHTML = `
      <div style="flex:1; min-width:0;">
        <div style="font-size:11px; font-weight:700; color:#1d4ed8; text-transform:uppercase; margin-bottom:4px;">Scheda Istituzionale Ateneo (GDPR 0-PF)</div>
        <h3 style="margin:0; font-size:18px; color:#0f172a;">${esc(a.ateneo)}</h3>
        <div style="font-size:12px; color:#475569; margin-top:4px;">
          ${a.cf ? `CF: <code>${esc(a.cf)}</code> · ` : ''}${a.pec ? `PEC: <code>${esc(a.pec)}</code>` : ''}
        </div>
      </div>
      <button type="button" class="btn btn-outline btn-sm" id="uni-dr-close" style="font-size:15px; line-height:1; padding:5px 10px;">✕</button>
    `;

    body.innerHTML = `
      <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:8px;">
        <div class="uni-d-sec" style="padding:10px 12px;">
          <div class="uni-d-lbl">STORICO PROF. MUR</div>
          <div style="font-size:19px; font-weight:800; color:#0f172a;">${fmtInt(a.histProfTot)}</div>
          <div style="font-size:11px; color:#475569;">Art.18: ${fmtInt(a.art18)} · Art.24: ${fmtInt(a.art24)}${a.pctArt24 != null ? ` (${a.pctArt24}%)` : ''}</div>
        </div>
        <div class="uni-d-sec" style="padding:10px 12px;">
          <div class="uni-d-lbl">TAR CONCORSI (25–26)</div>
          <div style="font-size:19px; font-weight:800; color:${a.tarAcc ? '#b91c1c' : '#0f172a'};">${fmtInt(a.tarTot)}</div>
          <div style="font-size:11px; color:#475569;">${a.tarAcc ? `${a.tarAcc} accolti/annullati` : '0 annullati'}</div>
        </div>
        <div class="uni-d-sec" style="padding:10px 12px;">
          <div class="uni-d-lbl">APPALTI ANAC / SIOPE</div>
          <div style="font-size:17px; font-weight:800; color:#0f766e;">${a.anacEur ? fmtEur(a.anacEur) : '—'}</div>
          <div style="font-size:11px; color:#475569;">${a.siopeU25 ? 'SIOPE 25: ' + fmtEur(a.siopeU25) : 'Bandi aperti: ' + fmtInt(a.openTot)}</div>
        </div>
      </div>

      <div class="uni-d-sec">
        <div class="uni-d-lbl">Bandi Aperti Oggi presso ${esc(a.ateneo)} (${openList.length})</div>
        ${openList.length ? `
          <div style="display:flex; flex-direction:column; gap:6px; max-height:220px; overflow-y:auto;">
            ${openList.slice(0, 20).map((b, bi) => `
              <div class="uni-row-click uni-dr-open-bando" data-bi="${bi}" style="padding:7px 10px; border:1px solid #e2e8f0; border-radius:7px; font-size:12px;">
                <div style="display:flex; justify-content:space-between; gap:8px;">
                  <strong style="color:#0f172a;">${esc(CH_LABELS[b.ch] || b.ch)}</strong>
                  <span style="color:#64748b; white-space:nowrap;">Scad. ${esc(b.scad || '—')} · ${b.posti} p.</span>
                </div>
                <div style="color:#334155; margin-top:2px;">${esc((b.titolo || '').slice(0, 140))}${(b.titolo || '').length > 140 ? '…' : ''}</div>
              </div>
            `).join('')}
          </div>
        ` : `<div style="font-size:12px; color:#64748b;">Nessun bando aperto oggi su bandi.mur.gov.it per questo ateneo.</div>`}
      </div>

      <div class="uni-d-sec" style="display:flex; flex-wrap:wrap; gap:8px;">
        ${openList.length ? `<button type="button" class="btn btn-primary btn-sm" id="uni-at-filter">Filtra i ${openList.length} bandi in tabella</button>` : ''}
        <button type="button" class="btn btn-outline btn-sm" id="uni-at-audit">Audit OpenAlex / FOIA PEC →</button>
        <button type="button" class="btn btn-outline btn-sm" id="uni-at-aleph">Incrocia in Vista Aleph</button>
        <button type="button" class="btn btn-outline btn-sm" id="uni-at-ai">Dossier AI sull'Ateneo ✦</button>
      </div>
    `;

    head.querySelector('#uni-dr-close').onclick = closeUniDrawer;
    body.querySelectorAll('.uni-dr-open-bando').forEach(el => {
      el.onclick = () => {
        const b = openList[Number(el.dataset.bi)];
        if (b) openBandoDrawer(b, D);
      };
    });
    const fltBtn = body.querySelector('#uni-at-filter');
    if (fltBtn) fltBtn.onclick = () => {
      state.ateneoSel = openList[0].ateneo;
      closeUniDrawer();
      render();
    };
    body.querySelector('#uni-at-audit').onclick = () => {
      state.audit.ateneo = a.ateneo;
      state.audit.pec = a.pec || '';
      state.subtab = 'audit';
      closeUniDrawer();
      render();
    };
    body.querySelector('#uni-at-aleph').onclick = () => {
      closeUniDrawer();
      if (window.ALEPH_SEARCH && window.ALEPH_SEARCH.open) window.ALEPH_SEARCH.open(a.cf || a.ateneo);
    };
    body.querySelector('#uni-at-ai').onclick = () => {
      closeUniDrawer();
      const prompt = `Prepara un profilo investigativo sintetico su ${a.ateneo}${a.cf ? ' (CF ' + a.cf + ')' : ''}: chiamate docenti MUR (${a.histProfTot} storiche), bandi aperti oggi (${openList.length}), sentenze TAR concorsi (${tarList.length}), appalti ANAC 10 anni e bilancio SIOPE.`;
      if (window.OSS_AGENT && window.OSS_AGENT.ask) window.OSS_AGENT.ask(prompt);
      else if (window.OSS_AGENT && window.OSS_AGENT.open) window.OSS_AGENT.open(prompt);
    };
    bd.classList.add('open');
  }

  function openTarDrawer(r, D) {
    const bd = ensureUniStylesAndDrawer();
    const head = bd.querySelector('#uni-detail-head');
    const body = bd.querySelector('#uni-detail-body');
    const esCol = r.esGrp === 'Accolto / Annullato' ? 'background:#fef2f2;color:#b91c1c;border:1px solid #fecaca;' : (r.esGrp === 'Respinto / Inamm.' ? 'background:#f1f5f9;color:#475569;border:1px solid #cbd5e1;' : 'background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe;');
    const at = r.ateneo ? findAteneoProfile(D, r.ateneo) : null;
    const gaSearchUrl = `https://www.giustizia-amministrativa.it/web/guest/dcsnprr`;

    head.innerHTML = `
      <div style="flex:1; min-width:0;">
        <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center; margin-bottom:6px;">
          <span style="padding:2px 8px; border-radius:999px; font-size:11px; font-weight:700; ${esCol}">${esc(r.esito || r.esGrp)}</span>
          <span style="padding:2px 8px; border-radius:999px; font-size:11px; font-weight:600; background:#f1f5f9; color:#334155;">${esc(r.cat)}</span>
          <span style="font-size:11.5px; color:#64748b;">Data: <strong>${esc(r.dt || r.yr)}</strong></span>
        </div>
        <h3 style="margin:0; font-size:17px; color:#0f172a;">${esc(r.court)} — ${esc(r.tipo || 'Provvedimento')} N. ${esc(r.num)}</h3>
        ${r.ateneo ? `<div style="font-size:12px; color:#1d4ed8; font-weight:600; margin-top:3px;">Ateneo rilevato: ${esc(r.ateneo)}</div>` : ''}
      </div>
      <button type="button" class="btn btn-outline btn-sm" id="uni-dr-close" style="font-size:15px; line-height:1; padding:5px 10px;">✕</button>
    `;

    body.innerHTML = `
      <div class="uni-d-sec">
        <div class="uni-d-lbl">Oggetto Integrale del Ricorso (OpenGA — Anonimizzato all'Origine)</div>
        <div style="font-size:13px; line-height:1.6; color:#1e293b; background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:11px 13px;">
          ${esc(r.obj || '—')}
        </div>
        <div style="font-size:11.5px; color:#64748b; margin-top:8px;">
          Per consultare il testo integrale della sentenza sul portale ufficiale Giustizia Amministrativa inserisci <strong>Sede: ${esc(r.court)}</strong>, <strong>Numero: ${esc(r.num)}</strong>, <strong>Anno: ${esc(r.yr)}</strong>.
        </div>
      </div>

      ${at ? `
        <div class="uni-d-sec" style="background:#f8fafc;">
          <div class="uni-d-lbl">Ateneo Collegato — ${esc(at.ateneo)}</div>
          <div style="font-size:12px; color:#334155;">
            Storico chiamate Prof.: <strong>${fmtInt(at.histProfTot)}</strong> · Bandi aperti oggi: <strong>${fmtInt(at.openTot)}</strong> · TAR Concorsi totali: <strong>${fmtInt(at.tarTot)}</strong> (${fmtInt(at.tarAcc)} accolti)
            ${at.pec ? ` · PEC: <code>${esc(at.pec)}</code>` : ''}
          </div>
        </div>
      ` : ''}

      <div class="uni-d-sec" style="display:flex; flex-wrap:wrap; gap:8px;">
        <a href="${gaSearchUrl}" target="_blank" rel="noopener" class="btn btn-primary btn-sm" style="text-decoration:none;">Apri Motore Sentenze GA ↗</a>
        <button type="button" class="btn btn-outline btn-sm" id="uni-tar-dr-ai">Spiega e contestualizza con AI ✦</button>
        <button type="button" class="btn btn-outline btn-sm" id="uni-tar-dr-rep">+ Aggiungi al Report</button>
      </div>
    `;

    head.querySelector('#uni-dr-close').onclick = closeUniDrawer;
    body.querySelector('#uni-tar-dr-ai').onclick = () => {
      closeUniDrawer();
      const prompt = `Contestualizza questa sentenza amministrativa sui concorsi universitari: ${r.court} N. ${r.num} del ${r.dt || r.yr} (${r.cat}, esito: ${r.esito || r.esGrp}${r.ateneo ? ', Ateneo: ' + r.ateneo : ''}). Oggetto: "${r.obj}". Spiega il rilievo giuridico e verifica altri precedenti simili nell'archivio.`;
      if (window.OSS_AGENT && window.OSS_AGENT.ask) window.OSS_AGENT.ask(prompt);
      else if (window.OSS_AGENT && window.OSS_AGENT.open) window.OSS_AGENT.open(prompt);
    };
    const repBtn = body.querySelector('#uni-tar-dr-rep');
    if (repBtn && window.OSS_REPORTS_API) {
      repBtn.onclick = () => {
        if (window.OSS_REPORTS_API.list && !window.OSS_REPORTS_API.list().length && window.OSS_REPORTS_API.create) {
          window.OSS_REPORTS_API.create('Dossier Giurisprudenza Concorsi Universitari (TAR & CdS)', 'Provvedimenti OpenGA 2017–2026 anonimizzati all\'origine.');
        }
        if (window.OSS_REPORTS_API.addSection) {
          window.OSS_REPORTS_API.addSection({
            title: `${r.court} N. ${r.num} (${r.dt || r.yr}) — ${r.cat}`,
            badge: r.esito || r.esGrp,
            source: 'Giustizia Amministrativa OpenGA (31/31 Corti)',
            headers: ['Campo', 'Valore'],
            rows: [
              ['Corte / Numero', `${r.court} — N. ${r.num}`],
              ['Data', r.dt || r.yr],
              ['Categoria', r.cat],
              ['Esito', r.esito || r.esGrp],
              ['Ateneo', r.ateneo || 'Non esplicitato nel titolo'],
              ['Oggetto', r.obj || '—'],
            ],
          });
          repBtn.textContent = '✓ Aggiunto al Report';
        }
      };
    }
    bd.classList.add('open');
  }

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
    ensureUniStylesAndDrawer();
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
              Monitoraggio pubblico su <strong>${fmtInt(m.openBandiTot)} bandi MUR aperti oggi</strong> (8 canali ufficiali), storico di <strong>${fmtInt(m.histProfTot)} chiamate docenti I/II fascia</strong>, <strong>${fmtInt(m.tarTot)} sentenze TAR &amp; Consiglio di Stato (2017–2026)</strong> sui concorsi accademici, più <strong>Audit Verbali &amp; Co-Authorship 100% client-side su OpenAlex</strong> (zero-server, anti-omonimia ORCID).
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
          <button type="button" class="btn ${state.subtab === 'inpa' ? 'btn-primary' : 'btn-outline'}" data-uni-st="inpa">2. Concorsi PA inPA (${fmtInt((window.INPA_CONCORSI_DATA && window.INPA_CONCORSI_DATA.meta && window.INPA_CONCORSI_DATA.meta.totalOpen) || 0)} aperti + ${fmtInt((window.INPA_CONCORSI_DATA && window.INPA_CONCORSI_DATA.meta && window.INPA_CONCORSI_DATA.meta.closedIndexed) || 0)} storici)</button>
          <button type="button" class="btn ${state.subtab === 'tar' ? 'btn-primary' : 'btn-outline'}" data-uni-st="tar">3. Sentenze TAR / CdS Concorsi (${fmtInt(m.tarTot)})</button>
          <button type="button" class="btn ${state.subtab === 'audit' ? 'btn-primary' : 'btn-outline'}" data-uni-st="audit">4. Audit Singolo Concorso (OpenAlex · Zero-Server)</button>
          ${window.ATENEI_USTAT_DATA ? `<button type="button" class="btn ${state.subtab === 'ustat' ? 'btn-primary' : 'btn-outline'}" data-uni-st="ustat">5. Finanze &amp; Precariato Atenei (MUR USTAT · ${fmtInt(window.ATENEI_USTAT_DATA.meta.ateneiCount)})</button>` : ''}
        </div>
      </div>

      <div id="uni-subtab-body"></div>
    `;

    root.querySelectorAll('[data-uni-st]').forEach(btn => {
      btn.onclick = () => { state.subtab = btn.dataset.uniSt; render(); };
    });

    const body = document.getElementById('uni-subtab-body');
    if (state.subtab === 'bandi') renderBandiTab(body, D);
    else if (state.subtab === 'inpa') renderInpaTab(body);
    else if (state.subtab === 'tar') renderTarTab(body, D);
    else if (state.subtab === 'ustat') renderUstatTab(body);
    else renderAuditTab(body, D);
  }

  function renderUstatTab(body) {
    const U = window.ATENEI_USTAT_DATA;
    if (!U || !U.atenei) {
      body.innerHTML = '<div class="card" style="padding:18px;">Dataset MUR USTAT Atenei non caricato.</div>';
      return;
    }
    const um = U.meta || {};
    if (state.ustatQ == null) state.ustatQ = '';
    if (!state.ustatSort) state.ustatSort = 'precariatoPct';
    if (!state.ustatReg) state.ustatReg = '';

    const regs = Array.from(new Set((U.atenei || []).map(x => x.reg).filter(Boolean))).sort();
    const q = state.ustatQ.trim().toLowerCase();
    const rows = (U.atenei || []).filter(r => {
      if (state.ustatReg && r.reg !== state.ustatReg) return false;
      if (q && !`${r.nome} ${r.reg || ''}`.toLowerCase().includes(q)) return false;
      return true;
    }).slice().sort((a, b) => {
      const k = state.ustatSort;
      return (Number(b[k]) || 0) - (Number(a[k]) || 0);
    });

    body.innerHTML = `
      <div class="card" style="padding:14px; margin-bottom:12px;">
        <div style="font-size:12.5px; color:#334155; margin-bottom:10px;">
          <strong>MUR USTAT Open Data (2023–2024 · GDPR 0-PF):</strong> confronta <strong>${fmtInt(um.ateneiCount)} Atenei italiani</strong> su <strong>entrate da contribuzione studentesca 2024 (${fmtEur(um.totalGettito24Eur)})</strong>, <strong>docenti di ruolo (${fmtInt(um.totalDocentiRuolo)})</strong> e <strong>docenti precari a contratto (${fmtInt(um.totalDocentiContratto)})</strong> — indice nazionale di precariato didattico: <strong style="color:#b91c1c;">${um.pctPrecariatoNazionale}%</strong>.
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(190px,1fr)); gap:10px; margin-bottom:12px;">
          <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:9px;padding:10px 12px;"><div style="font-size:10.5px;color:#64748b;font-weight:700;">TASSE STUDENTI (2024)</div><div style="font-size:20px;font-weight:800;color:#1d4ed8;">${fmtEur(um.totalGettito24Eur)}</div><div style="font-size:11px;color:#475569;">${fmtInt(um.ateneiCount)} atenei censiti</div></div>
          <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:9px;padding:10px 12px;"><div style="font-size:10.5px;color:#64748b;font-weight:700;">DOCENTI DI RUOLO (2024)</div><div style="font-size:20px;font-weight:800;color:#0f766e;">${fmtInt(um.totalDocentiRuolo)}</div><div style="font-size:11px;color:#475569;">PO + PA + Ricercatori</div></div>
          <div style="background:#fef2f2;border:1px solid #fecaca;border-radius:9px;padding:10px 12px;"><div style="font-size:10.5px;color:#991b1b;font-weight:700;">DOCENTI A CONTRATTO</div><div style="font-size:20px;font-weight:800;color:#b91c1c;">${fmtInt(um.totalDocentiContratto)}</div><div style="font-size:11px;color:#991b1b;">A.A. 2023/24 · Precariato ${um.pctPrecariatoNazionale}%</div></div>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
          <input type="text" id="ustat-q" value="${esc(state.ustatQ)}" placeholder="Cerca Ateneo o Regione..." style="flex:1; min-width:220px; padding:7px 10px; border:1px solid #cbd5e1; border-radius:8px; font-size:12.5px;" />
          <select id="ustat-reg" style="padding:7px 9px; border:1px solid #cbd5e1; border-radius:8px; font-size:12.5px;">
            <option value="">Tutte le Regioni</option>
            ${regs.map(rg => `<option value="${esc(rg)}" ${state.ustatReg === rg ? 'selected' : ''}>${esc(rg)}</option>`).join('')}
          </select>
          <select id="ustat-sort" style="padding:7px 9px; border:1px solid #cbd5e1; border-radius:8px; font-size:12.5px;">
            <option value="precariatoPct" ${state.ustatSort === 'precariatoPct' ? 'selected' : ''}>Ordina: % Precariato Docenti ↓</option>
            <option value="gettito24" ${state.ustatSort === 'gettito24' ? 'selected' : ''}>Ordina: Tasse Studenti 2024 (€) ↓</option>
            <option value="gettitoPerDoc" ${state.ustatSort === 'gettitoPerDoc' ? 'selected' : ''}>Ordina: Tasse / Docente di Ruolo ↓</option>
            <option value="contrTot" ${state.ustatSort === 'contrTot' ? 'selected' : ''}>Ordina: N° Docenti a Contratto ↓</option>
            <option value="ruoloTot" ${state.ustatSort === 'ruoloTot' ? 'selected' : ''}>Ordina: N° Docenti di Ruolo ↓</option>
          </select>
        </div>
      </div>
      <div class="card" style="padding:0; overflow:hidden;">
        <div style="overflow-x:auto;">
          <table class="data-table" style="width:100%; font-size:12.5px;">
            <thead><tr><th>Ateneo &amp; Regione</th><th style="text-align:right;">Tasse Studenti 2024 (Δ 23)</th><th style="text-align:right;">Tasse / Docente</th><th style="text-align:right;">Docenti Ruolo (PO/PA/Ric)</th><th style="text-align:right;">A Contratto</th><th style="text-align:right;">% Precariato</th></tr></thead>
            <tbody>
              ${rows.map(r => `<tr>
                <td><strong>${esc(r.nome)}</strong><div style="font-size:11px; color:#64748b;">${esc(r.reg || '—')}</div></td>
                <td style="text-align:right; font-weight:700; color:#1d4ed8; white-space:nowrap;">${fmtEur(r.gettito24)}${r.deltaGettitoPct != null ? `<div style="font-size:10.5px; color:${r.deltaGettitoPct >= 0 ? '#047857' : '#b91c1c'};">${r.deltaGettitoPct >= 0 ? '+' : ''}${r.deltaGettitoPct}% vs 23</div>` : ''}</td>
                <td style="text-align:right; font-weight:600; color:#334155;">${r.gettitoPerDoc ? fmtEur(r.gettitoPerDoc) : '—'}</td>
                <td style="text-align:right;"><strong>${fmtInt(r.ruoloTot)}</strong><div style="font-size:10.5px; color:#64748b;">${fmtInt(r.po)} / ${fmtInt(r.pa)} / ${fmtInt(r.ric)}</div></td>
                <td style="text-align:right; font-weight:700;">${fmtInt(r.contrTot)}</td>
                <td style="text-align:right; font-weight:800; color:${r.precariatoPct >= 45 ? '#b91c1c' : (r.precariatoPct >= 30 ? '#b45309' : '#0f766e')};">${r.precariatoPct != null ? r.precariatoPct + '%' : '—'}</td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    const uq = body.querySelector('#ustat-q');
    if (uq) {
      let tm = null;
      uq.oninput = () => { clearTimeout(tm); state.ustatQ = uq.value; tm = setTimeout(() => renderUstatTab(body), 160); };
    }
    const ur = body.querySelector('#ustat-reg');
    if (ur) ur.onchange = () => { state.ustatReg = ur.value; renderUstatTab(body); };
    const us = body.querySelector('#ustat-sort');
    if (us) us.onchange = () => { state.ustatSort = us.value; renderUstatTab(body); };
  }

  function renderInpaTab(body) {
    const INPA = window.INPA_CONCORSI_DATA;
    if (!INPA || !INPA.meta) {
      body.innerHTML = '<div class="card" style="padding:18px;">Dataset Concorsi PA inPA non caricato.</div>';
      return;
    }
    const m = INPA.meta;
    if (!state.inpaQ) state.inpaQ = '';
    if (!state.inpaReg) state.inpaReg = '';
    if (!state.inpaCat) state.inpaCat = '';
    if (!state.inpaStatus) state.inpaStatus = 'ALL';
    const totIndexed = (m.totalOpen || 0) + (m.closedIndexed || 0);
    const q = state.inpaQ.trim().toLowerCase();
    const list = (INPA.items || []).filter(r => {
      if (state.inpaReg && r.reg !== state.inpaReg) return false;
      if (state.inpaCat && r.paCat !== state.inpaCat) return false;
      if (q && !`${r.cod} ${r.ente} ${r.tit} ${r.fig} ${r.sedi} ${r.reg} ${r.proc}`.toLowerCase().includes(q)) return false;
      return true;
    });
    body.innerHTML = `
      <div class="card" style="margin-bottom:12px; border-left:4px solid #0f766e; background:#f0fdfa; font-size:12.5px; color:#334155;">
        <strong>Concorsi Pubblici PA Nazionali — Portale Ufficiale inPA (Dipartimento Funzione Pubblica):</strong>
        <strong>${fmtInt(m.totalOpen)} bandi aperti oggi</strong> per <strong>${fmtInt(m.totalPosti)} posti</strong> su <strong>${fmtInt(m.uniqueEnti)} enti pubblici</strong> + <strong>${fmtInt(m.closedIndexed || 0)} concorsi storici chiusi</strong> (su ${fmtInt(m.totalClosedOfficial || 0)} in archivio ufficiale inPA · totale <strong>${fmtInt(totIndexed)} bandi ricercabili</strong> · 0 dati personali).
      </div>
      <div class="card" style="padding:12px; margin-bottom:10px; display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
        <input type="text" id="inpa-q" class="search-input" value="${esc(state.inpaQ)}" placeholder="Cerca profilo (es. infermiere, psicologo, istruttore, dirigente), Comune, ASL..." style="flex:1; min-width:220px;" />
        <select id="inpa-status" style="padding:6px 8px;border:1px solid #cbd5e1;border-radius:7px;font-size:12px;">
          <option value="ALL" ${state.inpaStatus === 'ALL' ? 'selected' : ''}>Aperti + Storici (${fmtInt(totIndexed)})</option>
          <option value="OPEN" ${state.inpaStatus === 'OPEN' ? 'selected' : ''}>Solo Aperti (${fmtInt(m.totalOpen)})</option>
          <option value="CLOSED" ${state.inpaStatus === 'CLOSED' ? 'selected' : ''}>Solo Chiusi Storici (${fmtInt(m.closedIndexed || 0)})</option>
        </select>
        <select id="inpa-reg" style="padding:6px 8px;border:1px solid #cbd5e1;border-radius:7px;font-size:12px;">
          <option value="">Tutte le Regioni</option>
          ${(INPA.byRegion || []).map(x => `<option value="${esc(x.reg)}" ${state.inpaReg === x.reg ? 'selected' : ''}>${esc(x.reg)} (${x.cnt})</option>`).join('')}
        </select>
        <select id="inpa-cat" style="padding:6px 8px;border:1px solid #cbd5e1;border-radius:7px;font-size:12px;">
          <option value="">Tutte le PA</option>
          ${(INPA.byPaCat || []).map(x => `<option value="${esc(x.cat)}" ${state.inpaCat === x.cat ? 'selected' : ''}>${esc(x.cat)} (${x.cnt})</option>`).join('')}
        </select>
        <button type="button" class="btn btn-primary btn-sm" id="inpa-full-btn">Cerca in tutti i ${fmtInt(totIndexed)} bandi →</button>
      </div>
      <div id="inpa-full-res"></div>
      <div class="card" style="padding:0; overflow:hidden;">
        <div style="overflow-x:auto;">
          <table class="data-table" style="width:100%; font-size:12px;">
            <thead><tr><th>Scadenza</th><th>Ente PA &amp; Regione</th><th>Profilo &amp; Titolo Bando</th><th style="text-align:right;">Posti</th><th>Portale</th></tr></thead>
            <tbody>
              ${list.slice(0, 80).map(r => `
                <tr>
                  <td style="white-space:nowrap;"><strong>${esc(r.scad || '—')}</strong><div style="font-size:10px;color:#64748b;">Pub. ${esc(r.pub || '—')}</div></td>
                  <td style="max-width:220px;"><strong>${esc(r.ente)}</strong><div style="font-size:10.5px;color:#64748b;">${esc(r.reg)} · ${esc(r.paCat)}</div></td>
                  <td style="max-width:420px;font-size:11.5px;">${esc(r.tit)}${r.fig ? `<div style="font-size:10.5px;color:#0f766e;">${esc(r.fig)}</div>` : ''}</td>
                  <td style="text-align:right;font-weight:800;color:#1d4ed8;">${fmtInt(r.posti || 1)}</td>
                  <td style="white-space:nowrap;"><a href="${esc(r.url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="font-size:10.5px;padding:2px 7px;">inPA ↗</a></td>
                </tr>
              `).join('') || '<tr><td colspan="5" style="text-align:center;padding:20px;color:#64748b;">Nessun bando nei primi 350 aperti — usa "Cerca in tutti i bandi →" per interrogare l\'archivio integrale (aperti + 15.000 chiusi).</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    `;
    const qi = body.querySelector('#inpa-q');
    if (qi) { let tm = null; qi.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { state.inpaQ = qi.value; renderInpaTab(body); const el = body.querySelector('#inpa-q'); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }, 180); }; }
    const ss = body.querySelector('#inpa-status');
    if (ss) ss.onchange = (e) => { state.inpaStatus = e.target.value; renderInpaTab(body); };
    const rs = body.querySelector('#inpa-reg');
    if (rs) rs.onchange = (e) => { state.inpaReg = e.target.value; renderInpaTab(body); };
    const cs = body.querySelector('#inpa-cat');
    if (cs) cs.onchange = (e) => { state.inpaCat = e.target.value; renderInpaTab(body); };
    const fb = body.querySelector('#inpa-full-btn');
    if (fb && window.FULL_ARCHIVES) {
      fb.onclick = async () => {
        const box = body.querySelector('#inpa-full-res');
        if (!box) return;
        box.innerHTML = '<div class="card" style="padding:10px;margin-bottom:10px;">Ricerca in tutti i 16.909 bandi inPA (aperti + storici chiusi)...</div>';
        const res = await window.FULL_ARCHIVES.searchInpaConcorsi(state.inpaQ || '', { reg: state.inpaReg, paCat: state.inpaCat, status: state.inpaStatus, limit: 80 });
        box.innerHTML = `<div class="card" style="padding:12px 14px;margin-bottom:10px;border-left:4px solid #0f766e;background:#f0fdfa;">
          <div style="font-weight:700;margin-bottom:6px;">Archivio Integrale inPA (${fmtInt(res.indexedTotal)} bandi · ${fmtInt(res.indexedOpen)} aperti + ${fmtInt(res.indexedClosed)} chiusi): <strong>${fmtInt(res.total)}</strong> trovati (${fmtInt(res.totalOpen)} aperti · ${fmtInt(res.totalClosed)} chiusi · <strong>${fmtInt(res.totalPosti)} posti</strong>)</div>
          <div style="max-height:260px;overflow-y:auto;font-size:11.5px;">${(res.rows || []).map(x => `<div style="padding:4px 0;border-top:1px solid #ccfbf1;"><span style="padding:1px 5px;border-radius:4px;font-size:9.5px;font-weight:700;${x.st === 'CLOSED' ? 'background:#e2e8f0;color:#475569;' : 'background:#dcfce7;color:#166534;'}">${x.st === 'CLOSED' ? 'CHIUSO' : 'APERTO'}</span> <strong>${esc(x.ente)}</strong> (${esc(x.reg)} · <strong>${x.posti || 1} posti</strong> · scad. ${esc(x.scad)}) — ${esc(x.tit)} <a href="${esc(x.url)}" target="_blank" rel="noopener">inPA ↗</a></div>`).join('') || 'Nessun bando trovato.'}</div>
        </div>`;
      };
    }
  }

  // =========================================================================
  // LEVEL 1: BANDI MUR APERTI + ATENEI AGGREGATI
  // =========================================================================
  function getActiveBandiFilterCount() {
    let n = 0;
    if (state.chSet && state.chSet.length) n += state.chSet.length;
    if (state.ateneoSel) n++;
    if (state.procFilter !== 'all') n++;
    if (state.scadFilter !== 'all') n++;
    if (Number(state.minPosti) > 0) n++;
    if (state.onlyCup) n++;
    return n;
  }

  function filterBandi(D) {
    const qB = norm(state.bandiQ);
    const refDate = (D.meta && D.meta.builtAt) ? D.meta.builtAt : '';
    const chActive = state.chSet && state.chSet.length ? new Set(state.chSet) : null;
    const minP = Number(state.minPosti) || 0;
    return (D.openBandi || []).filter(b => {
      if (chActive && !chActive.has(b.ch)) return false;
      if (state.ateneoSel && b.ateneo !== state.ateneoSel) return false;
      if (state.procFilter === 'art18' && b.proc !== 'art18') return false;
      if (state.procFilter === 'art24' && b.proc !== 'art24') return false;
      if (state.procFilter === 'other' && (b.proc === 'art18' || b.proc === 'art24')) return false;
      if (minP > 0 && (Number(b.posti) || 1) < minP) return false;
      if (state.onlyCup && !b.cup) return false;
      if (state.scadFilter !== 'all') {
        const d = daysUntilScad(b.scad, refDate);
        if (d == null) return false;
        if (state.scadFilter === '7d' && (d < 0 || d > 7)) return false;
        if (state.scadFilter === '30d' && (d < 0 || d > 30)) return false;
        if (state.scadFilter === 'gt30d' && d <= 30) return false;
      }
      if (qB && !norm(`${b.ateneo} ${b.titolo} ${b.ssd} ${b.cup} ${CH_LABELS[b.ch] || b.ch}`).includes(qB)) return false;
      return true;
    });
  }

  function renderBandiTab(body, D) {
    // Unique Atenei with counts for dropdown
    const atMap = new Map();
    for (const b of (D.openBandi || [])) {
      if (!b.ateneo) continue;
      atMap.set(b.ateneo, (atMap.get(b.ateneo) || 0) + 1);
    }
    const ateneiOpts = Array.from(atMap.entries()).sort((a, b) => a[0].localeCompare(b[0], 'it'));

    body.innerHTML = `
      <div class="card" style="margin-bottom:14px;">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; flex-wrap:wrap; margin-bottom:10px;">
          <div>
            <h3 style="margin:0; font-size:16px;">Bandi Universitari Aperti Oggi (Portale Ufficiale MUR)</h3>
            <div style="font-size:12px; color:#64748b;">Clicca qualsiasi riga per la <strong>scheda completa del bando</strong>, profilo storico dell'Ateneo, Audit OpenAlex e link diretto a <code>bandi.mur.gov.it</code>.</div>
          </div>
          <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
            <div style="position:relative; display:inline-flex; align-items:center;">
              <span style="position:absolute; left:10px; pointer-events:none;">${SEARCH_SVG}</span>
              <input id="uni-bandi-q" type="search" value="${esc(state.bandiQ)}" placeholder="Cerca Ateneo, SSD (es. PSIC, MED), CUP, parola chiave..." style="padding:7px 11px 7px 30px; border:1px solid #cbd5e1; border-radius:8px; font-size:12.5px; min-width:270px;" />
            </div>
            <button type="button" id="uni-filter-toggle" class="btn ${state.filtersOpen ? 'btn-primary' : 'btn-outline'} btn-sm" style="display:inline-flex; align-items:center; gap:6px; padding:7px 11px; font-size:12.5px;">
              ${FILTER_SVG} <span>Filtri</span> <span id="uni-filter-badge" style="display:none; padding:1px 6px; border-radius:999px; font-size:10.5px; font-weight:800; background:#1d4ed8; color:#fff;">0</span>
            </button>
            <button type="button" id="uni-filter-reset" class="btn btn-outline btn-sm" style="display:none; padding:7px 10px; font-size:12px; color:#b91c1c; border-color:#fecaca;">Reset</button>
          </div>
        </div>

        <div id="uni-filter-panel" class="uni-filter-panel" style="display:${state.filtersOpen ? 'block' : 'none'};">
          <div style="font-size:11px; font-weight:800; text-transform:uppercase; letter-spacing:0.05em; color:#475569; margin-bottom:7px;">Canali MUR (selezione multipla combinabile)</div>
          <div id="uni-ch-chips" style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:12px;">
            <button type="button" class="btn btn-sm ${!state.chSet.length ? 'btn-primary' : 'btn-outline'}" data-uni-ch="all">Tutti (${D.openBandi.length})</button>
            ${(D.channels || []).map(c => `<button type="button" class="btn btn-sm ${state.chSet.includes(c.key) ? 'btn-primary' : 'btn-outline'}" data-uni-ch="${c.key}">${esc(CH_LABELS[c.key] || c.label)} (${c.open})</button>`).join('')}
          </div>

          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(175px, 1fr)); gap:10px; align-items:end;">
            <div>
              <label style="font-size:11px; font-weight:700; color:#475569; display:block; margin-bottom:3px;">ATENEO</label>
              <select id="uni-ateneo-sel" style="width:100%; padding:6px 8px; border:1px solid #cbd5e1; border-radius:7px; font-size:12.5px; background:#fff;">
                <option value="">Tutti gli Atenei (${ateneiOpts.length})</option>
                ${ateneiOpts.map(([name, cnt]) => `<option value="${esc(name)}" ${state.ateneoSel === name ? 'selected' : ''}>${esc(name)} (${cnt})</option>`).join('')}
              </select>
            </div>
            <div>
              <label style="font-size:11px; font-weight:700; color:#475569; display:block; margin-bottom:3px;">PROCEDURA</label>
              <select id="uni-proc-sel" style="width:100%; padding:6px 8px; border:1px solid #cbd5e1; border-radius:7px; font-size:12.5px; background:#fff;">
                <option value="all" ${state.procFilter === 'all' ? 'selected' : ''}>Tutte le procedure</option>
                <option value="art18" ${state.procFilter === 'art18' ? 'selected' : ''}>Solo Art. 18 (Aperti a esterni)</option>
                <option value="art24" ${state.procFilter === 'art24' ? 'selected' : ''}>Solo Art. 24 (Valutativi interni)</option>
                <option value="other" ${state.procFilter === 'other' ? 'selected' : ''}>Altri bandi (Dottorati, Post-Doc, RTT...)</option>
              </select>
            </div>
            <div>
              <label style="font-size:11px; font-weight:700; color:#475569; display:block; margin-bottom:3px;">SCADENZA</label>
              <select id="uni-scad-sel" style="width:100%; padding:6px 8px; border:1px solid #cbd5e1; border-radius:7px; font-size:12.5px; background:#fff;">
                <option value="all" ${state.scadFilter === 'all' ? 'selected' : ''}>Qualsiasi scadenza</option>
                <option value="7d" ${state.scadFilter === '7d' ? 'selected' : ''}>Urgenti (entro 7 giorni)</option>
                <option value="30d" ${state.scadFilter === '30d' ? 'selected' : ''}>Entro 30 giorni</option>
                <option value="gt30d" ${state.scadFilter === 'gt30d' ? 'selected' : ''}>Oltre 30 giorni</option>
              </select>
            </div>
            <div>
              <label style="font-size:11px; font-weight:700; color:#475569; display:block; margin-bottom:3px;">POSTI MINIMI</label>
              <select id="uni-posti-sel" style="width:100%; padding:6px 8px; border:1px solid #cbd5e1; border-radius:7px; font-size:12.5px; background:#fff;">
                <option value="0" ${Number(state.minPosti) === 0 ? 'selected' : ''}>Qualsiasi (≥ 1)</option>
                <option value="2" ${Number(state.minPosti) === 2 ? 'selected' : ''}>Almeno 2 posti</option>
                <option value="5" ${Number(state.minPosti) === 5 ? 'selected' : ''}>Almeno 5 posti</option>
                <option value="10" ${Number(state.minPosti) === 10 ? 'selected' : ''}>Almeno 10 posti</option>
              </select>
            </div>
            <div style="padding-bottom:5px;">
              <label style="display:inline-flex; align-items:center; gap:6px; cursor:pointer; font-size:12.5px; font-weight:600; color:#0369a1;">
                <input type="checkbox" id="uni-only-cup" ${state.onlyCup ? 'checked' : ''} /> Solo con CUP PNRR/UE
              </label>
            </div>
          </div>
        </div>

        <div id="uni-bandi-active-chips" style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:8px;"></div>
        <div id="uni-bandi-results"></div>
      </div>

      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:10px;">
          <div>
            <h3 style="margin:0; font-size:16px;">Classifica Aggregata Atenei · Chiamate Docenti MUR, Ricorsi TAR &amp; PEC</h3>
            <div style="font-size:12px; color:#64748b; max-width:760px;">
              *Nota metodologica: sul portale MUR <code>profcalls</code> gli atenei pubblicano obbligatoriamente le selezioni aperte <strong>Art. 18</strong>, mentre solo una parte pubblica anche le procedure valutative riservate agli interni (<strong>Art. 24 c. 5/6</strong>). Clicca una riga per la <strong>scheda completa dell'Ateneo</strong>.
            </div>
          </div>
          <div style="position:relative; display:inline-flex; align-items:center;">
            <span style="position:absolute; left:10px; pointer-events:none;">${SEARCH_SVG}</span>
            <input id="uni-ateneo-q" type="search" value="${esc(state.ateneoQ)}" placeholder="Cerca Ateneo o Regione..." style="padding:7px 11px 7px 30px; border:1px solid #cbd5e1; border-radius:8px; font-size:12.5px; min-width:230px;" />
          </div>
        </div>
        <div id="uni-atenei-results"></div>
      </div>
    `;

    const syncFilterChrome = () => {
      const cnt = getActiveBandiFilterCount();
      const badge = body.querySelector('#uni-filter-badge');
      const rst = body.querySelector('#uni-filter-reset');
      const tgl = body.querySelector('#uni-filter-toggle');
      if (badge) {
        badge.textContent = String(cnt);
        badge.style.display = cnt > 0 ? 'inline-block' : 'none';
        badge.style.background = state.filtersOpen ? '#ffffff' : '#1d4ed8';
        badge.style.color = state.filtersOpen ? '#1d4ed8' : '#ffffff';
      }
      if (rst) rst.style.display = (cnt > 0 || state.bandiQ) ? 'inline-flex' : 'none';
      if (tgl) {
        tgl.classList.toggle('btn-primary', state.filtersOpen || cnt > 0);
        tgl.classList.toggle('btn-outline', !state.filtersOpen && cnt === 0);
      }
      body.querySelectorAll('#uni-ch-chips [data-uni-ch]').forEach(btn => {
        const k = btn.dataset.uniCh;
        const on = k === 'all' ? !state.chSet.length : state.chSet.includes(k);
        btn.classList.toggle('btn-primary', on);
        btn.classList.toggle('btn-outline', !on);
      });
      // Active chips bar
      const chips = [];
      state.chSet.forEach(k => chips.push({ lbl: `Canale: ${CH_LABELS[k] || k}`, act: `ch:${k}` }));
      if (state.ateneoSel) chips.push({ lbl: `Ateneo: ${state.ateneoSel}`, act: 'ateneo' });
      if (state.procFilter !== 'all') chips.push({ lbl: `Proc.: ${state.procFilter === 'art18' ? 'Art. 18' : state.procFilter === 'art24' ? 'Art. 24' : 'Altri'}`, act: 'proc' });
      if (state.scadFilter !== 'all') chips.push({ lbl: `Scadenza: ${state.scadFilter === '7d' ? '≤ 7 gg' : state.scadFilter === '30d' ? '≤ 30 gg' : '> 30 gg'}`, act: 'scad' });
      if (Number(state.minPosti) > 0) chips.push({ lbl: `Posti ≥ ${state.minPosti}`, act: 'posti' });
      if (state.onlyCup) chips.push({ lbl: 'Solo CUP PNRR/UE', act: 'cup' });
      const chipBox = body.querySelector('#uni-bandi-active-chips');
      if (chipBox) {
        chipBox.style.display = chips.length ? 'flex' : 'none';
        chipBox.innerHTML = chips.map(c => `<span class="uni-chip">${esc(c.lbl)} <button type="button" data-rm-chip="${esc(c.act)}" title="Rimuovi filtro">×</button></span>`).join('');
        chipBox.querySelectorAll('[data-rm-chip]').forEach(b => {
          b.onclick = () => {
            const act = b.dataset.rmChip;
            if (act.startsWith('ch:')) state.chSet = state.chSet.filter(x => x !== act.slice(3));
            else if (act === 'ateneo') { state.ateneoSel = ''; const s = body.querySelector('#uni-ateneo-sel'); if (s) s.value = ''; }
            else if (act === 'proc') { state.procFilter = 'all'; const s = body.querySelector('#uni-proc-sel'); if (s) s.value = 'all'; }
            else if (act === 'scad') { state.scadFilter = 'all'; const s = body.querySelector('#uni-scad-sel'); if (s) s.value = 'all'; }
            else if (act === 'posti') { state.minPosti = 0; const s = body.querySelector('#uni-posti-sel'); if (s) s.value = '0'; }
            else if (act === 'cup') { state.onlyCup = false; const s = body.querySelector('#uni-only-cup'); if (s) s.checked = false; }
            updateBandiResults();
          };
        });
      }
    };

    const updateBandiResults = () => {
      syncFilterChrome();
      const filteredBandi = filterBandi(D);
      const shown = filteredBandi.slice(0, 80);
      const box = body.querySelector('#uni-bandi-results');
      if (!box) return;
      box.innerHTML = `
        <div style="font-size:12px; color:#475569; margin-bottom:8px;">
          Mostrati <strong>${shown.length}</strong> di <strong>${fmtInt(filteredBandi.length)}</strong> bandi corrispondenti (ordinati per scadenza più vicina) · <em>Clicca una riga per dettagli, storico Ateneo e Audit</em>.
        </div>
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
              ${shown.map((b, idx) => `
                <tr class="uni-row-click uni-bando-row" data-bidx="${idx}" title="Clicca per aprire la scheda completa del bando e il profilo dell'Ateneo">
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
                    <a href="${esc(b.url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm uni-no-row" style="text-decoration:none;">Bando MUR ↗</a>
                  </td>
                </tr>
              `).join('') || '<tr><td colspan="6" style="text-align:center; padding:18px; color:#64748b;">Nessun bando aperto corrisponde alla combinazione di filtri attiva.</td></tr>'}
            </tbody>
          </table>
        </div>
      `;
      box.querySelectorAll('.uni-bando-row').forEach(tr => {
        tr.onclick = (e) => {
          if (e.target.closest('.uni-no-row')) return;
          const b = shown[Number(tr.dataset.bidx)];
          if (b) openBandoDrawer(b, D);
        };
      });
    };

    const updateAteneiResults = () => {
      const qA = norm(state.ateneoQ);
      const filteredAtenei = (D.atenei || []).filter(a => !qA || norm(`${a.ateneo} ${a.reg} ${a.pec} ${a.cf}`).includes(qA));
      const shownAt = filteredAtenei.slice(0, 60);
      const box = body.querySelector('#uni-atenei-results');
      if (!box) return;
      box.innerHTML = `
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
              ${shownAt.map((a, idx) => `
                <tr class="uni-row-click uni-ateneo-row" data-aidx="${idx}" title="Clicca per aprire la scheda completa dell'Ateneo e i suoi bandi aperti">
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
                    <button type="button" class="btn btn-outline btn-sm uni-no-row" data-uni-audit-at="${esc(a.ateneo)}" data-uni-audit-pec="${esc(a.pec || '')}">Audit / FOIA →</button>
                  </td>
                </tr>
              `).join('') || '<tr><td colspan="8" style="text-align:center; padding:18px; color:#64748b;">Nessun ateneo trovato.</td></tr>'}
            </tbody>
          </table>
        </div>
      `;
      box.querySelectorAll('.uni-ateneo-row').forEach(tr => {
        tr.onclick = (e) => {
          if (e.target.closest('.uni-no-row')) return;
          const a = shownAt[Number(tr.dataset.aidx)];
          if (a) openAteneoDrawer(a, D);
        };
      });
      box.querySelectorAll('[data-uni-audit-at]').forEach(btn => {
        btn.onclick = (e) => {
          e.stopPropagation();
          state.audit.ateneo = btn.dataset.uniAuditAt;
          state.audit.pec = btn.dataset.uniAuditPec;
          state.subtab = 'audit';
          render();
        };
      });
    };

    // Bind controls ONCE — inputs are NEVER replaced on keystroke!
    body.querySelector('#uni-bandi-q').oninput = (e) => { state.bandiQ = e.target.value; updateBandiResults(); };
    body.querySelector('#uni-ateneo-q').oninput = (e) => { state.ateneoQ = e.target.value; updateAteneiResults(); };
    body.querySelector('#uni-filter-toggle').onclick = () => {
      state.filtersOpen = !state.filtersOpen;
      const p = body.querySelector('#uni-filter-panel');
      if (p) p.style.display = state.filtersOpen ? 'block' : 'none';
      syncFilterChrome();
    };
    body.querySelector('#uni-filter-reset').onclick = () => {
      state.chSet = [];
      state.ateneoSel = '';
      state.procFilter = 'all';
      state.scadFilter = 'all';
      state.minPosti = 0;
      state.onlyCup = false;
      state.bandiQ = '';
      const qEl = body.querySelector('#uni-bandi-q'); if (qEl) qEl.value = '';
      const s1 = body.querySelector('#uni-ateneo-sel'); if (s1) s1.value = '';
      const s2 = body.querySelector('#uni-proc-sel'); if (s2) s2.value = 'all';
      const s3 = body.querySelector('#uni-scad-sel'); if (s3) s3.value = 'all';
      const s4 = body.querySelector('#uni-posti-sel'); if (s4) s4.value = '0';
      const c1 = body.querySelector('#uni-only-cup'); if (c1) c1.checked = false;
      updateBandiResults();
    };
    body.querySelectorAll('#uni-ch-chips [data-uni-ch]').forEach(btn => {
      btn.onclick = () => {
        const k = btn.dataset.uniCh;
        if (k === 'all') state.chSet = [];
        else if (state.chSet.includes(k)) state.chSet = state.chSet.filter(x => x !== k);
        else state.chSet = state.chSet.concat([k]);
        updateBandiResults();
      };
    });
    body.querySelector('#uni-ateneo-sel').onchange = (e) => { state.ateneoSel = e.target.value; updateBandiResults(); };
    body.querySelector('#uni-proc-sel').onchange = (e) => { state.procFilter = e.target.value; updateBandiResults(); };
    body.querySelector('#uni-scad-sel').onchange = (e) => { state.scadFilter = e.target.value; updateBandiResults(); };
    body.querySelector('#uni-posti-sel').onchange = (e) => { state.minPosti = Number(e.target.value) || 0; updateBandiResults(); };
    body.querySelector('#uni-only-cup').onchange = (e) => { state.onlyCup = e.target.checked; updateBandiResults(); };

    updateBandiResults();
    updateAteneiResults();
  }

  // =========================================================================
  // LEVEL 2: SENTENZE TAR & CONSIGLIO DI STATO CONCORSI UNIVERSITARI (OpenGA)
  // =========================================================================
  function renderTarTab(body, D) {
    const courts = Array.from(new Set((D.tarRulings || []).map(r => r.court).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'it'));

    const getTarFiltered = () => {
      const q = norm(state.tarQ);
      return (D.tarRulings || []).filter(r => {
        if (state.tarCat !== 'all' && r.cat !== state.tarCat) return false;
        if (state.tarEsito !== 'all' && r.esGrp !== state.tarEsito) return false;
        if (state.tarCourt && r.court !== state.tarCourt) return false;
        if (q && !norm(`${r.court} ${r.num} ${r.cat} ${r.esito} ${r.ateneo} ${r.obj}`).includes(q)) return false;
        return true;
      });
    };

    body.innerHTML = `
      <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; flex-wrap:wrap; margin-bottom:12px;">
          <div>
            <h3 style="margin:0; font-size:16px;">Giurisprudenza TAR &amp; Consiglio di Stato sui Concorsi Universitari (OpenGA 2017–2026)</h3>
            <div style="font-size:12px; color:#64748b;">
              Fonte ufficiale <strong>OpenGA (31/31 Corti Amministrative)</strong> — provvedimenti anonimizzati all'origine. Clicca qualsiasi riga per la <strong>scheda completa della sentenza</strong>.
            </div>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button type="button" class="btn btn-outline btn-sm" id="uni-tar-add-rep">+ Aggiungi al Report Studio</button>
            <a href="https://www.giustizia-amministrativa.it/web/guest/dcsnprr" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="text-decoration:none;">Motore Sentenze GA ↗</a>
          </div>
        </div>

        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin-bottom:10px;">
          <div style="position:relative; display:inline-flex; align-items:center; flex:1; min-width:250px;">
            <span style="position:absolute; left:10px; pointer-events:none;">${SEARCH_SVG}</span>
            <input id="uni-tar-q" type="search" value="${esc(state.tarQ)}" placeholder="Cerca: incompatibilità, commissione, titoli, dottorato, Sapienza, ASN..." style="padding:7px 11px 7px 30px; border:1px solid #cbd5e1; border-radius:8px; font-size:12.5px; width:100%;" />
          </div>
          <button type="button" id="uni-tar-ftoggle" class="btn ${state.tarFiltersOpen ? 'btn-primary' : 'btn-outline'} btn-sm" style="display:inline-flex; align-items:center; gap:6px; padding:7px 11px; font-size:12.5px;">
            ${FILTER_SVG} <span>Filtri</span> <span id="uni-tar-fbadge" style="display:none; padding:1px 6px; border-radius:999px; font-size:10.5px; font-weight:800;">0</span>
          </button>
          <button type="button" id="uni-tar-freset" class="btn btn-outline btn-sm" style="display:none; padding:7px 10px; font-size:12px; color:#b91c1c; border-color:#fecaca;">Reset</button>
        </div>

        <div id="uni-tar-fpanel" class="uni-filter-panel" style="display:${state.tarFiltersOpen ? 'block' : 'none'};">
          <div style="font-size:11px; font-weight:800; text-transform:uppercase; letter-spacing:0.05em; color:#475569; margin-bottom:7px;">Categoria ricorso</div>
          <div id="uni-tar-cats" style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:10px;">
            <button type="button" class="btn btn-sm ${state.tarCat === 'all' ? 'btn-primary' : 'btn-outline'}" data-tar-cat="all">Tutte (${D.tarRulings.length})</button>
            ${(D.tarSummary.byCat || []).map(c => `<button type="button" class="btn btn-sm ${state.tarCat === c.cat ? 'btn-primary' : 'btn-outline'}" data-tar-cat="${esc(c.cat)}">${esc(c.cat)} (${c.cnt})</button>`).join('')}
          </div>
          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(210px, 1fr)); gap:10px;">
            <div>
              <label style="font-size:11px; font-weight:700; color:#475569; display:block; margin-bottom:3px;">ESITO</label>
              <select id="uni-tar-esito" style="width:100%; padding:6px 9px; border:1px solid #cbd5e1; border-radius:7px; font-size:12.5px; background:#fff;">
                <option value="all" ${state.tarEsito === 'all' ? 'selected' : ''}>Tutti gli esiti</option>
                <option value="Accolto / Annullato" ${state.tarEsito === 'Accolto / Annullato' ? 'selected' : ''}>Solo Accolti / Annullati (${D.meta.tarAccolti})</option>
                <option value="Respinto / Inamm." ${state.tarEsito === 'Respinto / Inamm.' ? 'selected' : ''}>Solo Respinti / Inammissibili (${D.meta.tarRespinti})</option>
                <option value="Altro / Interlocutorio" ${state.tarEsito === 'Altro / Interlocutorio' ? 'selected' : ''}>Altro / Interlocutori</option>
              </select>
            </div>
            <div>
              <label style="font-size:11px; font-weight:700; color:#475569; display:block; margin-bottom:3px;">CORTE / SEDE TAR</label>
              <select id="uni-tar-court" style="width:100%; padding:6px 9px; border:1px solid #cbd5e1; border-radius:7px; font-size:12.5px; background:#fff;">
                <option value="">Tutte le Corti (${courts.length})</option>
                ${courts.map(ct => `<option value="${esc(ct)}" ${state.tarCourt === ct ? 'selected' : ''}>${esc(ct)}</option>`).join('')}
              </select>
            </div>
          </div>
        </div>

        <div id="uni-tar-results"></div>
      </div>
    `;

    const updateTarResults = () => {
      const cnt = (state.tarCat !== 'all' ? 1 : 0) + (state.tarEsito !== 'all' ? 1 : 0) + (state.tarCourt ? 1 : 0);
      const badge = body.querySelector('#uni-tar-fbadge');
      const rst = body.querySelector('#uni-tar-freset');
      const tgl = body.querySelector('#uni-tar-ftoggle');
      if (badge) {
        badge.textContent = String(cnt);
        badge.style.display = cnt > 0 ? 'inline-block' : 'none';
        badge.style.background = state.tarFiltersOpen ? '#ffffff' : '#1d4ed8';
        badge.style.color = state.tarFiltersOpen ? '#1d4ed8' : '#ffffff';
      }
      if (rst) rst.style.display = (cnt > 0 || state.tarQ) ? 'inline-flex' : 'none';
      if (tgl) {
        tgl.classList.toggle('btn-primary', state.tarFiltersOpen || cnt > 0);
        tgl.classList.toggle('btn-outline', !state.tarFiltersOpen && cnt === 0);
      }
      body.querySelectorAll('#uni-tar-cats [data-tar-cat]').forEach(btn => {
        const on = btn.dataset.tarCat === state.tarCat;
        btn.classList.toggle('btn-primary', on);
        btn.classList.toggle('btn-outline', !on);
      });

      const list = getTarFiltered();
      const shown = list.slice(0, 90);
      const box = body.querySelector('#uni-tar-results');
      if (!box) return;
      box.innerHTML = `
        <div style="font-size:12px; color:#475569; margin-bottom:8px;"><strong>${fmtInt(list.length)}</strong> sentenze trovate · <em>Clicca una riga per leggere l'oggetto completo e contestualizzarlo</em>.</div>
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
              ${shown.map((r, idx) => {
                const esCol = r.esGrp === 'Accolto / Annullato' ? 'background:#fef2f2;color:#b91c1c;' : (r.esGrp === 'Respinto / Inamm.' ? 'background:#f1f5f9;color:#475569;' : 'background:#eff6ff;color:#1d4ed8;');
                return `
                  <tr class="uni-row-click uni-tar-row" data-tidx="${idx}" title="Clicca per aprire la scheda completa della sentenza">
                    <td style="white-space:nowrap;">${esc(r.dt || r.yr)}</td>
                    <td><strong>${esc(r.court)}</strong><div style="font-size:11px; color:#64748b;">N. ${esc(r.num)}</div></td>
                    <td><span style="font-size:11.5px; font-weight:600; color:#1e293b;">${esc(r.cat)}</span>${r.ateneo ? `<div style="font-size:11px; color:#1d4ed8;">${esc(r.ateneo)}</div>` : ''}</td>
                    <td><span style="display:inline-block; padding:2px 7px; border-radius:999px; font-size:11px; font-weight:700; ${esCol}">${esc(r.esito || r.esGrp)}</span></td>
                    <td style="line-height:1.4; color:#334155;">${esc(r.obj)}</td>
                  </tr>
                `;
              }).join('') || '<tr><td colspan="5" style="text-align:center; padding:18px; color:#64748b;">Nessuna sentenza trovata con questi filtri.</td></tr>'}
            </tbody>
          </table>
        </div>
      `;
      box.querySelectorAll('.uni-tar-row').forEach(tr => {
        tr.onclick = () => {
          const r = shown[Number(tr.dataset.tidx)];
          if (r) openTarDrawer(r, D);
        };
      });
    };

    body.querySelector('#uni-tar-q').oninput = (e) => { state.tarQ = e.target.value; updateTarResults(); };
    body.querySelector('#uni-tar-ftoggle').onclick = () => {
      state.tarFiltersOpen = !state.tarFiltersOpen;
      const p = body.querySelector('#uni-tar-fpanel');
      if (p) p.style.display = state.tarFiltersOpen ? 'block' : 'none';
      updateTarResults();
    };
    body.querySelector('#uni-tar-freset').onclick = () => {
      state.tarCat = 'all'; state.tarEsito = 'all'; state.tarCourt = ''; state.tarQ = '';
      const qEl = body.querySelector('#uni-tar-q'); if (qEl) qEl.value = '';
      const eEl = body.querySelector('#uni-tar-esito'); if (eEl) eEl.value = 'all';
      const cEl = body.querySelector('#uni-tar-court'); if (cEl) cEl.value = '';
      updateTarResults();
    };
    body.querySelectorAll('#uni-tar-cats [data-tar-cat]').forEach(btn => {
      btn.onclick = () => { state.tarCat = btn.dataset.tarCat; updateTarResults(); };
    });
    body.querySelector('#uni-tar-esito').onchange = (e) => { state.tarEsito = e.target.value; updateTarResults(); };
    body.querySelector('#uni-tar-court').onchange = (e) => { state.tarCourt = e.target.value; updateTarResults(); };
    body.querySelector('#uni-tar-add-rep').onclick = () => {
      const list = getTarFiltered();
      if (!window.OSS_REPORTS_API) return;
      if (!window.OSS_REPORTS_API.getActive()) {
        window.OSS_REPORTS_API.create('Dossier Giurisprudenza Concorsi Universitari (TAR & CdS)', 'OpenGA 31/31 Corti Amministrative 2017–2026', `Estratte ${list.length} sentenze su concorsi universitari (${D.meta.tarAccolti} accolti/annullati su ${D.meta.tarTot} totali = ${D.meta.tarAccoltiPct}%).`);
      }
      window.OSS_REPORTS_API.addBlock(null, {
        title: `Sentenze TAR / CdS Concorsi Universitari${state.tarCat !== 'all' ? ' — ' + state.tarCat : ''}`,
        badge: 'OpenGA 2017–2026 · GDPR 0-PF',
        kpis: [
          { label: 'Sentenze filtrate', value: fmtInt(list.length) },
          { label: 'Accolti / Annullati (tot)', value: `${D.meta.tarAccolti} (${D.meta.tarAccoltiPct}%)` },
        ],
        headers: ['Data', 'Corte / N.', 'Categoria', 'Esito', 'Oggetto'],
        rows: list.slice(0, 15).map(r => [r.dt, `${r.court} ${r.num}`, r.cat, r.esito, r.obj.slice(0, 110)]),
        source: 'Giustizia Amministrativa OpenGA (31/31 Corti, 2017–2026)',
      });
      window.OSS_REPORTS_API.open();
    };

    updateTarResults();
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
