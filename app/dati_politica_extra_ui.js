/* ============================================================================
 * Moduli Open-Data Integrativi:
 *   1. Donazioni Partiti (L. 3/2019 — SOLO Persone Giuridiche, 2021–2026) × 6M ANAC
 *   2. Sovvenzioni & Micro-Contributi Regionali Art. 26–27 (Parrocchie, Sagre, Pro Loco, Coop)
 *   3. Registro Nazionale Aiuti di Stato — RNA Misure & Aiuti ad Hoc (MiMIT 2025–2026)
 * GDPR 0-PF / 0-CF16: nessun privato cittadino, nessun CF persona fisica.
 * ============================================================================ */
(function () {
  'use strict';

  const st = {
    // Donazioni Partiti
    donMode: 'anac', // anac | top
    donPieMode: 'all', // all (100% totale L. 3/2019: PG + Persone Fisiche aggregate anonime GDPR) | full (100% solo PG) | top10 (zoom Top 10 PG)
    donShowPies: true,
    donFamily: '',
    donQ: '',
    donOnlyMulti: false,
    donOnlyLobby: false,
    donPage: 1,
    // Sovvenzioni Regionali
    regSec: 'parrocchie', // parrocchie | sagre | fondazioni | recurring
    regFilter: '',
    regQ: '',
    regOnlyDirect: false,
    regPage: 1,
    // RNA Misure
    rnaSec: 'indiv_pg', // indiv_pg | indiv_top | perlapa_firm | perlapa_rows | adhoc | regimes
    rnaQ: '',
    rnaPage: 1,
    // 5x1000 & Terzo Settore
    c5Sec: 'ldb', // ldb | reg | top | fond
    c5Q: '',
    c5Reg: '',
    c5Page: 1,
    // Art. 143 TUEL & Amministratori Regionali
    m143Sec: 'comuni', // comuni | active | regadm
    m143Reg: '',
    m143Q: '',
    m143OnlyRepeat: false,
    m143OnlyOsl: false,
    m143Page: 1,
    // AGCM Antitrust & Corte dei Conti
    agcmSec: 'entities', // entities | cases
    agcmQ: '',
    agcmOnlyProc: false,
    agcmPage: 1,
    // PAC Agricoltura FEASR & Demanio
    pacSec: 'priv', // priv | pub | eccl | demanio
    pacReg: '',
    pacQ: '',
    pacPage: 1,
    // Giurisprudenza TAR/CdS & Corte Conti
    giurCat: '',
    giurReg: '',
    giurYr: '',
    giurQ: '',
    giurOnlyLinked: false,
    giurPage: 1,
    // TED Open Tenders & OpenSanctions
    tedSec: 'tenders', // tenders | cross | italy
    tedSector: '',
    tedQ: '',
    tedPage: 1,
    charts: {},
  };

  const PAGE = 35;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function tip(text, title) {
    return `data-tip="${esc(text)}"${title ? ` data-tip-title="${esc(title)}"` : ''}`;
  }
  function fmtInt(n) { return Math.round(Number(n) || 0).toLocaleString('it-IT'); }
  function fmtEur(n) {
    const v = Number(n) || 0;
    if (Math.abs(v) >= 1e9) return '€ ' + (v / 1e9).toFixed(2).replace('.', ',') + ' Mld';
    if (Math.abs(v) >= 1e6) return '€ ' + (v / 1e6).toFixed(2).replace('.', ',') + ' M';
    if (Math.abs(v) >= 1e3) return '€ ' + Math.round(v).toLocaleString('it-IT');
    return v > 0 ? '€ ' + v.toFixed(0) : '—';
  }
  function fmtDec(n, dec = 1) {
    if (n == null || Number.isNaN(Number(n))) return '—';
    return Number(n).toFixed(dec).replace('.', ',');
  }
  function destroyCharts() {
    for (const k of Object.keys(st.charts)) {
      try { st.charts[k].destroy(); } catch (_) {}
      delete st.charts[k];
    }
  }
  function withFocusPreserved(container, fn) {
    const ae = document.activeElement;
    const keepId = (ae && container && container.contains(ae) && ae.id && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA')) ? ae.id : null;
    const selStart = keepId && typeof ae.selectionStart === 'number' ? ae.selectionStart : null;
    const selEnd = keepId && typeof ae.selectionEnd === 'number' ? ae.selectionEnd : null;
    fn();
    if (keepId) {
      const next = container.querySelector('#' + (window.CSS && CSS.escape ? CSS.escape(keepId) : keepId)) || document.getElementById(keepId);
      if (next) {
        try {
          next.focus({ preventScroll: true });
          if (selStart != null && typeof next.setSelectionRange === 'function') {
            next.setSelectionRange(selStart, selEnd != null ? selEnd : selStart);
          }
        } catch (_) {}
      }
    }
  }
  function exportCsv(headers, rows, filename) {
    const lines = [headers.join(';')];
    for (const r of rows) {
      lines.push(r.map(v => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`).join(';'));
    }
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }

  // ── 1. DONAZIONI PARTITI (SOLO PG) × 6M ANAC ────────────────────────────────
  function renderDonazioniTab(body, hooks) {
    destroyCharts();
    const D = window.DONAZIONI_PARTITI_DATA;
    if (!D || !D.meta) {
      body.innerHTML = `<div class="card" style="padding:20px;">Dati Erogazioni Liberali ai Partiti (L. 3/2019) non disponibili.</div>`;
      return;
    }
    const m = D.meta;
    const isAnac = st.donMode === 'anac';
    const base = isAnac ? (D.anacCross || []) : (D.topDonors || []);
    const q = (st.donQ || '').trim().toLowerCase();
    const list = base.filter(r => {
      if (st.donFamily && !(r.families || []).some(f => f[0] === st.donFamily)) return false;
      if (st.donOnlyMulti && !r.multiParty) return false;
      if (st.donOnlyLobby && !r.isLobby) return false;
      if (q) {
        const hay = `${r.nome} ${r.anacCf} ${r.topReg} ${(r.families || []).map(f => f[0]).join(' ')} ${(r.topParties || []).map(p => p[0]).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const pages = Math.max(1, Math.ceil(list.length / PAGE));
    if (st.donPage > pages) st.donPage = 1;
    const slice = list.slice((st.donPage - 1) * PAGE, st.donPage * PAGE);
    const families = (D.partySummary || []).map(x => x.family);

    body.innerHTML = `
      <div class="card" style="padding:12px 14px; margin-bottom:12px; border-left:4px solid #0284c7; background:#f8fafc; font-size:12.5px; color:var(--slate-700); line-height:1.5;">
        <strong>Finanziamenti ai Partiti da Persone Giuridiche (L. 3/2019 &gt; € 500, 2021–2026) × 6M Appalti ANAC:</strong>
        estratti dai <strong>6 elenchi ufficiali annuali</strong> pubblicati dal Parlamento Italiano (<a href="${esc(m.sourceUrl)}" target="_blank" rel="noopener">parlamento18.camera.it/199 ↗</a>).
        Su <strong>${fmtInt(m.totalRawDonations)} erogazioni</strong> complessive (${fmtEur(m.totalRawEur)}), sono state <strong>escluse tutte le ${fmtInt(m.gdprPrivatePersonsExcluded)} erogazioni di persone fisiche</strong> per rigorosa tutela GDPR, conservando <strong>esclusivamente le ${fmtInt(m.pgDonationsCnt)} erogazioni di Persone Giuridiche</strong> (società, cooperative, consorzi, fondazioni, associazioni = <strong>${fmtEur(m.pgDonationsEur)}</strong>).
        <em>Nota legale:</em> finanziare un partito nel rispetto della L. 3/2019 e partecipare ad appalti pubblici sono attività lecite; questo incrocio è un puro strumento di trasparenza documentale bipartisan.
      </div>

      <div style="display:grid; grid-template-columns:repeat(4,1fr); gap:10px; margin-bottom:12px;">
        <div class="kpi-card" style="padding:10px 12px;">
          <div class="kpi-lbl">EROGAZIONI PG (2021–2026)</div>
          <div class="kpi-val" style="font-size:20px; color:#0284c7;">${fmtEur(m.pgDonationsEur)}</div>
          <div class="kpi-sub">${fmtInt(m.pgDonationsCnt)} bonifici · ${fmtInt(m.pgUniqueDonors)} enti PG</div>
        </div>
        <div class="kpi-card" style="padding:10px 12px;">
          <div class="kpi-lbl">DONATORI PG × 6M ANAC</div>
          <div class="kpi-val" style="font-size:20px; color:#dc2626;">${fmtInt(m.anacMatchedDonors)} società</div>
          <div class="kpi-sub">Donate ${fmtEur(m.anacMatchedDonEur)} · Vinti <strong>${fmtEur(m.anacMatchedTotEur)}</strong></div>
        </div>
        <div class="kpi-card" style="padding:10px 12px;">
          <div class="kpi-lbl">DONATORI MULTI-PARTITO</div>
          <div class="kpi-val" style="font-size:20px; color:#7c3aed;">${fmtInt(m.multiPartyDonors)} enti</div>
          <div class="kpi-sub">Hanno finanziato ≥ 2 aree/partiti diversi</div>
        </div>
        <div class="kpi-card" style="padding:10px 12px;">
          <div class="kpi-lbl">SOVRAPPOSIZIONE LOBBY CAMERA</div>
          <div class="kpi-val" style="font-size:20px; color:#0f766e;">${fmtInt(m.lobbyOverlapDonors)} società</div>
          <div class="kpi-sub">Presenti sia nel Registro Lobbying che in L. 3/2019</div>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:1.25fr 1fr; gap:12px; margin-bottom:12px;">
        <div class="card" style="padding:12px 14px;">
          <div style="font-size:12px; font-weight:700; color:var(--navy-900); margin-bottom:6px;">Erogazioni da Persone Giuridiche (2021–2026) per Famiglia Politica (Mln €)</div>
          <div style="height:220px;"><canvas id="don-ch-party"></canvas></div>
        </div>
        <div class="card" style="padding:12px 14px;">
          <div style="font-size:12px; font-weight:700; color:var(--navy-900); margin-bottom:6px;">Andamento Annuale Erogazioni PG comunicate al Parlamento (Mln €)</div>
          <div style="height:220px;"><canvas id="don-ch-yr"></canvas></div>
        </div>
      </div>

      ${(window.DUE_PER_MILLE_PARTITI_DATA && window.DUE_PER_MILLE_PARTITI_DATA.meta) ? (() => {
        const D2 = window.DUE_PER_MILLE_PARTITI_DATA;
        const m2 = D2.meta;
        const cmp = (D2.citizensVsCorporate || []).slice(0, 11);
        return `
        <div class="card" style="padding:14px 16px; margin-bottom:12px; border-left:4px solid #059669;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
            <div>
              <h4 style="margin:0; font-size:15px; color:var(--navy-900);">2×1000 IRPEF ai Partiti (MEF ${m2.years[0]}–${m2.latestYr}) vs Donazioni Aziendali PG (L. 3/2019)</h4>
              <div style="font-size:11.5px; color:var(--slate-600);">
                Cumulato MEF 11 anni: <strong>${fmtEur(m2.allYearsTotEur)}</strong> · Dichiarazioni ${m2.latestYr} (redditi ${m2.latestRedditiYr}): <strong>${fmtEur(m2.latestTotEur)}</strong> da <strong>${fmtInt(m2.latestTotScelte)} scelte valide</strong> su ${m2.latestParties} partiti.
                <a href="${esc(m2.sourceUrl)}" target="_blank" rel="noopener" style="margin-left:6px;">MEF Finanze ↗</a>
              </div>
            </div>
          </div>
          <div style="display:grid; grid-template-columns:1.1fr 1.25fr; gap:14px; align-items:start;">
            <div>
              <div style="font-size:11.5px; font-weight:700; color:var(--navy-900); margin-bottom:6px;">Soldi Cittadini (2×1000 2021–25) vs Finanziamenti Aziendali PG (2021–26) — Mln €</div>
              <div style="height:260px;"><canvas id="don-ch-2x1000"></canvas></div>
            </div>
            <div style="overflow-x:auto;">
              <table class="data-table" style="width:100%; font-size:11.5px;">
                <thead>
                  <tr>
                    <th>Partito / Area Politica</th>
                    <th style="text-align:right;">2×1000 (${m2.latestYr})</th>
                    <th style="text-align:right;">2×1000 (21–25)</th>
                    <th style="text-align:right;">Società PG (21–26)</th>
                    <th style="text-align:right;" ${tip('Quota percentuale di finanziamento proveniente da Società/Enti PG sul totale (2×1000 2021–25 + Donazioni PG 2021–26).')}>% Aziendale</th>
                  </tr>
                </thead>
                <tbody>
                  ${cmp.map(c => `
                    <tr>
                      <td><strong>${esc(c.family)}</strong></td>
                      <td style="text-align:right;">${c.dueMilleLatest > 0 ? fmtEur(c.dueMilleLatest) : '—'}</td>
                      <td style="text-align:right; color:#059669; font-weight:700;">${c.dueMille21_25 > 0 ? fmtEur(c.dueMille21_25) : '—'}</td>
                      <td style="text-align:right; color:#0284c7; font-weight:700;">${c.corpPg21_26 > 0 ? fmtEur(c.corpPg21_26) : '—'}</td>
                      <td style="text-align:right; font-weight:800; color:${c.corpSharePct >= 40 ? '#dc2626' : c.corpSharePct >= 15 ? '#b45309' : '#059669'};">${fmtDec(c.corpSharePct, 1)}%</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>`;
      })() : ''}

      ${(D.partyPies && D.partyPies.length) ? `
      <div class="card" style="padding:14px 16px; margin-bottom:12px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
          <div>
            <h4 style="margin:0; font-size:15px; color:var(--navy-900);">Chi Finanzia Ogni Partito: Grafici a Torta 100% Reali (L. 3/2019, 2021–2026)</h4>
            <div style="font-size:11.5px; color:var(--slate-500);">Ogni torta mostra il <strong>100% di tutti i fondi dichiarati al Parlamento</strong>: <strong>Top 10 Società/Enti PG</strong> + <strong>Altri enti PG</strong> + <strong>Persone Fisiche in forma aggregata anonima</strong> (0 nomi privati, 100% GDPR).</div>
          </div>
          <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
            <div class="seg-control">
              <button type="button" class="seg-btn don-pm-btn ${st.donPieMode === 'all' ? 'active' : ''}" data-pm="all" ${tip('Mostra il 100% assoluto di tutte le erogazioni L. 3/2019 (> € 500): Società/Enti PG + quota aggregata anonima Persone Fisiche (0 nomi privati).')}>100% Totale (PG + PF anonimo)</button>
              <button type="button" class="seg-btn don-pm-btn ${st.donPieMode === 'full' ? 'active' : ''}" data-pm="full" ${tip('Mostra il 100% delle sole Persone Giuridiche (Top 10 PG + Altri enti PG).')}>100% Solo PG</button>
              <button type="button" class="seg-btn don-pm-btn ${st.donPieMode === 'top10' ? 'active' : ''}" data-pm="top10" ${tip('Confronta solo le proporzioni relative tra i primi 10 donatori PG.')}>Zoom Top 10 PG</button>
            </div>
            <button type="button" class="btn btn-outline btn-sm" id="don-toggle-pies">${st.donShowPies ? 'Nascondi torte' : 'Mostra torte (' + D.partyPies.length + ')'}</button>
          </div>
        </div>
        ${st.donShowPies ? `
          <div style="display:grid; grid-template-columns:repeat(auto-fill,minmax(350px,1fr)); gap:12px;">
            ${D.partyPies.map((pp, pidx) => {
              const pColors = {
                'Lega': '#0077b6', 'Forza Italia': '#0284c7', "Fratelli d'Italia": '#1e3a8a',
                'Partito Democratico': '#dc2626', 'Movimento 5 Stelle': '#ca8a04',
                'Noi Moderati / Centro CDX': '#2563eb', 'Azione': '#0ea5e9', 'Italia Viva': '#db2777',
                'Alleanza Verdi e Sinistra': '#16a34a', '+Europa / Radicali': '#ea580c',
                'Autonomisti / Minoranze': '#059669', 'Fondazioni & Enti Equiparati': '#7c3aed',
              };
              const col = pColors[pp.family] || '#475569';
              const pal = ['#0284c7','#dc2626','#059669','#d97706','#7c3aed','#db2777','#0891b2','#65a30d','#ea580c','#4f46e5'];
              const pfEur = Number(pp.pfEur || 0);
              const pfCnt = Number(pp.pfCnt || 0);
              const totAll = Number(pp.totAllEur || (pp.totEur + pfEur));
              const denom = st.donPieMode === 'all' ? (totAll || pp.totEur || 1) : (pp.totEur || 1);
              return `
                <div style="border:1px solid #e2e8f0; border-top:3px solid ${col}; border-radius:8px; padding:11px 12px; background:#fff; display:flex; flex-direction:column; gap:8px;">
                  <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:6px;">
                    <div>
                      <div style="font-size:13.5px; font-weight:800; color:var(--navy-900);">${esc(pp.family)}</div>
                      <div style="font-size:11px; color:var(--slate-500);">
                        ${st.donPieMode === 'all' && pfEur > 0
                          ? `Tot. L.3/19: <strong style="color:${col};">${fmtEur(totAll)}</strong> · PG: <strong>${fmtEur(pp.totEur)}</strong> (${fmtDec(totAll ? pp.totEur / totAll * 100 : 0, 1)}%) · PF: ${fmtEur(pfEur)} · <span style="color:#b91c1c;">${fmtInt(pp.nAnac)} ANAC</span>`
                          : `Totale PG: <strong style="color:${col};">${fmtEur(pp.totEur)}</strong> · ${fmtInt(pp.nDonors)} enti · <span style="color:#b91c1c;">${fmtInt(pp.nAnac)} su ANAC</span>`}
                      </div>
                    </div>
                    <div style="display:flex; gap:4px;">
                      <button type="button" class="btn btn-outline btn-sm don-pie-filter" data-fam="${esc(pp.family)}" style="font-size:10px; padding:2px 6px;" ${tip('Filtra la tabella sottostante su questo partito.')}>Filtra ↓</button>
                      ${hooks && hooks.addToReport ? `<button type="button" class="btn btn-outline btn-sm don-pie-rep" data-pidx="${pidx}" style="font-size:10px; padding:2px 6px;" ${tip('Aggiungi questo grafico a torta + tabella Top 10 donatori a I tuoi report.')}>+ Report</button>` : ''}
                    </div>
                  </div>
                  <div style="height:195px; position:relative;"><canvas id="don-pie-${pidx}"></canvas></div>
                  ${st.donPieMode === 'top10' && pp.othersCnt > 0 ? `<div style="font-size:10.5px; color:#92400e; background:#fffbeb; border:1px solid #fde68a; border-radius:5px; padding:3px 7px;">Vista zoom: proporzioni solo tra i Top 10 PG (${fmtDec(pp.totEur ? ((pp.totEur - pp.othersEur) / pp.totEur) * 100 : 0, 1)}% delle PG; escluse PF e altri ${fmtInt(pp.othersCnt)} enti PG).</div>` : ''}
                  <div style="border-top:1px solid #f1f5f9; padding-top:6px; display:flex; flex-direction:column; gap:3px; max-height:205px; overflow-y:auto;">
                    ${st.donPieMode === 'all' && pfEur > 0 ? `<div style="display:flex; justify-content:space-between; align-items:center; gap:6px; font-size:10.5px; color:#334155; background:#f8fafc; padding:3px 5px; border-radius:4px; font-weight:600;"><span style="display:flex; align-items:center; gap:5px;"><span style="width:8px; height:8px; border-radius:2px; flex-shrink:0; background:#64748b;"></span><span>Persone Fisiche (${fmtInt(pfCnt)} vers. · anonimo GDPR)</span></span><span style="white-space:nowrap;">${fmtEur(pfEur)} <span style="font-weight:400; color:#64748b;">(${fmtDec(pfEur / denom * 100, 1)}%)</span></span></div>` : ''}
                    ${(pp.top || []).slice(0, 10).map((d, di) => `
                      <div class="don-pie-row" data-q="${esc(d.nome)}" style="display:flex; justify-content:space-between; align-items:center; gap:6px; font-size:10.5px; padding:2px 4px; border-radius:4px; cursor:pointer;" onmouseover="this.style.background='#f8fafc'" onmouseout="this.style.background=''">
                        <span style="display:flex; align-items:center; gap:5px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">
                          <span style="width:8px; height:8px; border-radius:2px; flex-shrink:0; background:${pal[di % pal.length]};"></span>
                          <span title="${esc(d.nome)}" style="overflow:hidden; text-overflow:ellipsis;">${esc(d.nome)}</span>
                          ${d.anacCnt ? `<span style="padding:0 4px;border-radius:3px;font-size:9px;background:#fee2e2;color:#991b1b;font-weight:700;flex-shrink:0;" title="Appalti ANAC: ${fmtEur(d.anacEur)}">ANAC</span>` : ''}
                        </span>
                        <span style="white-space:nowrap; font-weight:700; color:var(--navy-900);">${fmtEur(d.eur)} <span style="font-weight:400; color:var(--slate-500);">(${fmtDec(d.eur / denom * 100, 1)}%)</span></span>
                      </div>
                    `).join('')}
                    ${pp.othersCnt > 0 ? `<div style="display:flex; justify-content:space-between; align-items:center; gap:6px; font-size:10.5px; color:var(--slate-600); padding:2px 4px; font-style:italic;"><span style="display:flex; align-items:center; gap:5px;"><span style="width:8px; height:8px; border-radius:2px; flex-shrink:0; background:${st.donPieMode !== 'top10' ? '#cbd5e1' : 'transparent; border:1px dashed #94a3b8'};"></span><span>Altri ${fmtInt(pp.othersCnt)} enti PG${st.donPieMode === 'top10' ? ' (fuori zoom)' : ''}</span></span><span>${fmtEur(pp.othersEur)} (${fmtDec(pp.othersEur / denom * 100, 1)}%)</span></div>` : ''}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        ` : ''}
      </div>
      ` : ''}

      <div class="card" style="padding:10px 12px; margin-bottom:10px; display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
        <div class="seg-control">
          <button type="button" class="seg-btn don-mode-btn ${st.donMode === 'anac' ? 'active' : ''}" data-dm="anac">Incrocio Donatori PG × Appalti ANAC (${fmtInt(m.anacMatchedDonors)})</button>
          <button type="button" class="seg-btn don-mode-btn ${st.donMode === 'top' ? 'active' : ''}" data-dm="top">Top 250 Società / Enti Donatori</button>
          ${window.FULL_ARCHIVES ? `<button type="button" class="seg-btn don-mode-btn ${st.donMode === 'all3k' ? 'active' : ''}" data-dm="all3k" style="${st.donMode === 'all3k' ? '' : 'border-color:#0284c7;color:#0369a1;'}">Tutti i ${fmtInt(m.pgUniqueDonors)} Donatori PG (Integrale)</button>` : ''}
        </div>
        <input type="text" id="don-q" class="search-input" value="${esc(st.donQ)}" placeholder="Cerca società, P.IVA, partito, regione..." style="flex:1; min-width:200px;" />
        <select id="don-fam" class="filter-select" style="width:auto;">
          <option value="">Tutti i partiti / famiglie</option>
          ${families.map(f => `<option value="${esc(f)}" ${st.donFamily === f ? 'selected' : ''}>${esc(f)}</option>`).join('')}
        </select>
        <label style="font-size:12px; display:flex; align-items:center; gap:4px; cursor:pointer;">
          <input type="checkbox" id="don-multi" ${st.donOnlyMulti ? 'checked' : ''} /> Multi-partito
        </label>
        <label style="font-size:12px; display:flex; align-items:center; gap:4px; cursor:pointer;">
          <input type="checkbox" id="don-lobby" ${st.donOnlyLobby ? 'checked' : ''} /> Anche Lobby Camera
        </label>
        <button type="button" class="btn btn-outline btn-sm" id="don-csv">CSV</button>
        ${hooks && hooks.addToReport ? `<button type="button" class="btn btn-primary btn-sm" id="don-rep">+ Report</button>` : ''}
      </div>

      <div class="card" style="padding:0; overflow:hidden;">
        <div style="overflow-x:auto;">
          <table class="data-table" style="width:100%; font-size:12px;">
            <thead>
              <tr>
                <th>Società / Ente Donatore (PG)</th>
                <th>Partiti / Comitati Beneficiari (L. 3/2019)</th>
                <th style="text-align:right;">Tot. Donato (21–26)</th>
                <th style="text-align:right;">Appalti ANAC (17–26)</th>
                <th style="text-align:right;">N. CIG / Enti PA</th>
                <th style="text-align:right;">% 1 Offerta</th>
                <th>Verifica</th>
              </tr>
            </thead>
            <tbody>
              ${slice.length ? slice.map(r => `
                <tr>
                  <td style="max-width:250px;">
                    <strong>${esc(r.nome)}</strong>
                    ${r.multiParty ? ' <span style="padding:1px 5px;border-radius:4px;font-size:9.5px;background:#ede9fe;color:#5b21b6;font-weight:700;">MULTI-PARTITO</span>' : ''}
                    ${r.isLobby ? ' <span style="padding:1px 5px;border-radius:4px;font-size:9.5px;background:#dcfce7;color:#166534;font-weight:700;">LOBBY CAMERA</span>' : ''}
                    <div style="font-size:10px; color:var(--slate-500);">${r.anacCf ? 'P.IVA/CF: ' + esc(r.anacCf) : 'Persona Giuridica'}${r.topReg ? ' · Top reg. ANAC: ' + esc(r.topReg) : ''}</div>
                  </td>
                  <td style="max-width:270px; font-size:11px;">
                    ${(r.families || []).map(f => `<span style="display:inline-block;margin:1px 3px 1px 0;padding:1px 6px;border-radius:4px;background:#f1f5f9;color:#1e293b;font-weight:600;">${esc(f[0])}: ${fmtEur(f[1])}</span>`).join('')}
                    <div style="font-size:10px; color:var(--slate-500); margin-top:2px;">Anni: ${(r.years || []).join(', ')} (${r.donCnt} vers.)</div>
                  </td>
                  <td style="text-align:right; font-weight:700; color:#0284c7; white-space:nowrap;">${fmtEur(r.donEur)}</td>
                  <td style="text-align:right; font-weight:700; color:${r.anacEur >= 1e6 ? '#dc2626' : '#0f766e'}; white-space:nowrap;">${r.anacCnt ? fmtEur(r.anacEur) : '—'}</td>
                  <td style="text-align:right; white-space:nowrap;">${r.anacCnt ? `${fmtInt(r.anacCnt)} CIG · ${fmtInt(r.anacEnts)} PA` : '—'}</td>
                  <td style="text-align:right; font-weight:700; color:${r.sbPct >= 60 ? '#dc2626' : r.sbPct >= 40 ? '#b45309' : '#0f766e'};">${r.sbPct != null ? fmtDec(r.sbPct, 1) + '%' : '—'}</td>
                  <td style="white-space:nowrap;">
                    ${r.anacCnt && hooks && hooks.jumpToCigSearch ? `<button type="button" class="btn btn-outline btn-sm don-cig-btn" data-q="${esc(r.anacCf || r.nome)}" style="font-size:10.5px; padding:2px 7px;">Cerca CIG →</button>` : `<a href="${esc(m.sourceUrl)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="font-size:10.5px; padding:2px 7px;">Parlamento ↗</a>`}
                  </td>
                </tr>
              `).join('') : `<tr><td colspan="7" style="text-align:center; padding:22px; color:var(--slate-500);">Nessuna società trovata con i filtri correnti.</td></tr>`}
            </tbody>
          </table>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 14px; font-size:12px; color:var(--slate-500); border-top:1px solid var(--slate-200);">
          <span>Mostrati ${list.length ? (st.donPage - 1) * PAGE + 1 : 0}–${Math.min(st.donPage * PAGE, list.length)} di ${fmtInt(list.length)} enti PG</span>
          <div style="display:flex; gap:6px; align-items:center;">
            <button type="button" class="btn btn-outline btn-sm" id="don-prev" ${st.donPage <= 1 ? 'disabled' : ''}>← Prec</button>
            <span>Pagina ${st.donPage} / ${pages}</span>
            <button type="button" class="btn btn-outline btn-sm" id="don-next" ${st.donPage >= pages ? 'disabled' : ''}>Succ →</button>
          </div>
        </div>
      </div>
    `;

    // Charts
    const pEl = body.querySelector('#don-ch-party');
    if (pEl && window.Chart) {
      const ps = (D.partySummary || []).slice(0, 10);
      st.charts.donParty = new window.Chart(pEl, {
        type: 'bar',
        data: {
          labels: ps.map(x => x.family),
          datasets: [{ label: 'Donazioni PG (€ M)', data: ps.map(x => +(x.pgEur / 1e6).toFixed(2)), backgroundColor: '#0284c7', borderRadius: 4 }],
        },
        options: {
          indexAxis: 'y', responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: { x: { ticks: { callback: v => '€' + v + 'M', font: { size: 10 } } }, y: { ticks: { font: { size: 10 } } } },
        },
      });
    }
    const yEl = body.querySelector('#don-ch-yr');
    if (yEl && window.Chart) {
      const ys = D.yearSummary || [];
      st.charts.donYr = new window.Chart(yEl, {
        type: 'bar',
        data: {
          labels: ys.map(x => String(x.yr)),
          datasets: [{ label: 'Totale PG (€ M)', data: ys.map(x => +(x.pgEur / 1e6).toFixed(2)), backgroundColor: '#7c3aed', borderRadius: 4 }],
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: { y: { beginAtZero: true, ticks: { callback: v => '€' + v + 'M', font: { size: 10 } } }, x: { ticks: { font: { size: 10 } } } },
        },
      });
    }
    const c2El = body.querySelector('#don-ch-2x1000');
    if (c2El && window.Chart && window.DUE_PER_MILLE_PARTITI_DATA) {
      const cmp = (window.DUE_PER_MILLE_PARTITI_DATA.citizensVsCorporate || []).slice(0, 9);
      st.charts.don2x1000 = new window.Chart(c2El, {
        type: 'bar',
        data: {
          labels: cmp.map(x => x.family.length > 18 ? x.family.slice(0, 17) + '…' : x.family),
          datasets: [
            { label: '2×1000 Cittadini (2021–25)', data: cmp.map(x => +(x.dueMille21_25 / 1e6).toFixed(2)), backgroundColor: '#059669', borderRadius: 3 },
            { label: 'Donazioni Società PG (2021–26)', data: cmp.map(x => +(x.corpPg21_26 / 1e6).toFixed(2)), backgroundColor: '#0284c7', borderRadius: 3 },
          ],
        },
        options: {
          indexAxis: 'y', responsive: true, maintainAspectRatio: false,
          plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 10 } } } },
          scales: { x: { ticks: { callback: v => '€' + v + 'M', font: { size: 10 } } }, y: { ticks: { font: { size: 10 } } } },
        },
      });
    }

    // Render per-party Pie / Doughnut charts (1 per party!)
    if (st.donShowPies && D.partyPies && window.Chart) {
      const pal = ['#0284c7','#dc2626','#059669','#d97706','#7c3aed','#db2777','#0891b2','#65a30d','#ea580c','#4f46e5'];
      D.partyPies.forEach((pp, pidx) => {
        const cv = body.querySelector(`#don-pie-${pidx}`);
        if (!cv) return;
        const slices = (pp.top || []).slice(0, 10);
        const labels = slices.map(d => d.nome.length > 32 ? d.nome.slice(0, 30) + '…' : d.nome);
        const vals = slices.map(d => d.eur);
        const colors = slices.map((_, i) => pal[i % pal.length]);
        const pfEur = Number(pp.pfEur || 0);
        const pfCnt = Number(pp.pfCnt || 0);
        const totDenom = st.donPieMode === 'all' ? Number(pp.totAllEur || (pp.totEur + pfEur)) : Number(pp.totEur || 0);
        if ((st.donPieMode === 'full' || st.donPieMode === 'all') && pp.othersEur > 0) {
          labels.push(`Altri ${pp.othersCnt} enti PG`);
          vals.push(pp.othersEur);
          colors.push('#cbd5e1');
        }
        if (st.donPieMode === 'all' && pfEur > 0) {
          labels.push(`Persone Fisiche (${fmtInt(pfCnt)} vers. · anonimo GDPR)`);
          vals.push(pfEur);
          colors.push('#64748b');
        }
        st.charts[`donPie_${pidx}`] = new window.Chart(cv, {
          type: 'doughnut',
          data: {
            labels,
            datasets: [{ data: vals, backgroundColor: colors, borderWidth: 1, borderColor: '#ffffff' }],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '46%',
            plugins: {
              legend: { display: false },
              tooltip: {
                callbacks: {
                  label: (ctx) => {
                    const idx = ctx.dataIndex;
                    const v = ctx.parsed || 0;
                    const pctTot = totDenom ? (v / totDenom * 100).toFixed(1).replace('.', ',') : '0';
                    const d = slices[idx];
                    const anacInfo = (d && d.anacCnt) ? ` · ANAC: ${fmtEur(d.anacEur)} (${d.anacCnt} CIG)` : '';
                    return ` ${ctx.label}: ${fmtEur(v)} (${pctTot}% ${st.donPieMode === 'all' ? 'tot. L.3/19' : 'tot. PG'})${anacInfo}`;
                  },
                },
              },
            },
          },
        });
      });
    }

    body.querySelectorAll('.don-pm-btn').forEach(b => {
      b.onclick = () => { st.donPieMode = b.dataset.pm; renderDonazioniTab(body, hooks); };
    });
    const togPies = body.querySelector('#don-toggle-pies');
    if (togPies) togPies.onclick = () => { st.donShowPies = !st.donShowPies; renderDonazioniTab(body, hooks); };
    body.querySelectorAll('.don-pie-filter').forEach(b => {
      b.onclick = () => { st.donFamily = b.dataset.fam; st.donPage = 1; renderDonazioniTab(body, hooks); };
    });
    body.querySelectorAll('.don-pie-row').forEach(el => {
      el.onclick = () => { st.donMode = 'top'; st.donQ = el.dataset.q; st.donPage = 1; renderDonazioniTab(body, hooks); };
    });
    body.querySelectorAll('.don-pie-rep').forEach(b => {
      b.onclick = () => {
        const pidx = Number(b.dataset.pidx);
        const pp = (D.partyPies || [])[pidx];
        if (!pp || !hooks || !hooks.addToReport) return;
        const cv = body.querySelector(`#don-pie-${pidx}`);
        let img = '';
        try { if (cv) img = cv.toDataURL('image/png'); } catch (_) {}
        hooks.addToReport({
          badge: 'DONAZIONI PARTITI (PG)',
          title: `Chi finanzia ${pp.family} — Top 10 Persone Giuridiche (2021–2026)`,
          subtitle: `Totale PG: ${fmtEur(pp.totEur)} da ${fmtInt(pp.nDonors)} società/enti (${fmtInt(pp.nAnac)} aggiudicatarie ANAC) · Fonte Parlamento L. 3/2019 (0 PF)`,
          imageDataUrl: img,
          headers: ['Finanziatore (PG)', 'Importo Donato €', '% su Tot. PG', 'N. Vers.', 'Appalti ANAC €'],
          rows: [
            ...(pp.top || []).map(d => [d.nome, fmtEur(d.eur), fmtDec(d.pct, 1) + '%', fmtInt(d.cnt), d.anacCnt ? fmtEur(d.anacEur) : '—']),
            ...(pp.othersCnt > 0 ? [[`Altri ${fmtInt(pp.othersCnt)} enti PG`, fmtEur(pp.othersEur), fmtDec(pp.totEur ? pp.othersEur / pp.totEur * 100 : 0, 1) + '%', '—', '—']] : []),
          ],
        });
      };
    });

    body.querySelectorAll('.don-mode-btn').forEach(b => {
      b.onclick = () => { st.donMode = b.dataset.dm; st.donPage = 1; renderDonazioniTab(body, hooks); };
    });
    const qIn = body.querySelector('#don-q');
    if (qIn) {
      let tm = null;
      qIn.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { st.donQ = qIn.value; st.donPage = 1; withFocusPreserved(body, () => renderDonazioniTab(body, hooks)); }, 180); };
    }
    body.querySelector('#don-fam').onchange = (e) => { st.donFamily = e.target.value; st.donPage = 1; renderDonazioniTab(body, hooks); };
    body.querySelector('#don-multi').onchange = (e) => { st.donOnlyMulti = e.target.checked; st.donPage = 1; renderDonazioniTab(body, hooks); };
    body.querySelector('#don-lobby').onchange = (e) => { st.donOnlyLobby = e.target.checked; st.donPage = 1; renderDonazioniTab(body, hooks); };
    body.querySelector('#don-prev').onclick = () => { if (st.donPage > 1) { st.donPage--; renderDonazioniTab(body, hooks); } };
    body.querySelector('#don-next').onclick = () => { if (st.donPage < pages) { st.donPage++; renderDonazioniTab(body, hooks); } };
    body.querySelectorAll('.don-cig-btn').forEach(b => {
      b.onclick = () => hooks && hooks.jumpToCigSearch && hooks.jumpToCigSearch(b.dataset.q, true);
    });
    body.querySelector('#don-csv').onclick = () => exportCsv(
      ['Società PG', 'P.IVA/CF', 'Tot Donato EUR', 'Partiti', 'Anni', 'Multi-Partito', 'Lobby Camera', 'ANAC EUR', 'N. CIG', 'Enti PA', '% 1 Offerta'],
      list.map(r => [r.nome, r.anacCf, Math.round(r.donEur), (r.families || []).map(f => `${f[0]} (${f[1]})`).join(' | '), (r.years || []).join(','), r.multiParty ? 'SI' : 'NO', r.isLobby ? 'SI' : 'NO', Math.round(r.anacEur), r.anacCnt, r.anacEnts, r.sbPct ?? '']),
      'donazioni_partiti_pg_x_anac.csv'
    );
    const repBtn = body.querySelector('#don-rep');
    if (repBtn && hooks && hooks.addToReport) {
      repBtn.onclick = () => hooks.addToReport({
        title: `Donazioni ai Partiti (L. 3/2019, Solo PG) × 6M Appalti ANAC (${fmtInt(list.length)} enti)`,
        subtitle: `Fonte ufficiale Parlamento Italiano (2021–2026) · 0 persone fisiche / 0 CF16`,
        headers: ['Società PG', 'Partiti Beneficiari', 'Donato €', 'Appalti ANAC €', 'N. CIG', '% 1 Off.'],
        rows: list.slice(0, 50).map(r => [r.nome, (r.families || []).map(f => f[0]).join(', '), fmtEur(r.donEur), r.anacCnt ? fmtEur(r.anacEur) : '—', r.anacCnt ? fmtInt(r.anacCnt) : '—', r.sbPct != null ? fmtDec(r.sbPct) + '%' : '—']),
      });
    }

    if (st.donMode === 'all3k' && window.FULL_ARCHIVES) {
      const tbody = body.querySelectorAll('table tbody');
      const targetBody = tbody[tbody.length - 1];
      const qFull = [st.donQ, st.donFamily].filter(Boolean).join(' ');
      window.FULL_ARCHIVES.searchDonazioni(qFull, { limit: 120 }).then((res) => {
        if (st.donMode !== 'all3k' || !targetBody) return;
        const fRows = res.rows || [];
        targetBody.innerHTML = fRows.length ? fRows.map(r => `
          <tr>
            <td style="max-width:250px;"><strong>${esc(r.nome)}</strong><div style="font-size:10px; color:var(--slate-500);">${r.anacCf ? 'P.IVA/CF: ' + esc(r.anacCf) : (r.isCorp ? 'Società PG' : 'Ente PG')}</div></td>
            <td style="max-width:270px; font-size:11px;"><strong>${esc(r.families || 'Partiti')}</strong><div style="font-size:10px; color:var(--slate-500);">Anni: ${esc(r.years || '—')} (${r.donCnt} vers.)</div></td>
            <td style="text-align:right; font-weight:700; color:#0284c7; white-space:nowrap;">${fmtEur(r.donEur)}</td>
            <td style="text-align:right; font-weight:700; color:${r.anacEur >= 1e6 ? '#dc2626' : '#0f766e'}; white-space:nowrap;">${r.anacCnt ? fmtEur(r.anacEur) : '—'}</td>
            <td style="text-align:right; white-space:nowrap;">${r.anacCnt ? `${fmtInt(r.anacCnt)} CIG` : '—'}</td>
            <td style="text-align:right;">—</td>
            <td style="white-space:nowrap;">${r.anacCnt && hooks && hooks.jumpToCigSearch ? `<button type="button" class="btn btn-outline btn-sm don-cig-btn" data-q="${esc(r.anacCf || r.nome)}" style="font-size:10.5px; padding:2px 7px;">Cerca CIG →</button>` : `<a href="${esc(m.sourceUrl)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="font-size:10.5px; padding:2px 7px;">Parlamento ↗</a>`}</td>
          </tr>
        `).join('') : `<tr><td colspan="7" style="text-align:center; padding:22px; color:var(--slate-500);">Nessun donatore PG trovato tra tutti i <strong>${fmtInt(res.indexedTotal)}</strong> enti (L. 3/2019).</td></tr>`;
        targetBody.querySelectorAll('.don-cig-btn').forEach(b => { b.onclick = () => hooks && hooks.jumpToCigSearch && hooks.jumpToCigSearch(b.dataset.q, true); });
        body.querySelector('#don-csv').onclick = () => exportCsv(
          ['Società PG', 'P.IVA/CF', 'Tot Donato EUR', 'Versamenti', 'Partiti', 'Anni', 'ANAC EUR', 'N. CIG'],
          fRows.map(r => [r.nome, r.anacCf, r.donEur, r.donCnt, r.families, r.years, r.anacEur, r.anacCnt]),
          'donazioni_partiti_integrale_2656.csv'
        );
      }).catch(() => {});
    }

    // Commissione di Garanzia Rendiconti Partiti, Registro Nazionale (79) & Parlamento XIX
    const PBP = window.PARTITI_BILANCI_PARLAMENTO || null;
    if (PBP && PBP.meta) {
      const au = PBP.auditRendiconti2024 || {};
      const cx = PBP.cameraXIX || {};
      const wrap = document.createElement('div');
      wrap.className = 'card';
      wrap.style.cssText = 'padding:14px 16px; margin-top:14px; border-left:4px solid #1d4ed8;';
      wrap.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:10px; margin-bottom:10px;">
          <div>
            <div style="font-size:11px; font-weight:700; text-transform:uppercase; color:#1d4ed8;">Parlamento Italiano · Commissione di Garanzia Rendiconti Partiti (D.L. 149/2013) &amp; Camera XIX</div>
            <div style="font-size:15px; font-weight:800; color:var(--navy-900); margin-top:2px;">Bilanci dei Partiti, Registro Nazionale (${fmtInt(PBP.meta.partitiRegistrati)}) &amp; Trasparenza Parlamentare</div>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <a href="${esc(au.pdfUrl || 'https://www.camera.it/leg19/1234')}" target="_blank" rel="noopener" class="btn btn-primary btn-sm">Relazione Rendiconti 2024 (PDF) ↗</a>
            <a href="${esc(cx.dichiarazioniPatrimonialiUrl || 'https://www.camera.it/deputati/dichiarazioni-patrimoniali')}" target="_blank" rel="noopener" class="btn btn-outline btn-sm">Anagrafe Patrimoniale Camera ↗</a>
            <a href="${esc(cx.anagrafeParlamentoUrl || 'https://www.parlamento.it/7061')}" target="_blank" rel="noopener" class="btn btn-outline btn-sm">Parlamento / Tesorieri ↗</a>
          </div>
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(170px,1fr)); gap:8px; margin-bottom:12px;">
          <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:8px 10px;"><div style="font-size:10px;color:#64748b;font-weight:700;">RENDICONTI 2024 (REL. 28/04/2026)</div><div style="font-size:17px;font-weight:800;color:#0f172a;">${au.rendicontiPresentati || 68} presentati</div><div style="font-size:11px;color:#047857;">${au.riconosciutiRegolari || 52} regolari · ${au.controlloInItinere || 16} in istruttoria</div></div>
          <div style="background:#fef2f2;border:1px solid #fecaca;border-radius:8px;padding:8px 10px;"><div style="font-size:10px;color:#991b1b;font-weight:700;">CONTESTAZIONI L. 689/81 &amp; FONDAZIONI</div><div style="font-size:17px;font-weight:800;color:#b91c1c;">${(au.inadempientiContestatiL689 || []).length} inadempiente</div><div style="font-size:11px;color:#7f1d1d;">${esc((au.inadempientiContestatiL689 || []).join(', '))} · ${au.fondazioniEquiparateControllate || 28} fondazioni</div></div>
          <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:8px 10px;"><div style="font-size:10px;color:#64748b;font-weight:700;">REGISTRO NAZIONALE PARTITI</div><div style="font-size:17px;font-weight:800;color:#1d4ed8;">${fmtInt(PBP.meta.partitiRegistrati)} partiti</div><div style="font-size:11px;color:#475569;">${fmtInt(PBP.meta.deliberazioniCnt)} delibere · ${fmtInt(PBP.meta.relazioniAnnualiCnt)} relazioni (13–24)</div></div>
          <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:8px 10px;"><div style="font-size:10px;color:#64748b;font-weight:700;">CAMERA XIX LEGISLATURA</div><div style="font-size:17px;font-weight:800;color:#0f766e;">${fmtInt(cx.deputatiInCarica || 398)} deputati</div><div style="font-size:11px;color:#475569;">${fmtInt(PBP.meta.gruppiParlamentari)} gruppi · Anagrafe L. 441/82</div></div>
        </div>
        <div style="font-size:11.5px; color:#475569; margin-bottom:10px;"><strong>Richiamo Commissione Fondo Donne 10%:</strong> ${esc(au.notaFondoDonne || '')}</div>
        <div style="display:grid; grid-template-columns:1.2fr 1fr; gap:12px;">
          <div style="max-height:220px; overflow-y:auto; border:1px solid #e2e8f0; border-radius:8px; padding:8px 10px;">
            <div style="font-size:11.5px; font-weight:700; color:#0f172a; margin-bottom:6px;">Registro Nazionale Partiti Politici &amp; Statuti (${fmtInt(PBP.meta.partitiRegistrati)})</div>
            ${(PBP.registroPartiti || []).slice(0, 40).map(p => `<div style="display:flex;justify-content:space-between;gap:8px;padding:3px 0;border-top:1px solid #f1f5f9;font-size:11px;"><span><strong>${esc(p.nome)}</strong> <span style="color:#64748b;">(${esc(p.sezione.split('—')[0].trim())})</span></span><a href="${esc(p.statutoUrl)}" target="_blank" rel="noopener" style="white-space:nowrap;">Statuto ↗</a></div>`).join('')}
          </div>
          <div style="max-height:220px; overflow-y:auto; border:1px solid #e2e8f0; border-radius:8px; padding:8px 10px;">
            <div style="font-size:11.5px; font-weight:700; color:#0f172a; margin-bottom:6px;">Relazioni Annuali Rendiconti (2013–2024) &amp; Gruppi Camera XIX</div>
            ${(PBP.relazioniAnnuali || []).slice(0, 10).map(r => `<div style="display:flex;justify-content:space-between;gap:8px;padding:3px 0;border-top:1px solid #f1f5f9;font-size:11px;"><span>${esc(r.tit)}</span><a href="${esc(r.url)}" target="_blank" rel="noopener" style="white-space:nowrap;">PDF ↗</a></div>`).join('')}
            <div style="margin-top:8px; padding-top:6px; border-top:1px solid #cbd5e1; font-size:11px;">
              <strong>Composizione Gruppi Camera XIX:</strong> ${(cx.byGruppo || []).slice(0, 8).map(g => `${esc(g.gruppo.split('(')[0].trim())} (${g.seggi})`).join(' · ')}
            </div>
          </div>
        </div>
      `;
      body.appendChild(wrap);
    }
  }

  // ── 2. SOVVENZIONI & CONTRIBUTI REGIONALI (PARROCCHIE, SAGRE, PRO LOCO, COOP) ──
  function renderRegionaliTab(body, hooks) {
    destroyCharts();
    const R = window.MANCETTE_REGIONALI_DATA;
    if (!R || !R.meta) {
      body.innerHTML = `<div class="card" style="padding:20px;">Dati Sovvenzioni Regionali Art. 26–27 non disponibili.</div>`;
      return;
    }
    const m = R.meta;
    const isRec = st.regSec === 'recurring';
    const srcList = st.regSec === 'parrocchie' ? (R.parrocchie || [])
      : st.regSec === 'sagre' ? (R.sagreProLoco || [])
      : st.regSec === 'fondazioni' ? (R.fondAssocCoop || [])
      : (R.topRecurring || []);

    const q = (st.regQ || '').trim().toLowerCase();
    const list = srcList.filter(r => {
      if (st.regFilter && r.reg !== st.regFilter) return false;
      if (!isRec && st.regOnlyDirect && !r.isDirect) return false;
      if (q) {
        const hay = `${r.ben || r.nome} ${r.reg} ${r.cat} ${r.norma || ''} ${r.obj || ''} ${r.mod || ''} ${r.cf || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const pages = Math.max(1, Math.ceil(list.length / PAGE));
    if (st.regPage > pages) st.regPage = 1;
    const slice = list.slice((st.regPage - 1) * PAGE, st.regPage * PAGE);
    const regs = (R.byRegion || []).map(x => x.reg);
    const tn = R.regionalTabelloniNote || {};
    const portalByReg = {};
    (R.regionalPortals20 || []).forEach(p => { portalByReg[p.reg] = p; });

    body.innerHTML = `
      <div class="card" style="padding:12px 14px; margin-bottom:12px; border-left:4px solid #7c3aed; background:#faf5ff; font-size:12.5px; color:var(--slate-700); line-height:1.5;">
        <strong>Sovvenzioni &amp; Micro-Contributi Regionali e Locali Art. 26–27 — Copertura ${fmtInt(m.regionsCovered)}/20 Regioni Italiane:</strong>
        scansionati <strong>${fmtInt(m.rawRowsScanned)} atti</strong> dai portali Open Data ufficiali regionali (Sicilia, Emilia-Romagna, Puglia, Lombardia, Sardegna Laore 2022–25, Liguria 2020–25, Lazio Spettacoli/Cinema/Acquisti, Trentino APPAG, Basilicata ALSIA/FSE, Calabria, Umbria, Piemonte, Marche, Veneto, Toscana, FVG) integrati con il censimento Amministrazione Trasparente Art. 26 su tutte le 20 Regioni, estraendo <strong>${fmtInt(m.pgGrantsRetained)} contributi a Persone Giuridiche / Enti Civici</strong> (${fmtEur(m.pgGrantsEur)}, <strong>0 persone fisiche / 0 CF16</strong>).
        <div style="margin-top:6px; padding:7px 10px; background:#fff; border:1px solid #e9d5ff; border-radius:6px; font-size:11.5px;">
          <strong>Nota sui "Tabelloni" delle Leggi Finanziarie Regionali (es. ARS Sicilia FIT):</strong> oltre ai registri Art. 26–27 qui indicizzati, una quota rilevante di micro-finanziamenti a parrocchie e comuni transita nei maxiemendamenti regionali (es. in Sicilia il <em>Fondo Investimenti Territoriali</em> della Finanziaria 2027–29 ha raggiunto <strong>${fmtEur(tn.siciliaFitEur)}</strong>, di cui <strong>${fmtEur(tn.siciliaFitParrocchieEur)} alle parrocchie</strong> e <strong>${fmtEur(tn.siciliaFitComuniEur)} ai Comuni</strong> — consultabili sui portali ufficiali <a href="${esc(tn.arsUrl)}" target="_blank" rel="noopener">ARS Sicilia ↗</a> e <a href="${esc(tn.gursUrl)}" target="_blank" rel="noopener">GURS ↗</a>).
        </div>
        <details style="margin-top:8px;">
          <summary style="cursor:pointer; font-weight:700; color:#6d28d9; font-size:12px;">Mappa di copertura 20/20 Regioni Italiane &amp; Portali Open Data Art. 26–27 (clicca una Regione per filtrare)</summary>
          <div style="overflow-x:auto; margin-top:8px; background:#fff; border:1px solid #e9d5ff; border-radius:6px;">
            <table class="data-table" style="width:100%; font-size:11px;">
              <thead>
                <tr>
                  <th>Regione</th>
                  <th>Fonti Integrate</th>
                  <th style="text-align:right;">Righe Scansionate</th>
                  <th style="text-align:right;">Atti PG Estratti</th>
                  <th style="text-align:right;">Importo Totale</th>
                  <th style="text-align:right;">Parrocchie</th>
                  <th style="text-align:right;">Sagre/Pro Loco</th>
                  <th style="text-align:right;">Coop</th>
                  <th>Portale</th>
                </tr>
              </thead>
              <tbody>
                ${(R.byRegion || []).map(br => {
                  const pt = portalByReg[br.reg] || {};
                  return `<tr>
                    <td><button type="button" class="btn btn-outline btn-sm reg-pick-btn" data-reg="${esc(br.reg)}" style="font-size:10.5px; padding:1px 6px; font-weight:700;">${esc(br.reg)}</button></td>
                    <td style="color:var(--slate-600);">${esc(pt.tipo || 'Open Data + AT Art. 26')}</td>
                    <td style="text-align:right;">${fmtInt(br.rawRows)}</td>
                    <td style="text-align:right; font-weight:700;">${fmtInt(br.cnt)}</td>
                    <td style="text-align:right; font-weight:700; color:#7c3aed;">${fmtEur(br.eur)}</td>
                    <td style="text-align:right;">${fmtInt(br.parrocchie)}</td>
                    <td style="text-align:right;">${fmtInt(br.sagre)}</td>
                    <td style="text-align:right;">${fmtInt(br.coop)}</td>
                    <td>${pt.url ? `<a href="${esc(pt.url)}" target="_blank" rel="noopener" style="font-size:10.5px;">Apri ↗</a>` : '—'}</td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </details>
      </div>

      <div style="display:grid; grid-template-columns:repeat(4,1fr); gap:10px; margin-bottom:12px;">
        <div class="kpi-card" style="padding:10px 12px;">
          <div class="kpi-lbl">ATTI REGIONALI PG ESTRATTI</div>
          <div class="kpi-val" style="font-size:20px; color:var(--navy-900);">${fmtInt(m.pgGrantsRetained)}</div>
          <div class="kpi-sub">Da ${fmtInt(m.rawRowsScanned)} righe · ${fmtEur(m.pgGrantsEur)}</div>
        </div>
        <div class="kpi-card" style="padding:10px 12px;">
          <div class="kpi-lbl">PARROCCHIE, CHIESE &amp; ORATORI</div>
          <div class="kpi-val" style="font-size:20px; color:#7c3aed;">${fmtInt(m.parrocchieCnt)} atti</div>
          <div class="kpi-sub">Totale: <strong>${fmtEur(m.parrocchieEur)}</strong></div>
        </div>
        <div class="kpi-card" style="padding:10px 12px;">
          <div class="kpi-lbl">SAGRE, FESTE &amp; PRO LOCO</div>
          <div class="kpi-val" style="font-size:20px; color:#d97706;">${fmtInt(m.sagreCnt)} atti</div>
          <div class="kpi-sub">Totale: <strong>${fmtEur(m.sagreEur)}</strong></div>
        </div>
        <div class="kpi-card" style="padding:10px 12px;">
          <div class="kpi-lbl">FONDAZIONI, ASSOC. &amp; COOP</div>
          <div class="kpi-val" style="font-size:20px; color:#0f766e;">${fmtInt(m.fondAssocCoopCnt)} atti</div>
          <div class="kpi-sub">Totale: <strong>${fmtEur(m.fondAssocCoopEur)}</strong></div>
        </div>
      </div>

      <div class="card" style="padding:10px 12px; margin-bottom:10px; display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
        <div class="seg-control" style="flex-wrap:wrap;">
          <button type="button" class="seg-btn reg-sec-btn ${st.regSec === 'parrocchie' ? 'active' : ''}" data-rs="parrocchie">Parrocchie, Chiese &amp; Oratori (${fmtInt(m.parrocchieCnt)})</button>
          <button type="button" class="seg-btn reg-sec-btn ${st.regSec === 'sagre' ? 'active' : ''}" data-rs="sagre">Sagre, Feste &amp; Pro Loco (${fmtInt(m.sagreCnt)})</button>
          <button type="button" class="seg-btn reg-sec-btn ${st.regSec === 'fondazioni' ? 'active' : ''}" data-rs="fondazioni">Fondazioni, Associazioni &amp; Coop (Top ${fmtInt((R.fondAssocCoop || []).length)})</button>
          <button type="button" class="seg-btn reg-sec-btn ${st.regSec === 'recurring' ? 'active' : ''}" data-rs="recurring">Beneficiari Ricorrenti (Top 120)</button>
          ${window.FULL_ARCHIVES ? `<button type="button" class="seg-btn reg-sec-btn ${st.regSec === 'all60k' ? 'active' : ''}" data-rs="all60k" style="${st.regSec === 'all60k' ? '' : 'border-color:#0284c7;color:#0369a1;'}">Ricerca Integrale (${fmtInt(m.pgGrantsRetained)} atti PG)</button>` : ''}
        </div>
        <input type="text" id="reg-q" class="search-input" value="${esc(st.regQ)}" placeholder="Cerca parrocchia, pro loco, sagra, cooperativa, città..." style="flex:1; min-width:200px;" />
        <select id="reg-f-reg" class="filter-select" style="width:auto;">
          <option value="">Tutte le Regioni (${regs.length})</option>
          ${regs.map(rg => `<option value="${esc(rg)}" ${st.regFilter === rg ? 'selected' : ''}>${esc(rg)}</option>`).join('')}
        </select>
        ${!isRec ? `<label style="font-size:12px; display:flex; align-items:center; gap:4px; cursor:pointer;"><input type="checkbox" id="reg-dir" ${st.regOnlyDirect ? 'checked' : ''} /> Solo diretti / L.R.</label>` : ''}
        <button type="button" class="btn btn-outline btn-sm" id="reg-csv">CSV</button>
        ${hooks && hooks.addToReport ? `<button type="button" class="btn btn-primary btn-sm" id="reg-rep">+ Report</button>` : ''}
      </div>

      <div class="card" style="padding:0; overflow:hidden;">
        <div style="overflow-x:auto;">
          <table class="data-table" style="width:100%; font-size:12px;">
            <thead>
              ${isRec ? `
                <tr>
                  <th>Regione</th>
                  <th>Ente / Beneficiario Ricorrente</th>
                  <th>Categoria</th>
                  <th style="text-align:right;">N. Contributi</th>
                  <th style="text-align:right;">Totale Ricevuto</th>
                  <th>Anni</th>
                </tr>
              ` : `
                <tr>
                  <th>Regione / Anno</th>
                  <th>Beneficiario (Ente / PG)</th>
                  <th>Categoria</th>
                  <th style="text-align:right;">Importo</th>
                  <th>Norma / Modalità / Oggetto</th>
                  <th>Fonte</th>
                </tr>
              `}
            </thead>
            <tbody>
              ${slice.length ? (isRec ? slice.map(r => `
                <tr>
                  <td><strong>${esc(r.reg)}</strong></td>
                  <td><strong>${esc(r.nome)}</strong>${r.cf ? `<div style="font-size:10px; color:var(--slate-500);">CF/P.IVA: ${esc(r.cf)}</div>` : ''}</td>
                  <td style="font-size:11px;">${esc(r.cat)}</td>
                  <td style="text-align:right; font-weight:700;">${fmtInt(r.cnt)}</td>
                  <td style="text-align:right; font-weight:700; color:#7c3aed;">${fmtEur(r.eur)}</td>
                  <td style="font-size:11px;">${(r.years || []).join(', ') || '—'}</td>
                </tr>
              `).join('') : slice.map(r => `
                <tr>
                  <td style="white-space:nowrap;"><strong>${esc(r.reg)}</strong><br/><span style="font-size:10px; color:var(--slate-500);">${r.yr || '—'} · ${esc(r.ente)}</span></td>
                  <td style="max-width:250px;"><strong>${esc(r.ben)}</strong>${r.cf ? `<div style="font-size:10px; color:var(--slate-500);">CF/P.IVA: ${esc(r.cf)}</div>` : ''}</td>
                  <td style="font-size:11px;">${esc(r.cat)}</td>
                  <td style="text-align:right; font-weight:700; white-space:nowrap;">${r.eur > 0 ? fmtEur(r.eur) : '<em>vedi atto</em>'}</td>
                  <td style="max-width:340px; font-size:11px; color:var(--slate-600); line-height:1.35;">
                    ${r.isDirect ? '<span style="padding:1px 5px;border-radius:4px;font-size:9.5px;background:#fef3c7;color:#92400e;font-weight:700;margin-right:4px;">DIRETTO / L.R.</span>' : ''}
                    <strong>${esc(r.norma || r.mod || '')}</strong>${r.obj ? ' — ' + esc(r.obj) : ''}
                  </td>
                  <td style="white-space:nowrap;"><a href="${esc(r.url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="font-size:10.5px; padding:2px 7px;">Portale ↗</a></td>
                </tr>
              `).join('')) : `<tr><td colspan="6" style="text-align:center; padding:22px; color:var(--slate-500);">Nessun contributo trovato con i filtri selezionati.</td></tr>`}
            </tbody>
          </table>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 14px; font-size:12px; color:var(--slate-500); border-top:1px solid var(--slate-200);">
          <span>Mostrati ${list.length ? (st.regPage - 1) * PAGE + 1 : 0}–${Math.min(st.regPage * PAGE, list.length)} di ${fmtInt(list.length)} record</span>
          <div style="display:flex; gap:6px; align-items:center;">
            <button type="button" class="btn btn-outline btn-sm" id="reg-prev" ${st.regPage <= 1 ? 'disabled' : ''}>← Prec</button>
            <span>Pagina ${st.regPage} / ${pages}</span>
            <button type="button" class="btn btn-outline btn-sm" id="reg-next" ${st.regPage >= pages ? 'disabled' : ''}>Succ →</button>
          </div>
        </div>
      </div>
    `;

    body.querySelectorAll('.reg-sec-btn').forEach(b => {
      b.onclick = () => { st.regSec = b.dataset.rs; st.regPage = 1; renderRegionaliTab(body, hooks); };
    });
    body.querySelectorAll('.reg-pick-btn').forEach(b => {
      b.onclick = () => { st.regFilter = b.dataset.reg; st.regPage = 1; renderRegionaliTab(body, hooks); };
    });
    const rq = body.querySelector('#reg-q');
    if (rq) {
      let tm = null;
      rq.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { st.regQ = rq.value; st.regPage = 1; withFocusPreserved(body, () => renderRegionaliTab(body, hooks)); }, 180); };
    }
    body.querySelector('#reg-f-reg').onchange = (e) => { st.regFilter = e.target.value; st.regPage = 1; renderRegionaliTab(body, hooks); };
    const rdir = body.querySelector('#reg-dir');
    if (rdir) rdir.onchange = (e) => { st.regOnlyDirect = e.target.checked; st.regPage = 1; renderRegionaliTab(body, hooks); };
    body.querySelector('#reg-prev').onclick = () => { if (st.regPage > 1) { st.regPage--; renderRegionaliTab(body, hooks); } };
    body.querySelector('#reg-next').onclick = () => { if (st.regPage < pages) { st.regPage++; renderRegionaliTab(body, hooks); } };
    body.querySelector('#reg-csv').onclick = () => exportCsv(
      isRec ? ['Regione', 'Beneficiario', 'Categoria', 'N. Atti', 'Totale EUR', 'Anni'] : ['Regione', 'Anno', 'Ente', 'Beneficiario', 'CF/P.IVA', 'Categoria', 'Importo EUR', 'Norma', 'Oggetto'],
      isRec ? list.map(r => [r.reg, r.nome, r.cat, r.cnt, Math.round(r.eur), (r.years || []).join(',')]) : list.map(r => [r.reg, r.yr, r.ente, r.ben, r.cf, r.cat, Math.round(r.eur), r.norma, r.obj]),
      `sovvenzioni_regionali_${st.regSec}.csv`
    );
    const rrep = body.querySelector('#reg-rep');
    if (rrep && hooks && hooks.addToReport) {
      rrep.onclick = () => hooks.addToReport({
        title: `Sovvenzioni Regionali Art. 26–27 — ${st.regSec.toUpperCase()} (${fmtInt(list.length)} record)`,
        subtitle: `Portali Open Data ufficiali & AT Art. 26–27 (${fmtInt(m.regionsCovered)}/20 Regioni Italiane) · GDPR 0-PF/0-CF16`,
        headers: isRec ? ['Regione', 'Ente', 'Categoria', 'N. Atti', 'Totale €'] : ['Regione/Anno', 'Beneficiario', 'Categoria', 'Importo €', 'Norma / Oggetto'],
        rows: list.slice(0, 50).map(r => isRec ? [r.reg, r.nome, r.cat, fmtInt(r.cnt), fmtEur(r.eur)] : [`${r.reg} (${r.yr || '—'})`, r.ben, r.cat, r.eur > 0 ? fmtEur(r.eur) : 'vedi atto', (r.norma || r.obj || '').slice(0, 90)]),
      });
    }

    if (st.regSec === 'all60k' && window.FULL_ARCHIVES) {
      const tbodies = body.querySelectorAll('table tbody');
      const targetBody = tbodies[tbodies.length - 1];
      window.FULL_ARCHIVES.searchSovvenzioni(st.regQ || '', { reg: st.regFilter || '', limit: 120 }).then((res) => {
        if (st.regSec !== 'all60k' || !targetBody) return;
        const fRows = res.rows || [];
        targetBody.innerHTML = fRows.length ? fRows.map(r => `
          <tr>
            <td style="white-space:nowrap;"><strong>${esc(r.reg)}</strong><br/><span style="font-size:10px; color:var(--slate-500);">${r.yr || '—'} · ${esc(r.ente)}</span></td>
            <td><strong>${esc(r.ben)}</strong>${r.cf ? `<div style="font-size:10px; color:var(--slate-500);">CF/P.IVA: <code>${esc(r.cf)}</code></div>` : ''}</td>
            <td style="font-size:11px;">${esc(r.cat)}</td>
            <td style="text-align:right; font-weight:700; color:#7c3aed; white-space:nowrap;">${r.eur > 0 ? fmtEur(r.eur) : '—'}</td>
            <td style="font-size:11px; color:var(--slate-600); max-width:260px;">${esc(r.obj || '—')}</td>
            <td style="font-size:10.5px; color:#0284c7;">Archivio 60k (${fmtInt(res.total)} match)</td>
          </tr>
        `).join('') : `<tr><td colspan="6" style="text-align:center; padding:22px; color:var(--slate-500);">Nessun contributo trovato tra tutti i <strong>${fmtInt(res.indexedTotal)}</strong> atti PG regionali.</td></tr>`;
        body.querySelector('#reg-csv').onclick = () => exportCsv(
          ['Regione', 'Anno', 'Ente', 'Beneficiario', 'CF/P.IVA', 'Categoria', 'Importo EUR', 'Oggetto'],
          fRows.map(r => [r.reg, r.yr, r.ente, r.ben, r.cf, r.cat, r.eur, r.obj]),
          'sovvenzioni_regionali_integrale_60k.csv'
        );
      }).catch(() => {});
    }


  }

  // ── 3. REGISTRO NAZIONALE AIUTI DI STATO (RNA MiMIT 2025–2026) + CONSULENZE PA PERLAPA ──
  function renderRnaTab(body, hooks) {
    destroyCharts();
    const A = window.RNA_MISURE_DATA || { meta: {}, adHocNamed: [], regionalRegimes: [] };
    const RI = window.RNA_AIUTI_INDIV_DATA || null;
    const PL = window.PERLAPA_CONSULENZE_DATA || null;
    const FTS = window.EU_FTS_DATA || null;
    const m = A.meta || {};
    const riM = (RI && RI.meta) || {};
    const plM = (PL && PL.meta) || {};
    const ftsM = (FTS && FTS.meta) || {};

    // Default to individual PG aids if available and user hasn't picked a sub-tab yet
    if (!st.rnaSec) st.rnaSec = RI ? 'indiv_pg' : 'adhoc';
    const sec = st.rnaSec;
    const q = (st.rnaQ || '').trim().toLowerCase();

    let src = [];
    if (sec === 'indiv_pg') src = (RI && RI.topFirms) || [];
    else if (sec === 'indiv_single') src = (RI && RI.topSingleGrants) || [];
    else if (sec === 'eu_fts') src = (FTS && FTS.topBeneficiaries) || [];
    else if (sec === 'perlapa') src = (PL && PL.topContracts) || [];
    else if (sec === 'perlapa_firms') src = (PL && PL.topFirms) || [];
    else if (sec === 'adhoc') src = A.adHocNamed || [];
    else src = A.regionalRegimes || [];

    const list = src.filter(r => {
      if (!q) return true;
      if (sec === 'indiv_pg') return `${r.cf} ${r.ben} ${r.reg} ${r.topAuth} ${r.topStrum}`.toLowerCase().includes(q);
      if (sec === 'indiv_single') return `${r.cf} ${r.ben} ${r.reg} ${r.auth} ${r.tit} ${r.cor} ${r.cup}`.toLowerCase().includes(q);
      if (sec === 'eu_fts') return `${r.cf} ${r.nome} ${r.reg} ${r.city} ${r.prog} ${r.btype}`.toLowerCase().includes(q);
      if (sec === 'perlapa') return `${r.pa} ${r.cf} ${r.nome} ${r.rag} ${r.yr}`.toLowerCase().includes(q);
      if (sec === 'perlapa_firms') return `${r.cf} ${r.nome} ${r.topRag}`.toLowerCase().includes(q);
      return `${r.auth} ${r.uff} ${r.tit} ${r.car} ${r.tipo}`.toLowerCase().includes(q);
    });
    const pages = Math.max(1, Math.ceil(list.length / PAGE));
    if (st.rnaPage > pages) st.rnaPage = 1;
    const slice = list.slice((st.rnaPage - 1) * PAGE, st.rnaPage * PAGE);

    const isIndiv = sec === 'indiv_pg' || sec === 'indiv_single';
    const isPerla = sec === 'perlapa' || sec === 'perlapa_firms';
    const isFts = sec === 'eu_fts';

    body.innerHTML = `
      <div class="card" style="padding:12px 14px; margin-bottom:12px; border-left:4px solid #0f766e; background:#f0fdfa; font-size:12.5px; color:var(--slate-700); line-height:1.5;">
        <strong>Aiuti di Stato Individuali RNA (${esc(riM.period || '2017–2026')}), Fondi UE Diretti Bruxelles (FTS 2014–2025 · 12 anni) &amp; Consulenze Esterne PA (PerlaPA 2014–2026 — solo PG):</strong>
        estratti <strong>${fmtInt(riM.pgGrantsRetained || 0)} aiuti RNA PG</strong> su <strong>${fmtInt(riM.pgUniqueFirms || 0)} imprese</strong> (<strong>${fmtEur(riM.totalNominalEur || 0)}</strong> · ${fmtInt(riM.pgIndexedGzip || 0)} ricercabili per P.IVA · ${fmtInt(riM.crossAnacCount || 0)} ANAC · ${fmtInt(riM.crossDonCount || 0)} Donatori) + <strong>${fmtInt(ftsM.totalGrantsIT || 0)} grant diretti UE FTS</strong> su <strong>${fmtInt(ftsM.uniqueBeneficiariesPG || 0)} enti/imprese PG</strong> (<strong>${fmtEur(ftsM.totalEur || 0)}</strong>) + <strong>${fmtInt(plM.totalContracts || 0)} incarichi PerlaPA PG</strong> (<strong>${fmtEur(plM.totalEur || 0)}</strong> · GDPR 0-CF16).
      </div>

      <div style="display:grid; grid-template-columns:repeat(4,1fr); gap:10px; margin-bottom:12px;">
        <div class="kpi-card" style="padding:10px 12px;">
          <div class="kpi-lbl">AIUTI INDIVIDUALI RNA (17–26)</div>
          <div class="kpi-val" style="font-size:20px; color:#0f766e;">${fmtEur(riM.totalNominalEur || 0)}</div>
          <div class="kpi-sub">${fmtInt(riM.pgGrantsRetained || 0)} aiuti · ${fmtInt(riM.pgIndexedGzip || 0)} PG per P.IVA</div>
        </div>
        <div class="kpi-card" style="padding:10px 12px;">
          <div class="kpi-lbl">FONDI UE DIRETTI FTS (14–25)</div>
          <div class="kpi-val" style="font-size:20px; color:#0284c7;">${fmtEur(ftsM.totalEur || 0)}</div>
          <div class="kpi-sub">${fmtInt(ftsM.totalGrantsIT || 0)} grant · ${fmtInt(ftsM.uniqueBeneficiariesPG || 0)} PG Italia</div>
        </div>
        <div class="kpi-card" style="padding:10px 12px;">
          <div class="kpi-lbl">CONSULENZE PA PERLAPA (SOLO PG)</div>
          <div class="kpi-val" style="font-size:20px; color:#7c3aed;">${fmtInt(plM.totalContracts || 0)} incarichi</div>
          <div class="kpi-sub">${fmtInt(plM.uniqueFirms || 0)} società · ${fmtEur(plM.totalEur || 0)} (2014–26)</div>
        </div>
        <div class="kpi-card" style="padding:10px 12px;">
          <div class="kpi-lbl">MISURE AD HOC FUORI BANDO</div>
          <div class="kpi-val" style="font-size:20px; color:#dc2626;">${fmtInt(m.adHocTotal || 0)} misure</div>
          <div class="kpi-sub">Su ${fmtInt(m.totalMeasures || 0)} misure RNA (${fmtInt(m.uniqueAuthorities || 0)} enti)</div>
        </div>
      </div>

      <div class="card" style="padding:10px 12px; margin-bottom:10px; display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
        <div class="seg-control" style="flex-wrap:wrap;">
          ${RI ? `<button type="button" class="seg-btn rna-sec-btn ${sec === 'indiv_pg' ? 'active' : ''}" data-rn="indiv_pg">Aiuti Individuali PG (${fmtInt(riM.pgIndexedGzip || 0)})</button>` : ''}
          ${RI ? `<button type="button" class="seg-btn rna-sec-btn ${sec === 'indiv_single' ? 'active' : ''}" data-rn="indiv_single">Grandi Singoli Aiuti (Top 250)</button>` : ''}
          ${FTS ? `<button type="button" class="seg-btn rna-sec-btn ${sec === 'eu_fts' ? 'active' : ''}" data-rn="eu_fts">Fondi UE Diretti FTS (${fmtInt(ftsM.uniqueBeneficiariesPG || 0)} PG)</button>` : ''}
          ${PL ? `<button type="button" class="seg-btn rna-sec-btn ${sec === 'perlapa_firms' ? 'active' : ''}" data-rn="perlapa_firms">Consulenze PA · Società (${fmtInt(plM.uniqueFirms || 0)})</button>` : ''}
          ${PL ? `<button type="button" class="seg-btn rna-sec-btn ${sec === 'perlapa' ? 'active' : ''}" data-rn="perlapa">Consulenze PA · Incarichi (${fmtInt(plM.totalContracts || 0)})</button>` : ''}
          <button type="button" class="seg-btn rna-sec-btn ${sec === 'adhoc' ? 'active' : ''}" data-rn="adhoc">Misure Ad Hoc (${fmtInt(m.adHocTotal || 0)})</button>
          <button type="button" class="seg-btn rna-sec-btn ${sec === 'regimes' ? 'active' : ''}" data-rn="regimes">Regimi RNA</button>
        </div>
        <input type="text" id="rna-q" class="search-input" value="${esc(st.rnaQ)}" placeholder="${isFts ? `Cerca università, impresa, P.IVA, Horizon, CEF, LIFE (${fmtInt(ftsM.uniqueBeneficiariesPG || 0)} PG Italia, 2014–2025)...` : (isPerla ? 'Cerca società di consulenza, P.IVA, PA committente (2014–2026)...' : 'Cerca P.IVA 11 cifre, impresa, regione, ente concedente (2017–2026)...')}" style="flex:1; min-width:220px;" />
        ${(sec === 'indiv_pg' || isPerla || isFts) ? `<button type="button" class="btn btn-primary btn-sm" id="rna-full-search">Cerca in tutto l'archivio →</button>` : ''}
        <button type="button" class="btn btn-outline btn-sm" id="rna-csv">CSV</button>
      </div>

      <div id="rna-full-res"></div>

      <div class="card" style="padding:0; overflow:hidden;">
        <div style="overflow-x:auto;">
          <table class="data-table" style="width:100%; font-size:12px;">
            <thead>
              ${sec === 'indiv_pg' ? `
                <tr>
                  <th>Impresa / Ente PG &amp; P.IVA</th>
                  <th>Regione</th>
                  <th style="text-align:right;">N° Aiuti</th>
                  <th style="text-align:right;">Elemento Aiuto (€)</th>
                  <th style="text-align:right;">Nominale (€)</th>
                  <th>Principale Concedente &amp; Strumento</th>
                </tr>
              ` : sec === 'indiv_single' ? `
                <tr>
                  <th>Data / COR</th>
                  <th>Beneficiario PG &amp; P.IVA</th>
                  <th>Concedente &amp; Progetto</th>
                  <th style="text-align:right;">Elemento / Nominale</th>
                  <th>Atto</th>
                </tr>
              ` : isFts ? `
                <tr>
                  <th>Beneficiario Italiano PG (UE FTS) &amp; P.IVA</th>
                  <th>Regione / Città</th>
                  <th style="text-align:right;">Grant</th>
                  <th style="text-align:right;">Fondi Diretti UE (€)</th>
                  <th>Programma UE Principale (Horizon/CEF/LIFE)</th>
                </tr>
              ` : sec === 'perlapa_firms' ? `
                <tr>
                  <th>Società / Ente Consulente PG &amp; P.IVA</th>
                  <th style="text-align:right;">N° Incarichi</th>
                  <th style="text-align:right;">PA Diverse</th>
                  <th style="text-align:right;">Compensi Totali (€)</th>
                  <th>Incroci &amp; Principale Oggetto</th>
                </tr>
              ` : sec === 'perlapa' ? `
                <tr>
                  <th>Anno</th>
                  <th>PA Committente</th>
                  <th>Società Consulente PG &amp; P.IVA</th>
                  <th>Oggetto Incarico</th>
                  <th style="text-align:right;">Compenso (€)</th>
                </tr>
              ` : `
                <tr>
                  <th>Codice CAR / Data</th>
                  <th>Autorità Concedente</th>
                  <th>Tipo Misura</th>
                  <th>Titolo Misura / Intervento</th>
                  <th>Atto</th>
                </tr>
              `}
            </thead>
            <tbody>
              ${slice.length ? (sec === 'indiv_pg' ? slice.map(r => `
                <tr>
                  <td><strong>${esc(r.ben)}</strong>${r.isPart ? ' <span style="padding:1px 5px;border-radius:4px;font-size:9.5px;background:#fef3c7;color:#92400e;font-weight:700;">PARTECIPATA PA</span>' : ''}<div style="font-size:10.5px;color:var(--slate-500);font-family:monospace;">P.IVA ${esc(r.cf)} · Ultimo: ${esc(r.lastDt || '—')}</div></td>
                  <td>${esc(r.reg)}</td>
                  <td style="text-align:right;font-weight:700;">${fmtInt(r.cnt)}${r.adhoc ? `<div style="font-size:10px;color:#dc2626;">${r.adhoc} Ad-Hoc</div>` : ''}</td>
                  <td style="text-align:right;font-weight:800;color:#0f766e;white-space:nowrap;">${fmtEur(r.el)}</td>
                  <td style="text-align:right;color:var(--slate-600);white-space:nowrap;">${fmtEur(r.nom)}</td>
                  <td style="max-width:260px;font-size:11px;"><strong>${esc(r.topAuth || '—')}</strong><div style="color:var(--slate-500);">${esc(r.topStrum || '')}</div></td>
                </tr>
              `).join('') : sec === 'indiv_single' ? slice.map(r => `
                <tr>
                  <td style="white-space:nowrap;"><strong>${esc(r.dt || '—')}</strong><div style="font-size:10px;color:var(--slate-500);">COR ${esc(r.cor)}</div></td>
                  <td><strong>${esc(r.ben)}</strong><div style="font-size:10.5px;color:var(--slate-500);font-family:monospace;">P.IVA ${esc(r.cf)} · ${esc(r.reg)}</div></td>
                  <td style="max-width:340px;font-size:11.5px;">${r.adhoc ? '<span style="padding:1px 5px;border-radius:4px;font-size:9.5px;background:#fee2e2;color:#991b1b;font-weight:700;margin-right:4px;">AD HOC</span>' : ''}<strong>${esc(r.auth)}</strong><div style="color:var(--slate-600);">${esc(r.tit)}</div></td>
                  <td style="text-align:right;white-space:nowrap;"><strong style="color:#0f766e;">${fmtEur(r.el)}</strong><div style="font-size:10.5px;color:var(--slate-500);">Nom. ${fmtEur(r.nom)}</div></td>
                  <td><a href="${esc(r.url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="font-size:10.5px;padding:2px 7px;">RNA ↗</a></td>
                </tr>
              `).join('') : isFts ? slice.map(r => `
                <tr>
                  <td>
                    <strong>${esc(r.nome)}</strong>
                    ${r.anacEur > 0 ? ` <span style="padding:1px 5px;border-radius:4px;font-size:9.5px;background:#dbeafe;color:#1d4ed8;font-weight:700;">ANAC ${fmtEur(r.anacEur)}</span>` : ''}
                    ${r.donEur > 0 ? ` <span style="padding:1px 5px;border-radius:4px;font-size:9.5px;background:#fee2e2;color:#991b1b;font-weight:700;">DONATORE ${fmtEur(r.donEur)}</span>` : ''}
                    ${r.isPart ? ' <span style="padding:1px 5px;border-radius:4px;font-size:9.5px;background:#fef3c7;color:#92400e;font-weight:700;">PARTECIPATA</span>' : ''}
                    <div style="font-size:10.5px;color:var(--slate-500);font-family:monospace;">${r.cf ? 'P.IVA ' + esc(r.cf) + ' · ' : ''}${esc(r.btype || 'PG')} · Anni: ${(r.years || []).join(', ')}</div>
                  </td>
                  <td style="font-size:11px;"><strong>${esc(r.reg)}</strong>${r.city ? `<div style="color:var(--slate-500);">${esc(r.city)}</div>` : ''}</td>
                  <td style="text-align:right;font-weight:700;">${fmtInt(r.cnt)}</td>
                  <td style="text-align:right;font-weight:800;color:#0284c7;white-space:nowrap;">${fmtEur(r.eur)}</td>
                  <td style="max-width:340px;font-size:11px;"><strong>${esc(r.prog)}</strong>${r.subj ? `<div style="color:var(--slate-500);">${esc(r.subj)}</div>` : ''}</td>
                </tr>
              `).join('') : sec === 'perlapa_firms' ? slice.map(r => `
                <tr>
                  <td><strong>${esc(r.nome)}</strong>${r.isPart ? ' <span style="padding:1px 5px;border-radius:4px;font-size:9.5px;background:#fef3c7;color:#92400e;font-weight:700;">PARTECIPATA</span>' : ''}<div style="font-size:10.5px;color:var(--slate-500);font-family:monospace;">P.IVA ${esc(r.cf)} · Anni: ${(r.years || []).join(', ')}</div></td>
                  <td style="text-align:right;font-weight:700;">${fmtInt(r.cnt)}</td>
                  <td style="text-align:right;">${fmtInt(r.nPa)}</td>
                  <td style="text-align:right;font-weight:800;color:#7c3aed;white-space:nowrap;">${fmtEur(r.eur)}</td>
                  <td style="max-width:320px;font-size:11px;">${r.rnaEur > 0 ? `<span style="padding:1px 5px;border-radius:4px;font-size:9.5px;background:#dcfce7;color:#166534;font-weight:700;margin-right:4px;">RNA ${fmtEur(r.rnaEur)}</span>` : ''}${esc(r.topRag || '—')}</td>
                </tr>
              `).join('') : sec === 'perlapa' ? slice.map(r => `
                <tr>
                  <td style="white-space:nowrap;font-weight:700;">${esc(r.yr)}</td>
                  <td style="max-width:210px;"><strong>${esc(r.pa)}</strong></td>
                  <td><strong>${esc(r.nome)}</strong><div style="font-size:10.5px;color:var(--slate-500);font-family:monospace;">P.IVA ${esc(r.cf)}</div></td>
                  <td style="max-width:320px;font-size:11.5px;">${esc(r.rag || '—')}${!r.noConf ? ' <span style="padding:1px 5px;border-radius:4px;font-size:9.5px;background:#fee2e2;color:#991b1b;font-weight:700;">No att. conflitto</span>' : ''}</td>
                  <td style="text-align:right;font-weight:800;color:#7c3aed;white-space:nowrap;">${fmtEur(r.eur)}</td>
                </tr>
              `).join('') : slice.map(r => `
                <tr>
                  <td style="white-space:nowrap;"><strong>CAR ${esc(r.car)}</strong><br/><span style="font-size:10px; color:var(--slate-500);">${esc(r.dt || '—')}</span></td>
                  <td style="max-width:240px;"><strong>${esc(r.auth)}</strong>${r.uff ? `<div style="font-size:10px; color:var(--slate-500);">${esc(r.uff)}</div>` : ''}</td>
                  <td style="white-space:nowrap;"><span style="padding:2px 6px;border-radius:4px;font-size:10px;font-weight:700;background:${sec === 'adhoc' ? '#fee2e2' : '#e0f2fe'};color:${sec === 'adhoc' ? '#991b1b' : '#0369a1'};">${esc(r.tipo)}</span></td>
                  <td style="max-width:380px; font-size:11.5px; color:var(--slate-700);">${esc(r.tit)}</td>
                  <td style="white-space:nowrap;"><a href="${esc(r.url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="font-size:10.5px; padding:2px 7px;">Norma / RNA ↗</a></td>
                </tr>
              `).join('')) : `<tr><td colspan="6" style="text-align:center; padding:22px; color:var(--slate-500);">Nessun risultato nei Top 250 in RAM — premi <strong>"Cerca in tutto l'archivio →"</strong> per interrogare tutte le ${isPerla ? fmtInt(plM.totalContracts || 4977) + ' consulenze PG' : fmtInt(riM.pgIndexedGzip || 345332) + ' imprese PG'}!</td></tr>`}
            </tbody>
          </table>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 14px; font-size:12px; color:var(--slate-500); border-top:1px solid var(--slate-200);">
          <span>Mostrati ${list.length ? (st.rnaPage - 1) * PAGE + 1 : 0}–${Math.min(st.rnaPage * PAGE, list.length)} di ${fmtInt(list.length)} record</span>
          <div style="display:flex; gap:6px; align-items:center;">
            <button type="button" class="btn btn-outline btn-sm" id="rna-prev" ${st.rnaPage <= 1 ? 'disabled' : ''}>← Prec</button>
            <span>Pagina ${st.rnaPage} / ${pages}</span>
            <button type="button" class="btn btn-outline btn-sm" id="rna-next" ${st.rnaPage >= pages ? 'disabled' : ''}>Succ →</button>
          </div>
        </div>
      </div>
    `;

    body.querySelectorAll('.rna-sec-btn').forEach(b => {
      b.onclick = () => { st.rnaSec = b.dataset.rn; st.rnaPage = 1; renderRnaTab(body, hooks); };
    });
    const rq = body.querySelector('#rna-q');
    if (rq) {
      let tm = null;
      rq.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { st.rnaQ = rq.value; st.rnaPage = 1; withFocusPreserved(body, () => renderRnaTab(body, hooks)); }, 180); };
    }
    const fullBtn = body.querySelector('#rna-full-search');
    if (fullBtn && window.FULL_ARCHIVES) {
      fullBtn.onclick = async () => {
        const box = body.querySelector('#rna-full-res');
        const qv = (st.rnaQ || '').trim();
        if (!box) return;
        box.innerHTML = `<div class="card" style="padding:12px;margin-bottom:10px;color:var(--slate-600);">Ricerca nell'archivio integrale compresso in corso...</div>`;
        try {
          if (isFts) {
            const res = await window.FULL_ARCHIVES.searchEuFts(qv, { limit: 40 });
            box.innerHTML = `<div class="card" style="padding:12px 14px;margin-bottom:10px;border-left:4px solid #0284c7;background:#f0f9ff;">
              <div style="font-weight:700;margin-bottom:6px;">Archivio Integrale Fondi UE Diretti FTS (${fmtInt(res.indexedTotal)} PG Italia · 2023–25): <strong>${fmtInt(res.total)}</strong> riscontri · Totale ${fmtEur(res.totalEur)}</div>
              <div style="max-height:260px;overflow-y:auto;font-size:11.5px;">${(res.rows || []).map(x => `<div style="padding:4px 0;border-top:1px solid #bae6fd;"><strong>${esc(x.nome)}</strong>${x.cf ? ` (P.IVA <code>${esc(x.cf)}</code>)` : ''} · ${esc(x.reg)} · <strong>${fmtEur(x.eur)}</strong> (${x.cnt} grant ${esc(x.years)}) — ${esc(x.prog)}</div>`).join('') || 'Nessun riscontro.'}</div>
            </div>`;
          } else if (isPerla) {
            const res = await window.FULL_ARCHIVES.searchPerlapa(qv, { limit: 40 });
            box.innerHTML = `<div class="card" style="padding:12px 14px;margin-bottom:10px;border-left:4px solid #7c3aed;background:#faf5ff;">
              <div style="font-weight:700;margin-bottom:6px;">Archivio Integrale PerlaPA (${fmtInt(res.indexedTotal)} incarichi PG): <strong>${fmtInt(res.total)}</strong> riscontri · Totale ${fmtEur(res.totalEur)}</div>
              <div style="max-height:260px;overflow-y:auto;font-size:11.5px;">${(res.rows || []).map(x => `<div style="padding:4px 0;border-top:1px solid #e9d5ff;"><strong>${esc(x.nome)}</strong> (P.IVA <code>${esc(x.cf)}</code>) · <strong>${fmtEur(x.eur)}</strong> · ${esc(x.pa)} (${x.yr}) — ${esc(x.rag)}</div>`).join('') || 'Nessun riscontro.'}</div>
            </div>`;
          } else {
            const res = await window.FULL_ARCHIVES.searchRnaAiutiPg(qv, { limit: 40 });
            box.innerHTML = `<div class="card" style="padding:12px 14px;margin-bottom:10px;border-left:4px solid #0f766e;background:#f0fdfa;">
              <div style="font-weight:700;margin-bottom:6px;">Archivio Integrale RNA MiMIT (${fmtInt(res.indexedTotal)} imprese PG ≥ € 20k): <strong>${fmtInt(res.total)}</strong> riscontri</div>
              <div style="max-height:260px;overflow-y:auto;font-size:11.5px;">${(res.rows || []).map(x => `<div style="padding:4px 0;border-top:1px solid #ccfbf1;"><strong>${esc(x.ben)}</strong> (P.IVA <code>${esc(x.cf)}</code> · ${esc(x.reg)}) · <strong>${fmtEur(x.el)}</strong> el. aiuto (nom. ${fmtEur(x.nom)}) · ${x.cnt} aiuti · ${esc(x.topAuth)}</div>`).join('') || 'Nessun riscontro.'}</div>
            </div>`;
          }
        } catch (e) {
          box.innerHTML = `<div class="card" style="padding:10px;margin-bottom:10px;color:#b91c1c;">Errore archivio: ${esc(e.message || e)}</div>`;
        }
      };
    }
    body.querySelector('#rna-prev').onclick = () => { if (st.rnaPage > 1) { st.rnaPage--; renderRnaTab(body, hooks); } };
    body.querySelector('#rna-next').onclick = () => { if (st.rnaPage < pages) { st.rnaPage++; renderRnaTab(body, hooks); } };
    body.querySelector('#rna-csv').onclick = () => {
      if (sec === 'indiv_pg') exportCsv(['P.IVA', 'Beneficiario', 'Regione', 'Aiuti', 'Elemento_EUR', 'Nominale_EUR', 'Concedente'], list.map(r => [r.cf, r.ben, r.reg, r.cnt, r.el, r.nom, r.topAuth]), 'rna_aiuti_individuali_pg.csv');
      else if (isFts) exportCsv(['P.IVA', 'Beneficiario', 'Regione', 'Citta', 'Tipo', 'Grant', 'EUR_UE_Diretti', 'Programma'], list.map(r => [r.cf, r.nome, r.reg, r.city, r.btype, r.cnt, r.eur, r.prog]), 'fondi_ue_diretti_fts_italia.csv');
      else if (isPerla) exportCsv(['Anno', 'PA', 'P.IVA', 'Societa', 'Compenso_EUR', 'Oggetto'], list.map(r => [r.yr || (r.years || []).join('-'), r.pa || r.nPa, r.cf, r.nome, r.eur, r.rag || r.topRag]), 'perlapa_consulenze_pg.csv');
      else exportCsv(['CAR', 'Data', 'Autorità', 'Ufficio', 'Tipo Misura', 'Titolo', 'URL'], list.map(r => [r.car, r.dt, r.auth, r.uff, r.tipo, r.tit, r.url]), `rna_misure_${sec}.csv`);
    };
  }

  // ── 4. 5×1000 NAZIONALE (AGENZIA ENTRATE) & BENCHMARK TERZO SETTORE / RUNTS ─
  function renderCinquePerMilleTab(body, hooks) {
    destroyCharts();
    const C = window.CINQUE_PER_MILLE_DATA;
    if (!C || !C.meta) {
      body.innerHTML = `<div class="card" style="padding:20px;">Dati 5×1000 nazionale non disponibili.</div>`;
      return;
    }
    const m = C.meta;
    const sec = st.c5Sec;
    const rawList = sec === 'ldb' ? (C.ldbBenchmark || [])
      : sec === 'reg' ? (C.regBenchmark || [])
      : sec === 'fond' ? (C.topFondazioni || [])
      : (C.topNational || []);

    const q = (st.c5Q || '').trim().toLowerCase();
    const list = rawList.filter(r => {
      if (st.c5Reg && String(r.reg || '').toUpperCase() !== String(st.c5Reg).toUpperCase()) return false;
      if (!q) return true;
      return `${r.ben || r.nome} ${r.nome5 || ''} ${r.cf || r.cf5 || ''} ${r.com || r.com5 || ''} ${r.pr || r.pr5 || ''} ${r.cat || r.cat5 || ''}`.toLowerCase().includes(q);
    });
    const pages = Math.max(1, Math.ceil(list.length / PAGE));
    if (st.c5Page > pages) st.c5Page = 1;
    const slice = list.slice((st.c5Page - 1) * PAGE, st.c5Page * PAGE);
    const regs = (C.byRegion || []).map(x => x.reg);

    body.innerHTML = `
      <div class="card" style="padding:12px 14px; margin-bottom:12px; border-left:4px solid #d97706; background:#fffbeb; font-size:12.5px; color:var(--slate-700); line-height:1.5;">
        <strong>5×1000 Nazionale (Agenzia delle Entrate, AF ${m.annoFinanziario} agg. ${esc(m.updatedSource)}) &amp; Benchmark Automatico Terzo Settore / RUNTS:</strong>
        indicizzati tutti gli <strong>${fmtInt(m.totalEntities)} enti italiani</strong> (<strong>${fmtInt(m.totalScelte)} firme</strong>, <strong>${fmtEur(m.totalEur)}</strong> — <a href="${esc(m.sourceUrl)}" target="_blank" rel="noopener">Agenzia delle Entrate ↗</a>).
        Il 5×1000 misura il <em>consenso civico spontaneo</em> di fondazioni e associazioni: confrontarlo automaticamente con i contributi diretti senza gara in Legge di Bilancio o nelle Regioni evidenzia subito gli enti ad altissima dipendenza da fondi discrezionali rispetto al seguito reale (con link diretto alla scheda <strong>RUNTS</strong> del Ministero del Lavoro).
      </div>

      <div style="display:grid; grid-template-columns:repeat(4,1fr); gap:10px; margin-bottom:12px;">
        <div class="kpi-card" style="padding:10px 12px;">
          <div class="kpi-lbl">ENTI AMMESSI 5×1000 ITALIA</div>
          <div class="kpi-val" style="font-size:20px; color:#d97706;">${fmtInt(m.totalEntities)}</div>
          <div class="kpi-sub">${fmtInt(m.totalScelte)} firme · ${fmtEur(m.totalEur)}</div>
        </div>
        <div class="kpi-card" style="padding:10px 12px;">
          <div class="kpi-lbl">TEST MANOVRA VS 5×1000</div>
          <div class="kpi-val" style="font-size:20px; color:#dc2626;">${fmtInt(m.ldbMatched)} enti</div>
          <div class="kpi-sub">Rapporto automatico Contributo / 5×1000</div>
        </div>
        <div class="kpi-card" style="padding:10px 12px;">
          <div class="kpi-lbl">TEST REGIONALI VS 5×1000</div>
          <div class="kpi-val" style="font-size:20px; color:#7c3aed;">${fmtInt(m.regMatched)} enti</div>
          <div class="kpi-sub">Incrociati su CF con Art. 26 Regionali</div>
        </div>
        <div class="kpi-card" style="padding:10px 12px;">
          <div class="kpi-lbl">REGISTRO TERZO SETTORE (RUNTS)</div>
          <div class="kpi-val" style="font-size:15px; margin-top:4px;"><a href="${esc(m.runtsUrl)}" target="_blank" rel="noopener" style="color:#0284c7;">Ricerca ufficiale RUNTS ↗</a></div>
          <div class="kpi-sub">Bilanci, statuti e organi sociali ETS</div>
        </div>
      </div>

      <div class="card" style="padding:10px 12px; margin-bottom:10px; display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
        <div class="seg-control" style="flex-wrap:wrap;">
          <button type="button" class="seg-btn c5-sec-btn ${sec === 'ldb' ? 'active' : ''}" data-c5="ldb">Benchmark Manovra vs 5×1000 (${fmtInt(m.ldbMatched)})</button>
          <button type="button" class="seg-btn c5-sec-btn ${sec === 'reg' ? 'active' : ''}" data-c5="reg">Benchmark Regionali vs 5×1000 (${fmtInt(m.regMatched)})</button>
          <button type="button" class="seg-btn c5-sec-btn ${sec === 'fond' ? 'active' : ''}" data-c5="fond">Top 120 Fondazioni 5×1000</button>
          <button type="button" class="seg-btn c5-sec-btn ${sec === 'top' ? 'active' : ''}" data-c5="top">Top 200 Nazionale 5×1000</button>
          ${window.CINQUEMILLE_SEARCH ? `<button type="button" class="seg-btn c5-sec-btn ${sec === 'all80k' ? 'active' : ''}" data-c5="all80k" style="${sec === 'all80k' ? '' : 'border-color:#0284c7;color:#0369a1;'}">Ricerca Integrale (${fmtInt(m.totalEntities)} enti)</button>` : ''}
        </div>
        <input type="text" id="c5-q" class="search-input" value="${esc(st.c5Q)}" placeholder="${sec === 'all80k' ? `Cerca tra TUTTI i ${fmtInt(m.totalEntities)} enti italiani AF ${m.annoFinanziario} + AF 2023 (nome, CF 11 cifre, Comune)...` : 'Cerca fondazione, associazione, CF, città...'}" style="flex:1; min-width:200px;" />
        ${(sec === 'reg' || sec === 'top' || sec === 'fond' || sec === 'all80k') ? `
          <select id="c5-reg" class="filter-select" style="width:auto;">
            <option value="">Tutte le Regioni</option>
            ${regs.map(rg => `<option value="${esc(rg)}" ${st.c5Reg === rg ? 'selected' : ''}>${esc(rg)}</option>`).join('')}
          </select>
        ` : ''}
        <button type="button" class="btn btn-outline btn-sm" id="c5-csv">CSV</button>
        ${hooks && hooks.addToReport ? `<button type="button" class="btn btn-primary btn-sm" id="c5-rep">+ Report</button>` : ''}
      </div>

      ${sec === 'all80k' ? `<div id="c5-80k-banner" style="padding:8px 12px; margin-bottom:10px; background:#eff6ff; border:1px solid #bfdbfe; border-radius:8px; font-size:12px; color:#1e3a8a;">Caricamento archivio integrale 5×1000 (Agenzia Entrate AF ${m.annoFinanziario} + confronto storico AF 2023)…</div>` : ''}

      <div class="card" style="padding:0; overflow:hidden;">
        <div style="overflow-x:auto;">
          <table class="data-table" style="width:100%; font-size:12px;">
            <thead>
              ${sec === 'ldb' ? `
                <tr>
                  <th>Ente / Fondazione in Manovra</th>
                  <th>Commi (2019–2026)</th>
                  <th style="text-align:right;">Stanziamento Manovra</th>
                  <th style="text-align:right;">5×1000 Ufficiale (€)</th>
                  <th style="text-align:right;">N. Firme 5×1000</th>
                  <th style="text-align:right;">Rapporto Manovra / 5×1000</th>
                  <th>Verifica RUNTS</th>
                </tr>
              ` : sec === 'reg' ? `
                <tr>
                  <th>Ente / Associazione (Art. 26 Reg.)</th>
                  <th>Regione / Categoria</th>
                  <th style="text-align:right;">Contributi Regionali</th>
                  <th style="text-align:right;">5×1000 Ufficiale (€)</th>
                  <th style="text-align:right;">N. Firme 5×1000</th>
                  <th style="text-align:right;">Rapporto Reg. / 5×1000</th>
                  <th>RUNTS</th>
                </tr>
              ` : `
                <tr>
                  <th>Ente Beneficiario 5×1000</th>
                  <th>Regione / Comune</th>
                  <th>Categoria</th>
                  <th style="text-align:right;">N. Firme (Scelte)</th>
                  <th style="text-align:right;">Importo 5×1000</th>
                  <th>RUNTS</th>
                </tr>
              `}
            </thead>
            <tbody>
              ${slice.length ? (sec === 'ldb' ? slice.map(r => `
                <tr>
                  <td><strong>${esc(r.ben)}</strong><div style="font-size:10px; color:var(--slate-500);">CF: ${esc(r.cf5)} · ${esc(r.com5)} (${esc(r.pr5)})</div></td>
                  <td style="font-size:11px;">${esc((r.commi || []).join(', '))}</td>
                  <td style="text-align:right; font-weight:700;">${fmtEur(r.ldbTotEur)}</td>
                  <td style="text-align:right; font-weight:700; color:#0284c7;">${fmtEur(r.eur5)}</td>
                  <td style="text-align:right;"><strong>${fmtInt(r.scelte5)}</strong> firme</td>
                  <td style="text-align:right; font-weight:800; color:${r.ratioLdbTo5 >= 100 ? '#dc2626' : r.ratioLdbTo5 >= 10 ? '#b45309' : '#0f766e'};">${r.ratioLdbTo5 != null ? fmtDec(r.ratioLdbTo5, 1) + '×' : '—'}</td>
                  <td><a href="${esc(m.runtsUrl)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="font-size:10.5px; padding:2px 7px;">RUNTS ↗</a></td>
                </tr>
              `).join('') : sec === 'reg' ? slice.map(r => `
                <tr>
                  <td><strong>${esc(r.ben)}</strong><div style="font-size:10px; color:var(--slate-500);">CF: ${esc(r.cf5)}</div></td>
                  <td style="font-size:11px;"><strong>${esc(r.reg)}</strong><br/><span style="color:var(--slate-500);">${esc(r.cat)}</span></td>
                  <td style="text-align:right; font-weight:700;">${fmtEur(r.regEur)} (${r.regCnt} atti)</td>
                  <td style="text-align:right; font-weight:700; color:#0284c7;">${fmtEur(r.eur5)}</td>
                  <td style="text-align:right;">${fmtInt(r.scelte5)} firme</td>
                  <td style="text-align:right; font-weight:800; color:${r.ratioRegTo5 >= 50 ? '#dc2626' : '#b45309'};">${fmtDec(r.ratioRegTo5, 1)}×</td>
                  <td><a href="${esc(m.runtsUrl)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="font-size:10.5px; padding:2px 7px;">RUNTS ↗</a></td>
                </tr>
              `).join('') : slice.map(r => `
                <tr>
                  <td><strong>${esc(r.nome)}</strong><div style="font-size:10px; color:var(--slate-500);">CF: ${esc(r.cf)}</div></td>
                  <td style="font-size:11px;"><strong>${esc(r.reg)}</strong><br/><span style="color:var(--slate-500);">${esc(r.com)} (${esc(r.pr)})</span></td>
                  <td style="font-size:11px;">${esc(r.cat)}</td>
                  <td style="text-align:right; font-weight:700;">${fmtInt(r.scelte)}${r.scelte23 ? `<div style="font-size:10px; color:var(--slate-500);">2023: ${fmtInt(r.scelte23)}</div>` : ''}</td>
                  <td style="text-align:right; font-weight:700; color:#d97706;">${fmtEur(r.eur)}${r.deltaPct != null ? `<div style="font-size:10px; color:${r.deltaPct >= 0 ? '#059669' : '#dc2626'};">${r.deltaPct >= 0 ? '+' : ''}${fmtDec(r.deltaPct, 1)}% vs 2023</div>` : ''}</td>
                  <td><a href="${esc(m.runtsUrl)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="font-size:10.5px; padding:2px 7px;">RUNTS ↗</a></td>
                </tr>
              `).join('')) : `<tr><td colspan="7" style="text-align:center; padding:22px; color:var(--slate-500);">Nessun ente trovato.</td></tr>`}
            </tbody>
          </table>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 14px; font-size:12px; color:var(--slate-500); border-top:1px solid var(--slate-200);">
          <span id="c5-pager-info">Mostrati ${list.length ? (st.c5Page - 1) * PAGE + 1 : 0}–${Math.min(st.c5Page * PAGE, list.length)} di ${fmtInt(list.length)} enti</span>
          <div style="display:flex; gap:6px; align-items:center;">
            <button type="button" class="btn btn-outline btn-sm" id="c5-prev" ${st.c5Page <= 1 ? 'disabled' : ''}>← Prec</button>
            <span>Pagina ${st.c5Page} / ${pages}</span>
            <button type="button" class="btn btn-outline btn-sm" id="c5-next" ${st.c5Page >= pages ? 'disabled' : ''}>Succ →</button>
          </div>
        </div>
      </div>
    `;

    body.querySelectorAll('.c5-sec-btn').forEach(b => {
      b.onclick = () => { st.c5Sec = b.dataset.c5; st.c5Page = 1; renderCinquePerMilleTab(body, hooks); };
    });
    const qIn = body.querySelector('#c5-q');
    if (qIn) {
      let tm = null;
      qIn.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { st.c5Q = qIn.value; st.c5Page = 1; withFocusPreserved(body, () => renderCinquePerMilleTab(body, hooks)); }, 180); };
    }
    const rSel = body.querySelector('#c5-reg');
    if (rSel) rSel.onchange = (e) => { st.c5Reg = e.target.value; st.c5Page = 1; renderCinquePerMilleTab(body, hooks); };
    body.querySelector('#c5-prev').onclick = () => { if (st.c5Page > 1) { st.c5Page--; renderCinquePerMilleTab(body, hooks); } };
    body.querySelector('#c5-next').onclick = () => { if (st.c5Page < pages) { st.c5Page++; renderCinquePerMilleTab(body, hooks); } };
    body.querySelector('#c5-csv').onclick = () => exportCsv(
      sec === 'ldb' ? ['Ente', 'CF', 'Commi', 'Manovra EUR', '5x1000 EUR', 'Firme 5x1000', 'Rapporto x'] : ['Ente', 'CF', 'Regione', 'Comune', 'Firme', 'Importo 5x1000 EUR'],
      sec === 'ldb' ? list.map(r => [r.ben, r.cf5, (r.commi || []).join(', '), Math.round(r.ldbTotEur), Math.round(r.eur5), r.scelte5, r.ratioLdbTo5 ?? '']) : list.map(r => [r.nome || r.ben, r.cf || r.cf5, r.reg || '', r.com || '', r.scelte || r.scelte5, Math.round(r.eur || r.eur5)]),
      `cinque_per_mille_${sec}.csv`
    );
    const repBtn = body.querySelector('#c5-rep');
    if (repBtn && hooks && hooks.addToReport) {
      repBtn.onclick = () => hooks.addToReport({
        badge: '5×1000 & TERZO SETTORE',
        title: `Benchmark 5×1000 Nazionale (${sec.toUpperCase()}) — ${fmtInt(list.length)} enti`,
        subtitle: `Fonte Agenzia delle Entrate AF ${m.annoFinanziario} (${fmtInt(m.totalEntities)} enti, ${fmtEur(m.totalEur)})`,
        headers: sec === 'ldb' ? ['Ente', 'Commi', 'Manovra €', '5×1000 €', 'Firme', 'Rapporto'] : ['Ente', 'Regione', 'Firme', 'Importo 5×1000 €'],
        rows: list.slice(0, 50).map(r => sec === 'ldb' ? [r.ben, (r.commi || []).join(', '), fmtEur(r.ldbTotEur), fmtEur(r.eur5), fmtInt(r.scelte5), r.ratioLdbTo5 != null ? fmtDec(r.ratioLdbTo5, 1) + '×' : '—'] : [r.nome || r.ben, r.reg || '', fmtInt(r.scelte || r.scelte5), fmtEur(r.eur || r.eur5)]),
      });
    }

    // Live full-archive 80,610-entity 5x1000 search when sec === 'all80k'
    if (sec === 'all80k' && window.CINQUEMILLE_SEARCH) {
      const tbody = body.querySelector('tbody');
      const banner = body.querySelector('#c5-80k-banner');
      window.CINQUEMILLE_SEARCH.search(st.c5Q || '', { reg: st.c5Reg || '', limit: 100 }).then((res) => {
        if (st.c5Sec !== 'all80k') return;
        if (banner) {
          banner.innerHTML = `<strong>Archivio integrale 5×1000 AdE (${fmtInt(res.indexedTotal)} enti · 100% locale):</strong> trovati <strong>${fmtInt(res.total)}</strong> enti per <strong>${fmtEur(res.totalEur)}</strong> (${fmtInt(res.totalScelte)} scelte)${res.total > res.rows.length ? ` — mostrati i primi ${res.rows.length} per importo.` : '.'}`;
        }
        const pInfo = body.querySelector('#c5-pager-info');
        if (pInfo) {
          pInfo.textContent = res.rows.length
            ? `Mostrati 1–${res.rows.length} di ${fmtInt(res.total)} enti trovati (su ${fmtInt(res.indexedTotal)} enti AdE)`
            : `0 enti trovati su ${fmtInt(res.indexedTotal)} enti AdE`;
        }
        if (tbody) {
          tbody.innerHTML = res.rows.length ? res.rows.map(r => `
            <tr>
              <td><strong>${esc(r.nome)}</strong><div style="font-size:10px; color:var(--slate-500);">CF: <code>${esc(r.cf)}</code></div></td>
              <td style="font-size:11px;"><strong>${esc(r.reg)}</strong><br/><span style="color:var(--slate-500);">${esc(r.comune)} (${esc(r.pr)})</span></td>
              <td style="font-size:11px;">${esc(r.cat)}</td>
              <td style="text-align:right; font-weight:700;">${fmtInt(r.scelte)}${r.scelte23 ? `<div style="font-size:10px; color:var(--slate-500);">2023: ${fmtInt(r.scelte23)}</div>` : ''}</td>
              <td style="text-align:right; font-weight:700; color:#d97706;">${fmtEur(r.eur)}${r.deltaPct != null ? `<div style="font-size:10px; color:${r.deltaPct >= 0 ? '#059669' : '#dc2626'};">${r.deltaPct >= 0 ? '+' : ''}${fmtDec(r.deltaPct, 1)}% vs 2023</div>` : (r.eur23 > 0 && r.eur === 0 ? `<div style="font-size:10px; color:#dc2626;">2023: ${fmtEur(r.eur23)}</div>` : '')}</td>
              <td><a href="${esc(m.runtsUrl)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="font-size:10.5px; padding:2px 7px;">RUNTS ↗</a></td>
            </tr>
          `).join('') : `<tr><td colspan="6" style="text-align:center; padding:22px; color:var(--slate-500);">Nessun ente trovato tra tutti i <strong>${fmtInt(res.indexedTotal)}</strong> enti del 5×1000 AdE (AF ${res.af} + 2023).</td></tr>`;
        }
        body.querySelector('#c5-csv').onclick = () => exportCsv(
          ['Ente', 'CF', 'Regione', 'Comune', 'Provincia', 'Categoria', 'Firme 2024', 'Importo 2024 EUR', 'Firme 2023', 'Importo 2023 EUR', 'Delta %'],
          res.rows.map(r => [r.nome, r.cf, r.reg, r.comune, r.pr, r.cat, r.scelte, r.eur, r.scelte23 || 0, r.eur23 || 0, r.deltaPct ?? '']),
          'cinque_per_mille_integrale_2023_2024.csv'
        );
        if (repBtn && hooks && hooks.addToReport) {
          repBtn.onclick = () => hooks.addToReport({
            badge: `5×1000 INTEGRALE · ${fmtInt(res.indexedTotal)} ENTI (AF 2024 + 2023)`,
            title: `Ricerca Integrale 5×1000${st.c5Q ? ` — "${st.c5Q}"` : ''} (${fmtInt(res.total)} enti · ${fmtEur(res.totalEur)})`,
            subtitle: `Archivio integrale Agenzia delle Entrate AF ${res.af} (${fmtInt(res.indexedTotal)} enti italiani)`,
            headers: ['Ente', 'CF', 'Comune / Reg.', 'Firme', 'Importo 5×1000 €'],
            rows: res.rows.slice(0, 40).map(r => [r.nome, r.cf, `${r.comune} (${r.pr})`, fmtInt(r.scelte), fmtEur(r.eur)]),
          });
        }
      }).catch((err) => {
        if (banner) banner.innerHTML = `<span style="color:#b91c1c;">Errore caricamento archivio 80k: ${esc(err.message || err)}</span>`;
      });
    }
  }

  // ── 5. SCIOGLIMENTI ART. 143 TUEL (MAFIA) × OSL + AMMINISTRATORI REGIONALI ─
  function renderMafiaAmmTab(body, hooks) {
    destroyCharts();
    const M = window.MAFIA_TUEL_AMM_DATA;
    const BC = window.BENI_CONFISCATI_DATA || null;
    const bcM = (BC && BC.meta) || {};
    if (!M || !M.meta) {
      body.innerHTML = `<div class="card" style="padding:20px;">Dati Art. 143 TUEL e Amministratori Regionali non disponibili.</div>`;
      return;
    }
    const m = M.meta;
    const sec = st.m143Sec;
    const rawList = sec === 'comuni' ? (M.comuni143 || [])
      : sec === 'active' ? (M.activeCommissions || [])
      : sec === 'beni_com' ? ((BC && BC.topComuni) || [])
      : sec === 'beni_az' ? ((BC && BC.topAziendePg) || [])
      : (M.regAdmins || []);

    const q = (st.m143Q || '').trim().toLowerCase();
    const list = rawList.filter(r => {
      if (st.m143Reg && (r.reg || '') !== st.m143Reg) return false;
      if (sec === 'comuni' && st.m143OnlyRepeat && r.cnt < 2) return false;
      if (sec === 'comuni' && st.m143OnlyOsl && !r.isOsl) return false;
      if (!q) return true;
      return `${r.comune || r.com || r.rs || r.nome || ''} ${r.reg || ''} ${r.prov || r.pr || ''} ${r.carica || ''} ${r.partito || ''} ${r.incarico || ''} ${r.sett || ''} ${r.tip || ''} ${r.stato || ''} ${(r.years || []).join(' ')}`.toLowerCase().includes(q);
    });
    const pages = Math.max(1, Math.ceil(list.length / PAGE));
    if (st.m143Page > pages) st.m143Page = 1;
    const slice = list.slice((st.m143Page - 1) * PAGE, st.m143Page * PAGE);
    const regs = sec === 'regadm' ? (M.regByRegion || []).map(x => x[0])
      : (sec === 'beni_com' || sec === 'beni_az') ? ((BC && BC.byRegion) || []).map(x => x.reg)
      : (M.byRegion143 || []).map(x => x[0]);
    const oslPct = m.uniqueComuni143 ? (m.oslOverlap143 / m.uniqueComuni143 * 100) : 0;

    body.innerHTML = `
      <div class="card" style="padding:12px 14px; margin-bottom:12px; border-left:4px solid #dc2626; background:#fef2f2; font-size:12.5px; color:var(--slate-700); line-height:1.5;">
        <strong>Scioglimenti Art. 143 TUEL (1991–2026), Beni &amp; Aziende Confiscate alle Mafie (ANBSC: ${fmtInt(bcM.totalAssets || 0)} beni su ${fmtInt(bcM.comuniCoinvolti || 0)} Comuni) + Amministratori Regionali DAIT:</strong>
        incrocio storico di tutti i <strong>${fmtInt(m.totalDecrees143)} decreti DPR</strong> su <strong>${fmtInt(m.uniqueComuni143)} Comuni</strong> (${fmtInt(m.oslOverlap143)} = ${fmtDec(oslPct, 1)}% in dissesto OSL = <strong>7,5× media</strong>) con l'intero archivio nazionale ANBSC+Unioncamere (<strong>${fmtInt(bcM.immobiliDestinati || 0)} immobili destinati + ${fmtInt(bcM.immobiliGestione || 0)} in gestione</strong> · <strong>${fmtInt((bcM.aziendeDestinate || 0) + (bcM.aziendeGestione || 0))} aziende confiscate</strong>, di cui <strong>${fmtInt(bcM.comuniAncheMafia143 || 0)} Comuni anche sciolti Art. 143</strong> e <strong>${fmtInt(bcM.comuniAncheOsl || 0)} in dissesto OSL</strong> · GDPR 0-CF16).
      </div>

      <div style="display:grid; grid-template-columns:repeat(4,1fr); gap:10px; margin-bottom:12px;">
        <div class="kpi-card" style="padding:10px 12px;">
          <div class="kpi-lbl">DECRETATI ART. 143 (1991–2026)</div>
          <div class="kpi-val" style="font-size:20px; color:#dc2626;">${fmtInt(m.totalDecrees143)} decreti</div>
          <div class="kpi-sub">${fmtInt(m.uniqueComuni143)} Comuni · ${fmtInt(m.oslOverlap143)} anche OSL (7,5×)</div>
        </div>
        <div class="kpi-card" style="padding:10px 12px;">
          <div class="kpi-lbl">BENI CONFISCATI ANBSC</div>
          <div class="kpi-val" style="font-size:20px; color:#991b1b;">${fmtInt(bcM.totalAssets || 0)} beni</div>
          <div class="kpi-sub">${fmtDec(bcM.destinatiPct || 0, 1)}% destinati · ${fmtInt(bcM.comuniCoinvolti || 0)} Comuni</div>
        </div>
        <div class="kpi-card" style="padding:10px 12px;">
          <div class="kpi-lbl">AZIENDE CONFISCATE (ANBSC)</div>
          <div class="kpi-val" style="font-size:20px; color:#b45309;">${fmtInt((bcM.aziendeDestinate || 0) + (bcM.aziendeGestione || 0))} aziende</div>
          <div class="kpi-sub">${fmtInt(bcM.societaPgEstratte || 0)} società PG · ${fmtInt(bcM.comuniAncheMafia143 || 0)} Comuni Art.143</div>
        </div>
        <div class="kpi-card" style="padding:10px 12px;">
          <div class="kpi-lbl">AMMINISTRATORI REGIONALI DAIT</div>
          <div class="kpi-val" style="font-size:20px; color:#0284c7;">${fmtInt(m.regAdminsCount)} cariche</div>
          <div class="kpi-sub">${fmtInt(m.activeArt143Comuni)} Comm. Art.143 attive · Agg. ${esc(m.daitUpdated)}</div>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:1.1fr 1fr; gap:12px; margin-bottom:12px;">
        <div class="card" style="padding:12px 14px;">
          <div style="font-size:12px; font-weight:700; color:var(--navy-900); margin-bottom:6px;">Decreti di Scioglimento Art. 143 TUEL per Regione (1991–2026)</div>
          <div style="height:190px;"><canvas id="m143-ch-reg"></canvas></div>
        </div>
        <div class="card" style="padding:12px 14px;">
          <div style="font-size:12px; font-weight:700; color:var(--navy-900); margin-bottom:6px;">Andamento per Decennio degli Scioglimenti Art. 143 TUEL</div>
          <div style="height:190px;"><canvas id="m143-ch-dec"></canvas></div>
        </div>
      </div>

      <div class="card" style="padding:10px 12px; margin-bottom:10px; display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
        <div class="seg-control" style="flex-wrap:wrap;">
          <button type="button" class="seg-btn m143-sec-btn ${sec === 'comuni' ? 'active' : ''}" data-ms="comuni">Comuni Art. 143 (${fmtInt(m.uniqueComuni143)})</button>
          ${BC ? `<button type="button" class="seg-btn m143-sec-btn ${sec === 'beni_com' ? 'active' : ''}" data-ms="beni_com">Beni Confiscati ANBSC (${fmtInt(bcM.comuniCoinvolti || 0)} Comuni)</button>` : ''}
          ${BC ? `<button type="button" class="seg-btn m143-sec-btn ${sec === 'beni_az' ? 'active' : ''}" data-ms="beni_az">Aziende Confiscate PG (${fmtInt(bcM.societaPgEstratte || 0)})</button>` : ''}
          <button type="button" class="seg-btn m143-sec-btn ${sec === 'active' ? 'active' : ''}" data-ms="active">Commissariamenti DAIT (${fmtInt(m.activeExtraordinaryComuni)})</button>
          <button type="button" class="seg-btn m143-sec-btn ${sec === 'regadm' ? 'active' : ''}" data-ms="regadm">Amministratori Regionali (${fmtInt(m.regAdminsCount)})</button>
        </div>
        <input type="text" id="m143-q" class="search-input" value="${esc(st.m143Q)}" placeholder="${sec === 'beni_az' ? 'Cerca società confiscata, settore, Comune, Regione...' : (sec === 'beni_com' ? 'Cerca tra i 2.152 Comuni con beni confiscati ANBSC...' : (sec === 'regadm' ? 'Cerca consigliere, assessore, partito, regione...' : 'Cerca comune, provincia, anno...'))}" style="flex:1; min-width:200px;" />
        ${sec !== 'active' ? `
          <select id="m143-reg" class="filter-select" style="width:auto;">
            <option value="">Tutte le Regioni</option>
            ${regs.map(rg => `<option value="${esc(rg)}" ${st.m143Reg === rg ? 'selected' : ''}>${esc(rg)}</option>`).join('')}
          </select>
        ` : ''}
        ${sec === 'comuni' ? `
          <label style="font-size:12px; display:flex; align-items:center; gap:4px; cursor:pointer;"><input type="checkbox" id="m143-rep" ${st.m143OnlyRepeat ? 'checked' : ''} /> Solo recidivi (≥2×)</label>
          <label style="font-size:12px; display:flex; align-items:center; gap:4px; cursor:pointer;"><input type="checkbox" id="m143-osl" ${st.m143OnlyOsl ? 'checked' : ''} /> Anche Dissesto OSL (${m.oslOverlap143})</label>
        ` : ''}
        <button type="button" class="btn btn-outline btn-sm" id="m143-csv">CSV</button>
        ${hooks && hooks.addToReport ? `<button type="button" class="btn btn-primary btn-sm" id="m143-addrep">+ Report</button>` : ''}
      </div>

      <div class="card" style="padding:0; overflow:hidden;">
        <div style="overflow-x:auto;">
          <table class="data-table" style="width:100%; font-size:12px;">
            <thead>
              ${sec === 'comuni' ? `
                <tr>
                  <th>Comune &amp; Provincia</th>
                  <th>Regione</th>
                  <th style="text-align:right;">Abitanti</th>
                  <th style="text-align:center;">N. Scioglimenti</th>
                  <th>Anni Decreti DPR</th>
                  <th>Stato / Incroci</th>
                  <th>Scheda Bilancio</th>
                </tr>
              ` : sec === 'beni_com' ? `
                <tr>
                  <th>Comune (Prov.) &amp; Incroci Mafia/OSL</th>
                  <th>Regione</th>
                  <th style="text-align:right;">Immobili Dest. / Gest.</th>
                  <th style="text-align:right;">Aziende Dest. / Gest.</th>
                  <th style="text-align:right;">Totale Beni</th>
                  <th style="text-align:right;">% Destinati</th>
                </tr>
              ` : sec === 'beni_az' ? `
                <tr>
                  <th>Società PG Confiscata (ANBSC)</th>
                  <th>Stato &amp; Destinazione</th>
                  <th>Settore / Forma</th>
                  <th>Comune &amp; Regione</th>
                  <th>Codice</th>
                </tr>
              ` : sec === 'active' ? `
                <tr>
                  <th>Comune (Prov.)</th>
                  <th>Organo Straordinario (DAIT)</th>
                  <th style="text-align:center;">Componenti</th>
                  <th>Data Insediamento</th>
                  <th>Tipologia</th>
                </tr>
              ` : `
                <tr>
                  <th>Regione</th>
                  <th>Amministratore Regionale</th>
                  <th>Carica Istituzionale</th>
                  <th>Partito / Lista (DAIT)</th>
                  <th>Elezione</th>
                </tr>
              `}
            </thead>
            <tbody>
              ${slice.length ? (sec === 'comuni' ? slice.map(r => `
                <tr>
                  <td><strong>${esc(r.comune)}</strong> <span style="font-size:10.5px; color:var(--slate-500);">(${esc(r.prov)})</span></td>
                  <td style="font-size:11px;">${esc(r.reg)}</td>
                  <td style="text-align:right;">${r.pop ? fmtInt(r.pop) : '—'}</td>
                  <td style="text-align:center; font-weight:800; color:${r.cnt >= 3 ? '#991b1b' : r.cnt === 2 ? '#dc2626' : '#b45309'};">${r.cnt}×</td>
                  <td style="font-size:11px; font-weight:600;">${(r.years || []).join(', ')}</td>
                  <td style="white-space:nowrap;">
                    ${r.activeArt143 ? '<span style="padding:1px 6px;border-radius:4px;font-size:10px;background:#fee2e2;color:#991b1b;font-weight:700;margin-right:4px;">ATTIVO 2026</span>' : ''}
                    ${r.isOsl ? '<span style="padding:1px 6px;border-radius:4px;font-size:10px;background:#fef3c7;color:#92400e;font-weight:700;">DISSESTO OSL</span>' : ''}
                    ${(!r.activeArt143 && !r.isOsl) ? '<span style="color:var(--slate-400); font-size:11px;">Storico</span>' : ''}
                  </td>
                  <td>
                    ${r.id && hooks && hooks.openDrawerById ? `<button type="button" class="btn btn-outline btn-sm m143-open-com" data-cid="${esc(r.id)}" style="font-size:10.5px; padding:2px 7px;">Bilancio SIOPE →</button>` : '—'}
                  </td>
                </tr>
              `).join('') : sec === 'beni_com' ? slice.map(r => `
                <tr>
                  <td>
                    <strong>${esc(r.com)}</strong> <span style="color:var(--slate-500);">(${esc(r.prov)})</span>
                    ${r.isMafia143 ? ' <span style="padding:1px 5px;border-radius:4px;font-size:9.5px;background:#fee2e2;color:#991b1b;font-weight:700;">SCIOLTO ART. 143</span>' : ''}
                    ${r.isOsl ? ' <span style="padding:1px 5px;border-radius:4px;font-size:9.5px;background:#fef3c7;color:#92400e;font-weight:700;">DISSESTO OSL</span>' : ''}
                  </td>
                  <td style="font-size:11px;">${esc(r.reg)}</td>
                  <td style="text-align:right;white-space:nowrap;"><strong>${fmtInt(r.immDest)}</strong> / ${fmtInt(r.immGest)}</td>
                  <td style="text-align:right;white-space:nowrap;"><strong>${fmtInt(r.azDest)}</strong> / ${fmtInt(r.azGest)}</td>
                  <td style="text-align:right;font-weight:800;color:#991b1b;">${fmtInt(r.tot)}</td>
                  <td style="text-align:right;font-weight:700;color:${r.destPct < 45 ? '#dc2626' : '#0f766e'};">${fmtDec(r.destPct, 1)}%</td>
                </tr>
              `).join('') : sec === 'beni_az' ? slice.map(r => `
                <tr>
                  <td><strong>${esc(r.rs)}</strong></td>
                  <td><span style="padding:2px 6px;border-radius:4px;font-size:10px;font-weight:700;background:${r.stato === 'Destinata' ? '#dcfce7;color:#166534' : '#fef3c7;color:#92400e'};">${esc(r.stato)}</span><div style="font-size:10.5px;color:var(--slate-500);">${esc(r.dest || '—')}${r.dt ? ' · ' + esc(r.dt) : ''}</div></td>
                  <td style="font-size:11px;"><strong>${esc(r.sett)}</strong><div style="color:var(--slate-500);">${esc(r.tip)}</div></td>
                  <td style="font-size:11px;">${esc(r.com)} (${esc(r.reg)})</td>
                  <td style="font-family:monospace;font-size:10.5px;color:var(--slate-500);">${esc(r.cod)}</td>
                </tr>
              `).join('') : sec === 'active' ? slice.map(r => `
                <tr>
                  <td><strong>${esc(r.comune)}</strong> (${esc(r.pr)})</td>
                  <td>${esc(r.carica)}</td>
                  <td style="text-align:center; font-weight:700;">${r.nMembers}</td>
                  <td>${esc(r.dtNom || '—')}</td>
                  <td>${r.isArt143 ? '<span style="padding:2px 6px;border-radius:4px;font-size:10px;background:#fee2e2;color:#991b1b;font-weight:700;">Commissione Straordinaria (art. 143)</span>' : '<span style="padding:2px 6px;border-radius:4px;font-size:10px;background:#f1f5f9;color:#475569;">Commissario Prefettizio / Straord.</span>'}</td>
                </tr>
              `).join('') : slice.map(r => `
                <tr>
                  <td><strong>${esc(r.reg)}</strong></td>
                  <td><strong>${esc(r.nome)}</strong></td>
                  <td style="font-size:11.5px;">${esc(r.carica)}${r.incarico ? ` · <span style="color:var(--slate-500);">${esc(r.incarico)}</span>` : ''}</td>
                  <td style="font-size:11px; color:var(--slate-700);">${esc(r.partito || '—')}</td>
                  <td style="white-space:nowrap; font-size:11px;">${esc(r.dtEl || '—')}</td>
                </tr>
              `).join('')) : `<tr><td colspan="7" style="text-align:center; padding:22px; color:var(--slate-500);">Nessun record trovato.</td></tr>`}
            </tbody>
          </table>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 14px; font-size:12px; color:var(--slate-500); border-top:1px solid var(--slate-200);">
          <span>Mostrati ${list.length ? (st.m143Page - 1) * PAGE + 1 : 0}–${Math.min(st.m143Page * PAGE, list.length)} di ${fmtInt(list.length)} record</span>
          <div style="display:flex; gap:6px; align-items:center;">
            <button type="button" class="btn btn-outline btn-sm" id="m143-prev" ${st.m143Page <= 1 ? 'disabled' : ''}>← Prec</button>
            <span>Pagina ${st.m143Page} / ${pages}</span>
            <button type="button" class="btn btn-outline btn-sm" id="m143-next" ${st.m143Page >= pages ? 'disabled' : ''}>Succ →</button>
          </div>
        </div>
      </div>
    `;

    // Charts
    const rEl = body.querySelector('#m143-ch-reg');
    if (rEl && window.Chart) {
      const br = (M.byRegion143 || []).slice(0, 8);
      st.charts.m143Reg = new window.Chart(rEl, {
        type: 'bar',
        data: { labels: br.map(x => x[0]), datasets: [{ label: 'Decreti Art. 143', data: br.map(x => x[1]), backgroundColor: '#dc2626', borderRadius: 4 }] },
        options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { ticks: { font: { size: 10 } } }, y: { ticks: { font: { size: 10 } } } } },
      });
    }
    const dEl = body.querySelector('#m143-ch-dec');
    if (dEl && window.Chart) {
      const bd = M.byDecade143 || [];
      st.charts.m143Dec = new window.Chart(dEl, {
        type: 'bar',
        data: { labels: bd.map(x => x[0]), datasets: [{ label: 'Decreti Art. 143', data: bd.map(x => x[1]), backgroundColor: '#b45309', borderRadius: 4 }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { font: { size: 10 } } }, x: { ticks: { font: { size: 10 } } } } },
      });
    }

    body.querySelectorAll('.m143-sec-btn').forEach(b => {
      b.onclick = () => { st.m143Sec = b.dataset.ms; st.m143Reg = ''; st.m143Page = 1; renderMafiaAmmTab(body, hooks); };
    });
    const qIn = body.querySelector('#m143-q');
    if (qIn) {
      let tm = null;
      qIn.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { st.m143Q = qIn.value; st.m143Page = 1; withFocusPreserved(body, () => renderMafiaAmmTab(body, hooks)); }, 180); };
    }
    const rSel = body.querySelector('#m143-reg');
    if (rSel) rSel.onchange = (e) => { st.m143Reg = e.target.value; st.m143Page = 1; renderMafiaAmmTab(body, hooks); };
    const chkR = body.querySelector('#m143-rep');
    if (chkR) chkR.onchange = (e) => { st.m143OnlyRepeat = e.target.checked; st.m143Page = 1; renderMafiaAmmTab(body, hooks); };
    const chkO = body.querySelector('#m143-osl');
    if (chkO) chkO.onchange = (e) => { st.m143OnlyOsl = e.target.checked; st.m143Page = 1; renderMafiaAmmTab(body, hooks); };
    body.querySelector('#m143-prev').onclick = () => { if (st.m143Page > 1) { st.m143Page--; renderMafiaAmmTab(body, hooks); } };
    body.querySelector('#m143-next').onclick = () => { if (st.m143Page < pages) { st.m143Page++; renderMafiaAmmTab(body, hooks); } };
    body.querySelectorAll('.m143-open-com').forEach(b => {
      b.onclick = () => hooks && hooks.openDrawerById && hooks.openDrawerById(b.dataset.cid);
    });
    body.querySelector('#m143-csv').onclick = () => exportCsv(
      sec === 'comuni' ? ['Comune', 'Provincia', 'Regione', 'Abitanti', 'N. Scioglimenti', 'Anni', 'Attivo 2026', 'Dissesto OSL'] : sec === 'active' ? ['Comune', 'Prov', 'Carica', 'Componenti', 'Data', 'Art.143'] : ['Regione', 'Nome', 'Carica', 'Incarico', 'Partito', 'Elezione'],
      sec === 'comuni' ? list.map(r => [r.comune, r.prov, r.reg, r.pop, r.cnt, (r.years || []).join(','), r.activeArt143 ? 'SI' : 'NO', r.isOsl ? 'SI' : 'NO']) : sec === 'active' ? list.map(r => [r.comune, r.pr, r.carica, r.nMembers, r.dtNom, r.isArt143 ? 'SI' : 'NO']) : list.map(r => [r.reg, r.nome, r.carica, r.incarico, r.partito, r.dtEl]),
      `art143_amministratori_${sec}.csv`
    );
    const repBtn = body.querySelector('#m143-addrep');
    if (repBtn && hooks && hooks.addToReport) {
      repBtn.onclick = () => hooks.addToReport({
        badge: 'ART. 143 TUEL & VIMINALE DAIT',
        title: sec === 'comuni' ? `Comuni Sciolti Art. 143 TUEL × Dissesto OSL (${fmtInt(list.length)} enti)` : sec === 'active' ? `Organi Straordinari di Governo Attivi (${fmtInt(list.length)})` : `Amministratori Regionali in Carica (${fmtInt(list.length)})`,
        subtitle: `Fonte Ministero dell'Interno DAIT (${m.daitUpdated}) & Archivio Decreti DPR 1991–2026`,
        headers: sec === 'comuni' ? ['Comune (Prov)', 'Regione', 'N.', 'Anni', 'OSL'] : sec === 'active' ? ['Comune', 'Organo', 'Comp.', 'Data'] : ['Regione', 'Nome', 'Carica', 'Partito'],
        rows: list.slice(0, 50).map(r => sec === 'comuni' ? [`${r.comune} (${r.prov})`, r.reg, `${r.cnt}×`, (r.years || []).join(', '), r.isOsl ? 'SI' : '—'] : sec === 'active' ? [`${r.comune} (${r.pr})`, r.carica, r.nMembers, r.dtNom] : [r.reg, r.nome, r.carica, r.partito]),
      });
    }
  }

  // ── 6. AGCM ANTITRUST (CARTELLI & GARE TRUCCATE) + CORTE DEI CONTI ──────────
  function renderAgcmCdcTab(body, hooks) {
    destroyCharts();
    const G = window.AGCM_CDC_DATA;
    const AD = window.ANAC_DELIBERE_DATA || null;
    const RL = window.RATING_LEGALITA_DATA || null;
    const BI = window.BANCADITALIA_DATA || null;
    const CS = window.CONSOB_SANZIONI_DATA || null;
    if (!G || !G.meta) {
      body.innerHTML = `<div class="card" style="padding:20px;">Dati AGCM Antitrust, Corte dei Conti &amp; Delibere ANAC non disponibili.</div>`;
      return;
    }
    const m = G.meta;
    const cdc = G.cdc || { meta: {}, docs: [], stats: {} };
    const cdcM = cdc.meta || {};
    const adM = (AD && AD.meta) || {};
    const rlM = (RL && RL.meta) || {};
    const biM = (BI && BI.meta) || {};
    const csM = (CS && CS.meta) || {};
    const sec = st.agcmSec || 'entities';
    const isEnt = sec === 'entities';
    const isCases = sec === 'cases';
    const isCdc = sec === 'cdc';
    const isAnacDel = sec === 'anac_del';
    const isRating = sec === 'rating';
    const isBi = sec === 'bancaditalia';
    const isConsob = sec === 'consob';

    let src = [];
    if (isEnt) src = G.entityCross || [];
    else if (isCases) src = G.cases || [];
    else if (isCdc) src = cdc.docs || [];
    else if (isAnacDel) src = (AD && AD.items) || [];
    else if (isRating) src = st.ratingOnlyNeg ? ((RL && RL.revokedOrSuspended) || []) : [...((RL && RL.revokedOrSuspended) || []), ...((RL && RL.sanctionedWithRating) || []), ...((RL && RL.topAnacCross) || [])];
    else if (isBi) src = (BI && BI.items) || [];
    else if (isConsob) src = (CS && CS.items) || [];

    const q = (st.agcmQ || '').trim().toLowerCase();
    const list = src.filter(r => {
      if (isCases && st.agcmOnlyProc && !r.isProc) return false;
      if (isCases && st.agcmArea && (r.area || 'Concorrenza') !== st.agcmArea) return false;
      if (isCdc && st.cdcCh && r.ch !== st.cdcCh) return false;
      if (isAnacDel && st.anacDelCat && r.cat !== st.anacDelCat) return false;
      if (isBi && st.biOnlyAml && !r.isAml) return false;
      if (isConsob && st.consobCat && r.cat !== st.consobCat) return false;
      if (q) {
        let hay = '';
        if (isEnt) hay = `${r.nome} ${r.cf || ''} ${(r.casesRif || []).join(' ')} ${(r.donFams || []).join(' ')}`;
        else if (isCases) hay = `${r.rif} ${r.area || ''} ${r.caso} ${r.fs} ${r.date} ${(r.entities || []).join(' ')}`;
        else if (isCdc) hay = `${r.ch} ${r.tema} ${r.sez} ${r.num} ${r.esito} ${r.desc} ${r.yr}`;
        else if (isAnacDel) hay = `${r.tit} ${r.cat} ${r.src} ${r.desc} ${(r.cigs || []).join(' ')} ${r.yr}`;
        else if (isRating) hay = `${r.cf} ${r.nome} ${r.reg} ${r.sede} ${r.proc} ${r.esito} ${r.rating}`;
        else if (isBi) hay = `${r.dt} ${r.yr} ${r.num} ${r.ente} ${r.cat} ${r.tipo} ${r.tit}`;
        else if (isConsob) hay = `${r.num} ${r.ente} ${r.cat} ${r.tit}`;
        if (!hay.toLowerCase().includes(q)) return false;
      }
      return true;
    });
    const pages = Math.max(1, Math.ceil(list.length / PAGE));
    if (st.agcmPage > pages) st.agcmPage = 1;
    const slice = list.slice((st.agcmPage - 1) * PAGE, st.agcmPage * PAGE);

    const last2 = (cdc.stats && cdc.stats.lastTwoYears && cdc.stats.lastTwoYears.aggs) || {};
    const giur26 = last2.giurisdizione && last2.giurisdizione.buckets && last2.giurisdizione.buckets['2026'] ? last2.giurisdizione.buckets['2026'].doc_count : 4893;
    const giur25 = last2.giurisdizione && last2.giurisdizione.buckets && last2.giurisdizione.buckets['2025'] ? last2.giurisdizione.buckets['2025'].doc_count : 5274;

    body.innerHTML = `
      <div class="card" style="padding:12px 14px; margin-bottom:12px; border-left:4px solid #dc2626; background:#fef2f2; font-size:12.5px; color:var(--slate-700); line-height:1.5;">
        <strong>Antitrust AGCM (2005–2026), Corte dei Conti (Controllo &amp; Giurisdizione) &amp; Delibere Vigilanza/Sanzioni ANAC:</strong>
        integra <strong>${fmtInt(m.totalCases)} sanzioni AGCM</strong> (${fmtInt(m.concCases || 314)} Concorrenza + ${fmtInt(m.consCases || 706)} Consumatore · <strong>${fmtEur(m.totalSanzEur)}</strong>), <strong>${fmtInt(cdcM.indexedDocs || 0)} delibere e sentenze Corte dei Conti</strong> (da archivio ufficiale di ${fmtInt(cdcM.totalArchiveDocs || 213944)} atti · ${fmtInt(cdcM.controlloDocs || 0)} Controllo + ${fmtInt(cdcM.giurisdizioneDocs || 0)} Giurisdizione) e <strong>${fmtInt(adM.totalIndexed || 0)} delibere e provvedimenti ufficiali ANAC</strong> (${fmtInt(adM.sanzioniOrdiniCnt || 0)} sanzioni/ordini · ${fmtInt(adM.conflittiCnt || 0)} conflitti/inconferibilità).
      </div>

      <div style="display:grid; grid-template-columns:repeat(4,1fr); gap:10px; margin-bottom:12px;">
        <div class="kpi-card" style="padding:10px 12px;">
          <div class="kpi-lbl">SANZIONI AGCM (2005–26)</div>
          <div class="kpi-val" style="font-size:20px; color:#dc2626;">${fmtEur(m.totalSanzEur)}</div>
          <div class="kpi-sub">${fmtInt(m.totalCases)} casi (${fmtInt(m.concCases || 0)} Antitrust · ${fmtInt(m.consCases || 0)} Cons.)</div>
        </div>
        <div class="kpi-card" style="padding:10px 12px;">
          <div class="kpi-lbl">GRUPPI SANZIONATI × 6M ANAC</div>
          <div class="kpi-val" style="font-size:20px; color:var(--navy-900);">${fmtInt(m.entitiesWithAnac)} / ${fmtInt(m.entitiesTracked)}</div>
          <div class="kpi-sub">Contratti pubblici 17–26: <strong>${fmtEur(m.entitiesAnacEur)}</strong></div>
        </div>
        <div class="kpi-card" style="padding:10px 12px;">
          <div class="kpi-lbl">CORTE DEI CONTI (REALE)</div>
          <div class="kpi-val" style="font-size:20px; color:#0f766e;">${fmtInt(cdcM.indexedDocs || 0)} atti</div>
          <div class="kpi-sub">Archivio ${fmtInt(cdcM.totalArchiveDocs || 213944)} · Giur. 25/26: ${fmtInt(giur25)}/${fmtInt(giur26)}</div>
        </div>
        <div class="kpi-card" style="padding:10px 12px;">
          <div class="kpi-lbl">DELIBERE &amp; SANZIONI ANAC</div>
          <div class="kpi-val" style="font-size:20px; color:#b45309;">${fmtInt(adM.totalIndexed || 0)} atti</div>
          <div class="kpi-sub">${fmtInt(adM.sanzioniOrdiniCnt || 0)} ordini/sanz. · ${fmtInt(adM.conflittiCnt || 0)} conflitti</div>
        </div>
      </div>

      <div class="card" style="padding:12px 14px; margin-bottom:12px;">
        <div style="font-size:12px; font-weight:700; color:var(--navy-900); margin-bottom:6px;">Sanzioni AGCM per Anno (2005–2026, Mln € · Concorrenza + Consumatore)</div>
        <div style="height:170px;"><canvas id="agcm-ch-yr"></canvas></div>
      </div>

      <div class="card" style="padding:10px 12px; margin-bottom:10px; display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
        <div class="seg-control" style="flex-wrap:wrap;">
          <button type="button" class="seg-btn agcm-sec-btn ${isEnt ? 'active' : ''}" data-as="entities">Gruppi AGCM × ANAC (${fmtInt(m.entitiesTracked)})</button>
          <button type="button" class="seg-btn agcm-sec-btn ${isCases ? 'active' : ''}" data-as="cases">Sanzioni AGCM (${fmtInt(m.totalCases)})</button>
          <button type="button" class="seg-btn agcm-sec-btn ${isCdc ? 'active' : ''}" data-as="cdc">Corte dei Conti (${fmtInt(cdcM.indexedDocs || 0)})</button>
          ${AD ? `<button type="button" class="seg-btn agcm-sec-btn ${isAnacDel ? 'active' : ''}" data-as="anac_del">Delibere &amp; Sanzioni ANAC (${fmtInt(adM.totalIndexed || 0)})</button>` : ''}
          ${RL ? `<button type="button" class="seg-btn agcm-sec-btn ${isRating ? 'active' : ''}" data-as="rating">Rating Legalità AGCM (${fmtInt(rlM.totalPG || 0)} · ${fmtInt(rlM.revokedSuspendedCnt || 0)} rev.)</button>` : ''}
          ${BI ? `<button type="button" class="seg-btn agcm-sec-btn ${isBi ? 'active' : ''}" data-as="bancaditalia">Banca d'Italia Vigilanza &amp; AML (${fmtInt(biM.totalPG || 0)} PG)</button>` : ''}
          ${CS ? `<button type="button" class="seg-btn agcm-sec-btn ${isConsob ? 'active' : ''}" data-as="consob">CONSOB Sanzioni (${fmtInt(csM.totalPG || 0)} PG)</button>` : ''}
        </div>
        <input type="text" id="agcm-q" class="search-input" value="${esc(st.agcmQ)}" placeholder="${isConsob ? 'Cerca emittente, banca, SGR, società di revisione, delibera CONSOB...' : (isBi ? 'Cerca banca, SGR, SIM, Confidi, istituto di pagamento, AML (es. Banca Profilo, Mooney, Azimut)...' : (isRating ? 'Cerca tra 18.264 imprese PG con Rating Legalità AGCM, P.IVA o revoche...' : (isCdc ? 'Cerca sezione, Comune, dissesto, partecipate, danno erariale...' : (isAnacDel ? 'Cerca delibera ANAC, ente, CIG, sanzione, inconferibilità...' : 'Cerca società, codice caso (es. I808, Consip, sanità, Enel)...'))))}" style="flex:1; min-width:200px;" />
        ${isConsob ? `<select id="consob-cat" style="padding:6px 8px;border:1px solid #cbd5e1;border-radius:7px;font-size:12px;"><option value="">Tutte le categorie CONSOB (${fmtInt(csM.totalPG || 0)})</option>${(CS.byCategory || []).map(c => `<option value="${esc(c.cat)}" ${st.consobCat === c.cat ? 'selected' : ''}>${esc(c.cat)} (${c.cnt})</option>`).join('')}</select>` : ''}
        ${isBi ? `<label style="font-size:12px; display:flex; align-items:center; gap:4px; cursor:pointer; font-weight:700; color:#b91c1c;"><input type="checkbox" id="bi-aml" ${st.biOnlyAml ? 'checked' : ''} /> Solo Antiriciclaggio AML (${fmtInt(biM.amlCount || 0)})</label>` : ''}
        ${isRating ? `<label style="font-size:12px; display:flex; align-items:center; gap:4px; cursor:pointer;"><input type="checkbox" id="rat-neg" ${st.ratingOnlyNeg ? 'checked' : ''} /> Solo Revoche/Sospensioni (${fmtInt(rlM.revokedSuspendedCnt || 0)})</label>` : ''}
        ${isCases ? `<select id="agcm-area" style="padding:6px 8px;border:1px solid #cbd5e1;border-radius:7px;font-size:12px;"><option value="">Tutte le aree</option><option value="Concorrenza" ${st.agcmArea === 'Concorrenza' ? 'selected' : ''}>Concorrenza (${fmtInt(m.concCases || 0)})</option><option value="Consumatore" ${st.agcmArea === 'Consumatore' ? 'selected' : ''}>Consumatore (${fmtInt(m.consCases || 0)})</option></select><label style="font-size:12px; display:flex; align-items:center; gap:4px; cursor:pointer;"><input type="checkbox" id="agcm-proc" ${st.agcmOnlyProc ? 'checked' : ''} /> Solo gare/PA (${fmtInt(m.procCases)})</label>` : ''}
        ${isCdc ? `<select id="cdc-ch" style="padding:6px 8px;border:1px solid #cbd5e1;border-radius:7px;font-size:12px;"><option value="">Controllo + Giurisdizione</option><option value="Controllo" ${st.cdcCh === 'Controllo' ? 'selected' : ''}>Solo Controllo (${fmtInt(cdcM.controlloDocs || 0)})</option><option value="Giurisdizione" ${st.cdcCh === 'Giurisdizione' ? 'selected' : ''}>Solo Giurisdizione (${fmtInt(cdcM.giurisdizioneDocs || 0)})</option></select>` : ''}
        ${isAnacDel ? `<select id="anac-del-cat" style="padding:6px 8px;border:1px solid #cbd5e1;border-radius:7px;font-size:12px;"><option value="">Tutte le categorie (${fmtInt(adM.totalIndexed || 0)})</option>${(AD.byCategory || []).map(c => `<option value="${esc(c.cat)}" ${st.anacDelCat === c.cat ? 'selected' : ''}>${esc(c.cat)} (${c.cnt})</option>`).join('')}</select>` : ''}
        <button type="button" class="btn btn-outline btn-sm" id="agcm-csv">CSV</button>
        ${hooks && hooks.addToReport ? `<button type="button" class="btn btn-primary btn-sm" id="agcm-rep">+ Report</button>` : ''}
      </div>

      <div class="card" style="padding:0; overflow:hidden;">
        <div style="overflow-x:auto;">
          <table class="data-table" style="width:100%; font-size:12px;">
            <thead>
              ${isEnt ? `
                <tr>
                  <th>Gruppo / Società PG Sanzionata AGCM</th>
                  <th>Casi AGCM</th>
                  <th style="text-align:right;">Multe AGCM</th>
                  <th style="text-align:right;">Appalti ANAC (17–26)</th>
                  <th style="text-align:right;">CIG / Enti PA</th>
                  <th style="text-align:right;">% 1 Off.</th>
                  <th>Azioni</th>
                </tr>
              ` : isCases ? `
                <tr>
                  <th>Rif / Data</th>
                  <th>Procedimento &amp; Fattispecie AGCM</th>
                  <th>Gruppi PG Rilevati</th>
                  <th style="text-align:right;">Sanzione (€)</th>
                  <th>Scheda</th>
                </tr>
              ` : isCdc ? `
                <tr>
                  <th>Canale / Anno</th>
                  <th>Sezione &amp; Numero</th>
                  <th>Tema &amp; Esito</th>
                  <th>Estratto Ufficiale (GDPR 0-PF)</th>
                  <th>Portale</th>
                </tr>
              ` : isRating ? `
                <tr>
                  <th>Impresa PG &amp; P.IVA (AGCM Rating)</th>
                  <th>Esito &amp; Stelle</th>
                  <th>Sede &amp; Procedimento</th>
                  <th style="text-align:right;">Appalti ANAC / RNA</th>
                  <th>Incroci</th>
                </tr>
              ` : isBi ? `
                <tr>
                  <th>Data / Tipo</th>
                  <th>Banca / Intermediario PG Sanzionato</th>
                  <th>Categoria</th>
                  <th>Provvedimento Ufficiale Banca d'Italia</th>
                  <th>PDF</th>
                </tr>
              ` : isConsob ? `
                <tr>
                  <th>Delibera</th>
                  <th>Emittente / Società PG Sanzionata</th>
                  <th>Categoria Vigilanza</th>
                  <th>Provvedimento Ufficiale CONSOB (Solo PG)</th>
                  <th>Atto</th>
                </tr>
              ` : `
                <tr>
                  <th>Data / Categoria</th>
                  <th>Provvedimento Ufficiale ANAC</th>
                  <th>Estratto &amp; CIG</th>
                  <th>Atto</th>
                </tr>
              `}
            </thead>
            <tbody>
              ${slice.length ? (isEnt ? slice.map(r => `
                <tr>
                  <td>
                    <strong>${esc(r.nome)}</strong>
                    ${r.isLobby ? ' <span style="padding:1px 5px;border-radius:4px;font-size:9.5px;background:#dcfce7;color:#166534;font-weight:700;">LOBBY CAMERA</span>' : ''}
                    ${r.donEur > 0 ? ` <span style="padding:1px 5px;border-radius:4px;font-size:9.5px;background:#dbeafe;color:#1d4ed8;font-weight:700;">DONATORE ${fmtEur(r.donEur)}</span>` : ''}
                    ${r.cf ? `<div style="font-size:10px; color:var(--slate-500);">P.IVA: ${esc(r.cf)}</div>` : ''}
                  </td>
                  <td style="font-size:11px;"><strong>${(r.casesRif || []).join(', ')}</strong> (${r.casesCnt})</td>
                  <td style="text-align:right; font-weight:700; color:#dc2626; white-space:nowrap;">${fmtEur(r.totSanzEur)}</td>
                  <td style="text-align:right; font-weight:800; color:${r.anacEur >= 1e9 ? '#991b1b' : '#0f766e'}; white-space:nowrap;">${r.anacCnt ? fmtEur(r.anacEur) : '—'}</td>
                  <td style="text-align:right; white-space:nowrap;">${r.anacCnt ? `${fmtInt(r.anacCnt)} CIG · ${fmtInt(r.anacEnts)} PA` : '—'}</td>
                  <td style="text-align:right; font-weight:700;">${r.sbPct != null ? fmtDec(r.sbPct, 1) + '%' : '—'}</td>
                  <td style="white-space:nowrap;">
                    ${r.anacCnt && hooks && hooks.jumpToCigSearch ? `<button type="button" class="btn btn-outline btn-sm agcm-cig-btn" data-q="${esc(r.cf || r.nome.split(' ')[0])}" style="font-size:10.5px; padding:2px 7px;">Cerca CIG →</button>` : '—'}
                  </td>
                </tr>
              `).join('') : isCases ? slice.map(r => `
                <tr>
                  <td style="white-space:nowrap;"><strong>${esc(r.rif)}</strong><br/><span style="font-size:10px; color:var(--slate-500);">${esc(r.date || String(r.yr))}</span></td>
                  <td style="max-width:420px;">
                    <span style="padding:1px 5px;border-radius:4px;font-size:9.5px;background:${r.area === 'Consumatore' ? '#e0f2fe;color:#0369a1' : '#fef3c7;color:#92400e'};font-weight:700;margin-right:4px;">${esc(r.area || 'Concorrenza')}</span>
                    ${r.isProc ? '<span style="padding:1px 5px;border-radius:4px;font-size:9.5px;background:#fee2e2;color:#991b1b;font-weight:700;margin-right:4px;">GARE / PA</span>' : ''}
                    <strong>${esc(r.caso)}</strong>
                    <div style="font-size:10.5px; color:var(--slate-500);">${esc(r.fs)}</div>
                  </td>
                  <td style="font-size:11px; max-width:220px;">${(r.entities || []).length ? (r.entities || []).map(e => `<span style="display:inline-block;margin:1px 3px 1px 0;padding:1px 5px;border-radius:4px;background:#f1f5f9;font-weight:600;">${esc(e)}</span>`).join('') : '—'}</td>
                  <td style="text-align:right; font-weight:700; color:#dc2626; white-space:nowrap;">${fmtEur(r.sanzEur)}</td>
                  <td style="white-space:nowrap;"><a href="${esc(r.url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="font-size:10.5px; padding:2px 7px;">AGCM ↗</a></td>
                </tr>
              `).join('') : isCdc ? slice.map(r => `
                <tr>
                  <td style="white-space:nowrap;">
                    <span style="padding:2px 6px;border-radius:4px;font-size:10px;font-weight:700;background:${r.ch === 'Giurisdizione' ? '#fee2e2;color:#991b1b' : '#dcfce7;color:#166534'};">${esc(r.ch)}</span>
                    <div style="font-size:10.5px;color:var(--slate-500);margin-top:2px;">${esc(r.dt || String(r.yr || '—'))}</div>
                  </td>
                  <td style="max-width:210px;"><strong>${esc(r.sez || 'Corte dei Conti')}</strong>${r.num ? `<div style="font-size:10.5px;color:var(--slate-500);">Provv. n. ${esc(r.num)}</div>` : ''}</td>
                  <td style="max-width:170px;font-size:11px;"><strong>${esc(r.tema)}</strong>${r.esito ? `<div style="color:var(--slate-500);">${esc(r.esito)}</div>` : ''}</td>
                  <td style="max-width:420px;font-size:11.5px;color:var(--slate-700);">${r.desc ? esc(r.desc) : (r.dk ? `<span style="font-family:monospace;font-size:10.5px;color:var(--slate-500);">Rif. portale: ${esc(r.dk)}</span> <span style="font-size:10.5px;color:var(--slate-500);">(testo integrale sul portale ufficiale CdC)</span>` : '—')}</td>
                  <td style="white-space:nowrap;"><a href="https://banchedati.corteconti.it/" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="font-size:10.5px;padding:2px 7px;">CdC ↗</a></td>
                </tr>
              `).join('') : isRating ? slice.map(r => `
                <tr>
                  <td><strong>${esc(r.nome)}</strong><div style="font-size:10.5px;color:var(--slate-500);font-family:monospace;">P.IVA ${esc(r.cf)} · Decisione ${esc(r.dt)}</div></td>
                  <td style="white-space:nowrap;">
                    <span style="padding:2px 6px;border-radius:4px;font-size:10px;font-weight:700;background:${r.isNeg ? '#fee2e2;color:#991b1b' : '#dcfce7;color:#166534'};">${esc(r.esito)}</span>
                    ${r.rating ? `<div style="font-weight:800;color:#b45309;margin-top:2px;">${esc(r.rating)}</div>` : ''}
                  </td>
                  <td style="font-size:11px;">${esc(r.sede)}<div style="color:var(--slate-500);">${esc(r.proc)}${r.scad ? ' · Scad/Atto ' + esc(r.scad) : ''}</div></td>
                  <td style="text-align:right;font-size:11.5px;white-space:nowrap;">${r.anacEur > 0 ? `<strong>ANAC ${fmtEur(r.anacEur)}</strong>` : '—'}${r.rnaEur > 0 ? `<div style="color:#0f766e;">RNA ${fmtEur(r.rnaEur)}</div>` : ''}</td>
                  <td style="font-size:10.5px;">${r.agcmSanzEur > 0 ? `<span style="padding:1px 5px;border-radius:4px;background:#fee2e2;color:#991b1b;font-weight:700;">MULTA AGCM ${fmtEur(r.agcmSanzEur)}</span> ` : ''}${r.donEur > 0 ? `<span style="padding:1px 5px;border-radius:4px;background:#dbeafe;color:#1d4ed8;font-weight:700;">DONATORE ${fmtEur(r.donEur)}</span>` : (!r.agcmSanzEur ? '—' : '')}</td>
                </tr>
              `).join('') : isBi ? slice.map(r => `
                <tr>
                  <td style="white-space:nowrap;">
                    <span style="padding:2px 6px;border-radius:4px;font-size:10px;font-weight:700;background:${r.isAml ? '#fee2e2;color:#991b1b' : '#e0f2fe;color:#0369a1'};">${r.isAml ? 'AML ANTIRICICLAGGIO' : 'VIGILANZA'}</span>
                    <div style="font-size:10.5px;color:var(--slate-500);margin-top:2px;">${esc(r.dt || String(r.yr || '—'))}</div>
                  </td>
                  <td style="max-width:260px;"><strong>${esc(r.ente)}</strong></td>
                  <td style="font-size:11px;color:var(--slate-600);">${esc(r.cat)}</td>
                  <td style="max-width:380px;font-size:11.5px;color:var(--slate-700);">${esc(r.tit)}</td>
                  <td style="white-space:nowrap;"><a href="${esc(r.url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="font-size:10.5px;padding:2px 7px;">PDF ↗</a></td>
                </tr>
              `).join('') : isConsob ? slice.map(r => `
                <tr>
                  <td style="white-space:nowrap;font-family:monospace;font-weight:700;color:#4338ca;">n. ${esc(r.num)}</td>
                  <td style="max-width:260px;"><strong>${esc(r.ente)}</strong></td>
                  <td><span style="padding:2px 6px;border-radius:4px;font-size:10px;font-weight:700;background:#ede9fe;color:#5b21b6;">${esc(r.cat)}</span></td>
                  <td style="max-width:390px;font-size:11.5px;color:var(--slate-700);">${esc(r.tit)}</td>
                  <td style="white-space:nowrap;"><a href="${esc(r.url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="font-size:10.5px;padding:2px 7px;">CONSOB ↗</a></td>
                </tr>
              `).join('') : slice.map(r => `
                <tr>
                  <td style="white-space:nowrap;">
                    <span style="padding:2px 6px;border-radius:4px;font-size:10px;font-weight:700;background:${/sanzion|ordine|conflitt/i.test(r.cat) ? '#fee2e2;color:#991b1b' : '#fef3c7;color:#92400e'};">${esc(r.cat)}</span>
                    <div style="font-size:10.5px;color:var(--slate-500);margin-top:2px;">${esc(r.dt || String(r.yr || '—'))}</div>
                  </td>
                  <td style="max-width:280px;"><strong>${esc(r.tit)}</strong><div style="font-size:10.5px;color:var(--slate-500);">${esc(r.src)}</div></td>
                  <td style="max-width:380px;font-size:11.5px;color:var(--slate-700);">${esc(r.desc || '—')}${(r.cigs && r.cigs.length) ? `<div style="font-family:monospace;font-size:10.5px;color:#0284c7;margin-top:2px;">CIG: ${esc(r.cigs.join(', '))}</div>` : ''}</td>
                  <td style="white-space:nowrap;"><a href="${esc(r.url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="font-size:10.5px;padding:2px 7px;">ANAC ↗</a></td>
                </tr>
              `).join('')) : `<tr><td colspan="7" style="text-align:center; padding:22px; color:var(--slate-500);">Nessun risultato con i filtri correnti.</td></tr>`}
            </tbody>
          </table>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 14px; font-size:12px; color:var(--slate-500); border-top:1px solid var(--slate-200);">
          <span>Mostrati ${list.length ? (st.agcmPage - 1) * PAGE + 1 : 0}–${Math.min(st.agcmPage * PAGE, list.length)} di ${fmtInt(list.length)} record</span>
          <div style="display:flex; gap:6px; align-items:center;">
            <button type="button" class="btn btn-outline btn-sm" id="agcm-prev" ${st.agcmPage <= 1 ? 'disabled' : ''}>← Prec</button>
            <span>Pagina ${st.agcmPage} / ${pages}</span>
            <button type="button" class="btn btn-outline btn-sm" id="agcm-next" ${st.agcmPage >= pages ? 'disabled' : ''}>Succ →</button>
          </div>
        </div>
      </div>
    `;

    const chEl = body.querySelector('#agcm-ch-yr');
    if (chEl && window.Chart) {
      const by = G.byYear || [];
      st.charts.agcmYr = new window.Chart(chEl, {
        type: 'bar',
        data: { labels: by.map(x => String(x.yr)), datasets: [{ label: 'Sanzioni AGCM (€ M)', data: by.map(x => +(x.sanzEur / 1e6).toFixed(1)), backgroundColor: '#dc2626', borderRadius: 4 }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { callback: v => '€' + v + 'M', font: { size: 10 } } }, x: { ticks: { font: { size: 10 } } } } },
      });
    }
    body.querySelectorAll('.agcm-sec-btn').forEach(b => {
      b.onclick = () => { st.agcmSec = b.dataset.as; st.agcmPage = 1; renderAgcmCdcTab(body, hooks); };
    });
    const aq = body.querySelector('#agcm-q');
    if (aq) {
      let tm = null;
      aq.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { st.agcmQ = aq.value; st.agcmPage = 1; withFocusPreserved(body, () => renderAgcmCdcTab(body, hooks)); }, 180); };
    }
    const ap = body.querySelector('#agcm-proc');
    if (ap) ap.onchange = (e) => { st.agcmOnlyProc = e.target.checked; st.agcmPage = 1; renderAgcmCdcTab(body, hooks); };
    const aa = body.querySelector('#agcm-area');
    if (aa) aa.onchange = (e) => { st.agcmArea = e.target.value; st.agcmPage = 1; renderAgcmCdcTab(body, hooks); };
    const cc = body.querySelector('#cdc-ch');
    if (cc) cc.onchange = (e) => { st.cdcCh = e.target.value; st.agcmPage = 1; renderAgcmCdcTab(body, hooks); };
    const adc = body.querySelector('#anac-del-cat');
    if (adc) adc.onchange = (e) => { st.anacDelCat = e.target.value; st.agcmPage = 1; renderAgcmCdcTab(body, hooks); };
    const rneg = body.querySelector('#rat-neg');
    if (rneg) rneg.onchange = (e) => { st.ratingOnlyNeg = e.target.checked; st.agcmPage = 1; renderAgcmCdcTab(body, hooks); };
    const baml = body.querySelector('#bi-aml');
    if (baml) baml.onchange = (e) => { st.biOnlyAml = e.target.checked; st.agcmPage = 1; renderAgcmCdcTab(body, hooks); };
    const ccat = body.querySelector('#consob-cat');
    if (ccat) ccat.onchange = (e) => { st.consobCat = e.target.value; st.agcmPage = 1; renderAgcmCdcTab(body, hooks); };
    body.querySelector('#agcm-prev').onclick = () => { if (st.agcmPage > 1) { st.agcmPage--; renderAgcmCdcTab(body, hooks); } };
    body.querySelector('#agcm-next').onclick = () => { if (st.agcmPage < pages) { st.agcmPage++; renderAgcmCdcTab(body, hooks); } };
    body.querySelectorAll('.agcm-cig-btn').forEach(b => {
      b.onclick = () => hooks && hooks.jumpToCigSearch && hooks.jumpToCigSearch(b.dataset.q);
    });
    body.querySelector('#agcm-csv').onclick = () => {
      if (isCdc) exportCsv(['Canale', 'Anno', 'Data', 'Sezione', 'Numero', 'Tema', 'Esito', 'Estratto'], list.map(r => [r.ch, r.yr, r.dt, r.sez, r.num, r.tema, r.esito, r.desc]), 'corte_dei_conti_atti.csv');
      else if (isBi) exportCsv(['Data', 'Anno', 'Tipo', 'Ente PG', 'Categoria', 'Provvedimento', 'URL'], list.map(r => [r.dt, r.yr, r.tipo, r.ente, r.cat, r.tit, r.url]), 'bancaditalia_sanzioni_pg.csv');
      else if (isConsob) exportCsv(['Delibera', 'Società PG', 'Categoria', 'Provvedimento', 'URL'], list.map(r => [r.num, r.ente, r.cat, r.tit, r.url]), 'consob_sanzioni_pg.csv');
      else if (isAnacDel) exportCsv(['Data', 'Categoria', 'Titolo', 'CIG', 'Estratto', 'URL'], list.map(r => [r.dt, r.cat, r.tit, (r.cigs || []).join(' '), r.desc, r.url]), 'anac_delibere_vigilanza.csv');
      else exportCsv(
        isEnt ? ['Gruppo PG', 'P.IVA', 'Casi AGCM', 'Multe EUR', 'Appalti ANAC EUR', 'CIG', 'Donazioni EUR', 'Lobby'] : ['Rif', 'Area', 'Data', 'Caso', 'Fattispecie', 'Gare/PA', 'Sanzione EUR'],
        isEnt ? list.map(r => [r.nome, r.cf, (r.casesRif || []).join(' '), r.totSanzEur, r.anacEur, r.anacCnt, r.donEur, r.isLobby ? 'SI' : 'NO']) : list.map(r => [r.rif, r.area || 'Concorrenza', r.date, r.caso, r.fs, r.isProc ? 'SI' : 'NO', r.sanzEur]),
        `agcm_antitrust_${sec}.csv`
      );
    };
    const repBtn = body.querySelector('#agcm-rep');
    if (repBtn && hooks && hooks.addToReport) {
      repBtn.onclick = () => hooks.addToReport({
        badge: isCdc ? 'CORTE DEI CONTI' : (isAnacDel ? 'DELIBERE ANAC' : 'AGCM ANTITRUST × 6M ANAC'),
        title: isCdc ? `Corte dei Conti — Controllo & Giurisdizione (${fmtInt(list.length)} atti)` : (isAnacDel ? `Delibere Vigilanza & Sanzioni ANAC (${fmtInt(list.length)} atti)` : `Sanzioni AGCM (2005–2026) × Appalti ANAC (${fmtInt(list.length)} record)`),
        subtitle: `Fonte ufficiale · GDPR 0-CF16`,
        headers: isCdc ? ['Canale', 'Sezione', 'Tema', 'Estratto'] : (isAnacDel ? ['Data', 'Categoria', 'Delibera', 'Estratto'] : (isEnt ? ['Gruppo PG', 'Casi', 'Multe AGCM', 'Appalti ANAC', 'Lobby/Don'] : ['Rif / Data', 'Caso AGCM', 'Fattispecie', 'Sanzione'])),
        rows: list.slice(0, 50).map(r => isCdc ? [r.ch, r.sez, r.tema, (r.desc || '').slice(0, 110)] : (isAnacDel ? [r.dt, r.cat, r.tit.slice(0, 80), (r.desc || '').slice(0, 95)] : (isEnt ? [r.nome, (r.casesRif || []).join(', '), fmtEur(r.totSanzEur), r.anacCnt ? fmtEur(r.anacEur) : '—', `${r.isLobby ? 'Lobby ' : ''}${r.donEur ? fmtEur(r.donEur) : ''}` || '—'] : [`${r.rif} (${r.yr})`, r.caso.slice(0, 85), r.fs, fmtEur(r.sanzEur)]))),
      });
    }
  }

  // ── 7. PAC AGRICOLTURA (FEASR NAZIONALE) & DEMANIO MARITTIMO / CONCESSIONI ──
  function renderAgeaDemanioTab(body, hooks) {
    destroyCharts();
    const AD = window.AGEA_DEMANIO_DATA;
    if (!AD || !AD.feasr) {
      body.innerHTML = `<div class="card" style="padding:20px;">Dati PAC Agricoltura FEASR &amp; Demanio non disponibili.</div>`;
      return;
    }
    const F = AD.feasr;
    const DM = AD.demanio || {};
    const sec = st.pacSec;
    const isDem = sec === 'demanio';
    const src = sec === 'priv' ? (F.topPriv || []) : sec === 'pub' ? (F.topPub || []) : sec === 'eccl' ? (F.eccl || []) : (DM.records || []);
    const q = (st.pacQ || '').trim().toLowerCase();
    const list = src.filter(r => {
      if (st.pacReg && r.reg !== st.pacReg) return false;
      if (q) {
        const hay = `${r.nome || ''} ${r.cf || ''} ${r.reg || ''} ${r.comune || ''} ${r.forma || ''} ${r.tipo || ''} ${r.sample || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    const pages = Math.max(1, Math.ceil(list.length / PAGE));
    if (st.pacPage > pages) st.pacPage = 1;
    const slice = list.slice((st.pacPage - 1) * PAGE, st.pacPage * PAGE);
    const regs = sortedUnique(src.map(x => x.reg));

    body.innerHTML = `
      <div class="card" style="padding:12px 14px; margin-bottom:12px; border-left:4px solid #059669; background:#ecfdf5; font-size:12.5px; color:var(--slate-700); line-height:1.5;">
        <strong>Sussidi Agricoli UE (FEASR / PSR Nazionale, agg. ${esc(F.asOf)}) &amp; Concessioni Demaniali Marittime / Balneari / Acque:</strong>
        analizzati <strong>${fmtInt(F.totProjects)} progetti PSR/FEASR</strong> su tutta Italia (<strong>${fmtEur(F.totFinEur)}</strong>), estraendo <strong>${fmtInt(F.pgProjects)} progetti a Persone Giuridiche</strong> (<strong>${fmtEur(F.pgFinEur)}</strong> su ${fmtInt(F.pgUniqueBens)} società, cooperative, consorzi, enti pubblici ed ecclesiastici · <strong>0 persone fisiche / 0 CF16</strong>), più <strong>${fmtInt(DM.totalRecords)} concessioni demaniali / balneari / porti e acque</strong> con canoni esatti ove disponibili.
        <a href="${esc(AD.meta.feasrUrl)}" target="_blank" rel="noopener" style="margin-left:6px;">OpenCoesione FEASR ↗</a>
        · <a href="${esc(DM.mitSidUrl)}" target="_blank" rel="noopener">MIT SID Demanio ↗</a>
      </div>

      <div style="display:grid; grid-template-columns:repeat(4,1fr); gap:10px; margin-bottom:12px;">
        <div class="kpi-card" style="padding:10px 12px;">
          <div class="kpi-lbl">FEASR / PSR NAZIONALE (20 REG.)</div>
          <div class="kpi-val" style="font-size:20px; color:#059669;">${fmtEur(F.totFinEur)}</div>
          <div class="kpi-sub">${fmtInt(F.totProjects)} progetti · Pagati ${fmtEur(F.totPagEur)}</div>
        </div>
        <div class="kpi-card" style="padding:10px 12px;">
          <div class="kpi-lbl">BENEFICIARI PG (COOP / SOC. / PA)</div>
          <div class="kpi-val" style="font-size:20px; color:var(--navy-900);">${fmtEur(F.pgFinEur)}</div>
          <div class="kpi-sub">${fmtInt(F.pgProjects)} prog. su ${fmtInt(F.pgUniqueBens)} enti PG (0 PF)</div>
        </div>
        <div class="kpi-card" style="padding:10px 12px;">
          <div class="kpi-lbl">ENTI ECCLESIASTICI IN FEASR</div>
          <div class="kpi-val" style="font-size:20px; color:#7c3aed;">${fmtInt(F.ecclCnt)} enti</div>
          <div class="kpi-sub">Totale: <strong>${fmtEur(F.ecclFinEur)}</strong> (diocesi, parrocchie, abbazie)</div>
        </div>
        <div class="kpi-card" style="padding:10px 12px;">
          <div class="kpi-lbl">DEMANIO MARITTIMO &amp; CONCESSIONI</div>
          <div class="kpi-val" style="font-size:20px; color:#0284c7;">${fmtInt(DM.totalRecords)} record</div>
          <div class="kpi-sub">${fmtInt(DM.withCanoneCnt)} con canone (${fmtEur(DM.totCanoniEur)}${DM.avgCanonePerMq ? ` · € ${fmtDec(DM.avgCanonePerMq, 2)}/mq` : ''})</div>
        </div>
      </div>

      ${!isDem ? `
      <div class="card" style="padding:12px 14px; margin-bottom:12px;">
        <div style="font-size:12px; font-weight:700; color:var(--navy-900); margin-bottom:6px;">Finanziamenti FEASR / PSR per Regione (Totale vs Quota Persone Giuridiche, Mln €)</div>
        <div style="height:200px;"><canvas id="pac-ch-reg"></canvas></div>
      </div>` : `
      <div class="card" style="padding:10px 14px; margin-bottom:12px; background:#eff6ff; border-left:4px solid #0284c7; font-size:11.5px; color:var(--slate-700);">
        <strong>Nota MIT SID &amp; Autostrade:</strong> ${esc(DM.mitStatusNote)}
        <a href="${esc(DM.mitSidUrl)}" target="_blank" rel="noopener" style="margin-left:6px;">SID Concessioni Marittime ↗</a>
        · <a href="${esc(DM.mitAutostradeUrl)}" target="_blank" rel="noopener">MIT Rete Autostradale ↗</a>
      </div>`}

      <div class="card" style="padding:10px 12px; margin-bottom:10px; display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
        <div class="seg-control" style="flex-wrap:wrap;">
          <button type="button" class="seg-btn pac-sec-btn ${sec === 'priv' ? 'active' : ''}" data-ps="priv">Top 220 Coop, Aziende &amp; Consorzi (FEASR)</button>
          <button type="button" class="seg-btn pac-sec-btn ${sec === 'pub' ? 'active' : ''}" data-ps="pub">Top 120 Enti Pubblici / Bonifica (FEASR)</button>
          <button type="button" class="seg-btn pac-sec-btn ${sec === 'eccl' ? 'active' : ''}" data-ps="eccl">Enti Ecclesiastici FEASR (${fmtInt((F.eccl || []).length)})</button>
          <button type="button" class="seg-btn pac-sec-btn ${sec === 'demanio' ? 'active' : ''}" data-ps="demanio">Demanio Marittimo, Balneari &amp; Acque (${fmtInt((DM.records || []).length)})</button>
        </div>
        <input type="text" id="pac-q" class="search-input" value="${esc(st.pacQ)}" placeholder="Cerca cooperativa, consorzio, comune, lido, porto..." style="flex:1; min-width:190px;" />
        <select id="pac-reg" class="filter-select" style="width:auto;">
          <option value="">Tutte le Regioni (${regs.length})</option>
          ${regs.map(rg => `<option value="${esc(rg)}" ${st.pacReg === rg ? 'selected' : ''}>${esc(rg)}</option>`).join('')}
        </select>
        <button type="button" class="btn btn-outline btn-sm" id="pac-csv">CSV</button>
        ${hooks && hooks.addToReport ? `<button type="button" class="btn btn-primary btn-sm" id="pac-rep">+ Report</button>` : ''}
      </div>

      <div class="card" style="padding:0; overflow:hidden;">
        <div style="overflow-x:auto;">
          <table class="data-table" style="width:100%; font-size:12px;">
            <thead>
              ${isDem ? `
                <tr>
                  <th>Regione / Comune</th>
                  <th>Concessionario / Stabilimento (PG)</th>
                  <th>Tipologia</th>
                  <th style="text-align:right;">Superficie / Fronte</th>
                  <th style="text-align:right;">Canone Annuo</th>
                  <th style="text-align:right;">€/mq</th>
                  <th>Scadenza / Fonte</th>
                </tr>
              ` : `
                <tr>
                  <th>Regione / Comune</th>
                  <th>Beneficiario PG (FEASR / PSR)</th>
                  <th>Forma Giuridica</th>
                  <th style="text-align:right;">N. Prog.</th>
                  <th style="text-align:right;">Finanziamento Pubblico</th>
                  <th style="text-align:right;">Pagamenti</th>
                  <th>Progetto / Incroci</th>
                </tr>
              `}
            </thead>
            <tbody>
              ${slice.length ? (isDem ? slice.map(r => `
                <tr>
                  <td style="white-space:nowrap;"><strong>${esc(r.reg)}</strong><br/><span style="font-size:10px; color:var(--slate-500);">${esc(r.comune)}</span></td>
                  <td><strong>${esc(r.nome)}</strong>${r.cf ? `<div style="font-size:10px; color:var(--slate-500);">P.IVA: ${esc(r.cf)}</div>` : ''}</td>
                  <td style="font-size:11px;">${esc(r.tipo)}</td>
                  <td style="text-align:right; white-space:nowrap;">${r.mq > 0 ? `${fmtInt(r.mq)} mq${r.fronteMl > 0 ? ` · ${fmtDec(r.fronteMl, 0)}m` : ''}` : '—'}</td>
                  <td style="text-align:right; font-weight:700; color:#0284c7; white-space:nowrap;">${r.canoneEur > 0 ? fmtEur(r.canoneEur) : '—'}</td>
                  <td style="text-align:right; font-weight:700; color:${r.canonePerMq != null && r.canonePerMq < 2 ? '#dc2626' : '#0f766e'};">${r.canonePerMq != null ? '€ ' + fmtDec(r.canonePerMq, 2) : '—'}</td>
                  <td style="font-size:11px; white-space:nowrap;">${esc(r.scadenza || '—')} ${r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">↗</a>` : ''}</td>
                </tr>
              `).join('') : slice.map(r => `
                <tr>
                  <td style="white-space:nowrap;"><strong>${esc(r.reg)}</strong><br/><span style="font-size:10px; color:var(--slate-500);">${esc(r.comune || '—')}</span></td>
                  <td style="max-width:270px;">
                    <strong>${esc(r.nome)}</strong>
                    ${r.donEur > 0 ? ` <span style="padding:1px 5px;border-radius:4px;font-size:9.5px;background:#dbeafe;color:#1d4ed8;font-weight:700;">DONATORE ${fmtEur(r.donEur)}</span>` : ''}
                    ${r.isLobby ? ' <span style="padding:1px 5px;border-radius:4px;font-size:9.5px;background:#dcfce7;color:#166534;font-weight:700;">LOBBY</span>' : ''}
                    ${r.cf ? `<div style="font-size:10px; color:var(--slate-500);">CF/P.IVA: ${esc(r.cf)}</div>` : ''}
                  </td>
                  <td style="font-size:11px;">${esc(r.forma)}</td>
                  <td style="text-align:right;">${fmtInt(r.cnt)}</td>
                  <td style="text-align:right; font-weight:700; color:#059669; white-space:nowrap;">${fmtEur(r.finEur)}</td>
                  <td style="text-align:right; white-space:nowrap;">${fmtEur(r.pagEur)}</td>
                  <td style="font-size:10.5px; color:var(--slate-600); max-width:250px;">${esc(r.sample || '—')}</td>
                </tr>
              `).join('')) : `<tr><td colspan="7" style="text-align:center; padding:22px; color:var(--slate-500);">Nessun record trovato.</td></tr>`}
            </tbody>
          </table>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 14px; font-size:12px; color:var(--slate-500); border-top:1px solid var(--slate-200);">
          <span>Mostrati ${list.length ? (st.pacPage - 1) * PAGE + 1 : 0}–${Math.min(st.pacPage * PAGE, list.length)} di ${fmtInt(list.length)} record</span>
          <div style="display:flex; gap:6px; align-items:center;">
            <button type="button" class="btn btn-outline btn-sm" id="pac-prev" ${st.pacPage <= 1 ? 'disabled' : ''}>← Prec</button>
            <span>Pagina ${st.pacPage} / ${pages}</span>
            <button type="button" class="btn btn-outline btn-sm" id="pac-next" ${st.pacPage >= pages ? 'disabled' : ''}>Succ →</button>
          </div>
        </div>
      </div>
    `;

    const pEl = body.querySelector('#pac-ch-reg');
    if (pEl && window.Chart) {
      const br = (F.byRegion || []).slice(0, 12);
      st.charts.pacReg = new window.Chart(pEl, {
        type: 'bar',
        data: {
          labels: br.map(x => x.reg.length > 14 ? x.reg.slice(0, 13) + '…' : x.reg),
          datasets: [
            { label: 'Totale FEASR (€ M)', data: br.map(x => +(x.finEur / 1e6).toFixed(1)), backgroundColor: '#a7f3d0', borderRadius: 3 },
            { label: 'Solo Persone Giuridiche (€ M)', data: br.map(x => +(x.pgFinEur / 1e6).toFixed(1)), backgroundColor: '#059669', borderRadius: 3 },
          ],
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 10 } } } }, scales: { y: { beginAtZero: true, ticks: { callback: v => '€' + v + 'M', font: { size: 10 } } }, x: { ticks: { font: { size: 9.5 } } } } },
      });
    }
    body.querySelectorAll('.pac-sec-btn').forEach(b => {
      b.onclick = () => { st.pacSec = b.dataset.ps; st.pacReg = ''; st.pacPage = 1; renderAgeaDemanioTab(body, hooks); };
    });
    const pq = body.querySelector('#pac-q');
    if (pq) {
      let tm = null;
      pq.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { st.pacQ = pq.value; st.pacPage = 1; withFocusPreserved(body, () => renderAgeaDemanioTab(body, hooks)); }, 180); };
    }
    body.querySelector('#pac-reg').onchange = (e) => { st.pacReg = e.target.value; st.pacPage = 1; renderAgeaDemanioTab(body, hooks); };
    body.querySelector('#pac-prev').onclick = () => { if (st.pacPage > 1) { st.pacPage--; renderAgeaDemanioTab(body, hooks); } };
    body.querySelector('#pac-next').onclick = () => { if (st.pacPage < pages) { st.pacPage++; renderAgeaDemanioTab(body, hooks); } };
    body.querySelector('#pac-csv').onclick = () => exportCsv(
      isDem ? ['Regione', 'Comune', 'Concessionario', 'Tipo', 'mq', 'Canone EUR', 'EUR/mq', 'Scadenza'] : ['Regione', 'Comune', 'Beneficiario PG', 'CF/P.IVA', 'Forma', 'Progetti', 'Finanziamento EUR', 'Pagamenti EUR'],
      isDem ? list.map(r => [r.reg, r.comune, r.nome, r.tipo, r.mq, r.canoneEur, r.canonePerMq ?? '', r.scadenza]) : list.map(r => [r.reg, r.comune, r.nome, r.cf, r.forma, r.cnt, r.finEur, r.pagEur]),
      `pac_demanio_${sec}.csv`
    );
    const repBtn = body.querySelector('#pac-rep');
    if (repBtn && hooks && hooks.addToReport) {
      repBtn.onclick = () => hooks.addToReport({
        badge: 'PAC FEASR & DEMANIO',
        title: isDem ? `Concessioni Demaniali Marittime, Balneari & Acque (${fmtInt(list.length)} record)` : `Fondi Agricoli UE FEASR/PSR — ${sec.toUpperCase()} (${fmtInt(list.length)} enti PG)`,
        subtitle: `OpenCoesione FEASR (${F.asOf}) & Open Data Demanio · GDPR 0-PF/0-CF16`,
        headers: isDem ? ['Regione / Comune', 'Concessionario', 'Tipo', 'mq', 'Canone €'] : ['Regione', 'Beneficiario PG', 'Forma', 'Prog.', 'Finanziamento €'],
        rows: list.slice(0, 50).map(r => isDem ? [`${r.reg} (${r.comune})`, r.nome, r.tipo, r.mq ? fmtInt(r.mq) : '—', r.canoneEur ? fmtEur(r.canoneEur) : '—'] : [r.reg, r.nome, r.forma, fmtInt(r.cnt), fmtEur(r.finEur)]),
      });
    }
  }

  // ── 8. GIURISPRUDENZA AMMINISTRATIVA (31 TAR/CdS 2025–26) & CORTE DEI CONTI ──
  function renderGiurisprudenzaTab(body, hooks) {
    destroyCharts();
    const G = window.GIURISPRUDENZA_DATA;
    if (!G || !G.meta) {
      body.innerHTML = `<div class="card" style="padding:20px;">Dati Giurisprudenza Amministrativa &amp; Corte dei Conti non disponibili.</div>`;
      return;
    }
    const m = G.meta;
    const cdc = G.cdcStats || {};
    const q = (st.giurQ || '').trim().toLowerCase();
    const src = G.rulings || [];
    const list = src.filter(r => {
      if (st.giurCat && r.cat !== st.giurCat) return false;
      if (st.giurReg && r.reg !== st.giurReg) return false;
      if (st.giurYr && String(r.yr) !== String(st.giurYr)) return false;
      if (st.giurOnlyLinked && !r.cid && !r.cig) return false;
      if (q) {
        const hay = `${r.court} ${r.reg} ${r.num} ${r.ric} ${r.cat} ${r.esito} ${r.ogg} ${r.comune || ''} ${r.cig || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    const pages = Math.max(1, Math.ceil(list.length / PAGE));
    if (st.giurPage > pages) st.giurPage = 1;
    const slice = list.slice((st.giurPage - 1) * PAGE, st.giurPage * PAGE);
    const cats = (G.byCategory || []).map(x => x.cat);
    const regs = sortedUnique(src.map(x => x.reg));

    body.innerHTML = `
      <div class="card" style="padding:12px 14px; margin-bottom:12px; border-left:4px solid #1e3a8a; background:#eff6ff; font-size:12.5px; color:var(--slate-700); line-height:1.5;">
        <strong>Giurisprudenza Amministrativa (Consiglio di Stato, CGA Sicilia &amp; 29 TAR/TRGA, 2017–2026 · 10 anni) &amp; Corte dei Conti:</strong>
        scansionate <strong>${fmtInt(m.totalScanned)} sentenze ufficiali</strong> da <a href="${esc(m.sourceGaUrl)}" target="_blank" rel="noopener">OpenGA (Giustizia Amministrativa Open Data) ↗</a> su tutti i <strong>${m.courtsCovered}/31 tribunali italiani</strong>, estraendo <strong>${fmtInt(m.publicInterestTotal)} pronunce su spesa pubblica, gare, interdittive antimafia, demanio e sanità</strong> (tutte ricercabili full-text · <strong>0 persone fisiche / 0 CF16</strong>), incrociate con <strong>${fmtInt(m.comuniMatched)} Comuni</strong> e <strong>${fmtInt(m.cigsExtracted)} codici CIG</strong>.
        <div style="margin-top:6px; padding:7px 10px; background:#fff; border:1px solid #bfdbfe; border-radius:6px; font-size:11.5px;">
          <strong>Archivio Ufficiale Corte dei Conti (live):</strong> <strong>${fmtInt(cdc.giurisdizioneTot)}</strong> sentenze giurisdizionali (<strong>${fmtInt(cdc.sentenze2026)}</strong> nel 2026 · ${fmtInt(cdc.sentenze2025)} nel 2025) e <strong>${fmtInt(cdc.controlloTot)}</strong> deliberazioni di controllo (<strong>${fmtInt(cdc.novitaControllo)}</strong> novità recenti). Consulta il testo integrale sul portale ufficiale:
          <a href="${esc(cdc.portalUrl || 'https://banchedati.corteconti.it/')}" target="_blank" rel="noopener" style="font-weight:700; margin-left:4px;">Banca Dati Unificata Corte dei Conti ↗</a>
          · <a href="${esc(cdc.serviziUrl || 'https://servizionline.corteconti.it/')}" target="_blank" rel="noopener">Servizi Online CdC ↗</a>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:repeat(4,1fr); gap:10px; margin-bottom:12px;">
        <div class="kpi-card" style="padding:10px 12px;">
          <div class="kpi-lbl">SENTENZE TAR / CdS (2017–26)</div>
          <div class="kpi-val" style="font-size:20px; color:var(--navy-900);">${fmtInt(m.publicInterestTotal)}</div>
          <div class="kpi-sub">Su ${fmtInt(m.totalScanned)} totali · ${m.courtsCovered}/31 tribunali</div>
        </div>
        <div class="kpi-card" style="padding:10px 12px;">
          <div class="kpi-lbl">APPALTI, GARE &amp; ANTIMAFIA</div>
          <div class="kpi-val" style="font-size:20px; color:#dc2626;">${fmtInt(((G.byCategory || []).find(x => x.cat.includes('Appalti')) || {}).cnt || 0)} · ${fmtInt(((G.byCategory || []).find(x => x.cat.includes('Antimafia')) || {}).cnt || 0)}</div>
          <div class="kpi-sub">Appalti/Gare/ANAC · Interdittive Antimafia/143</div>
        </div>
        <div class="kpi-card" style="padding:10px 12px;">
          <div class="kpi-lbl">INCROCI COMUNI &amp; CODICI CIG</div>
          <div class="kpi-val" style="font-size:20px; color:#0284c7;">${fmtInt(m.comuniMatched)} Comuni · ${fmtInt(m.cigsExtracted)} CIG</div>
          <div class="kpi-sub">Collegamento diretto a SIOPE &amp; 6M ANAC</div>
        </div>
        <div class="kpi-card" style="padding:10px 12px;">
          <div class="kpi-lbl">CORTE DEI CONTI (ARCHIVIO LIVE)</div>
          <div class="kpi-val" style="font-size:20px; color:#0f766e;">${fmtInt(cdc.giurisdizioneTot)}</div>
          <div class="kpi-sub">+ ${fmtInt(cdc.controlloTot)} delibere controllo (${fmtInt(cdc.sentenze2026)} nel 2026)</div>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:1.1fr 1fr; gap:12px; margin-bottom:12px;">
        <div class="card" style="padding:12px 14px;">
          <div style="font-size:12px; font-weight:700; color:var(--navy-900); margin-bottom:6px;">Pronunce TAR &amp; Consiglio di Stato (2017–26) per Materia ed Esito (Accolti vs Respinti)</div>
          <div style="height:210px;"><canvas id="giur-ch-cat"></canvas></div>
        </div>
        <div class="card" style="padding:12px 14px;">
          <div style="font-size:12px; font-weight:700; color:var(--navy-900); margin-bottom:6px;">Top Regioni / Consiglio di Stato per Contenzioso su Spesa Pubblica (2017–26)</div>
          <div style="height:210px;"><canvas id="giur-ch-reg"></canvas></div>
        </div>
      </div>

      <div class="card" style="padding:10px 12px; margin-bottom:10px; display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
        <input type="text" id="giur-q" class="search-input" value="${esc(st.giurQ)}" placeholder="Ricerca full-text su oggetto ricorso, Comune, CIG, Consip, interdittiva, balneari, ASL..." style="flex:1; min-width:220px;" />
        <select id="giur-cat" class="filter-select" style="width:auto;">
          <option value="">Tutte le materie (${cats.length})</option>
          ${cats.map(c => `<option value="${esc(c)}" ${st.giurCat === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
        </select>
        <select id="giur-reg" class="filter-select" style="width:auto;">
          <option value="">Tutte le Regioni / CdS (${regs.length})</option>
          ${regs.map(rg => `<option value="${esc(rg)}" ${st.giurReg === rg ? 'selected' : ''}>${esc(rg)}</option>`).join('')}
        </select>
        <select id="giur-yr" class="filter-select" style="width:auto;">
          <option value="">Tutti (2017–2026)</option>
          ${[2026,2025,2024,2023,2022,2021,2020,2019,2018,2017].map(y => `<option value="${y}" ${st.giurYr === String(y) ? 'selected' : ''}>Solo ${y}</option>`).join('')}
        </select>
        <label style="font-size:12px; display:flex; align-items:center; gap:4px; cursor:pointer;">
          <input type="checkbox" id="giur-lnk" ${st.giurOnlyLinked ? 'checked' : ''} /> Solo con Comune / CIG
        </label>
        ${window.GIURISPRUDENZA_SEARCH ? `<label style="font-size:12px; display:flex; align-items:center; gap:4px; cursor:pointer; font-weight:700; color:#1e3a8a;"><input type="checkbox" id="giur-full" ${st.giurFullArchive !== false ? 'checked' : ''} /> Tutte le ${fmtInt(m.publicInterestTotal)} sentenze</label>` : ''}
        <button type="button" class="btn btn-outline btn-sm" id="giur-csv">CSV</button>
        ${hooks && hooks.addToReport ? `<button type="button" class="btn btn-primary btn-sm" id="giur-rep">+ Report</button>` : ''}
      </div>

      <div class="card" style="padding:0; overflow:hidden;">
        <div style="overflow-x:auto;">
          <table class="data-table" style="width:100%; font-size:12px;">
            <thead>
              <tr>
                <th>Tribunale / Data / N.</th>
                <th>Materia</th>
                <th>Esito</th>
                <th>Oggetto del Ricorso (Full-Text OpenGA)</th>
                <th>Incroci</th>
              </tr>
            </thead>
            <tbody>
              ${slice.length ? slice.map(r => {
                const eu = (r.esito || '').toUpperCase();
                const eCls = (eu.includes('ACCOGL') || eu.includes('ACCOLT')) ? 'background:#dcfce7;color:#166534;' : (eu.includes('RESPING') || eu.includes('INFONDAT')) ? 'background:#fee2e2;color:#991b1b;' : 'background:#f1f5f9;color:#334155;';
                return `<tr>
                  <td style="white-space:nowrap;">
                    <strong>${esc(r.court)}</strong><br/>
                    <span style="font-size:10px; color:var(--slate-500);">${esc(r.dt)} · Sent. ${esc(r.num)}</span>
                  </td>
                  <td style="font-size:11px; max-width:160px;"><strong>${esc(r.cat)}</strong></td>
                  <td style="white-space:nowrap;"><span style="padding:2px 6px;border-radius:4px;font-size:10px;font-weight:700;${eCls}">${esc(r.esito || '—')}</span></td>
                  <td style="max-width:440px; font-size:11.5px; color:var(--slate-700); line-height:1.4;">${esc(r.ogg)}</td>
                  <td style="white-space:nowrap;">
                    ${r.cid && hooks && hooks.openDrawerById ? `<button type="button" class="btn btn-outline btn-sm giur-com-btn" data-cid="${esc(r.cid)}" style="font-size:10.5px; padding:2px 6px; margin-bottom:2px;">${esc(r.comune)} →</button><br/>` : ''}
                    ${r.cig && hooks && hooks.jumpToCigSearch ? `<button type="button" class="btn btn-outline btn-sm giur-cig-btn" data-cig="${esc(r.cig)}" style="font-size:10.5px; padding:2px 6px; border-color:#0284c7; color:#0284c7;">CIG ${esc(r.cig)} →</button>` : (!r.cid ? '—' : '')}
                  </td>
                </tr>`;
              }).join('') : `<tr><td colspan="5" style="text-align:center; padding:22px; color:var(--slate-500);">Nessuna sentenza trovata con i filtri correnti.</td></tr>`}
            </tbody>
          </table>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 14px; font-size:12px; color:var(--slate-500); border-top:1px solid var(--slate-200);">
          <span id="giur-pager-info">Mostrati ${list.length ? (st.giurPage - 1) * PAGE + 1 : 0}–${Math.min(st.giurPage * PAGE, list.length)} di ${fmtInt(list.length)} sentenze indicizzate (${fmtInt(m.publicInterestTotal)} tot.)</span>
          <div style="display:flex; gap:6px; align-items:center;">
            <button type="button" class="btn btn-outline btn-sm" id="giur-prev" ${st.giurPage <= 1 ? 'disabled' : ''}>← Prec</button>
            <span>Pagina ${st.giurPage} / ${pages}</span>
            <button type="button" class="btn btn-outline btn-sm" id="giur-next" ${st.giurPage >= pages ? 'disabled' : ''}>Succ →</button>
          </div>
        </div>
      </div>
    `;

    const cEl = body.querySelector('#giur-ch-cat');
    if (cEl && window.Chart) {
      const bc = G.byCategory || [];
      st.charts.giurCat = new window.Chart(cEl, {
        type: 'bar',
        data: {
          labels: bc.map(x => x.cat.length > 26 ? x.cat.slice(0, 25) + '…' : x.cat),
          datasets: [
            { label: 'Ricorsi Accolti', data: bc.map(x => x.accolto), backgroundColor: '#059669', borderRadius: 3 },
            { label: 'Ricorsi Respinti / Inamm.', data: bc.map(x => x.respinto), backgroundColor: '#dc2626', borderRadius: 3 },
          ],
        },
        options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 10 } } } }, scales: { x: { stacked: true, ticks: { font: { size: 10 } } }, y: { stacked: true, ticks: { font: { size: 10 } } } } },
      });
    }
    const rEl = body.querySelector('#giur-ch-reg');
    if (rEl && window.Chart) {
      const br = (G.byRegion || []).slice(0, 10);
      st.charts.giurReg = new window.Chart(rEl, {
        type: 'bar',
        data: { labels: br.map(x => x.reg.length > 16 ? x.reg.slice(0, 15) + '…' : x.reg), datasets: [{ label: 'Sentenze Spesa Pubblica', data: br.map(x => x.pub), backgroundColor: '#1e3a8a', borderRadius: 4 }] },
        options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { ticks: { font: { size: 10 } } }, y: { ticks: { font: { size: 10 } } } } },
      });
    }

    const gq = body.querySelector('#giur-q');
    if (gq) {
      let tm = null;
      gq.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { st.giurQ = gq.value; st.giurPage = 1; withFocusPreserved(body, () => renderGiurisprudenzaTab(body, hooks)); }, 180); };
    }
    body.querySelector('#giur-cat').onchange = (e) => { st.giurCat = e.target.value; st.giurPage = 1; renderGiurisprudenzaTab(body, hooks); };
    body.querySelector('#giur-reg').onchange = (e) => { st.giurReg = e.target.value; st.giurPage = 1; renderGiurisprudenzaTab(body, hooks); };
    body.querySelector('#giur-yr').onchange = (e) => { st.giurYr = e.target.value; st.giurPage = 1; renderGiurisprudenzaTab(body, hooks); };
    body.querySelector('#giur-lnk').onchange = (e) => { st.giurOnlyLinked = e.target.checked; st.giurPage = 1; renderGiurisprudenzaTab(body, hooks); };
    body.querySelector('#giur-prev').onclick = () => { if (st.giurPage > 1) { st.giurPage--; renderGiurisprudenzaTab(body, hooks); } };
    body.querySelector('#giur-next').onclick = () => { if (st.giurPage < pages) { st.giurPage++; renderGiurisprudenzaTab(body, hooks); } };
    body.querySelectorAll('.giur-com-btn').forEach(b => {
      b.onclick = () => hooks && hooks.openDrawerById && hooks.openDrawerById(b.dataset.cid);
    });
    body.querySelectorAll('.giur-cig-btn').forEach(b => {
      b.onclick = () => hooks && hooks.jumpToCigSearch && hooks.jumpToCigSearch(b.dataset.cig);
    });
    body.querySelector('#giur-csv').onclick = () => exportCsv(
      ['Tribunale', 'Regione', 'Data', 'Numero', 'Materia', 'Esito', 'Comune', 'CIG', 'Oggetto'],
      list.map(r => [r.court, r.reg, r.dt, r.num, r.cat, r.esito, r.comune, r.cig, r.ogg]),
      'giurisprudenza_tar_cds_2025_2026.csv'
    );
    const repBtn = body.querySelector('#giur-rep');
    if (repBtn && hooks && hooks.addToReport) {
      repBtn.onclick = () => hooks.addToReport({
        badge: 'GIURISPRUDENZA TAR / CdS & CdC',
        title: `Giurisprudenza Amministrativa su Spesa Pubblica (${fmtInt(list.length)} sentenze filtrate)`,
        subtitle: `OpenGA Giustizia Amministrativa (31 tribunali, 2017–2026) & Corte dei Conti · GDPR 0-CF16`,
        headers: ['Tribunale / Data', 'Materia', 'Esito', 'Oggetto Ricorso'],
        rows: list.slice(0, 50).map(r => [`${r.court} (${r.dt})`, r.cat, r.esito, r.ogg.slice(0, 110)]),
      });
    }

    const fullCb = body.querySelector('#giur-full');
    if (fullCb) {
      fullCb.onchange = (e) => { st.giurFullArchive = e.target.checked; st.giurPage = 1; renderGiurisprudenzaTab(body, hooks); };
    }
    if (window.GIURISPRUDENZA_SEARCH && st.giurFullArchive !== false) {
      const tbody = body.querySelector('tbody');
      const pInfo = body.querySelector('#giur-pager-info');
      window.GIURISPRUDENZA_SEARCH.search(st.giurQ || '', {
        cat: st.giurCat || '',
        reg: st.giurReg || '',
        yr: st.giurYr || '',
        onlyLinked: Boolean(st.giurOnlyLinked),
        limit: 120,
      }).then((res) => {
        if (st.giurFullArchive === false) return;
        const fullRows = res.rows || [];
        if (tbody) {
          tbody.innerHTML = fullRows.length ? fullRows.map(r => {
            const eu = (r.esito || '').toUpperCase();
            const eCls = (eu.includes('ACCOGL') || eu.includes('ACCOLT')) ? 'background:#dcfce7;color:#166534;' : (eu.includes('RESPING') || eu.includes('INFONDAT')) ? 'background:#fee2e2;color:#991b1b;' : 'background:#f1f5f9;color:#334155;';
            return `<tr>
              <td style="white-space:nowrap;"><strong>${esc(r.court)}</strong><br/><span style="font-size:10px; color:var(--slate-500);">${esc(r.dt)} · Sent. ${esc(r.num)}</span></td>
              <td style="font-size:11px; max-width:160px;"><strong>${esc(r.cat)}</strong></td>
              <td style="white-space:nowrap;"><span style="padding:2px 6px;border-radius:4px;font-size:10px;font-weight:700;${eCls}">${esc(r.esito || '—')}</span></td>
              <td style="max-width:440px; font-size:11.5px; color:var(--slate-700); line-height:1.4;">${esc(r.ogg)}</td>
              <td style="white-space:nowrap;">
                ${r.cid && hooks && hooks.openDrawerById ? `<button type="button" class="btn btn-outline btn-sm giur-com-btn" data-cid="${esc(r.cid)}" style="font-size:10.5px; padding:2px 6px; margin-bottom:2px;">${esc(r.comune)} →</button><br/>` : ''}
                ${r.cig && hooks && hooks.jumpToCigSearch ? `<button type="button" class="btn btn-outline btn-sm giur-cig-btn" data-cig="${esc(r.cig)}" style="font-size:10.5px; padding:2px 6px; border-color:#0284c7; color:#0284c7;">CIG ${esc(r.cig)} →</button>` : (!r.cid ? '—' : '')}
              </td>
            </tr>`;
          }).join('') : `<tr><td colspan="5" style="text-align:center; padding:22px; color:var(--slate-500);">Nessuna sentenza trovata tra tutte le <strong>${fmtInt(res.indexedTotal)}</strong> pronunce OpenGA 2017–2026.</td></tr>`;
          tbody.querySelectorAll('.giur-com-btn').forEach(b => { b.onclick = () => hooks && hooks.openDrawerById && hooks.openDrawerById(b.dataset.cid); });
          tbody.querySelectorAll('.giur-cig-btn').forEach(b => { b.onclick = () => hooks && hooks.jumpToCigSearch && hooks.jumpToCigSearch(b.dataset.cig); });
        }
        if (pInfo) {
          pInfo.innerHTML = `<strong>Archivio integrale (${fmtInt(res.indexedTotal)} sentenze · 100% locale):</strong> trovate <strong>${fmtInt(res.total)}</strong> pronunce (${fmtInt(res.accolti)} accolti · ${fmtInt(res.respinti)} respinti · ${fmtInt(res.withCig)} con CIG)${res.total > fullRows.length ? ` — mostrate le prime ${fullRows.length} più recenti.` : '.'}`;
        }
        body.querySelector('#giur-csv').onclick = () => exportCsv(
          ['Tribunale', 'Regione', 'Data', 'Numero', 'Materia', 'Esito', 'Comune', 'CIG', 'Oggetto'],
          fullRows.map(r => [r.court, r.reg, r.dt, r.num, r.cat, r.esito, r.comune, r.cig, r.ogg]),
          'giurisprudenza_tar_cds_2017_2026.csv'
        );
        if (repBtn && hooks && hooks.addToReport) {
          repBtn.onclick = () => hooks.addToReport({
            badge: `GIURISPRUDENZA INTEGRALE · ${fmtInt(res.indexedTotal)} SENTENZE (2017–2026)`,
            title: `Giurisprudenza TAR/CdS${st.giurQ ? ` — "${st.giurQ}"` : ''} (${fmtInt(res.total)} pronunce)`,
            subtitle: `Archivio integrale OpenGA 31/31 Corti (${fmtInt(res.indexedTotal)} sentenze 2017–2026 · GDPR 0-CF16)`,
            headers: ['Tribunale / Data', 'Materia', 'Esito', 'Oggetto Ricorso'],
            rows: fullRows.slice(0, 50).map(r => [`${r.court} (${r.dt})`, r.cat, r.esito, r.ogg.slice(0, 110)]),
          });
        }
      }).catch(() => {});
    }


  }

  // ── 9. BANDI APERTI UE (TED API v3) & OPENSANCTIONS / EU EDES (PG ONLY) ─────
  function renderTedSanctionsTab(body, hooks) {
    destroyCharts();
    const T = window.TED_BANDI_APERTI_DATA || { meta: {}, bySector: [], tenders: [] };
    const S = window.OPENSANCTIONS_DATA || { meta: {}, crossMatches: [], italyEntities: [] };
    const mt = T.meta || {};
    const ms = S.meta || {};
    const sec = st.tedSec;
    const isT = sec === 'tenders';
    const isC = sec === 'cross';
    const src = isT ? (T.tenders || []) : isC ? (S.crossMatches || []) : (S.italyEntities || []);
    const q = (st.tedQ || '').trim().toLowerCase();
    const list = src.filter(r => {
      if (isT && st.tedSector && r.sec !== st.tedSector) return false;
      if (q) {
        const hay = isT
          ? `${r.id} ${r.buyer} ${r.city} ${r.title} ${r.sec} ${r.cpv}`.toLowerCase()
          : `${r.name} ${r.itName || ''} ${r.itCf || ''} ${r.dataset} ${r.sanctions} ${r.countries} ${r.addr || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    const pages = Math.max(1, Math.ceil(list.length / PAGE));
    if (st.tedPage > pages) st.tedPage = 1;
    const slice = list.slice((st.tedPage - 1) * PAGE, st.tedPage * PAGE);
    const sectors = (T.bySector || []).map(x => x.sec);

    body.innerHTML = `
      <div class="card" style="padding:12px 14px; margin-bottom:12px; border-left:4px solid #0284c7; background:#f0f9ff; font-size:12.5px; color:var(--slate-700); line-height:1.5;">
        <strong>Bandi di Gara Aperti Oggi sopra Soglia UE (TED API v3) &amp; Sanzioni Internazionali / Debarment (OpenSanctions — Solo PG):</strong>
        monitoraggio live di <strong>${fmtInt(mt.totalOpenEu)} bandi italiani attivi oggi</strong> sulla Gazzetta Ufficiale UE (<a href="${esc(mt.sourceUrl || 'https://ted.europa.eu/')}" target="_blank" rel="noopener">TED Europa ↗</a>, ${fmtInt(mt.indexedCount)} indicizzati per <strong>${fmtEur(mt.indexedTotEur)}</strong>), affiancato allo screening di <strong>${fmtInt(ms.totalPgEntities)} Persone Giuridiche globali</strong> da <a href="${esc(ms.sourceUrl || 'https://www.opensanctions.org/')}" target="_blank" rel="noopener">OpenSanctions ↗</a> (Sanzioni UE/ONU/OFAC/UK &amp; Esclusioni Appalti World Bank/EU EDES · <strong>0 persone fisiche / 0 CF16</strong>).
      </div>

      <div style="display:grid; grid-template-columns:repeat(4,1fr); gap:10px; margin-bottom:12px;">
        <div class="kpi-card" style="padding:10px 12px;">
          <div class="kpi-lbl">BANDI ITALIANI APERTI OGGI (TED)</div>
          <div class="kpi-val" style="font-size:20px; color:#0284c7;">${fmtInt(mt.totalOpenEu)} bandi</div>
          <div class="kpi-sub">Indicizzati ${fmtInt(mt.indexedCount)} · Valore <strong>${fmtEur(mt.indexedTotEur)}</strong></div>
        </div>
        <div class="kpi-card" style="padding:10px 12px;">
          <div class="kpi-lbl">OPENSANCTIONS PG GLOBALI</div>
          <div class="kpi-val" style="font-size:20px; color:var(--navy-900);">${fmtInt(ms.totalPgEntities)}</div>
          <div class="kpi-sub">${fmtInt(ms.sanctionsPgGlobal)} Sanzioni · ${fmtInt(ms.debarmentPgGlobal)} Debarment</div>
        </div>
        <div class="kpi-card" style="padding:10px 12px;">
          <div class="kpi-lbl">PG CON LEGAME ITALIA</div>
          <div class="kpi-val" style="font-size:20px; color:#d97706;">${fmtInt(ms.italyLinkedPg)} enti</div>
          <div class="kpi-sub">${fmtInt(ms.italySanctionsCnt)} Sanzioni · ${fmtInt(ms.italyDebarmentCnt)} Esclusioni</div>
        </div>
        <div class="kpi-card" style="padding:10px 12px;">
          <div class="kpi-lbl">INCROCI ANAC / EDES RILEVATI</div>
          <div class="kpi-val" style="font-size:20px; color:#dc2626;">${fmtInt(ms.crossMatchesCnt)} match</div>
          <div class="kpi-sub">Verifica automatica anche nel Dossier Impresa</div>
        </div>
      </div>

      ${isT ? `
      <div class="card" style="padding:12px 14px; margin-bottom:12px;">
        <div style="font-size:12px; font-weight:700; color:var(--navy-900); margin-bottom:6px;">Bandi Aperti Oggi in Italia (TED UE) per Settore CPV — Valore Stimato (Mln €)</div>
        <div style="height:185px;"><canvas id="ted-ch-sec"></canvas></div>
      </div>` : ''}

      <div class="card" style="padding:10px 12px; margin-bottom:10px; display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
        <div class="seg-control" style="flex-wrap:wrap;">
          <button type="button" class="seg-btn ted-sec-btn ${isT ? 'active' : ''}" data-ts="tenders">Bandi Aperti Oggi UE (${fmtInt((T.tenders || []).length)})</button>
          <button type="button" class="seg-btn ted-sec-btn ${isC ? 'active' : ''}" data-ts="cross">Incroci OpenSanctions / EDES × ANAC (${fmtInt((S.crossMatches || []).length)})</button>
          <button type="button" class="seg-btn ted-sec-btn ${sec === 'italy' ? 'active' : ''}" data-ts="italy">PG Sanzionate / Escluse con Legame Italia (${fmtInt((S.italyEntities || []).length)})</button>
        </div>
        <input type="text" id="ted-q" class="search-input" value="${esc(st.tedQ)}" placeholder="Cerca ente, città, titolo gara, CPV, società..." style="flex:1; min-width:200px;" />
        ${isT ? `<select id="ted-f-sec" class="filter-select" style="width:auto;"><option value="">Tutti i settori (${sectors.length})</option>${sectors.map(x => `<option value="${esc(x)}" ${st.tedSector === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>` : ''}
        <button type="button" class="btn btn-outline btn-sm" id="ted-csv">CSV</button>
        ${hooks && hooks.addToReport ? `<button type="button" class="btn btn-primary btn-sm" id="ted-rep">+ Report</button>` : ''}
      </div>

      <div class="card" style="padding:0; overflow:hidden;">
        <div style="overflow-x:auto;">
          <table class="data-table" style="width:100%; font-size:12px;">
            <thead>
              ${isT ? `
                <tr>
                  <th>Scadenza / Pubbl.</th>
                  <th>Stazione Appaltante &amp; Città</th>
                  <th>Oggetto Gara &amp; Settore CPV</th>
                  <th style="text-align:right;">Valore Stimato</th>
                  <th>Azioni</th>
                </tr>
              ` : isC ? `
                <tr>
                  <th>Società PG (OpenSanctions)</th>
                  <th>Lista &amp; Motivazione (EDES / Sanzioni)</th>
                  <th>Incrocio ANAC Italia</th>
                  <th style="text-align:right;">Appalti ANAC</th>
                  <th>Scheda</th>
                </tr>
              ` : `
                <tr>
                  <th>Lista / Tipo</th>
                  <th>Entità PG (Legame Italia)</th>
                  <th>Paesi &amp; Indirizzo</th>
                  <th>Dataset &amp; Provvedimento</th>
                  <th>Scheda</th>
                </tr>
              `}
            </thead>
            <tbody>
              ${slice.length ? (isT ? slice.map(r => `
                <tr>
                  <td style="white-space:nowrap;">
                    <strong style="color:#dc2626;">${esc(r.deadDt || '—')}</strong><br/>
                    <span style="font-size:10px; color:var(--slate-500);">Pub. ${esc(r.pubDt || '—')}</span>
                  </td>
                  <td style="max-width:230px;">
                    <strong>${esc(r.buyer)}</strong>
                    <div style="font-size:10.5px; color:var(--slate-500);">${esc(r.city || 'Italia')}${r.proc ? ' · ' + esc(r.proc) : ''}</div>
                  </td>
                  <td style="max-width:360px;">
                    <span style="padding:1px 5px;border-radius:4px;font-size:9.5px;background:#e0f2fe;color:#0369a1;font-weight:700;">${esc(r.sec)}</span>
                    <div style="font-size:11.5px; margin-top:2px; line-height:1.35;">${esc(r.title)}</div>
                  </td>
                  <td style="text-align:right; font-weight:800; color:${r.eur >= 50e6 ? '#dc2626' : '#0f766e'}; white-space:nowrap;">${r.eur > 0 ? fmtEur(r.eur) : '—'}</td>
                  <td style="white-space:nowrap;">
                    <a href="${esc(r.url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="font-size:10.5px; padding:2px 7px;">TED UE ↗</a>
                    ${r.cid && hooks && hooks.openDrawerById ? `<button type="button" class="btn btn-outline btn-sm ted-com-btn" data-cid="${esc(r.cid)}" style="font-size:10.5px; padding:2px 6px; margin-left:3px;">SIOPE →</button>` : ''}
                  </td>
                </tr>
              `).join('') : isC ? slice.map(r => `
                <tr>
                  <td><strong>${esc(r.name)}</strong><div style="font-size:10px; color:var(--slate-500);">${esc(r.schema)} · ${esc(r.countries)}</div></td>
                  <td style="max-width:340px; font-size:11.5px;"><span style="padding:1px 5px;border-radius:4px;font-size:9.5px;background:#fee2e2;color:#991b1b;font-weight:700;">${esc(r.dataset)}</span><div style="margin-top:3px; color:var(--slate-700);">${esc(r.sanctions || 'Elencata nel dataset internazionale')}</div></td>
                  <td><strong>${esc(r.itName)}</strong><div style="font-size:10px; color:var(--slate-500);">${esc(r.itSource)}${r.itCf ? ' · P.IVA ' + esc(r.itCf) : ''}</div></td>
                  <td style="text-align:right; font-weight:800; color:#dc2626; white-space:nowrap;">${fmtEur(r.itEur)}</td>
                  <td style="white-space:nowrap;"><a href="${esc(r.url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="font-size:10.5px; padding:2px 7px;">OpenSanctions ↗</a></td>
                </tr>
              `).join('') : slice.map(r => `
                <tr>
                  <td style="white-space:nowrap;"><span style="padding:2px 6px;border-radius:4px;font-size:10px;font-weight:700;background:${r.list === 'sanctions' ? '#fee2e2;color:#991b1b' : '#fef3c7;color:#92400e'};">${esc(r.list.toUpperCase())}</span><div style="font-size:10px; color:var(--slate-500); margin-top:2px;">${esc(r.schema)}</div></td>
                  <td style="max-width:240px;"><strong>${esc(r.name)}</strong>${r.idents ? `<div style="font-size:10px; color:var(--slate-500);">${esc(r.idents)}</div>` : ''}</td>
                  <td style="max-width:210px; font-size:11px;"><strong>${esc(r.countries)}</strong>${r.addr ? `<div style="color:var(--slate-500);">${esc(r.addr)}</div>` : ''}</td>
                  <td style="max-width:280px; font-size:11px;"><strong>${esc(r.dataset)}</strong>${r.sanctions ? `<div style="color:var(--slate-600);">${esc(r.sanctions)}</div>` : ''}</td>
                  <td style="white-space:nowrap;"><a href="${esc(r.url)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="font-size:10.5px; padding:2px 7px;">Apri ↗</a></td>
                </tr>
              `).join('')) : `<tr><td colspan="5" style="text-align:center; padding:22px; color:var(--slate-500);">Nessun risultato trovato.</td></tr>`}
            </tbody>
          </table>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 14px; font-size:12px; color:var(--slate-500); border-top:1px solid var(--slate-200);">
          <span>Mostrati ${list.length ? (st.tedPage - 1) * PAGE + 1 : 0}–${Math.min(st.tedPage * PAGE, list.length)} di ${fmtInt(list.length)} record</span>
          <div style="display:flex; gap:6px; align-items:center;">
            <button type="button" class="btn btn-outline btn-sm" id="ted-prev" ${st.tedPage <= 1 ? 'disabled' : ''}>← Prec</button>
            <span>Pagina ${st.tedPage} / ${pages}</span>
            <button type="button" class="btn btn-outline btn-sm" id="ted-next" ${st.tedPage >= pages ? 'disabled' : ''}>Succ →</button>
          </div>
        </div>
      </div>
    `;

    const cEl = body.querySelector('#ted-ch-sec');
    if (cEl && window.Chart) {
      const bs = (T.bySector || []).slice(0, 8);
      st.charts.tedSec = new window.Chart(cEl, {
        type: 'bar',
        data: { labels: bs.map(x => x.sec.length > 26 ? x.sec.slice(0, 25) + '…' : x.sec), datasets: [{ label: 'Valore Bandi Aperti (€ M)', data: bs.map(x => +(x.eur / 1e6).toFixed(1)), backgroundColor: '#0284c7', borderRadius: 4 }] },
        options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { ticks: { callback: v => '€' + v + 'M', font: { size: 10 } } }, y: { ticks: { font: { size: 10 } } } } },
      });
    }
    body.querySelectorAll('.ted-sec-btn').forEach(b => {
      b.onclick = () => { st.tedSec = b.dataset.ts; st.tedPage = 1; renderTedSanctionsTab(body, hooks); };
    });
    const tq = body.querySelector('#ted-q');
    if (tq) {
      let tm = null;
      tq.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { st.tedQ = tq.value; st.tedPage = 1; withFocusPreserved(body, () => renderTedSanctionsTab(body, hooks)); }, 180); };
    }
    const ts = body.querySelector('#ted-f-sec');
    if (ts) ts.onchange = (e) => { st.tedSector = e.target.value; st.tedPage = 1; renderTedSanctionsTab(body, hooks); };
    body.querySelector('#ted-prev').onclick = () => { if (st.tedPage > 1) { st.tedPage--; renderTedSanctionsTab(body, hooks); } };
    body.querySelector('#ted-next').onclick = () => { if (st.tedPage < pages) { st.tedPage++; renderTedSanctionsTab(body, hooks); } };
    body.querySelectorAll('.ted-com-btn').forEach(b => {
      b.onclick = () => hooks && hooks.openDrawerById && hooks.openDrawerById(b.dataset.cid);
    });
    body.querySelector('#ted-csv').onclick = () => exportCsv(
      isT ? ['ID TED', 'Scadenza', 'Pubbl', 'Ente', 'Città', 'Settore', 'Valore EUR', 'Titolo', 'URL'] : ['Lista', 'Nome PG', 'Paesi', 'Dataset', 'Dettaglio', 'URL'],
      isT ? list.map(r => [r.id, r.deadDt, r.pubDt, r.buyer, r.city, r.sec, r.eur, r.title, r.url]) : list.map(r => [r.list, r.name, r.countries, r.dataset, r.sanctions, r.url]),
      `ted_opensanctions_${sec}.csv`
    );
    const repBtn = body.querySelector('#ted-rep');
    if (repBtn && hooks && hooks.addToReport) {
      repBtn.onclick = () => hooks.addToReport({
        badge: isT ? 'BANDI APERTI UE (TED)' : 'OPENSANCTIONS / EDES',
        title: isT ? `Bandi di Gara Aperti in Italia sopra soglia UE (${fmtInt(list.length)} gare)` : `Screening Sanzioni Internazionali & Debarment PG (${fmtInt(list.length)} enti)`,
        subtitle: `TED Europa API v3 & OpenSanctions (PG ONLY) · GDPR 0-CF16`,
        headers: isT ? ['Scadenza', 'Ente', 'Settore', 'Valore €', 'Oggetto'] : ['Ente PG', 'Lista', 'Dataset', 'Dettaglio'],
        rows: list.slice(0, 50).map(r => isT ? [r.deadDt, r.buyer, r.sec, r.eur > 0 ? fmtEur(r.eur) : '—', r.title.slice(0, 85)] : [r.name, r.list, r.dataset, (r.sanctions || r.itName || '').slice(0, 80)]),
      });
    }
  }

  function sortedUnique(arr) {
    return Array.from(new Set(arr.filter(Boolean))).sort();
  }

  function setTabSearch(tab, q, sec) {
    const qs = String(q || '');
    if (tab === 'donazioni') { st.donQ = qs; st.donPage = 1; if (sec) st.donMode = sec; }
    else if (tab === 'regionali') { st.regQ = qs; st.regPage = 1; if (sec) st.regSec = sec; }
    else if (tab === 'rna') { st.rnaQ = qs; st.rnaPage = 1; if (sec) st.rnaSec = sec; }
    else if (tab === 'cinquemille') { st.c5Q = qs; st.c5Page = 1; if (sec) st.c5Sec = sec; }
    else if (tab === 'mafiaamm') { st.m143Q = qs; st.m143Page = 1; if (sec) st.m143Sec = sec; }
    else if (tab === 'agcm') { st.agcmQ = qs; st.agcmPage = 1; if (sec) st.agcmSec = sec; }
    else if (tab === 'pacdemanio') { st.pacQ = qs; st.pacPage = 1; if (sec) st.pacSec = sec; }
    else if (tab === 'giurisprudenza') { st.giurQ = qs; st.giurPage = 1; if (sec) st.giurCat = sec; }
    else if (tab === 'tedsanctions') { st.tedQ = qs; st.tedPage = 1; if (sec) st.tedSec = sec; }
  }

  window.POLITICA_EXTRA_UI = {
    renderDonazioniTab,
    renderRegionaliTab,
    renderRnaTab,
    renderCinquePerMilleTab,
    renderMafiaAmmTab,
    renderAgcmCdcTab,
    renderAgeaDemanioTab,
    renderGiurisprudenzaTab,
    renderTedSanctionsTab,
    setTabSearch,
    destroyCharts,
  };
})();
