/*
 * Le moteur du planning.
 * Il simule chaque jour, d'aujourd'hui jusqu'aux EDN, et répartit les items restants :
 *  - au maximum N collèges en même temps (gros = 2 points, moyen = 1, petit = 0,5, total <= maxLoad) ;
 *  - dans l'ordre des collèges choisi pour chaque phase, et dans l'ordre des items de chaque collège ;
 *  - selon le poids des items (on n'empile pas 3 gros items dans une journée) ;
 *  - les jours de repos sont sautés : tout se décale automatiquement ;
 *  - le dimanche est réservé à la LCA jusqu'à la date choisie.
 * Comme il repart toujours d'aujourd'hui, le retard est réparti tout seul sur les jours suivants.
 */
window.EDN = window.EDN || {};

EDN.planner = (function () {
  const U = EDN.U;
  let cache = { key: null, plan: null };

  function duration(card, n, s) {
    const base = s.weightHours[card.weight] || s.weightHours.moyen;
    const f = s.readingFactor[Math.min(n, s.readingFactor.length) - 1];
    return Math.round(base * f * 100) / 100;
  }

  function ruleMatch(rule, card) {
    if (rule.facOnly && !card.fac) return false;
    if (rule.sem && rule.sem.indexOf(card.sem || '') < 0) return false;
    return true;
  }

  function phaseAt(phases, d) {
    let p = null;
    phases.forEach((x) => { if (x.start <= d) p = x; });
    return p;
  }

  function build(state) {
    const s = state.settings;
    const today = U.today();
    const end = s.ednDate;
    const cards = state.cards;
    const keys = Object.keys(cards).filter((k) => !cards[k].excluded);
    const phases = state.phases.slice().sort((a, b) => (a.start < b.start ? -1 : 1));

    const byCol = {};
    keys.forEach((k) => { (byCol[cards[k].c] = byCol[cards[k].c] || []).push(k); });
    Object.keys(byCol).forEach((c) => byCol[c].sort((a, b) => cards[a].order - cards[b].order));

    // Objectif de lectures par carte, cumulé phase après phase (le retard d'une phase passe dans la suivante).
    const targets = {};
    let cur = {};
    phases.forEach((p) => {
      cur = Object.assign({}, cur);
      (p.rules || []).forEach((r) => keys.forEach((k) => { if (ruleMatch(r, cards[k])) cur[k] = Math.max(cur[k] || 0, r.target); }));
      targets[p.id] = cur;
    });

    const cnt = {}, last = {};
    keys.forEach((k) => {
      const r = cards[k].readings;
      cnt[k] = r.length;
      last[k] = r.length ? r[r.length - 1].date : null;
    });

    // Charge des rappels déjà programmés (les rappels en retard comptent pour aujourd'hui).
    const remMin = {};
    keys.forEach((k) => cards[k].readings.forEach((rd) => {
      if (!rd.reminders) return;
      Object.keys(rd.reminders).forEach((o) => {
        const rem = rd.reminders[o];
        if (!EDN.srs.isPending(rem)) return;
        const d = rem.due < today ? today : rem.due;
        remMin[d] = (remMin[d] || 0) + (s.reminderMin[o] || 15);
      });
    }));

    // Temps déjà passé aujourd'hui sur des lectures.
    let doneToday = 0, doneTodayCount = 0;
    keys.forEach((k) => cards[k].readings.forEach((rd, i) => { if (rd.date === today && !rd.imported) { doneToday += duration(cards[k], i + 1, s); doneTodayCount++; } }));

    // Heures et nombre d'items maximum pour un jour donné (montée en charge comprise).
    function limits(d) {
      let hours = s.hoursPerDay, maxItems = s.maxItemsPerDay || 99;
      (s.ramp || []).forEach((r) => { if (r.from <= d && d <= r.to) { hours = Number(r.hours); maxItems = Number(r.maxItems) || maxItems; } });
      return { hours: hours, maxItems: maxItems };
    }

    const rest = new Set(state.restDays);
    const days = [];
    const cardPlan = {};
    let active = [];

    function goal(k, T) { return Math.min(T[k] || 0, cards[k].maxReadings || 3); }
    function eligible(k, d, T) {
      if (cnt[k] >= goal(k, T)) return false;
      if (last[k] && U.diffDays(last[k], d) < s.minGapDays) return false;
      return true;
    }
    function remaining(c, d, T) { return (byCol[c] || []).filter((k) => eligible(k, d, T)).length; }
    function nextOf(c, d, T, taken) {
      const list = byCol[c] || [];
      for (let i = 0; i < list.length; i++) if (!taken.has(list[i]) && eligible(list[i], d, T)) return list[i];
      return null;
    }
    function sizePts(n) { return n >= s.bigThreshold ? 2 : n >= s.mediumThreshold ? 1 : 0.5; }

    function anyLeft(d, T) { return Object.keys(byCol).some((c) => remaining(c, d, T) > 0); }

    for (let d = today, guardDays = 0; d <= end && guardDays < 1500; d = U.addDays(d, 1), guardDays++) {
      let phase = phaseAt(phases, d);
      let T = phase ? targets[phase.id] : {};
      let ahead = false;
      // Phase terminée en avance : on commence la suivante (si la phase l'autorise).
      if (phase && phase.pullAhead && !anyLeft(d, T)) {
        const nxt = phases[phases.indexOf(phase) + 1];
        if (nxt && !nxt.libre) { phase = nxt; T = targets[nxt.id]; ahead = true; }
      }
      const wd = U.weekday(d);
      const day = { date: d, phase: phase ? phase.id : null, ahead: ahead, tasks: [], kind: 'work', remMin: remMin[d] || 0, used: 0, cap: 0 };
      days.push(day);

      if (rest.has(d)) { day.kind = 'rest'; continue; }
      const lcaPeriod = d <= s.lca.until;
      const isLcaDay = wd === Number(s.lca.weekday) && lcaPeriod;
      if (wd === Number(s.lca.weekday) && !lcaPeriod && s.sundayAfterLca === 'repos') { day.kind = 'off'; continue; }

      const lim = limits(d);
      let cap = lim.hours - Math.min(s.maxReminderHours, day.remMin / 60);
      let maxItems = lim.maxItems;
      if (d === today) { cap -= doneToday; maxItems -= doneTodayCount; }
      day.cap = cap;
      day.hours = lim.hours;
      day.maxItems = lim.maxItems;
      const taken = new Set();
      let used = 0;

      function schedule(k) {
        const n = cnt[k] + 1;
        const dur = duration(cards[k], n, s);
        day.tasks.push({ k: k, n: n, dur: dur });
        used += dur;
        cnt[k] = n; last[k] = d; taken.add(k);
        (cardPlan[k] = cardPlan[k] || []).push({ n: n, date: d });
        EDN.srs.OFFSETS.forEach((o) => { const dd = U.addDays(d, o); remMin[dd] = (remMin[dd] || 0) + (s.reminderMin[o] || 15); });
      }
      function fits(k) {
        if (day.tasks.length >= maxItems) return false;
        return used + duration(cards[k], cnt[k] + 1, s) <= cap + (s.overflowHours || 0) + 0.01 || (day.tasks.length === 0 && cap >= 1);
      }

      if (isLcaDay) {
        day.kind = 'lca';
        let k;
        while ((k = nextOf(s.lca.college, d, T, taken)) && fits(k)) schedule(k);
        day.used = used;
        continue;
      }

      const order = (phase ? phase.order : []).slice();
      Object.keys(byCol).forEach((c) => { if (order.indexOf(c) < 0) order.push(c); });
      const allowed = order.filter((c) => !(lcaPeriod && c === s.lca.college));

      function refill() {
        active = active.filter((a) => allowed.indexOf(a.c) >= 0 && remaining(a.c, d, T) > 0);
        for (const c of allowed) {
          if (active.length >= s.maxConcurrent) break;
          if (active.some((a) => a.c === c)) continue;
          const n = remaining(c, d, T);
          if (!n) continue;
          const pts = sizePts(n);
          const load = active.reduce((x, a) => x + a.pts, 0);
          if (active.length && load + pts > s.maxLoad) continue;
          active.push({ c: c, pts: pts });
        }
      }
      refill();
      day.active = active.map((a) => a.c);

      const full = new Set();
      for (let round = 0; round < 40; round++) {
        let progressed = false;
        for (const a of active) {
          if (full.has(a.c)) continue;
          const share = (s.priority && s.priority.college === a.c && d <= s.priority.until) ? Number(s.priority.share) || 1 : 1;
          for (let i = 0; i < share; i++) {
            const k = nextOf(a.c, d, T, taken);
            if (!k) { full.add(a.c); break; }
            if (!fits(k)) { full.add(a.c); break; }
            schedule(k);
            progressed = true;
          }
        }
        if (!progressed) {
          const before = active.map((a) => a.c).join();
          refill();
          const now = active.map((a) => a.c).join();
          if (before === now || active.every((a) => full.has(a.c))) break;
          day.active = active.map((a) => a.c);
        }
      }
      day.used = used;
      if (!day.tasks.length) day.kind = phase && phase.libre ? 'sprint' : 'libre';
    }

    // Contrôles : un item de partiel ne doit pas être prévu après la date de son partiel.
    const warnings = [];
    keys.forEach((k) => {
      const card = cards[k];
      const col = state.colleges[card.c];
      if (!card.fac || card.sem !== 'S2' || !col || !col.partiel || card.readings.length) return;
      if (col.partiel < today) return;
      const first = (cardPlan[k] || []).find((x) => x.n === 1);
      if (!first || first.date > col.partiel) warnings.push({ k: k, date: first ? first.date : null, partiel: col.partiel });
    });

    const byDate = {};
    days.forEach((d) => { byDate[d.date] = d; });
    return { days: days, byDate: byDate, cardPlan: cardPlan, warnings: warnings, today: today, duration: duration };
  }

  function get() {
    const key = EDN.store.version() + '|' + U.today();
    if (cache.key !== key) cache = { key: key, plan: build(EDN.store.get()) };
    return cache.plan;
  }

  // Date prévue de fin d'un collège pour une phase (dernière lecture prévue de ses cartes).
  function collegeFinish(plan, c, n) {
    let max = null;
    Object.keys(plan.cardPlan).forEach((k) => {
      if (k.split(':')[0] !== c) return;
      plan.cardPlan[k].forEach((x) => { if ((!n || x.n === n) && (!max || x.date > max)) max = x.date; });
    });
    return max;
  }

  return { get, build, duration, collegeFinish };
})();
