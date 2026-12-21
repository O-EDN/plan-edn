/* Page « Aujourd'hui » : compte à rebours, items du jour, rappels, semaine à venir. */
window.EDN = window.EDN || {};
EDN.views = EDN.views || {};

EDN.EVENT_LABEL = { stage: 'Stage', partiel: 'Partiel', ecos: 'ECOS', vacances: 'Vacances', autre: 'Événement' };
EDN.eventsOn = function (state, d) { return state.events.filter((e) => e.start <= d && d <= (e.end || e.start)); };

/* Carte d'un item du jour : à faire, ou déjà faite (avec « Annuler »). */
EDN.taskCard = function (t, done) {
  const U = EDN.U, ui = EDN.ui;
  const card = EDN.store.get().cards[t.k];
  return '<article class="task' + (done ? ' is-done' : '') + '" ' + ui.colStyle(card.c) + '>' +
    '<button class="task-main" data-act="open-card" data-k="' + t.k + '">' +
      '<div class="task-top">' + ui.pill(card.c) + '<span class="task-meta">' + ui.readLabel(t.n) + '</span></div>' +
      '<div class="task-num">' + card.i + '</div>' +
      '<div class="task-title">' + U.esc(EDN.title(card.i)) + '</div>' +
    '</button>' +
    '<div class="task-foot">' +
      (done
        ? '<span class="done-badge">✓ Fait</span><button class="link" data-act="undo-read" data-k="' + t.k + '" data-ri="' + t.ri + '" data-quiet="1">Annuler</button>'
        : '<button class="btn primary small" data-act="read" data-k="' + t.k + '">Lecture faite</button><span class="task-meta">≈ ' + U.hours(t.dur) + '</span>') +
    '</div>' +
  '</article>';
};

