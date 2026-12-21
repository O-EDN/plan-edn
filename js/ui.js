/* Éléments d'interface partagés : pastilles de matière, jauges, fiche d'un item, notifications. */
window.EDN = window.EDN || {};

EDN.ui = (function () {
  const U = EDN.U;

  const colStyle = (c) => 'style="--c:' + EDN.col(c).color + '"';
  const pill = (c) => '<span class="pill" ' + colStyle(c) + '>' + U.esc(EDN.col(c).short) + '</span>';
  const READ_LABEL = ['', '1re lecture', '2e lecture', '3e tour · rang A', '4e lecture'];
  const readLabel = (n) => READ_LABEL[n] || n + 'e lecture';
  const WEIGHT_LABEL = { court: 'Court', moyen: 'Moyen', long: 'Long' };

  function ring(pct, size, stroke, label, sub, color) {
    size = size || 120; stroke = stroke || 12;
    const r = (size - stroke) / 2, c = 2 * Math.PI * r;
    const off = c * (1 - Math.max(0, Math.min(1, pct)));
    return '<div class="ring" style="width:' + size + 'px;height:' + size + 'px' + (color ? ';--c:' + color : '') + '">' +
      '<svg viewBox="0 0 ' + size + ' ' + size + '"><circle class="ring-bg" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" stroke-width="' + stroke + '"/>' +
      '<circle class="ring-fg" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" stroke-width="' + stroke + '" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg>' +
      '<div class="ring-txt"><strong>' + (label != null ? label : Math.round(pct * 100) + ' %') + '</strong>' + (sub ? '<span>' + sub + '</span>' : '') + '</div></div>';
  }

  function bar(pct, cls) {
    return '<div class="bar ' + (cls || '') + '"><span style="width:' + Math.round(Math.max(0, Math.min(1, pct)) * 100) + '%"></span></div>';
  }

  /* ---------- Notifications ---------- */
  let toastTimer = null;
  function toast(msg, action) {
    const root = document.getElementById('toast-root');
    root.innerHTML = '<div class="toast">' + msg + (action ? ' <button class="toast-btn" id="toast-act">' + U.esc(action.label) + '</button>' : '') + '</div>';
    if (action) document.getElementById('toast-act').onclick = () => { action.fn(); root.innerHTML = ''; };
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { root.innerHTML = ''; }, 5000);
  }

  /* ---------- Fenêtre (feuille) générique ---------- */
  let sheetRender = null;
  function openSheet(renderFn) {
    sheetRender = renderFn;
    renderSheet();
    document.body.classList.add('sheet-open');
  }
  function renderSheet() {
    if (!sheetRender) return;
    const root = document.getElementById('sheet-root');
    const scroll = root.querySelector('.sheet') ? root.querySelector('.sheet').scrollTop : 0;
    root.innerHTML = '<div class="sheet-backdrop" data-act="close-sheet"></div><div class="sheet" role="dialog"><button class="sheet-close" data-act="close-sheet" aria-label="Fermer">✕</button>' + sheetRender() + '</div>';
    root.querySelector('.sheet').scrollTop = scroll;
  }
  function closeSheet() {
    sheetRender = null;
    document.getElementById('sheet-root').innerHTML = '';
    document.body.classList.remove('sheet-open');
  }

  /* ---------- Fiche d'un item ---------- */
  function cardSheet(k) {
    return function () {
      const st = EDN.store.get();
      const card = st.cards[k];
      if (!card) return '<p>Item introuvable.</p>';
      const plan = EDN.planner.get();
      const col = EDN.col(card.c);
      const others = (EDN.ITEMS[card.i] ? EDN.ITEMS[card.i].colleges : []).concat(Object.values(st.cards).filter((x) => x.i === card.i).map((x) => x.c))
        .filter((c, i, a) => a.indexOf(c) === i && c !== card.c);
      const planned = (plan.cardPlan[k] || []);
      const readings = card.readings.map((rd, ri) => {
        const rems = rd.reminders ? EDN.srs.OFFSETS.map((o) => {
          const r = rd.reminders[o];
          const late = !r.done && !r.skipped && r.due < U.today();
          return '<button class="rem-chip ' + (r.done ? 'done' : r.skipped ? 'skipped' : late ? 'late' : '') + '" data-act="toggle-rem" data-k="' + k + '" data-ri="' + ri + '" data-off="' + o + '">' +
            '<span class="check">' + (r.done ? '✓' : '') + '</span>J+' + o + ' · ' + (r.done ? 'fait le ' + U.fmt(r.done) : r.skipped ? 'remplacé' : U.fmt(r.due)) + '</button>';
        }).join('') : '<span class="muted small">Vu au 1er semestre (sans rappels)</span>';
        return '<div class="reading"><div class="reading-head"><strong>' + readLabel(ri + 1) + '</strong><span class="muted">' + (rd.imported ? '1er semestre' : U.fmt(rd.date, 'year')) + '</span>' +
          '<button class="link danger" data-act="undo-read" data-k="' + k + '" data-ri="' + ri + '">Supprimer</button></div><div class="rem-row">' + rems + '</div></div>';
      }).join('');
      const nextN = card.readings.length + 1;
      return '<div class="sheet-head" ' + colStyle(card.c) + '>' +
        '<div class="sheet-num">' + card.i + '</div>' +
        '<div><div class="eyebrow">' + U.esc(col.name) + (card.fac ? ' · liste de la fac' : '') + '</div>' +
        '<h2 class="sheet-title"><span contenteditable="true" spellcheck="false" data-edit-title="' + card.i + '">' + U.esc(EDN.title(card.i)) + '</span></h2></div></div>' +
        '<div class="sheet-actions">' +
          (nextN <= (card.maxReadings || 3) || true ? '<button class="btn primary" data-act="read" data-k="' + k + '">✓ Lecture faite aujourd\'hui</button>' : '') +
          '<label class="date-inline">ou le <input type="date" id="read-date" max="' + U.today() + '"></label><button class="btn ghost small" data-act="read-date" data-k="' + k + '">Valider</button>' +
        '</div>' +
        (planned.length ? '<p class="muted small">Prévu : ' + planned.map((x) => readLabel(x.n) + ' le ' + U.fmt(x.date, 'year')).join(' · ') + '</p>' : '') +
        '<h3>Lectures et rappels</h3>' + (readings || '<p class="muted">Pas encore lu.</p>') +
        '<h3>Réglages de l\'item</h3>' +
        '<div class="form-grid">' +
          '<label>Poids<select data-card-field="weight" data-k="' + k + '">' + ['court', 'moyen', 'long'].map((w) => '<option value="' + w + '"' + (card.weight === w ? ' selected' : '') + '>' + WEIGHT_LABEL[w] + '</option>').join('') + '</select></label>' +
          '<label>Nombre de lectures visé<select data-card-field="maxReadings" data-k="' + k + '">' + [1, 2, 3, 4].map((n) => '<option value="' + n + '"' + (card.maxReadings === n ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></label>' +
          '<label class="switch"><input type="checkbox" data-card-field="fac" data-k="' + k + '"' + (card.fac ? ' checked' : '') + '><span></span>Dans la liste de la fac</label>' +
          '<label class="switch"><input type="checkbox" data-card-field="excluded" data-k="' + k + '"' + (card.excluded ? ' checked' : '') + '><span></span>Retirer du planning</label>' +
        '</div>' +
        '<div class="order-row"><span class="muted small">Ordre dans ' + U.esc(col.short) + '</span>' +
          '<button class="btn ghost small" data-act="move" data-k="' + k + '" data-d="top">Tout en haut</button>' +
          '<button class="btn ghost small" data-act="move" data-k="' + k + '" data-d="-1">↑</button>' +
          '<button class="btn ghost small" data-act="move" data-k="' + k + '" data-d="1">↓</button>' +
          '<button class="btn ghost small" data-act="move" data-k="' + k + '" data-d="bottom">Tout en bas</button></div>' +
        '<h3>Note</h3>' +
        '<textarea class="note" data-note="' + k + '" rows="4" placeholder="Pièges, liens Théia, edn.fr…">' + U.esc(card.note) + '</textarea>' +
        (card.note && /https?:\/\//.test(card.note) ? '<div class="note-preview small">' + U.linkify(card.note) + '</div>' : '') +
        (others.length ? '<h3>Même item dans d\'autres matières</h3><div class="chips">' + others.map((c) => '<button class="chip" ' + colStyle(c) + ' data-act="open-card" data-k="' + c + ':' + card.i + '">' + U.esc(EDN.col(c).short) + '</button>').join('') + '</div>' : '');
    };
  }

  function openCard(k) {
    const st = EDN.store.get();
    if (!st.cards[k]) { const p = k.split(':'); EDN.store.addCard(p[0], Number(p[1]), false); }
    openSheet(cardSheet(k));
  }

  /* ---------- Coller une liste ---------- */
  function pasteSheet() {
    openSheet(function () {
      const st = EDN.store.get();
      const opts = Object.keys(st.colleges).map((c) => '<option value="' + c + '">' + U.esc(st.colleges[c].name) + '</option>').join('');
      return '<h2>Coller une liste d\'items</h2>' +
        '<p class="muted">Colle les numéros des items que tu as faits sur Théia, edn.fr ou ailleurs. Exemples : <code>232, 237, 221</code> ou <code>230-238</code>.</p>' +
        '<textarea id="paste-text" rows="4" placeholder="232, 237, 221…"></textarea>' +
        '<div class="form-grid">' +
          '<label>Matière<select id="paste-col"><option value="">Toutes les matières de chaque item</option>' + opts + '</select></label>' +
          '<label>Date de la lecture<input type="date" id="paste-date" value="' + U.today() + '" max="' + U.today() + '"></label>' +
        '</div>' +
        '<button class="btn primary" data-act="paste-go">Marquer « lecture faite »</button>';
    });
  }

  return { pill, colStyle, ring, bar, toast, openSheet, renderSheet, closeSheet, openCard, pasteSheet, readLabel, WEIGHT_LABEL, isSheetOpen: () => !!sheetRender };
})();
