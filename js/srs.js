/* Rappels espacés : J+1, J+7, J+30 après chaque lecture. */
window.EDN = window.EDN || {};

EDN.srs = (function () {
  const U = EDN.U;
  const OFFSETS = [1, 7, 30];

  function makeReminders(date) {
    const r = {};
    OFFSETS.forEach((o) => { r[o] = { due: U.addDays(date, o), done: null }; });
    return r;
  }

  function isPending(rem) { return rem && !rem.done && !rem.skipped; }

  // Tous les rappels non faits dont l'échéance est <= upTo.
  function dueList(state, upTo) {
    const list = [];
    Object.keys(state.cards).forEach((k) => {
      const card = state.cards[k];
      if (card.excluded) return;
      card.readings.forEach((rd, ri) => {
        if (!rd.reminders) return;
        OFFSETS.forEach((o) => {
          const rem = rd.reminders[o];
          if (isPending(rem) && rem.due <= upTo) list.push({ k: k, ri: ri, off: o, due: rem.due, n: ri + 1 });
        });
      });
    });
    return list.sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : a.off - b.off));
  }

  // Rappels faits un jour donné (pour l'historique).
  function doneOn(state, date) {
    const list = [];
    Object.keys(state.cards).forEach((k) => {
      state.cards[k].readings.forEach((rd, ri) => {
        if (!rd.reminders) return;
        OFFSETS.forEach((o) => { if (rd.reminders[o] && rd.reminders[o].done === date) list.push({ k: k, ri: ri, off: o }); });
      });
    });
    return list;
  }

  const isSeen = (card) => card.readings.length > 0;
  const isConsolidated = (card) => card.readings.some((rd) => rd.reminders && rd.reminders[30] && rd.reminders[30].done);

  // Prochain rappel à faire pour une carte.
  function nextReminder(card) {
    const rd = card.readings[card.readings.length - 1];
    if (!rd || !rd.reminders) return null;
    for (const o of OFFSETS) if (isPending(rd.reminders[o])) return { off: o, due: rd.reminders[o].due };
    return null;
  }

  return { OFFSETS, makeReminders, dueList, doneOn, isSeen, isConsolidated, nextReminder, isPending };
})();
