/* ============================================================================
 * Osservatorio Spesa Pubblica Italia — Newsroom Pro Workspace & Enterprise Sync
 * ----------------------------------------------------------------------------
 * Pluggable zero-dependency adapter for private Newsroom deployments (single-
 * tenant SaaS / private Cloudflare Access / Supabase EU / Firebase EU):
 *   - Inert (0 network calls) on public Community Edition when unconfigured
 *   - When configured via window.NEWSROOM_CONFIG (or saved newsroom settings):
 *       1. Injects <meta name="robots" content="noindex,nofollow"> automatically
 *       2. Displays private newsroom badge + editorial identity
 *       3. Syncs shared Dossiers & Watchlists across reporters via REST/EU backend
 *       4. Routes AI Co-Author calls through the newsroom's server-side AI proxy
 *          (zero personal API keys in reporters' browsers!)
 * ============================================================================ */
(function () {
  'use strict';

  const LS_NR_CFG = 'osp_newsroom_cfg_v1';

  function loadCfg() {
    const injected = (window.NEWSROOM_CONFIG && typeof window.NEWSROOM_CONFIG === 'object') ? window.NEWSROOM_CONFIG : null;
    if (injected && injected.enabled) return { ...injected, source: 'config' };
    try {
      const saved = JSON.parse(localStorage.getItem(LS_NR_CFG) || '{}');
      if (saved && saved.enabled) return { ...saved, source: 'local' };
    } catch (_) {}
    return {
      enabled: false,
      name: '',
      syncUrl: '',       // e.g. https://api.redazione.it/osservatorio/workspace (REST/Supabase EU)
      aiProxyUrl: '',    // e.g. https://api.redazione.it/osservatorio/ai-chat (server-side LLM key)
      bearerToken: '',   // optional session token / Cloudflare Access JWT
      reporterEmail: '',
      noIndex: true,
    };
  }

  let cfg = loadCfg();

  function saveCfg(next) {
    cfg = { ...cfg, ...next };
    try { localStorage.setItem(LS_NR_CFG, JSON.stringify(cfg)); } catch (_) {}
    applyNewsroomEnvironment();
    return cfg;
  }

  function applyNewsroomEnvironment() {
    if (!cfg.enabled) return;
    // 1. Force noindex on private newsroom instances
    if (cfg.noIndex && !document.querySelector('meta[name="robots"][content*="noindex"]')) {
      const m = document.createElement('meta');
      m.name = 'robots';
      m.content = 'noindex, nofollow, noarchive';
      document.head.appendChild(m);
    }
    // 2. Render subtle private newsroom badge in sidebar footer
    const sbFoot = document.querySelector('.oss-sb-footer');
    if (sbFoot && !document.getElementById('oss-nr-badge')) {
      const tag = document.createElement('div');
      tag.id = 'oss-nr-badge';
      tag.style.cssText = 'margin-top:6px;padding:4px 7px;border-radius:6px;background:#eff6ff;border:1px solid #bfdbfe;color:#1e40af;font-size:10.5px;font-weight:700;';
      tag.textContent = `Istanza Privata: ${cfg.name || 'Newsroom Pro'}`;
      sbFoot.appendChild(tag);
    }
  }

  async function pushDossier(reportObj) {
    if (!cfg.enabled || !cfg.syncUrl || !reportObj) return { ok: false, skipped: true };
    const headers = { 'Content-Type': 'application/json' };
    if (cfg.bearerToken) headers['Authorization'] = `Bearer ${cfg.bearerToken}`;
    const resp = await fetch(`${cfg.syncUrl.replace(/\/$/, '')}/dossiers`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        newsroom: cfg.name || 'default',
        reporter: cfg.reporterEmail || '',
        updatedAt: new Date().toISOString(),
        report: reportObj,
      }),
    });
    if (!resp.ok) throw new Error(`Sync HTTP ${resp.status}`);
    return await resp.json().catch(() => ({ ok: true }));
  }

  async function pullWorkspace() {
    if (!cfg.enabled || !cfg.syncUrl) return { ok: false, skipped: true, reports: [], watchlist: [] };
    const headers = {};
    if (cfg.bearerToken) headers['Authorization'] = `Bearer ${cfg.bearerToken}`;
    const resp = await fetch(`${cfg.syncUrl.replace(/\/$/, '')}/workspace`, { headers });
    if (!resp.ok) throw new Error(`Sync HTTP ${resp.status}`);
    return await resp.json();
  }

  window.OSS_NEWSROOM = {
    getConfig: () => ({ ...cfg }),
    saveConfig: saveCfg,
    isEnabled: () => Boolean(cfg.enabled),
    getAiProxyUrl: () => (cfg.enabled && cfg.aiProxyUrl) ? cfg.aiProxyUrl : '',
    pushDossier,
    pullWorkspace,
    applyNewsroomEnvironment,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyNewsroomEnvironment);
  } else {
    applyNewsroomEnvironment();
  }
})();
