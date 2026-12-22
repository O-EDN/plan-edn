/* L'application : navigation entre les pages, et réponse aux clics. */
window.EDN = window.EDN || {};

(function () {
  const U = EDN.U, ui = EDN.ui, store = EDN.store;
  const ROUTES = [
    { id: 'aujourdhui', label: 'Aujourd\'hui', icon: '◉', view: 'today' },
    { id: 'planning', label: 'Planning', icon: '▦', view: 'planning' },
    { id: 'items', label: 'Items', icon: '☰', view: 'items' },
    { id: 'progression', label: 'Progression', icon: '◔', view: 'progress' },
    { id: 'partiels', label: 'Partiels', icon: '✎', view: 'partiels' },
    { id: 'reglages', label: 'Réglages', icon: '⚙︎', view: 'settings' }
  ];
  const app = document.getElementById('app');

  function route() {
    const id = (location.hash.replace('#/', '') || 'aujourdhui').split('?')[0];
    return ROUTES.find((r) => r.id === id) || ROUTES[0];
  }

  function applyTheme() {
    const t = store.get().settings.theme;
    document.documentElement.setAttribute('data-theme', t);
    document.getElementById('theme-toggle').textContent = t === 'dark' ? '☀︎' : '☾';
  }

  function renderNav() {
    const r = route();
    const links = ROUTES.map((x) => '<a href="#/' + x.id + '" class="' + (x.id === r.id ? 'on' : '') + '">' + x.label + '</a>').join('');
    document.getElementById('nav').innerHTML = links;
    const sy = EDN.sync, dot = document.getElementById('sync-dot');
    if (dot) {
      const st = sy.configured() && sy.user() ? sy.status() : 'none';
      dot.className = 'sync-dot s-' + st;
      dot.title = { idle: 'Synchronisé', syncing: 'Synchronisation…', offline: 'Hors ligne', error: 'Erreur de synchro', none: 'Synchro non activée' }[st] || '';
    }
    document.getElementById('tabbar').innerHTML = ROUTES.map((x) => '<a href="#/' + x.id + '" class="' + (x.id === r.id ? 'on' : '') + '"><span class="tab-ico">' + x.icon + '</span><span>' + x.label + '</span></a>').join('');
  }

  let lastRoute = null;
  function render() {
    const r = route();
    const keep = lastRoute === r.id ? window.scrollY : 0;
    applyTheme();
    renderNav();
    try {
      app.innerHTML = EDN.views[r.view]();
    } catch (e) {
      console.error(e);
      app.innerHTML = '<div class="empty">Oups, un problème d\'affichage : ' + U.esc(e.message) + '</div>';
    }
    if (lastRoute === r.id) window.scrollTo(0, keep); else window.scrollTo(0, 0);
    lastRoute = r.id;
    if (ui.isSheetOpen()) ui.renderSheet();
  }

  /* Modifie une valeur à partir d'un chemin, ex. "settings.weightHours.court". */
  function setPath(path, value) {
    store.update((s) => {
      const parts = path.split('.');
      let o = s;
      for (let i = 0; i < parts.length - 1; i++) o = o[parts[i]];
      const last = parts[parts.length - 1];
      if (path.indexOf('settings.readingFactor') === 0) value = value / 100;
      o[last] = value;
      if (path === 'settings.ednDate') { const p5 = s.phases.find((p) => p.id === 'p5'); if (p5) p5.end = value; }
    });
  }

  function markRead(k, date) {
    const before = store.get().cards[k].readings.length;
    store.markRead(k, date);
    const card = store.get().cards[k];
    let ri = -1; card.readings.forEach((rd, i) => { if (rd.date === (date || U.today()) && !rd.imported) ri = i; });
    const d = date || U.today();
    ui.toast('✓ ' + card.i + ' · ' + ui.readLabel(before + 1) + '. Rappels : J+1 le ' + U.fmt(U.addDays(d, 1)) + ', J+7 le ' + U.fmt(U.addDays(d, 7)) + ', J+30 le ' + U.fmt(U.addDays(d, 30)) + '.',
      { label: 'Annuler', fn: () => store.undoReading(k, ri) });
  }

  async function syncAuth(el, how) {
    const email = document.getElementById('sync-email').value.trim();
    const pass = document.getElementById('sync-pass').value;
    if (!email || pass.length < 6) return ui.toast('Entre ton e-mail et un mot de passe d\'au moins 6 caractères.');
    el.disabled = true;
    try {
      await EDN.sync[how](email, pass);
      ui.toast(how === 'signUp' ? '✓ Compte créé, synchro activée.' : '✓ Connecté, synchro activée.');
      render();
    } catch (e) {
      ui.toast(U.esc(e.message));
      el.disabled = false;
    }
  }

  const ACTIONS = {
    'open-card': (el) => ui.openCard(el.dataset.k),
    'close-sheet': () => ui.closeSheet(),
    'read': (el) => markRead(el.dataset.k),
    'read-date': (el) => {
      const v = document.getElementById('read-date').value;
      if (!v) return ui.toast('Choisis d\'abord une date.');
      markRead(el.dataset.k, v);
    },
    'undo-read': (el) => {
      if (!el.dataset.quiet && !confirm('Supprimer cette lecture et ses rappels ?')) return;
      store.undoReading(el.dataset.k, Number(el.dataset.ri));
      ui.toast('Lecture annulée : l\'item est remis au programme.');
    },
    'toggle-rem': (el) => store.toggleReminder(el.dataset.k, Number(el.dataset.ri), el.dataset.off),
    'move': (el) => { const d = el.dataset.d; store.moveCard(el.dataset.k, d === 'top' || d === 'bottom' ? d : Number(d)); },
    'toggle-rest': (el) => {
      const d = el.dataset.date;
      const was = store.get().restDays.indexOf(d) >= 0;
      store.toggleRest(d);
      ui.toast(was ? 'Repos annulé pour le ' + U.fmt(d) + '.' : '☀️ Repos le ' + U.fmt(d, 'long') + ' : le programme est décalé d\'un jour.');
    },
    'paste': () => ui.pasteSheet(),
    'paste-go': () => {
      const nums = U.parseItemList(document.getElementById('paste-text').value);
      const col = document.getElementById('paste-col').value;
      const date = document.getElementById('paste-date').value || U.today();
      if (!nums.length) return ui.toast('Aucun numéro d\'item reconnu.');
      const st = store.get();
      let n = 0;
      nums.forEach((i) => {
        const cols = col ? [col] : Object.values(st.cards).filter((c) => c.i === i && !c.excluded).map((c) => c.c);
        cols.forEach((c) => {
          const k = store.cardKey(c, i);
          if (!st.cards[k]) store.addCard(c, i, false);
          const card = store.get().cards[k];
          if (card.readings.some((rd) => rd.date === date)) return;
          store.markRead(k, date); n++;
        });
      });
      ui.closeSheet();
      ui.toast('✓ ' + U.plural(n, 'lecture enregistrée', 'lectures enregistrées') + ' (' + U.plural(nums.length, 'item') + ').');
    },
    'sel-phase': (el) => { EDN.uiState.phase = el.dataset.id; render(); },
    'phase-move': (el) => { const d = el.dataset.d; store.movePhaseCollege(el.dataset.p, el.dataset.c, d === 'top' ? 'top' : Number(d)); },
    'weeks-prev': () => { EDN.uiState.from = U.addDays(EDN.uiState.from, -7); render(); },
    'weeks-next': () => { EDN.uiState.from = U.addDays(EDN.uiState.from, 7); render(); },
    'phase-jump': (el) => { EDN.uiState.phase = el.dataset.id; const st0 = el.dataset.start; EDN.uiState.from = U.mondayOf(st0 < U.today() ? U.today() : st0); EDN.uiState.weeks = 4; render(); },
    'weeks-today': () => { EDN.uiState.from = U.mondayOf(U.today()); EDN.uiState.weeks = 4; render(); },
    'weeks-more': () => { EDN.uiState.weeks += 4; render(); },
    'items-col': (el) => { EDN.uiState.col = el.dataset.c; EDN.uiState.limit = 150; render(); },
    'items-status': (el) => { EDN.uiState.status = el.dataset.s; render(); },
    'items-more': () => { EDN.uiState.limit = (EDN.uiState.limit || 150) + 200; render(); },
    'goto-col': (el) => { EDN.uiState.col = el.dataset.c; EDN.uiState.status = 'all'; location.hash = '#/items'; },
    'add-item': () => {
      const i = Number(document.getElementById('add-item-num').value);
      if (!(i >= 1 && i <= 367)) return ui.toast('Numéro d\'item entre 1 et 367.');
      store.addCard(EDN.uiState.col, i, document.getElementById('add-item-fac').checked);
      ui.toast('Item ' + i + ' ajouté à ' + EDN.col(EDN.uiState.col).short + '.');
    },
    'toggle-open': (el) => { EDN.uiState.open[el.dataset.c] = !EDN.uiState.open[el.dataset.c]; render(); },
    'fac-remove': (el) => store.setCard(el.dataset.k, { fac: false }),
    'fac-add': (el) => {
      const c = el.dataset.c;
      const nums = U.parseItemList(document.getElementById('fac-add-' + c).value);
      if (!nums.length) return ui.toast('Aucun numéro reconnu.');
      nums.forEach((i) => { const k = store.addCard(c, i, true); store.setCard(k, { fac: true, sem: store.facSem(c), excluded: false }); });
      ui.toast(U.plural(nums.length, 'item ajouté', 'items ajoutés') + ' au partiel de ' + EDN.col(c).short + '.');
    },
    'theme': (el) => setPath('settings.theme', el.dataset.t),
    'ramp-add': () => store.update((s) => { s.settings.ramp = s.settings.ramp || []; s.settings.ramp.push({ from: U.today(), to: U.addDays(U.today(), 13), hours: 4, maxItems: 2 }); }),
    'ramp-del': (el) => store.update((s) => s.settings.ramp.splice(Number(el.dataset.i), 1)),
    'ev-add': () => store.update((s) => s.events.push({ id: 'e' + Date.now(), type: 'stage', label: 'Nouveau stage', start: U.today(), end: U.today() })),
    'ev-del': (el) => { if (confirm('Supprimer cet événement ?')) store.update((s) => s.events.splice(Number(el.dataset.i), 1)); },
    'sync-login': (el) => syncAuth(el, 'signIn'),
    'sync-signup': (el) => syncAuth(el, 'signUp'),
    'sync-now': () => EDN.sync.syncNow(),
    'sync-logout': () => { if (confirm('Se déconnecter ? Tes données restent sur cet appareil.')) { EDN.sync.signOut(); render(); } },
    'export': () => store.exportFile(),
    'reset': () => { if (confirm('Tout effacer et repartir de zéro ? Pense à exporter une sauvegarde avant.')) store.reset(); }
  };

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const fn = ACTIONS[el.dataset.act];
    if (fn) { e.preventDefault(); fn(el); }
  });

  document.getElementById('theme-toggle').addEventListener('click', () => setPath('settings.theme', store.get().settings.theme === 'dark' ? 'light' : 'dark'));

  document.addEventListener('change', (e) => {
    const el = e.target;
    if (el.dataset.set) {
      let v = el.type === 'checkbox' ? el.checked : el.value;
      if (el.type === 'number' || el.type === 'range') { v = Number(v); if (isNaN(v)) return; }
      setPath(el.dataset.set, v);
    } else if (el.dataset.cardField) {
      const f = el.dataset.cardField;
      const v = el.type === 'checkbox' ? el.checked : f === 'maxReadings' ? Number(el.value) : el.value;
      store.setCard(el.dataset.k, { [f]: v });
    } else if (el.dataset.actChange === 'weeks-jump' && el.value) {
      EDN.uiState.from = U.mondayOf(el.value < U.today() ? U.today() : el.value);
      EDN.uiState.weeks = 6;
      render();
    } else if (el.id === 'import-file' && el.files[0]) {
      const reader = new FileReader();
      reader.onload = () => {
        try { store.importText(reader.result); ui.toast('✓ Sauvegarde importée.'); }
        catch (err) { ui.toast('Ce fichier n\'est pas une sauvegarde valide.'); }
      };
      reader.readAsText(el.files[0]);
    }
  });

  let searchTimer = null;
  document.addEventListener('input', (e) => {
    const el = e.target;
    if (el.dataset.note) {
      store.setCard(el.dataset.note, { note: el.value }, { silent: true });
    } else if (el.id === 'items-search') {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => { EDN.uiState.q = el.value; EDN.uiState.limit = 150; document.getElementById('items-list').innerHTML = EDN.itemsList(); }, 150);
    }
  });

  document.addEventListener('focusout', (e) => {
    const el = e.target;
    if (el.dataset && el.dataset.editTitle) store.setTitle(Number(el.dataset.editTitle), el.textContent.trim());
    if (el.dataset && el.dataset.note) render();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && ui.isSheetOpen()) ui.closeSheet();
    if (e.key === 'Enter' && e.target.dataset && e.target.dataset.editTitle) { e.preventDefault(); e.target.blur(); }
  });

  document.addEventListener('toggle', (e) => { const el = e.target; if (el.dataset && el.dataset.fold) EDN.uiState[el.dataset.fold] = el.open; }, true);

  window.addEventListener('hashchange', () => { ui.closeSheet(); render(); });
  store.onChange(render);
  store.load();
  store.onSave(() => EDN.sync.changed());
  EDN.sync.onChange(() => {
    renderNav();
    const a = document.activeElement;
    if (route().id === 'reglages' && !(a && /INPUT|TEXTAREA|SELECT/.test(a.tagName))) render();
  });
  render();
  EDN.sync.init(store.hadLocal());

  // Appli installée sur l'écran d'accueil : fonctionne aussi hors ligne.
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  // Changement de jour pendant que l'appli est ouverte : on rafraîchit.
  let day = U.today();
  setInterval(() => { if (U.today() !== day) { day = U.today(); render(); } }, 60000);
})();
