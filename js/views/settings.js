/* Page « Réglages » : thème, rythme, dates, stages, jours de repos, matières, sauvegarde. */
window.EDN = window.EDN || {};
EDN.views = EDN.views || {};

EDN.views.settings = function () {
  const U = EDN.U;
  const st = EDN.store.get();
  const s = st.settings;
  const num = (path, val, step, min, max) => '<input type="number" data-set="' + path + '" value="' + val + '" step="' + (step || 1) + '"' + (min != null ? ' min="' + min + '"' : '') + (max != null ? ' max="' + max + '"' : '') + '>';
  const date = (path, val) => '<input type="date" data-set="' + path + '" value="' + (val || '') + '">';
  const text = (path, val) => '<input type="text" data-set="' + path + '" value="' + U.esc(val || '') + '">';
  const colOpts = (sel) => Object.keys(st.colleges).map((c) => '<option value="' + c + '"' + (c === sel ? ' selected' : '') + '>' + U.esc(st.colleges[c].name) + '</option>').join('');

  const events = st.events.map((e, i) => '<div class="ev-row">' +
    '<select data-set="events.' + i + '.type">' + Object.keys(EDN.EVENT_LABEL).map((t) => '<option value="' + t + '"' + (e.type === t ? ' selected' : '') + '>' + EDN.EVENT_LABEL[t] + '</option>').join('') + '</select>' +
    text('events.' + i + '.label', e.label) + date('events.' + i + '.start', e.start) + date('events.' + i + '.end', e.end) +
    '<button class="btn ghost small" data-act="ev-del" data-i="' + i + '">Supprimer</button></div>').join('');

  const phases = st.phases.map((p, i) => '<div class="ev-row">' + text('phases.' + i + '.name', p.name) + date('phases.' + i + '.start', p.start) + date('phases.' + i + '.end', p.end) + '</div>').join('');

  const rest = st.restDays.length ? st.restDays.map((d) => '<span class="chip">' + U.fmt(d, 'year') + ' <button class="chip-x" data-act="toggle-rest" data-date="' + d + '">✕</button></span>').join('') : '<span class="muted small">Aucun. Clique sur ☀️ dans le planning ou sur « Prendre ma journée ».</span>';

  const cols = Object.keys(st.colleges).map((c) => {
    const col = st.colleges[c];
    return '<div class="ev-row">' + text('colleges.' + c + '.name', col.name) + text('colleges.' + c + '.short', col.short) +
      '<select data-set="colleges.' + c + '.semester">' + Object.keys(EDN.SEMESTERS).map((k) => '<option value="' + k + '"' + (col.semester === k ? ' selected' : '') + '>' + EDN.SEMESTERS[k] + '</option>').join('') + '</select>' +
      '<input type="color" class="color-input" data-set="colleges.' + c + '.color" value="' + col.color + '" title="Couleur de la matière"></div>';
  }).join('');

  return '<section class="hero"><h1 class="h1">Réglages. <span class="muted">Tout est modifiable.</span></h1></section>' +
    '<div class="settings">' +

    '<section class="card-section"><h2 class="h3">Apparence</h2><div class="segmented big">' +
      '<button class="' + (s.theme === 'light' ? 'on' : '') + '" data-act="theme" data-t="light">☀︎ Clair et coloré</button>' +
      '<button class="' + (s.theme === 'dark' ? 'on' : '') + '" data-act="theme" data-t="dark">☾ Sombre et épuré</button></div></section>' +

    '<section class="card-section"><h2 class="h3">Rythme</h2><div class="form-grid">' +
      '<label>Heures de travail par jour' + num('settings.hoursPerDay', s.hoursPerDay, 0.5, 1, 14) + '</label>' +
      '<label>1re lecture d\'un item court (h)' + num('settings.weightHours.court', s.weightHours.court, 0.25, 0.25) + '</label>' +
      '<label>1re lecture d\'un item moyen (h)' + num('settings.weightHours.moyen', s.weightHours.moyen, 0.25, 0.25) + '</label>' +
      '<label>1re lecture d\'un item long (h)' + num('settings.weightHours.long', s.weightHours.long, 0.25, 0.25) + '</label>' +
      '<label>2e lecture (% du temps de la 1re)' + num('settings.readingFactor.1', Math.round(s.readingFactor[1] * 1000) / 10, 5, 5, 200) + '</label>' +
      '<label>3e tour rang A (% du temps de la 1re)' + num('settings.readingFactor.2', Math.round(s.readingFactor[2] * 1000) / 10, 5, 5, 200) + '</label>' +
      '<label>Rappel J+1 (min)' + num('settings.reminderMin.1', s.reminderMin[1], 5, 0) + '</label>' +
      '<label>Rappel J+7 (min)' + num('settings.reminderMin.7', s.reminderMin[7], 5, 0) + '</label>' +
      '<label>Rappel J+30 (min)' + num('settings.reminderMin.30', s.reminderMin[30], 5, 0) + '</label>' +
      '<label>Items maximum par jour' + num('settings.maxItemsPerDay', s.maxItemsPerDay, 1, 1, 10) + '</label>' +
    '</div>' +
    '<h3 class="h4">Démarrage progressif</h3><p class="muted small">Pendant ces périodes, moins d\'heures et moins d\'items par jour.</p>' +
    (s.ramp || []).map((r, i) => '<div class="ev-row"><span class="small muted">Du</span>' + date('settings.ramp.' + i + '.from', r.from) + '<span class="small muted">au</span>' + date('settings.ramp.' + i + '.to', r.to) +
      '<label class="inline-num">' + num('settings.ramp.' + i + '.hours', r.hours, 0.5, 1, 14) + ' h/jour</label><label class="inline-num">' + num('settings.ramp.' + i + '.maxItems', r.maxItems, 1, 1, 10) + ' items max</label>' +
      '<button class="btn ghost small" data-act="ramp-del" data-i="' + i + '">Supprimer</button></div>').join('') +
    '<button class="btn ghost small" data-act="ramp-add">+ Ajouter une période</button>' +
    '<p class="muted small">Le planning est fait en items, pas en heures : ces durées servent seulement à ne pas empiler trop de gros items le même jour.</p></section>' +

    '<section class="card-section"><h2 class="h3">Planning</h2><div class="form-grid">' +
      '<label>Collèges en même temps (max)' + num('settings.maxConcurrent', s.maxConcurrent, 1, 1, 6) + '</label>' +
      '<label>Charge max (gros = 2, moyen = 1, petit = 0,5)' + num('settings.maxLoad', s.maxLoad, 0.5, 0.5, 10) + '</label>' +
      '<label>« Gros » collège à partir de (items)' + num('settings.bigThreshold', s.bigThreshold, 1, 1) + '</label>' +
      '<label>« Moyen » collège à partir de (items)' + num('settings.mediumThreshold', s.mediumThreshold, 1, 1) + '</label>' +
      '<label>Dépassement toléré par jour (h)' + num('settings.overflowHours', s.overflowHours, 0.25, 0, 4) + '</label>' +
      '<label>Écart minimal entre 2 lectures (jours)' + num('settings.minGapDays', s.minGapDays, 1, 0) + '</label>' +
      '<label>Collège prioritaire<select data-set="settings.priority.college"><option value="">Aucun</option>' + colOpts(s.priority.college) + '</select></label>' +
      '<label>Priorité jusqu\'au' + date('settings.priority.until', s.priority.until) + '</label>' +
      '<label>Part du collège prioritaire (×)' + num('settings.priority.share', s.priority.share, 1, 1, 5) + '</label>' +
      '<label>Jour LCA<select data-set="settings.lca.weekday">' + [0, 1, 2, 3, 4, 5, 6].map((d) => '<option value="' + d + '"' + (Number(s.lca.weekday) === d ? ' selected' : '') + '>' + U.DAYS_LONG[d] + '</option>').join('') + '</select></label>' +
      '<label>LCA ce jour-là jusqu\'au' + date('settings.lca.until', s.lca.until) + '</label>' +
      '<label>Ce jour-là, après la LCA<select data-set="settings.sundayAfterLca"><option value="travail"' + (s.sundayAfterLca === 'travail' ? ' selected' : '') + '>Jour de travail normal</option><option value="repos"' + (s.sundayAfterLca === 'repos' ? ' selected' : '') + '>Repos</option></select></label>' +
    '</div></section>' +

    '<section class="card-section"><h2 class="h3">Dates</h2><div class="form-grid"><label>Date des EDN' + date('settings.ednDate', s.ednDate) + '</label></div>' +
      '<h3 class="h4">Phases</h3>' + phases + '</section>' +

    '<section class="card-section"><h2 class="h3">Stages, partiels, ECOS, vacances</h2><p class="muted small">Ils sont signalés dans le planning, sans changer ton rythme.</p>' + events +
      '<button class="btn ghost small" data-act="ev-add">+ Ajouter un événement</button></section>' +

    '<section class="card-section"><h2 class="h3">Jours de repos</h2><div class="chips">' + rest + '</div></section>' +

    '<section class="card-section"><h2 class="h3">Matières</h2><p class="muted small">Nom, abréviation, semestre (la 5A suit le programme 2026-2027, provisoire) et couleur.</p>' + cols + '</section>' +

    EDN.syncSection() +
    '<section class="card-section"><h2 class="h3">Sauvegarde</h2>' +
      '<p class="muted small">Tes données sont enregistrées dans ce navigateur. Exporte régulièrement une copie dans un fichier, par sécurité.</p>' +
      '<div class="toolbar"><button class="btn primary" data-act="export">Exporter une sauvegarde</button>' +
      '<label class="btn ghost file-btn">Importer une sauvegarde<input type="file" accept=".json,application/json" id="import-file"></label>' +
      '<button class="btn ghost danger" data-act="reset">Tout réinitialiser</button></div></section>' +
    '</div>';
};

