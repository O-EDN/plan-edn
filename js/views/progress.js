/* Page « Progression » : jauge globale, jauges par semestre, puis par matière. */
window.EDN = window.EDN || {};
EDN.views = EDN.views || {};

EDN.stats = function (keys) {
  const st = EDN.store.get();
  let total = 0, seen = 0, conso = 0;
  keys.forEach((k) => {
    const c = st.cards[k];
    if (c.excluded) return;
    total++;
    if (c.readings.length) seen++;
    if (EDN.srs.isConsolidated(c)) conso++;
  });
  return { total: total, seen: seen, conso: conso };
};

EDN.views.progress = function () {
  const U = EDN.U, ui = EDN.ui;
  const st = EDN.store.get();
  const allKeys = Object.keys(st.cards);

  // Jauge globale sur les 367 items (un item est vu s'il est vu dans au moins une matière).
  const byItem = {};
  allKeys.forEach((k) => { const c = st.cards[k]; if (c.excluded) return; (byItem[c.i] = byItem[c.i] || []).push(c); });
  const nums = Object.keys(byItem);
  const seenItems = nums.filter((n) => byItem[n].some((c) => c.readings.length)).length;
  const consoItems = nums.filter((n) => byItem[n].some((c) => EDN.srs.isConsolidated(c))).length;
  const multi = nums.filter((n) => byItem[n].some((c) => c.readings.length >= 2)).length;

  // Par semestre : les 2 moitiés des matières coupées vont chacune dans leur semestre (liste de la fac).
  // Une matière de 5A suit le semestre choisi dans les Réglages ; si elle est coupée en deux, chaque item suit
  // la liste de la fac (les items hors liste sont comptés au 2e semestre).
  function sem5A(card) {
    const sem = st.colleges[card.c].semester || '';
    if (card.sem === 'S1' || card.sem === 'S2' || sem.indexOf('5A') !== 0) return null;
    return sem === '5A-S1+S2' ? (card.sem || '5A-S2') : sem;
  }
  const SEMS = [
    { id: 'S1', label: '4A · 1er semestre', sub: 'Déjà vu une fois', color: '#6741d9', keys: allKeys.filter((k) => st.cards[k].sem === 'S1') },
    { id: 'S2', label: '4A · 2e semestre', sub: 'Pour les partiels de mai', color: '#e03131', keys: allKeys.filter((k) => st.cards[k].sem === 'S2') },
    { id: '5A-S1', label: '5A · 1er semestre', sub: 'Programme 2026-2027, provisoire', color: '#fd7e14', keys: allKeys.filter((k) => sem5A(st.cards[k]) === '5A-S1') },
    { id: '5A-S2', label: '5A · 2e semestre', sub: 'Programme 2026-2027, provisoire', color: '#12b886', keys: allKeys.filter((k) => sem5A(st.cards[k]) === '5A-S2') }
  ];
  const semCards = SEMS.map((x) => {
    const s = EDN.stats(x.keys);
    const p = s.total ? s.seen / s.total : 0;
    return '<div class="sem-card" style="--c:' + x.color + '">' +
      ui.ring(p, 104, 11, Math.round(p * 100) + ' %', null, x.color) +
      '<div class="sem-body"><div class="sem-label">' + x.label + '</div><div class="muted small">' + x.sub + '</div>' +
      '<div class="sem-nums"><span><b>' + s.seen + '</b>/' + s.total + ' vus</span><span><b>' + s.conso + '</b> consolidés</span></div></div></div>';
  }).join('');

  const groups = {};
  Object.keys(st.colleges).forEach((c) => { const sem = st.colleges[c].semester; (groups[sem] = groups[sem] || []).push(c); });
  const semOrder = ['S1', 'S1+S2', 'S2', '5A-S1', '5A-S1+S2', '5A-S2'];
  const colCards = semOrder.filter((s) => groups[s]).map((sem) => '<h3 class="group-title">' + U.esc(EDN.SEMESTERS[sem] || sem) + '</h3><div class="gauge-grid">' + groups[sem].map((c) => {
    const s = EDN.stats(EDN.store.collegeCards(c));
    const pSeen = s.total ? s.seen / s.total : 0, pConso = s.total ? s.conso / s.total : 0;
    return '<button class="gauge-card" ' + ui.colStyle(c) + ' data-act="goto-col" data-c="' + c + '">' +
      ui.ring(pSeen, 70, 8, Math.round(pSeen * 100) + '%', null, EDN.col(c).color) +
      '<div class="gauge-body"><div class="gauge-name">' + U.esc(EDN.col(c).name) + '</div>' +
      '<div class="gauge-line"><span>Vus</span>' + ui.bar(pSeen, 'col') + '<b>' + s.seen + '/' + s.total + '</b></div>' +
      '<div class="gauge-line"><span>Consolidés</span>' + ui.bar(pConso, 'col soft') + '<b>' + s.conso + '/' + s.total + '</b></div></div></button>';
  }).join('') + '</div>').join('');

  return '<section class="hero"><h1 class="h1">Progression<span class="muted">, matière par matière.</span></h1></section>' +
    '<div class="progress-hero">' +
      '<div class="ring-pair">' + ui.ring(seenItems / 367, 180, 16, Math.round(seenItems / 367 * 100) + ' %', 'du programme vu', '#0071e3') +
        ui.ring(consoItems / 367, 180, 16, Math.round(consoItems / 367 * 100) + ' %', 'consolidé (J+30)', '#12b886') + '</div>' +
      '<div class="stat-row"><div><strong>' + seenItems + '</strong><span>items vus sur 367</span></div><div><strong>' + consoItems + '</strong><span>consolidés</span></div><div><strong>' + multi + '</strong><span>lus 2 fois ou plus</span></div><div><strong>' + (367 - seenItems) + '</strong><span>jamais vus</span></div></div>' +
    '</div>' +
    '<section class="section"><h2 class="h2">Par semestre</h2><div class="sem-grid">' + semCards + '</div>' +
    '<p class="muted small">La 5A suit le programme 2026-2027 de la fac, qui peut encore changer : la répartition se modifie dans Réglages → Matières.</p></section>' +
    '<section class="section"><h2 class="h2">Par matière</h2>' + colCards + '</section>';
};
