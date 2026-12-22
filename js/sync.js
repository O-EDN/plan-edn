/*
 * Synchronisation ordi <-> téléphone via Supabase (base de données en ligne).
 * - Tout l'état de l'appli est rangé dans une seule ligne de la table app_state, propre à ton compte.
 * - Chaque envoi augmente un numéro de version (rev). Si un autre appareil a envoyé entre-temps,
 *   on prend ses données ; si les deux ont changé, on te demande lesquelles garder.
 * - Hors ligne : tout est gardé sur l'appareil et envoyé dès que le réseau revient.
 */
window.EDN = window.EDN || {};

EDN.sync = (function () {
  const AUTH_KEY = 'plan-edn-auth';
  const META_KEY = 'plan-edn-sync';
  const cfg = EDN.CONFIG || {};
  let auth = null;
  let meta = { rev: 0, dirty: false, at: null };
  let status = 'off';           // off | idle | syncing | offline | error | conflict
  let lastError = '';
  let busy = false, again = false, timer = null;
  const listeners = [];

  const configured = () => !!(cfg.supabaseUrl && cfg.supabaseKey);
  const base = () => cfg.supabaseUrl.replace(/\/+$/, '');

  function setStatus(s, err) { status = s; lastError = err || ''; listeners.forEach((l) => l()); }
  function saveAuth() { if (auth) localStorage.setItem(AUTH_KEY, JSON.stringify(auth)); else localStorage.removeItem(AUTH_KEY); }
  function saveMeta() { localStorage.setItem(META_KEY, JSON.stringify(meta)); }

  function init(hadLocalData) {
    try { auth = JSON.parse(localStorage.getItem(AUTH_KEY) || 'null'); } catch (e) { auth = null; }
    try { const m = JSON.parse(localStorage.getItem(META_KEY) || 'null'); if (m) meta = m; else meta.dirty = !!hadLocalData; } catch (e) { /* rien */ }
    if (!configured()) return setStatus('off');
    if (!auth) return setStatus('off');
    setStatus('idle');
    syncNow();
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') syncNow(); });
    window.addEventListener('online', () => syncNow());
    setInterval(() => { if (document.visibilityState === 'visible') syncNow(); }, 90000);
  }

  /* ---------- Requêtes ---------- */
  async function authFetch(path, body) {
    const r = await fetch(base() + '/auth/v1/' + path, {
      method: 'POST',
      headers: { apikey: cfg.supabaseKey, 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      const raw = j.msg || j.error_description || j.message || ('Erreur ' + r.status);
      const fr = {
        'Invalid login credentials': 'E-mail ou mot de passe incorrect (ou compte pas encore créé : utilise « Créer mon compte »).',
        'User already registered': 'Ce compte existe déjà : utilise « Se connecter ».',
        'Signups not allowed for this instance': 'La création de comptes est désactivée dans Supabase.'
      };
      throw new Error(fr[raw] || raw);
    }
    return j;
  }

  function keepSession(j) {
    auth = { access_token: j.access_token, refresh_token: j.refresh_token, expires_at: Date.now() + (j.expires_in || 3600) * 1000, user: { id: j.user.id, email: j.user.email } };
    saveAuth();
  }

  async function token() {
    if (!auth) throw new Error('Non connecté');
    if (Date.now() > auth.expires_at - 60000) {
      const j = await authFetch('token?grant_type=refresh_token', { refresh_token: auth.refresh_token });
      keepSession(j);
    }
    return auth.access_token;
  }

  async function rest(method, query, body, prefer) {
    const headers = { apikey: cfg.supabaseKey, Authorization: 'Bearer ' + await token(), 'Content-Type': 'application/json' };
    if (prefer) headers.Prefer = prefer;
    const r = await fetch(base() + '/rest/v1/app_state' + query, { method: method, headers: headers, body: body ? JSON.stringify(body) : undefined });
    if (r.status === 401) { auth.expires_at = 0; saveAuth(); throw new Error('Session expirée, reconnecte-toi.'); }
    if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error(j.message || ('Erreur ' + r.status)); }
    const text = await r.text();
    return text ? JSON.parse(text) : null;
  }

  const pull = async () => (await rest('GET', '?select=rev,updated_at,data&user_id=eq.' + auth.user.id))[0] || null;
  const push = (rev) => rest('POST', '', { user_id: auth.user.id, rev: rev, data: EDN.store.get(), updated_at: new Date().toISOString() }, 'resolution=merge-duplicates,return=minimal');

  /* ---------- Synchronisation ---------- */
  async function syncNow() {
    if (!configured() || !auth) return;
    if (busy) { again = true; return; }
    if (!navigator.onLine) return setStatus('offline');
    busy = true;
    setStatus('syncing');
    try {
      const remote = await pull();
      if (!remote) {
        await push(1);
        meta.rev = 1; meta.dirty = false;
      } else if (remote.rev === meta.rev) {
        if (meta.dirty) { await push(meta.rev + 1); meta.rev++; meta.dirty = false; }
      } else if (!meta.dirty) {
        EDN.store.replace(remote.data);
        meta.rev = remote.rev;
      } else {
        const keepHere = confirm('Tes données ont changé sur cet appareil ET sur un autre appareil.\n\nOK = garder celles de CET appareil (elles remplacent les autres).\nAnnuler = prendre celles de l\'autre appareil.');
        if (keepHere) { await push(remote.rev + 1); meta.rev = remote.rev + 1; }
        else { EDN.store.replace(remote.data); meta.rev = remote.rev; }
        meta.dirty = false;
      }
      meta.at = new Date().toISOString();
      saveMeta();
      setStatus('idle');
    } catch (e) {
      console.error(e);
      setStatus(navigator.onLine ? 'error' : 'offline', e.message);
    } finally {
      busy = false;
      if (again) { again = false; syncNow(); }
    }
  }

  // Appelé à chaque modification locale : on envoie 2 secondes après la dernière.
  function changed() {
    meta.dirty = true;
    saveMeta();
    if (!configured() || !auth) return;
    clearTimeout(timer);
    timer = setTimeout(syncNow, 2000);
  }

  /* ---------- Compte ---------- */
  async function signIn(email, password) {
    keepSession(await authFetch('token?grant_type=password', { email: email.toLowerCase(), password: password }));
    meta.rev = 0;           // on compare avec ce qui est en ligne
    saveMeta();
    setStatus('idle');
    await syncNow();
  }
  async function signUp(email, password) {
    const j = await authFetch('signup', { email: email.toLowerCase(), password: password });
    if (!j.access_token) throw new Error('Compte créé : confirme ton adresse grâce à l\'e-mail reçu, puis connecte-toi.');
    keepSession(j);
    meta.rev = 0; saveMeta();
    setStatus('idle');
    await syncNow();
  }
  function signOut() { auth = null; saveAuth(); setStatus('off'); }

  return {
    init, syncNow, changed, signIn, signUp, signOut, configured,
    status: () => status, error: () => lastError, user: () => (auth ? auth.user : null), lastSync: () => meta.at,
    onChange: (fn) => listeners.push(fn)
  };
})();