/* Bloc « Synchronisation » des réglages. */
EDN.syncSection = function () {
  const U = EDN.U, sy = EDN.sync;
  let body;
  if (!sy.configured()) {
    body = '<p class="muted">La synchro n\'est pas encore configurée : l\'appli fonctionne seulement sur cet appareil.</p>';
  } else if (!sy.user()) {
    body = '<p class="muted small">Connecte-toi avec le même compte sur ton ordinateur et ton iPhone : tes données seront les mêmes partout.</p>' +
      '<div class="form-grid">' +
        '<label>Adresse e-mail<input type="email" id="sync-email" autocomplete="username" inputmode="email" autocapitalize="none" autocorrect="off" spellcheck="false"></label>' +
        '<label>Mot de passe<input type="password" id="sync-pass" autocomplete="current-password"></label>' +
      '</div>' +
      '<div class="toolbar"><button class="btn primary" data-act="sync-login">Se connecter</button>' +
      '<button class="btn ghost" data-act="sync-signup">Créer mon compte</button></div>';
  } else {
    const st = sy.status();
    const label = { idle: '✓ À jour', syncing: 'Synchronisation…', offline: 'Hors ligne : tes changements partiront au retour du réseau', error: 'Erreur : ' + U.esc(sy.error()), off: 'Arrêtée' }[st] || st;
    const at = sy.lastSync();
    body = '<p>Connecté en tant que <b>' + U.esc(sy.user().email) + '</b></p>' +
      '<p class="muted small">' + label + (at ? ' · dernière synchro ' + new Date(at).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) : '') + '</p>' +
      '<div class="toolbar"><button class="btn primary" data-act="sync-now">Synchroniser maintenant</button>' +
      '<button class="btn ghost" data-act="sync-logout">Se déconnecter</button></div>';
  }
  return '<section class="card-section"><h2 class="h3">Synchronisation ordi ↔ iPhone</h2>' + body + '</section>';
};
