/*
 * Toutes les données de l'appli, sauvegardées dans le navigateur (localStorage).
 * Une « carte » = un item dans une matière (ex. item 330 en cardio ≠ item 330 en rhumato).
 * Clé d'une carte : "<matière>:<numéro>", ex. "cardio:232".
 */
window.EDN = window.EDN || {};

EDN.store = (function () {
  const U = EDN.U;
  const KEY = 'plan-edn-v1';
  let state = null;
  let version = 0;
  let hadLocal = false;
  const listeners = [];
  const saveHooks = [];

  const cardKey = (c, i) => c + ':' + i;

  function defaultSettings() {
    return {
      theme: 'light',
      hoursPerDay: 6,
      weightHours: { court: 1, moyen: 2, long: 3 },       // durée d'une 1re lecture selon le poids de l'item
      readingFactor: [1, 0.625, 0.375],                   // 1re lecture, 2e lecture, 3e tour (rang A)
      reminderMin: { 1: 20, 7: 15, 30: 20 },               // durée des rappels, en minutes
      maxReminderHours: 1,                                 // au-delà, les rappels ne réduisent plus le nombre d'items du jour
      maxItemsPerDay: 3,                                   // nombre maximal d'items nouveaux par jour
      // Montée en charge : pendant ces périodes, moins d'heures et moins d'items par jour.
      ramp: [
        { from: '2026-12-21', to: '2027-01-03', hours: 4, maxItems: 2 },
        { from: '2027-01-04', to: '2027-01-17', hours: 5, maxItems: 2 }
      ],
      ednDate: '2028-10-02',
      startDate: '2026-12-21',
      lca: { college: 'lca', weekday: 0, until: '2027-05-04' }, // dimanche = LCA jusqu'au partiel
      sundayAfterLca: 'travail',
      maxConcurrent: 3,                                    // collèges en même temps
      maxLoad: 3,                                          // gros = 2, moyen = 1, petit = 0,5
      bigThreshold: 20, mediumThreshold: 10,               // nombre d'items restant pour être « gros » / « moyen »
      priority: { college: 'cardio', until: '2027-02-19', share: 2 },
      minGapDays: 30,                                      // écart minimal entre deux lectures d'un même item
      overflowHours: 1                                     // une journée peut dépasser de 1 h si l'item suivant est long
    };
  }

  function defaultPhases() {
    return [
      { id: 'p1', name: '1re lecture du 2e semestre', sub: 'Pour les partiels de mai 2027', start: '2026-12-21', end: '2027-05-04',
        rules: [{ sem: ['S2'], facOnly: true, target: 1 }],
        order: ['cardio', 'pneumo', 'ophtalmo', 'endo', 'cmf', 'psy', 'orl', 'rhumato', 'cancero', 'gyneco', 'palliatif', 'hge', 'uro', 'ortho'] },
      { id: 'p2', name: '2e lecture de la 4e année', sub: 'Été 2027 : S1 d\'abord, puis S2 · ECOS les 14-15 juin', start: '2027-05-05', end: '2027-08-31',
        rules: [{ sem: ['S1'], facOnly: true, target: 2 }, { sem: ['S2'], facOnly: true, target: 2 }], pullAhead: true,
        order: ['neuro', 'sp', 'hge', 'legale', 'gyneco', 'mpr', 'psy', 'travail', 'cardio', 'pneumo', 'endo', 'rhumato', 'uro', 'orl', 'ophtalmo', 'cancero', 'palliatif', 'ortho', 'cmf', 'lca'] },
      { id: 'p3', name: '5e année', sub: '1re lecture de 5A, puis 2e lecture de tout', start: '2027-09-01', end: '2028-03-31',
        rules: [{ target: 1 }, { target: 2 }],
        order: ['pedia', 'cardio', 'infectio', 'pneumo', 'hemato', 'endo', 'dermato', 'rhumato', 'urgences', 'psy', 'geriatrie', 'gyneco', 'nephro', 'hge', 'interne', 'uro', 'therapeutique', 'orl', 'ophtalmo', 'genetique', 'cancero', 'palliatif', 'ortho', 'cmf', 'neuro', 'mpr', 'legale', 'travail', 'sp', 'lca'] },
      { id: 'p4', name: '3e tour complet', sub: 'Centré sur le rang A', start: '2028-04-01', end: '2028-07-31',
        rules: [{ target: 3 }],
        order: ['cardio', 'pneumo', 'neuro', 'pedia', 'infectio', 'hge', 'endo', 'psy', 'gyneco', 'hemato', 'nephro', 'rhumato', 'urgences', 'interne', 'dermato', 'geriatrie', 'therapeutique', 'uro', 'orl', 'ophtalmo', 'cancero', 'palliatif', 'ortho', 'cmf', 'genetique', 'mpr', 'legale', 'travail', 'sp', 'lca'] },
      { id: 'p5', name: 'Sprint final', sub: 'Annales, EDN blancs, fiches', start: '2028-08-01', end: '2028-10-02', rules: [], order: [], libre: true }
    ];
  }

  function defaultEvents() {
    return [
      { id: 'e1', type: 'stage', label: 'Stage de cardiologie', start: '2027-01-11', end: '2027-02-19' },
      { id: 'e2', type: 'stage', label: 'Stage', start: '2027-04-05', end: '2027-05-14' },
      { id: 'e3', type: 'partiel', label: 'Partiels (HGE, cancéro, palliatif, ophtalmo, ORL, CMF)', start: '2027-05-03', end: '2027-05-03' },
      { id: 'e4', type: 'partiel', label: 'Partiels (LCA, psy, gynéco, rhumato, ortho)', start: '2027-05-04', end: '2027-05-04' },
      { id: 'e5', type: 'ecos', label: 'ECOS', start: '2027-06-14', end: '2027-06-15' },
      { id: 'e6', type: 'stage', label: 'Stage', start: '2027-07-12', end: '2027-09-03' }
    ];
  }

  /* ---------- Programme de 5e année (js/data/fac.js) ---------- */

  // Répartition proposée avant de connaître le programme : sert à ne pas écraser un choix fait dans les Réglages.
  const OLD_5A = {
    semester: { pedia: '5A-S1', infectio: '5A-S1', nephro: '5A-S1', geriatrie: '5A-S2', urgences: '5A-S2' },
    phaseOrder: ['pedia', 'cardio', 'infectio', 'pneumo', 'hemato', 'endo', 'nephro', 'dermato', 'rhumato', 'urgences', 'psy', 'interne', 'gyneco', 'geriatrie', 'hge', 'therapeutique', 'uro', 'orl', 'ophtalmo', 'genetique', 'cancero', 'palliatif', 'ortho', 'cmf', 'neuro', 'mpr', 'legale', 'travail', 'sp', 'lca']
  };

  // Marque les items du programme de 5A, crée ceux qui manquent et les place en tête de leur matière
  // (sauf si l'ordre de la matière a déjà été changé à la main).
  function apply5A(s) {
    const lists = {};
    ['5A-S1', '5A-S2'].forEach((sem) => Object.keys(EDN.FAC[sem]).forEach((c) => {
      lists[c] = lists[c] || [];
      EDN.FAC[sem][c].forEach((i) => { if (!lists[c].some((x) => x.i === i)) lists[c].push({ i: i, sem: sem }); });
    }));
    Object.keys(lists).forEach((c) => {
      const before = Object.values(s.cards).filter((x) => x.c === c).sort((a, b) => a.order - b.order);
      const untouched = before.every((x, n) => n === 0 || before[n - 1].i < x.i);
      let max = before.reduce((m, x) => Math.max(m, x.order), 0);
      const program = lists[c].map((x) => {
        const k = cardKey(c, x.i);
        if (!s.cards[k]) s.cards[k] = { c: c, i: x.i, order: ++max, fac: true, sem: null, weight: EDN.defaultWeight(x.i), maxReadings: 3, excluded: false, note: '', readings: [] };
        s.cards[k].fac = true;
        s.cards[k].sem = x.sem;
        return s.cards[k];
      });
      if (untouched) program.concat(before.filter((x) => program.indexOf(x) < 0)).forEach((x, n) => { x.order = n + 1; });
    });
  }

  // Semestre d'un item ajouté à la main à la liste de la fac.
  function facSem(c) {
    const sem = state.colleges[c].semester || '';
    return sem.indexOf('5A') !== 0 ? 'S2' : sem === '5A-S1' ? '5A-S1' : '5A-S2';
  }

  function build() {
    const s = {
      schema: 3,
      createdAt: U.today(),
      settings: defaultSettings(),
      colleges: {},
      cards: {},
      phases: defaultPhases(),
      events: defaultEvents(),
      restDays: ['2026-12-26', '2026-12-27', '2027-01-02', '2027-01-03'],
      titles: {}
    };
    EDN.COLLEGES.forEach((c) => {
      s.colleges[c.id] = { name: c.name, short: c.short, semester: c.semester, color: c.color, partiel: c.partiel || null, confirmed: c.confirmed !== false };
    });
    const counters = {};
    function add(c, i, fac, sem) {
      const k = cardKey(c, i);
      if (s.cards[k]) return s.cards[k];
      counters[c] = (counters[c] || 0) + 1;
      s.cards[k] = { c: c, i: i, order: counters[c], fac: !!fac, sem: sem || null, weight: EDN.defaultWeight(i), maxReadings: 3, excluded: false, note: '', readings: [] };
      return s.cards[k];
    }
    Object.keys(EDN.FAC.S1).forEach((c) => EDN.FAC.S1[c].forEach((i) => {
      const card = add(c, i, true, 'S1');
      if (!card.readings.length) card.readings.push({ date: EDN.S1_READ_DATE, imported: true, reminders: null });
    }));
    Object.keys(EDN.FAC.S2).forEach((c) => EDN.FAC.S2[c].forEach((i) => add(c, i, true, 'S2')));
    Object.keys(EDN.ITEMS).forEach((n) => EDN.ITEMS[n].colleges.forEach((c) => add(c, Number(n), false, null)));
    apply5A(s);
    return s;
  }

  // Complète une sauvegarde ancienne avec les nouveaux réglages éventuels.
  function migrate(s) {
    const d = defaultSettings();
    s.settings = Object.assign({}, d, s.settings || {});
    ['weightHours', 'reminderMin', 'lca', 'priority'].forEach((k) => { s.settings[k] = Object.assign({}, d[k], s.settings[k] || {}); });
    s.titles = s.titles || {};
    s.restDays = s.restDays || [];
    s.events = s.events || [];
    EDN.COLLEGES.forEach((c) => {
      if (!s.colleges[c.id]) s.colleges[c.id] = { name: c.name, short: c.short, semester: c.semester, color: c.color, partiel: c.partiel || null, confirmed: c.confirmed !== false };
      if (!s.colleges[c.id].color) s.colleges[c.id].color = c.color;
    });
    // Passage à la version 2 : rythme progressif, week-ends de repos, nouvelles couleurs.
    if ((s.schema || 1) < 2) {
      s.settings.maxReminderHours = 1;
      ['2026-12-26', '2026-12-27', '2027-01-02', '2027-01-03'].forEach((x) => { if (s.restDays.indexOf(x) < 0) s.restDays.push(x); });
      s.restDays.sort();
      EDN.COLLEGES.forEach((c) => { s.colleges[c.id].color = c.color; delete s.colleges[c.id].hue; });
      s.schema = 2;
    }
    // Passage à la version 3 : programme de 5e année.
    if (s.schema < 3) {
      Object.keys(OLD_5A.semester).forEach((c) => {
        if (s.colleges[c].semester === OLD_5A.semester[c]) s.colleges[c].semester = EDN.COLLEGES.find((x) => x.id === c).semester;
      });
      apply5A(s);
      const p3 = (s.phases || []).find((p) => p.id === 'p3');
      if (p3 && p3.order.join() === OLD_5A.phaseOrder.join()) p3.order = defaultPhases().find((p) => p.id === 'p3').order;
      s.schema = 3;
    }
    return s;
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      hadLocal = !!raw;
      state = raw ? migrate(JSON.parse(raw)) : build();
    } catch (e) {
      console.error(e);
      state = build();
    }
    return state;
  }

  function save(fromSync) {
    if (!fromSync) saveHooks.forEach((h) => h());
    try { localStorage.setItem(KEY, JSON.stringify(state)); }
    catch (e) { console.error(e); EDN.ui && EDN.ui.toast('Impossible de sauvegarder dans le navigateur.'); }
  }

  function update(fn, opts) {
    fn(state);
    save();
    version++;
    if (!(opts && opts.silent)) listeners.forEach((l) => l());
  }

  /* ---------- Actions ---------- */

  function markRead(k, date) {
    date = date || U.today();
    update((s) => {
      const card = s.cards[k];
      // Une nouvelle lecture remplace les rappels pas encore faits de la lecture précédente.
      card.readings.forEach((rd) => {
        if (!rd.reminders) return;
        Object.keys(rd.reminders).forEach((o) => { if (!rd.reminders[o].done) rd.reminders[o].skipped = true; });
      });
      card.readings.push({ date: date, reminders: EDN.srs.makeReminders(date) });
      card.readings.sort((a, b) => (a.date < b.date ? -1 : 1));
    });
  }

  function undoReading(k, ri) {
    update((s) => {
      const card = s.cards[k];
      card.readings.splice(ri, 1);
      const last = card.readings[card.readings.length - 1];
      if (last && last.reminders) Object.keys(last.reminders).forEach((o) => { delete last.reminders[o].skipped; });
    });
  }

  function toggleReminder(k, ri, off, date) {
    update((s) => {
      const rem = s.cards[k].readings[ri].reminders[off];
      rem.done = rem.done ? null : (date || U.today());
      delete rem.skipped;
    });
  }

  function setCard(k, patch, opts) { update((s) => Object.assign(s.cards[k], patch), opts); }

  function setTitle(num, title) {
    update((s) => { if (title && title !== EDN.ITEMS[num].title) s.titles[num] = title; else delete s.titles[num]; });
  }

  function addCard(c, i, fac) {
    const k = cardKey(c, i);
    update((s) => {
      if (s.cards[k]) { s.cards[k].excluded = false; if (fac) s.cards[k].fac = true; if (fac && !s.cards[k].sem) s.cards[k].sem = facSem(c); return; }
      const max = Object.values(s.cards).filter((x) => x.c === c).reduce((m, x) => Math.max(m, x.order), 0);
      s.cards[k] = { c: c, i: i, order: max + 1, fac: !!fac, sem: fac ? facSem(c) : null, weight: EDN.defaultWeight(i), maxReadings: 3, excluded: false, note: '', readings: [] };
    });
    return k;
  }

  function collegeCards(c, includeExcluded) {
    return Object.keys(state.cards).filter((k) => state.cards[k].c === c && (includeExcluded || !state.cards[k].excluded))
      .sort((a, b) => state.cards[a].order - state.cards[b].order);
  }

  // Déplace une carte dans l'ordre de sa matière : delta = -1 / +1, ou 'top' / 'bottom'.
  function moveCard(k, delta) {
    update((s) => {
      const list = collegeCards(s.cards[k].c, true);
      const idx = list.indexOf(k);
      list.splice(idx, 1);
      let to = delta === 'top' ? 0 : delta === 'bottom' ? list.length : Math.max(0, Math.min(list.length, idx + delta));
      list.splice(to, 0, k);
      list.forEach((key, n) => { s.cards[key].order = n + 1; });
    });
  }

  function movePhaseCollege(phaseId, c, delta) {
    update((s) => {
      const p = s.phases.find((x) => x.id === phaseId);
      const i = p.order.indexOf(c);
      if (i < 0) { p.order.push(c); return; }
      if (delta === 'remove') { p.order.splice(i, 1); return; }
      const j = delta === 'top' ? 0 : Math.max(0, Math.min(p.order.length - 1, i + delta));
      p.order.splice(i, 1);
      p.order.splice(j, 0, c);
    });
  }

  function toggleRest(date) {
    update((s) => {
      const i = s.restDays.indexOf(date);
      if (i >= 0) s.restDays.splice(i, 1); else s.restDays.push(date);
      s.restDays.sort();
    });
  }

  /* ---------- Sauvegarde dans un fichier ---------- */

  function exportFile() {
    const blob = new Blob([JSON.stringify(state, null, 1)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'plan-edn-sauvegarde-' + U.today() + '.json';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  function importText(text) {
    const data = JSON.parse(text);
    if (!data || !data.cards || !data.settings) throw new Error('Fichier non reconnu');
    state = migrate(data);
    save();
    version++;
    listeners.forEach((l) => l());
  }

  // Remplace toutes les données par celles venues d'un autre appareil (synchro).
  function replace(data) {
    state = migrate(JSON.parse(JSON.stringify(data)));
    save(true);
    version++;
    listeners.forEach((l) => l());
  }

  function reset() {
    state = build();
    save();
    version++;
    listeners.forEach((l) => l());
  }

  return {
    load, save, update, replace, get: () => state, version: () => version, hadLocal: () => hadLocal,
    onChange: (fn) => listeners.push(fn), onSave: (fn) => saveHooks.push(fn),
    cardKey, facSem, collegeCards, markRead, undoReading, toggleReminder, setCard, setTitle, addCard, moveCard, movePhaseCollege, toggleRest,
    exportFile, importText, reset
  };
})();

/* Raccourcis pratiques */
EDN.title = function (num) { const s = EDN.store.get(); return (s && s.titles[num]) || (EDN.ITEMS[num] ? EDN.ITEMS[num].title : 'Item ' + num); };
EDN.col = function (id) { return EDN.store.get().colleges[id] || { name: id, short: id, color: '#888888' }; };
