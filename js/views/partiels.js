/* Page « Partiels » : pour chaque matière, la liste de la fac, ce qui est fait, ce qui reste, le rythme à tenir. */
window.EDN = window.EDN || {};
EDN.views = EDN.views || {};
EDN.uiState = EDN.uiState || {};

EDN.views.partiels = function () {
  const U = EDN.U, ui = EDN.ui;
  const st = EDN.store.get();
  const plan = EDN.planner.get();
  const today = U.today();
  const us = EDN.uiState;
  us.open = us.open || {};

  const cols = Object.keys(st.colleges).filter((c) => st.colleges[c].partiel).sort((a, b) => (st.colleges[a].partiel < st.colleges[b].partiel ? -1 : st.colleges[a].partiel > st.colleges[b].partiel ? 1 : 0));

  const cards = cols.map((c) => {
    const col = st.colleges[c];
    const keys = EDN.store.collegeCards(c).filter((k) => st.cards[k].fac && st.cards[k].sem === 'S2');
    const done = keys.filter((k) => st.cards[k].readings.length).length;
    const left = keys.length - done;
    const days = U.diffDays(today, col.partiel);
    const weeks = Math.max(1, Math.ceil(days / 7));
    const perWeek = days > 0 ? Math.ceil(left / weeks * 10) / 10 : 0;
    let finish = null;
    keys.forEach((k) => (plan.cardPlan[k] || []).forEach((x) => { if (x.n === 1 && (!finish || x.date > finish)) finish = x.date; }));
    const late = finish && finish > col.partiel;
    const status = !left ? '<span class="ok">✓ Tout est lu</span>'
      : late ? '<span class="late-tag">Fin prévue le ' + U.fmt(finish) + ', après le partiel</span>'
      : finish ? '<span class="small">Fin prévue le ' + U.fmt(finish) + '</span>' : '';
    const open = us.open[c];
    const list = open ? '<div class="fac-list">' + keys.map((k) => {
      const card = st.cards[k];
      return '<span class="chip' + (card.readings.length ? ' done' : '') + '" ' + ui.colStyle(c) + '><button class="chip-link" data-act="open-card" data-k="' + k + '">' + (card.readings.length ? '✓ ' : '') + card.i + ' · ' + U.esc(EDN.title(card.i)) + '</button>' +
        '<button class="chip-x" data-act="fac-remove" data-k="' + k + '" title="Retirer de la liste du partiel">✕</button></span>';
    }).join('') + '</div>' +
      '<div class="add-box"><input type="text" id="fac-add-' + c + '" placeholder="Ajouter des n° : 12, 45, 230-238"><button class="btn ghost small" data-act="fac-add" data-c="' + c + '">Ajouter</button></div>' : '';
    return '<div class="partiel-card" ' + ui.colStyle(c) + '>' +
      '<div class="partiel-top">' + ui.ring(keys.length ? done / keys.length : 0, 84, 10, done + '/' + keys.length, null, col.color) +
        '<div class="partiel-info"><div class="gauge-name">' + U.esc(col.name) + '</div>' +
        '<div class="partiel-date"><input type="date" data-set="colleges.' + c + '.partiel" value="' + col.partiel + '">' +
        '<label class="switch small"><input type="checkbox" data-set="colleges.' + c + '.confirmed"' + (col.confirmed ? ' checked' : '') + '><span></span>' + (col.confirmed ? 'date confirmée' : 'date provisoire') + '</label></div>' +
        '<div class="partiel-stats"><span><b>' + left + '</b> à lire</span><span><b>' + (days > 0 ? 'J-' + days : 'passé') + '</b></span><span><b>' + perWeek + '</b> par semaine</span></div>' +
        status + '</div></div>' +
      '<button class="link" data-act="toggle-open" data-c="' + c + '">' + (open ? 'Masquer la liste' : 'Voir et modifier la liste (' + keys.length + ')') + '</button>' +
      list + '</div>';
  }).join('');

  return '<section class="hero"><h1 class="h1">Partiels. <span class="muted">Les listes de ta fac, matière par matière.</span></h1>' +
    '<p class="lead">« Par semaine » = le nombre d\'items à lire chaque semaine d\'ici au partiel. Les dates provisoires (cardio, pneumo, endocrino, uro) se changent ici même.</p></section>' +
    '<div class="partiel-grid">' + cards + '</div>';
};
