/* Page « Planning » : les phases jusqu'aux EDN, la vue semaine par semaine, l'ordre des collèges. */
window.EDN = window.EDN || {};
EDN.views = EDN.views || {};
EDN.uiState = EDN.uiState || {};

EDN.views.planning = function () {
  const U = EDN.U, ui = EDN.ui;
  const st = EDN.store.get();
  const plan = EDN.planner.get();
  const today = U.today();
  const phases = st.phases.slice().sort((a, b) => (a.start < b.start ? -1 : 1));
  const current = phases.filter((p) => p.start <= today).pop() || phases[0];
  const us = EDN.uiState;
  if (!us.phase) us.phase = current.id;
  if (!us.weeks) us.weeks = 4;
  if (!us.from) us.from = U.mondayOf(today);
  const sel = phases.find((p) => p.id === us.phase) || current;

  /* Frise des phases */
  const phaseCards = phases.map((p, i) => {
    const isCur = p.id === current.id;
    return '<button class="phase' + (isCur ? ' current' : '') + '" data-act="phase-jump" data-id="' + p.id + '" data-start="' + p.start + '">' +
      '<span class="phase-n">' + (i + 1) + '</span>' +
      '<span class="phase-body"><span class="phase-name">' + U.esc(p.name) + '</span>' +
      '<span class="phase-dates">' + U.fmt(p.start, 'year') + ' → ' + U.fmt(p.end, 'year') + '</span></span>' +
    '</button>';
  }).join('');

  /* Alerte partiels */
  const warn = plan.warnings.length ? '<div class="banner banner-partiel"><span class="ev-tag ev-partiel">Attention</span> ' +
    U.plural(plan.warnings.length, 'item de partiel n\'est', 'items de partiel ne sont') + ' pas prévus avant leur partiel : ' +
    plan.warnings.slice(0, 12).map((w) => '<button class="link" data-act="open-card" data-k="' + w.k + '">' + st.cards[w.k].i + ' (' + EDN.col(st.cards[w.k].c).short + ')</button>').join(', ') +
    (plan.warnings.length > 12 ? '…' : '') + '. Avance ces matières dans l\'ordre des collèges, ou retire des items.</div>' : '';

  /* Semaines */
  const doneBy = {};
  Object.keys(st.cards).forEach((k) => st.cards[k].readings.forEach((rd, ri) => { if (!rd.imported) (doneBy[rd.date] = doneBy[rd.date] || []).push({ k: k, n: ri + 1 }); }));
  const item = (k, n, done) => {
    const c = st.cards[k];
    return '<button class="day-item' + (done ? ' done' : '') + '" ' + ui.colStyle(c.c) + ' data-act="open-card" data-k="' + k + '">' +
      '<span class="di-num">' + (done ? '✓ ' : '') + c.i + '</span><span class="di-title">' + U.esc(EDN.title(c.i)) + '</span>' +
      (n > 1 ? '<span class="di-tag">' + (n === 2 ? '2e lecture' : n === 3 ? 'rang A' : n + 'e') + '</span>' : '') + '</button>';
  };
  const weeks = [];
  for (let w = 0; w < us.weeks; w++) {
    const mon = U.addDays(us.from, w * 7);
    if (mon > st.settings.ednDate) break;
    const cols = [], evs = [], colsOfWeek = [];
    let count = 0;
    for (let i = 0; i < 7; i++) {
      const d = U.addDays(mon, i);
      const pd = plan.byDate[d];
      const past = d < today;
      EDN.eventsOn(st, d).forEach((e) => { if (evs.indexOf(e) < 0) evs.push(e); });
      const isRest = st.restDays.indexOf(d) >= 0;
      let body = '';
      const doneList = (doneBy[d] || []).map((t) => item(t.k, t.n, true)).join('');
      if (past) body = doneList || '<span class="day-rest">' + (isRest ? '☀️ Repos' : '—') + '</span>';
      else if (pd) {
        count += pd.tasks.length;
        pd.tasks.forEach((t) => { const c = st.cards[t.k].c; if (colsOfWeek.indexOf(c) < 0) colsOfWeek.push(c); });
        if (pd.kind === 'rest') body = '<span class="day-rest">☀️ Repos</span>';
        else if (pd.kind === 'off') body = '<span class="day-rest">Jour off</span>';
        else body = (pd.kind === 'lca' ? '<span class="ev-tag ev-lca">LCA</span>' : '') + (d === today ? doneList : '') +
          pd.tasks.map((t) => item(t.k, t.n, false)).join('') +
          (!pd.tasks.length && pd.kind !== 'lca' && !(d === today && doneList) ? '<span class="day-rest">' + (pd.kind === 'sprint' ? 'Annales, EDN blancs' : 'Temps libre') + '</span>' : '');
      }
      cols.push('<div class="wday' + (d === today ? ' is-today' : '') + (past ? ' is-past' : '') + (isRest ? ' is-rest' : '') + '">' +
        '<div class="wday-head"><span><b>' + U.DAYS[U.weekday(d)] + '</b> ' + U.parse(d).getDate() + '</span>' +
        (!past ? '<button class="rest-btn' + (isRest ? ' on' : '') + '" data-act="toggle-rest" data-date="' + d + '" title="' + (isRest ? 'Annuler le repos' : 'Prendre ce jour en repos') + '">☀️</button>' : '') + '</div>' +
        EDN.eventsOn(st, d).map((e) => '<span class="ev-tag ev-' + e.type + '">' + U.esc(EDN.EVENT_LABEL[e.type]) + '</span>').join('') +
        body + '</div>');
    }
    weeks.push('<div class="week">' +
      '<div class="week-head"><div class="week-title">Semaine du ' + U.fmt(mon, 'year') + '</div>' +
      '<div class="week-tags">' + colsOfWeek.map((c) => ui.pill(c)).join('') + evs.map((e) => '<span class="ev-tag ev-' + e.type + '">' + U.esc(e.label) + '</span>').join('') +
      '<span class="muted small">' + U.plural(count, 'item') + '</span></div></div>' +
      '<div class="week-grid">' + cols.join('') + '</div></div>');
  }

  /* Ordre des collèges (repliable) */
  const inPhase = {};
  plan.days.forEach((d) => { if (d.phase === sel.id) d.tasks.forEach((t) => { const c = st.cards[t.k].c; (inPhase[c] = inPhase[c] || []).push(d.date); }); });
  const listed = sel.order.slice();
  const others = Object.keys(st.colleges).filter((c) => listed.indexOf(c) < 0 && inPhase[c]);
  const orderRows = listed.concat(others).map((c, i) => {
    const dates = inPhase[c] || [];
    const n = dates.length;
    return '<div class="row" ' + ui.colStyle(c) + '><span class="order-idx">' + (i + 1) + '</span>' +
      '<span class="row-title"><b>' + U.esc(EDN.col(c).name) + '</b></span>' +
      '<span class="muted small">' + (n ? U.plural(n, 'item') + ' · du ' + U.fmt(dates[0]) + ' au ' + U.fmt(dates[n - 1]) : 'terminé ou rien à faire') + '</span>' +
      '<span class="row-actions"><button class="btn ghost small" data-act="phase-move" data-p="' + sel.id + '" data-c="' + c + '" data-d="-1" aria-label="Plus tôt">↑</button>' +
      '<button class="btn ghost small" data-act="phase-move" data-p="' + sel.id + '" data-c="' + c + '" data-d="1" aria-label="Plus tard">↓</button></span></div>';
  }).join('');
  const orderHtml = sel.libre ? '' :
    '<details class="fold"' + (us.orderOpen ? ' open' : '') + ' data-fold="orderOpen"><summary><span><b>Ordre des matières</b> <span class="muted">· ' + U.esc(sel.name) + '</span></span><span class="fold-hint">Modifier</span></summary>' +
    '<p class="muted small">C\'est l\'ordre dans lequel tu veux faire les matières. L\'appli en mène ' + st.settings.maxConcurrent + ' de front au maximum. Quand une matière est finie, la suivante de la liste démarre. Mets une matière plus haut avec ↑ pour la commencer plus tôt.</p>' +
    '<div class="segmented">' + phases.filter((p) => !p.libre).map((p, i) => '<button class="' + (p.id === sel.id ? 'on' : '') + '" data-act="sel-phase" data-id="' + p.id + '">Phase ' + (i + 1) + '</button>').join('') + '</div>' +
    '<div class="list order-list">' + orderRows + '</div></details>';

  const nav = '<div class="week-nav">' +
    '<button class="btn ghost small" data-act="weeks-prev">←</button>' +
    '<button class="btn ghost small" data-act="weeks-today">Cette semaine</button>' +
    '<button class="btn ghost small" data-act="weeks-next">→</button></div>';

  return '<section class="hero"><h1 class="h1">Planning<span class="muted">, jusqu\'aux EDN.</span></h1>' +
    '<p class="lead">Il se recalcule tout seul : un item pas fait, un jour de repos ou un nouvel ordre décalent la suite.</p></section>' +
    '<div class="phases carousel">' + phaseCards + '</div>' +
    warn +
    '<section class="section"><div class="section-head"><h2 class="h2">Semaine par semaine</h2>' + nav + '</div>' + weeks.join('') +
    '<div class="center"><button class="btn ghost" data-act="weeks-more">Afficher plus de semaines</button></div></section>' +
    '<section class="section">' + orderHtml + '</section>';
};
