/* Petits outils partagés : dates (format AAAA-MM-JJ), texte, couleurs. */
window.EDN = window.EDN || {};

EDN.U = (function () {
  const pad = (n) => String(n).padStart(2, '0');
  const toISO = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const parse = (s) => { const p = s.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2], 12); };

  // Pour tester : ajouter ?date=2027-01-15 à l'adresse simule un autre jour.
  const fake = new URLSearchParams(location.search).get('date');
  const today = () => (fake && /^\d{4}-\d{2}-\d{2}$/.test(fake)) ? fake : toISO(new Date());

  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return toISO(d); };
  const diffDays = (a, b) => Math.round((parse(b) - parse(a)) / 86400000);
  const weekday = (s) => parse(s).getDay(); // 0 = dimanche
  const mondayOf = (s) => addDays(s, -((weekday(s) + 6) % 7));

  const MONTHS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  const MONTHS_LONG = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const DAYS = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
  const DAYS_LONG = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];

  function fmt(s, style) {
    if (!s) return '—';
    const d = parse(s);
    if (style === 'long') return DAYS_LONG[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS_LONG[d.getMonth()];
    if (style === 'full') return d.getDate() + ' ' + MONTHS_LONG[d.getMonth()] + ' ' + d.getFullYear();
    if (style === 'day') return DAYS[d.getDay()] + ' ' + d.getDate();
    if (style === 'year') return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
    return d.getDate() + ' ' + MONTHS[d.getMonth()] + (d.getFullYear() !== parse(today()).getFullYear() ? ' ' + d.getFullYear() : '');
  }

  function hours(h) {
    if (h <= 0) return '0 min';
    const tot = Math.round(h * 60);
    const hh = Math.floor(tot / 60), mm = tot % 60;
    if (!hh) return mm + ' min';
    return hh + ' h' + (mm ? ' ' + pad(mm) : '');
  }

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Transforme les liens d'une note en liens cliquables.
  const linkify = (s) => esc(s).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/\n/g, '<br>');

  const plural = (n, one, many) => n + ' ' + (n > 1 ? (many || one + 's') : one);

  // Lit une liste d'items collée : "12, 45 ; 230-238" -> [12, 45, 230, ..., 238]
  function parseItemList(text) {
    const out = [];
    String(text).replace(/(\d+)\s*[-–à]\s*(\d+)|(\d+)/g, function (m, a, b, c) {
      if (c) out.push(Number(c));
      else { const x = Number(a), y = Number(b); for (let i = Math.min(x, y); i <= Math.max(x, y) && i - x < 400; i++) out.push(i); }
      return m;
    });
    return out.filter((n, i) => n >= 1 && n <= 367 && out.indexOf(n) === i);
  }

  return { toISO, parse, today, addDays, diffDays, weekday, mondayOf, fmt, hours, esc, linkify, plural, parseItemList, DAYS, DAYS_LONG, MONTHS };
})();
