/* Page « Items » : tous les items, par matière, avec recherche, filtres et ordre modifiable. */
window.EDN = window.EDN || {};
EDN.views = EDN.views || {};
EDN.uiState = EDN.uiState || {};

EDN.itemsList = function () {
  const U = EDN.U, ui = EDN.ui;
  const st = EDN.store.get();
  const us = EDN.uiState;
  const q = (us.q || '').trim().toLowerCase();
  const col = us.col || '';
  const status = us.status || 'all';
  const plan = EDN.planner.get();

  let keys = col ? EDN.store.collegeCards(col, true) : Object.keys(st.cards).sort((a, b) => st.cards[a].i - st.cards[b].i || (a < b ? -1 : 1));
  keys = keys.filter((k) => {
    const c = st.cards[k];
    if (status === 'excluded') { if (!c.excluded) return false; }
    else if (c.excluded && status !== 'all') return false;
    if (status === 'todo' && c.readings.length) return false;
    if (status === 'seen' && !c.readings.length) return false;
    if (status === 'conso' && !EDN.srs.isConsolidated(c)) return false;
    if (status === 'fac' && !c.fac) return false;
    if (q) {
      const hay = (c.i + ' ' + EDN.title(c.i) + ' ' + EDN.col(c.c).name + ' ' + c.note).toLowerCase();
      if (hay.indexOf(q) < 0 && String(c.i) !== q) return false;
    }
    return true;
  });

  const limit = us.limit || 150;
  const rows = keys.slice(0, limit).map((k, idx) => {
    const c = st.cards[k];
    const nr = EDN.srs.nextReminder(c);
    const conso = EDN.srs.isConsolidated(c);
    const next = (plan.cardPlan[k] || [])[0];
    const stat = c.excluded ? '<span class="muted small">Retiré</span>'
      : nr ? '<span class="small">' + U.plural(c.readings.length, 'lecture') + ' · J+' + nr.off + ' le ' + U.fmt(nr.due) + '</span>'
      : c.readings.length ? '<span class="small">' + U.plural(c.readings.length, 'lecture') + (conso ? ' · <b class="ok">consolidé</b>' : '') + '</span>'
      : '<span class="muted small">À voir' + (next ? ' · prévu le ' + U.fmt(next.date) : '') + '</span>';
    return '<div class="row' + (c.excluded ? ' is-excluded' : '') + '" ' + ui.colStyle(c.c) + '>' +
      (col ? '<span class="order-idx">' + (idx + 1) + '</span>' : '') +
      '<button class="row-main" data-act="open-card" data-k="' + k + '"><span class="row-num">' + c.i + '</span><span class="row-title">' + U.esc(EDN.title(c.i)) + '</span></button>' +
      (col ? '' : ui.pill(c.c)) +
      '<span class="row-stat">' + stat + '</span>' +
      '<span class="row-actions">' +
        (col ? '<button class="btn ghost small" data-act="move" data-k="' + k + '" data-d="-1" aria-label="Monter">↑</button><button class="btn ghost small" data-act="move" data-k="' + k + '" data-d="1" aria-label="Descendre">↓</button>' : '') +
        '<button class="btn small ' + (c.readings.length ? 'ghost' : 'primary') + '" data-act="read" data-k="' + k + '" title="Lecture faite aujourd\'hui">✓ Lu</button>' +
      '</span></div>';
  }).join('');

  return '<div class="muted small list-count">' + U.plural(keys.length, 'résultat') + '</div>' +
    (rows ? '<div class="list">' + rows + '</div>' : '<div class="empty">Aucun item ne correspond.</div>') +
    (keys.length > limit ? '<div class="center"><button class="btn ghost" data-act="items-more">Afficher plus</button></div>' : '');
};

EDN.views.items = function () {
  const U = EDN.U, ui = EDN.ui;
  const st = EDN.store.get();
  const us = EDN.uiState;
  const colIds = Object.keys(st.colleges);
  const chips = '<div class="carousel chips-row"><button class="chip' + (!us.col ? ' selected' : '') + '" data-act="items-col" data-c="">Toutes</button>' +
    colIds.map((c) => '<button class="chip' + (us.col === c ? ' selected' : '') + '" ' + ui.colStyle(c) + ' data-act="items-col" data-c="' + c + '">' + U.esc(st.colleges[c].short) + '</button>').join('') + '</div>';
  const statuses = [['all', 'Tous'], ['todo', 'À voir'], ['seen', 'Vus'], ['conso', 'Consolidés'], ['fac', 'Liste fac'], ['excluded', 'Retirés']];

  const addBox = us.col ? '<div class="add-box"><span class="small">Ajouter un item à ' + U.esc(st.colleges[us.col].short) + ' :</span><input type="number" min="1" max="367" id="add-item-num" placeholder="n°"><label class="switch small"><input type="checkbox" id="add-item-fac" checked><span></span>liste fac</label><button class="btn ghost small" data-act="add-item">Ajouter</button></div>' : '';

  return '<section class="hero"><h1 class="h1">Items. <span class="muted">Les 367 du programme, matière par matière.</span></h1>' +
    '<p class="lead">Un item compte séparément dans chaque matière : l\'item 330 en cardio n\'est pas l\'item 330 en rhumato.</p></section>' +
    chips +
    '<div class="toolbar">' +
      '<input type="search" class="search" id="items-search" placeholder="Rechercher un numéro, un mot…" value="' + U.esc(us.q || '') + '">' +
      '<div class="segmented">' + statuses.map((x) => '<button class="' + ((us.status || 'all') === x[0] ? 'on' : '') + '" data-act="items-status" data-s="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>' +
      '<button class="btn primary small" data-act="paste">Coller une liste</button>' +
    '</div>' +
    (us.col ? '<p class="muted small">Ordre de lecture de la matière : c\'est cet ordre que suit le planning. Utilise ↑ ↓ (ou ouvre un item pour le mettre tout en haut).</p>' : '') +
    addBox +
    '<div id="items-list">' + EDN.itemsList() + '</div>';
};