EDN.views.today = function () {
  const U = EDN.U, ui = EDN.ui;
  const st = EDN.store.get();
  const s = st.settings;
  const today = U.today();
  const plan = EDN.planner.get();
  const day = plan.byDate[today] || { tasks: [], kind: 'work' };

  /* Compte à rebours */
  const jEdn = U.diffDays(today, s.ednDate);
  const nextPartiel = st.events.filter((e) => e.type === 'partiel' && e.start >= today).sort((a, b) => (a.start < b.start ? -1 : 1))[0];
  const tiles = '<div class="countdowns">' +
    '<div class="count count-edn"><span class="count-label">EDN</span><span class="count-num">J-' + jEdn + '</span><span class="count-sub">' + U.fmt(s.ednDate, 'full') + '</span></div>' +
    (nextPartiel ? '<div class="count count-partiel"><span class="count-label">Partiels</span><span class="count-num">J-' + U.diffDays(today, nextPartiel.start) + '</span><span class="count-sub">' + U.fmt(nextPartiel.start, 'full') + '</span></div>' : '') +
  '</div>';

  /* Bandeaux : stages, partiels, ECOS dans les 7 prochains jours */
  const banners = st.events.filter((e) => e.start <= U.addDays(today, 7) && (e.end || e.start) >= today).map((e) => {
    const now = e.start <= today;
    return '<div class="banner banner-' + e.type + '"><span class="ev-tag ev-' + e.type + '">' + (EDN.EVENT_LABEL[e.type] || '') + '</span> ' + U.esc(e.label) +
      '<span class="muted"> · ' + (now ? 'jusqu\'au ' + U.fmt(e.end || e.start) : 'à partir du ' + U.fmt(e.start, 'long')) + '</span></div>';
  }).join('');

  /* Items du jour : faits + restants */
  const doneToday = [];
  Object.keys(st.cards).forEach((k) => st.cards[k].readings.forEach((rd, ri) => {
    if (rd.date === today && !rd.imported) doneToday.push({ k: k, n: ri + 1, ri: ri, dur: plan.duration(st.cards[k], ri + 1, s) });
  }));
  const total = doneToday.length + day.tasks.length;
  const pct = total ? doneToday.length / total : 0;

  let program;
  if (day.kind === 'rest') {
    program = '<div class="rest-card"><div class="big-emoji">☀️</div><h3>Jour de repos</h3><p class="muted">Le programme est décalé d\'un jour.</p><button class="btn ghost" data-act="toggle-rest" data-date="' + today + '">Annuler le repos</button></div>';
  } else {
    const lca = day.kind === 'lca' ? '<div class="banner banner-lca"><span class="ev-tag ev-lca">Dimanche LCA</span> ' + (day.tasks.length ? 'Items de LCA du jour ci-dessous, puis entraînement sur article.' : 'Entraînement sur article : ED, site LCA Lyon Sud, annales.') + '</div>' : '';
    const free = !total && day.kind !== 'lca' ? '<div class="empty">' + (day.kind === 'sprint' ? 'Sprint final : annales, EDN blancs, fiches.' : 'Rien de prévu aujourd\'hui : temps libre pour des QCM ou pour prendre de l\'avance.') + '</div>' : '';
    program = lca + free + (total ? '<div class="task-grid">' + doneToday.map((t) => EDN.taskCard(t, true)).join('') + day.tasks.map((t) => EDN.taskCard(t, false)).join('') + '</div>' : '');
  }

  const progress = total ? '<div class="today-progress"><div class="tp-text"><strong>' + doneToday.length + ' sur ' + total + '</strong> ' + (doneToday.length === total ? 'Bravo, tout est fait ! 🎉' : 'items faits') + '</div>' + ui.bar(pct, 'big') + '</div>' : '';

  /* Rappels : à faire (dont retards) + faits aujourd'hui (décochables) */
  const due = EDN.srs.dueList(st, today);
  const remDone = EDN.srs.doneOn(st, today);
  const remMinutes = due.reduce((m, r) => m + (s.reminderMin[r.off] || 15), 0);
  const remRow = (r, isDone) => {
    const card = st.cards[r.k];
    const late = isDone ? 0 : U.diffDays(r.due, today);
    return '<div class="row' + (isDone ? ' is-done' : '') + '" ' + ui.colStyle(card.c) + '>' +
      '<button class="round-check' + (isDone ? ' on' : '') + '" data-act="toggle-rem" data-k="' + r.k + '" data-ri="' + r.ri + '" data-off="' + r.off + '" aria-label="' + (isDone ? 'Décocher' : 'Rappel fait') + '">' + (isDone ? '✓' : '') + '</button>' +
      '<button class="row-main" data-act="open-card" data-k="' + r.k + '"><span class="rem-tag">J+' + r.off + '</span><span class="row-num">' + card.i + '</span><span class="row-title">' + U.esc(EDN.title(card.i)) + '</span></button>' +
      ui.pill(card.c) + (late > 0 ? '<span class="late-tag">' + U.plural(late, 'jour') + ' de retard</span>' : '') + '</div>';
  };
  const remHtml = due.length || remDone.length
    ? '<div class="list">' + due.map((r) => remRow(r, false)).join('') + remDone.map((r) => remRow(r, true)).join('') + '</div>'
    : '<div class="empty">Aucun rappel aujourd\'hui.</div>';

  /* Les 7 prochains jours */
  const week = [];
  for (let i = 1; i <= 7; i++) {
    const d = U.addDays(today, i);
    const pd = plan.byDate[d];
    if (!pd) continue;
    const ev = EDN.eventsOn(st, d);
    const realRem = EDN.srs.dueList(st, d).filter((r) => r.due === d).length;
    let body;
    if (pd.kind === 'rest') body = '<div class="day-rest">☀️ Repos</div>';
    else if (pd.kind === 'off') body = '<div class="day-rest">Jour off</div>';
    else body = (pd.kind === 'lca' ? '<span class="ev-tag ev-lca">LCA</span>' : '') +
      pd.tasks.map((t) => {
        const c = st.cards[t.k];
        return '<button class="day-item" ' + ui.colStyle(c.c) + ' data-act="open-card" data-k="' + t.k + '"><span class="di-num">' + c.i + '</span><span class="di-title">' + U.esc(EDN.title(c.i)) + '</span></button>';
      }).join('') + (!pd.tasks.length && pd.kind !== 'lca' ? '<div class="day-rest">Temps libre</div>' : '');
    week.push('<div class="day-card' + (pd.kind === 'rest' || pd.kind === 'off' ? ' is-rest' : '') + '">' +
      '<div class="day-head"><span class="day-name">' + U.DAYS_LONG[U.weekday(d)] + '</span><span class="day-date">' + U.parse(d).getDate() + ' ' + U.MONTHS[U.parse(d).getMonth()] + '</span></div>' +
      (ev.length ? '<div class="day-evs">' + ev.map((e) => '<span class="ev-tag ev-' + e.type + '">' + U.esc(EDN.EVENT_LABEL[e.type]) + '</span>').join('') + '</div>' : '') +
      '<div class="day-body">' + body + '</div>' +
      (realRem ? '<div class="day-rem">↻ ' + U.plural(realRem, 'rappel') + '</div>' : '') +
      '</div>');
  }

  return '<section class="hero"><h1 class="h1">Aujourd\'hui<span class="muted">, ' + U.fmt(today, 'long') + '.</span></h1></section>' +
    tiles + banners +
    '<section class="section"><div class="section-head"><h2 class="h2">Au programme</h2>' +
      (day.kind !== 'rest' ? '<button class="btn ghost small" data-act="toggle-rest" data-date="' + today + '">☀️ Prendre ma journée</button>' : '') + '</div>' +
      progress + program + '</section>' +
    '<section class="section"><div class="section-head"><h2 class="h2">Rappels' + (due.length ? ' <span class="muted">' + due.length + ' · ' + U.hours(remMinutes / 60) + '</span>' : '') + '</h2>' +
      '<button class="btn ghost small" data-act="paste">Coller une liste d\'items faits</button></div>' + remHtml + '</section>' +
    '<section class="section"><h2 class="h2">Les 7 prochains jours</h2><div class="carousel days">' + week.join('') + '</div></section>';
};
