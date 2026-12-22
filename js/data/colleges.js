/*
 * Les matières (collèges).
 * semester : "S1" (4A, 1er semestre, déjà fait), "S2" (4A, 2e semestre), "S1+S2" (matière coupée en deux),
 *            "5A-S1" / "5A-S2" / "5A-S1+S2" (5e année, d'après le programme 2026-2027, provisoire ; modifiable dans les Réglages).
 * color : couleur de la matière (adaptée automatiquement au thème sombre). Modifiable dans les Réglages.
 * partiel : date du partiel de la fac (AAAA-MM-JJ) ; confirmed:false = date provisoire.
 */
window.EDN = window.EDN || {};

EDN.COLLEGES = [
  // 4A — 1er semestre (déjà vu une fois)
  { id: 'neuro',    name: 'Neurologie',                      short: 'Neuro',     semester: 'S1',    color: '#6741d9' },
  { id: 'mpr',      name: 'MPR',                             short: 'MPR',       semester: 'S1',    color: '#12b886' },
  { id: 'legale',   name: 'Médecine légale',                 short: 'Légale',    semester: 'S1',    color: '#495057' },
  { id: 'travail',  name: 'Médecine du travail',             short: 'Travail',   semester: 'S1',    color: '#e0a800' },
  { id: 'sp',       name: 'Santé publique',                  short: 'SP',        semester: 'S1',    color: '#1971c2' },
  // 4A — matières coupées entre les deux semestres
  { id: 'hge',      name: 'Hépato-gastro-entérologie',       short: 'HGE',       semester: 'S1+S2', color: '#a0522d',  partiel: '2027-05-03', confirmed: true },
  { id: 'gyneco',   name: 'Gynécologie-obstétrique',         short: 'Gynéco',    semester: 'S1+S2', color: '#f06595', partiel: '2027-05-04', confirmed: true },
  { id: 'psy',      name: 'Psychiatrie-addictologie',        short: 'Psy',       semester: 'S1+S2', color: '#c2255c', partiel: '2027-05-04', confirmed: true },
  // 4A — 2e semestre
  { id: 'cardio',   name: 'Cardiologie et médecine vasculaire', short: 'Cardio', semester: 'S2',    color: '#e03131', partiel: '2027-05-03', confirmed: false },
  { id: 'pneumo',   name: 'Pneumologie',                     short: 'Pneumo',    semester: 'S2',    color: '#15aabf', partiel: '2027-05-03', confirmed: false },
  { id: 'endo',     name: 'Endocrinologie-nutrition',        short: 'Endo',      semester: 'S2',    color: '#82c91e',  partiel: '2027-05-03', confirmed: false },
  { id: 'uro',      name: 'Urologie',                        short: 'Uro',       semester: 'S2',    color: '#38d9a9', partiel: '2027-05-03', confirmed: false },
  { id: 'rhumato',  name: 'Rhumatologie',                    short: 'Rhumato',   semester: 'S2',    color: '#0b7285', partiel: '2027-05-04', confirmed: true },
  { id: 'ortho',    name: 'Orthopédie',                      short: 'Ortho',     semester: 'S2',    color: '#5c940d',  partiel: '2027-05-04', confirmed: true },
  { id: 'ophtalmo', name: 'Ophtalmologie',                   short: 'Ophtalmo',  semester: 'S2',    color: '#4dabf7', partiel: '2027-05-03', confirmed: true },
  { id: 'orl',      name: 'ORL',                             short: 'ORL',       semester: 'S2',    color: '#ae3ec9', partiel: '2027-05-03', confirmed: true },
  { id: 'cmf',      name: 'Chirurgie maxillo-faciale',       short: 'CMF',       semester: 'S2',    color: '#ff8787',  partiel: '2027-05-03', confirmed: true },
  { id: 'cancero',  name: 'Cancérologie',                    short: 'Cancéro',   semester: 'S2',    color: '#862e9c', partiel: '2027-05-03', confirmed: true },
  { id: 'palliatif',name: 'Soins palliatifs, douleur, anesthésie', short: 'Palliatif', semester: 'S2', color: '#9775fa', partiel: '2027-05-03', confirmed: true },
  { id: 'lca',      name: 'LCA (formation à la recherche)',  short: 'LCA',       semester: 'S2',    color: '#3b5bdb', partiel: '2027-05-04', confirmed: true },
  // 5A — d'après le programme 2026-2027 (provisoire) ; la génétique n'y figure pas
  { id: 'pedia',    name: 'Pédiatrie',                       short: 'Pédia',     semester: '5A-S1+S2', color: '#ffa94d' },
  { id: 'infectio', name: 'Maladies infectieuses',           short: 'Infectio',  semester: '5A-S1+S2', color: '#2b8a3e' },
  { id: 'hemato',   name: 'Hématologie',                     short: 'Hémato',    semester: '5A-S1', color: '#a61e4d' },
  { id: 'dermato',  name: 'Dermatologie',                    short: 'Dermato',   semester: '5A-S1', color: '#e599f7' },
  { id: 'nephro',   name: 'Néphrologie',                     short: 'Néphro',    semester: '5A-S2', color: '#0c8599' },
  { id: 'geriatrie',name: 'Gériatrie',                       short: 'Gériatrie', semester: '5A-S1', color: '#8d6e63' },
  { id: 'urgences', name: 'Urgences-réanimation',            short: 'Urgences',  semester: '5A-S1', color: '#fd7e14' },
  { id: 'interne',  name: 'Médecine interne-immunologie',    short: 'Interne',   semester: '5A-S2', color: '#087f5b' },
  { id: 'therapeutique', name: 'Thérapeutique',              short: 'Thérap.',   semester: '5A-S2', color: '#d9480f' },
  { id: 'genetique',name: 'Génétique',                       short: 'Génétique', semester: '5A-S2', color: '#748ffc' }
];

EDN.SEMESTERS = {
  'S1': '4A · 1er semestre',
  'S1+S2': '4A · les deux semestres',
  'S2': '4A · 2e semestre',
  '5A-S1+S2': '5A · les deux semestres',
  '5A-S1': '5A · 1er semestre',
  '5A-S2': '5A · 2e semestre'
};
