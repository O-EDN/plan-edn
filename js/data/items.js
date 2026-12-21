/*
 * Les 367 items du programme EDN (numérotation R2C).
 * Une ligne = numéro | intitulé court | matière(s) (identifiants définis dans js/data/colleges.js)
 * Les intitulés sont des libellés courts : tu peux les renommer dans l'appli (fiche de l'item).
 */
window.EDN = window.EDN || {};

EDN.ITEMS_RAW = `
1|Relation médecin-malade et communication|sp
2|Valeurs professionnelles des soignants|legale
3|Raisonnement médical, EBM, décision partagée|lca
4|Qualité et sécurité des soins, EIAS|sp
5|Responsabilité médicale|legale
6|Organisation de l'exercice et parcours du patient|sp
7|Droits individuels et collectifs du patient|legale
8|Discriminations et inégalités face aux soins|sp
9|Introduction à l'éthique médicale|legale
10|Approches transversales du corps|sp
11|Violences et santé|legale
12|Violences sexuelles et prise en charge|legale,gyneco
13|Certificats médicaux, décès et législation|legale
14|Approche de la mort|palliatif
15|Soins psychiatriques sans consentement|psy
16|Organisation du système de soins et régulation|sp
17|Télémédecine et téléservices en santé|sp
18|Santé et numérique|sp
19|Protection sociale et économie de la santé|sp
20|Méthodologie de la recherche en santé|lca
21|Mesure de l'état de santé de la population|sp
22|Maladies rares et orphelines|genetique
23|Grossesse normale|gyneco
24|Complications de la grossesse|gyneco
25|Grossesse extra-utérine|gyneco
26|Douleur abdominale aiguë pendant la grossesse|gyneco
27|Prévention des risques fœtaux|gyneco
28|Infection urinaire pendant la grossesse|gyneco
29|Risques professionnels liés à la maternité|gyneco
30|Prématurité et retard de croissance intra-utérin|gyneco,pedia
31|Accouchement et suites de couches normales|gyneco
32|Évaluation et soins du nouveau-né à terme|pedia
33|Allaitement maternel|pedia,gyneco
34|Suites de couches pathologiques|gyneco
35|Troubles du cycle menstruel et métrorragies|gyneco
36|Méthodes de contraception|gyneco
37|Interruption volontaire de grossesse|gyneco
38|Infertilité du couple, première consultation|gyneco
39|Assistance médicale à la procréation|gyneco
40|Algies pelviennes chez la femme|gyneco
41|Endométriose|gyneco
42|Aménorrhée|gyneco,endo
43|Hémorragie génitale chez la femme|gyneco
44|Tuméfaction pelvienne chez la femme|gyneco
45|Spécificités des maladies génétiques|genetique
46|Médecine génomique et génétique|genetique
47|Suivi de l'enfant et dépistages obligatoires|pedia
48|Alimentation du nourrisson et de l'enfant|pedia
49|Puberté normale et pathologique|pedia,endo
50|Pathologie génito-scrotale chez le garçon|uro,pedia
51|Troubles de la miction chez l'enfant|pedia,uro
52|Strabisme et amblyopie de l'enfant|ophtalmo,pedia
53|Retard de croissance staturo-pondérale|pedia
54|Boiterie chez l'enfant|pedia,ortho
55|Développement psychomoteur de l'enfant|pedia
56|Prise en charge de l'enfant handicapé|mpr,pedia
57|Maltraitance et enfants en danger|pedia,legale
58|Sexualité normale et ses troubles|psy
59|Personnes en situation de précarité|psy,sp
60|Facteurs de risque des troubles psychiques|psy
61|Classifications des troubles mentaux|psy
62|Organisation de l'offre de soins en psychiatrie|psy
63|Trouble schizophrénique|psy
64|Trouble bipolaire|psy
65|Trouble délirant persistant|psy
66|Troubles anxieux et dépressifs|psy
67|Troubles du neurodéveloppement|psy
68|Troubles du comportement de l'adolescent|psy
69|Troubles psychiques de la grossesse et du post-partum|psy
70|Troubles psychiques du sujet âgé|psy,geriatrie
71|Troubles des conduites alimentaires|psy
72|Troubles à symptomatologie somatique|psy
73|Techniques psychothérapeutiques|psy
74|Prescription et surveillance des psychotropes|psy
75|Addiction au tabac|psy
76|Addiction à l'alcool|psy
77|Addiction aux médicaments psychotropes|psy
78|Addictions aux substances illicites|psy
79|Addictions comportementales|psy
80|Dopage et conduites dopantes|psy
81|Altération chronique de la vision|ophtalmo
82|Altération aiguë de la vision|ophtalmo
83|Infections et inflammations oculaires|ophtalmo
84|Glaucomes|ophtalmo
85|Troubles de la réfraction|ophtalmo
86|Pathologie des paupières|ophtalmo
87|Épistaxis|orl
88|Trouble aigu de la parole, dysphonie|orl
89|Altération de la fonction auditive|orl
90|Pathologie des glandes salivaires|orl,cmf
91|Déficit neurologique récent|neuro,urgences
92|Déficit moteur ou sensitif des membres|neuro
93|Compression médullaire non traumatique|neuro,rhumato
94|Rachialgie|rhumato,neuro
95|Radiculalgie et syndrome canalaire|rhumato,neuro
96|Neuropathies périphériques|neuro
97|Polyradiculonévrite aiguë (Guillain-Barré)|neuro
98|Myasthénie|neuro
99|Migraine et algies de la face|neuro
100|Céphalée inhabituelle aiguë et chronique|neuro
101|Paralysie faciale|orl,neuro
102|Diplopie|ophtalmo,neuro
103|Vertige|orl,neuro
104|Sclérose en plaques|neuro
105|Épilepsie de l'enfant et de l'adulte|neuro
106|Maladie de Parkinson|neuro
107|Mouvements anormaux|neuro
108|Confusion et démences|neuro,geriatrie
109|Troubles de la marche et de l'équilibre|neuro,geriatrie
110|Troubles du sommeil de l'enfant et de l'adulte|neuro,psy
111|Dermatoses faciales|dermato
112|Dermatose bulleuse cutanéo-muqueuse|dermato
113|Hémangiomes et malformations vasculaires cutanées|dermato,pedia
114|Exanthème et érythrodermie|dermato
115|Toxidermies médicamenteuses|dermato,therapeutique
116|Prurit|dermato
117|Psoriasis|dermato,rhumato
118|Évaluation fonctionnelle de la personne handicapée|mpr
119|Soin et accompagnement en maladie chronique|mpr
120|Complications de l'immobilité et du décubitus|mpr,geriatrie
121|Handicap psychique|psy,mpr
122|Techniques de rééducation et de réadaptation|mpr,rhumato
123|Vieillissement normal et prévention|geriatrie
124|Ménopause et andropause|gyneco,uro
125|Incontinence urinaire de l'adulte|uro,geriatrie
126|Troubles de l'érection|uro
127|Hypertrophie bénigne de la prostate|uro
128|Ostéopathies fragilisantes|rhumato
129|Arthrose|rhumato
130|Personne âgée malade, particularités|geriatrie
131|Troubles de la marche chez le sujet âgé|geriatrie,neuro
132|Troubles cognitifs du sujet âgé|geriatrie
133|Autonomie et dépendance du sujet âgé|geriatrie
134|Mécanismes de la douleur aiguë et chronique|palliatif
135|Thérapeutiques antalgiques|palliatif
136|Anesthésie locale, locorégionale et générale|palliatif
137|Douleur chez l'enfant|palliatif,pedia
138|Douleur chez la personne vulnérable|palliatif
139|Soins palliatifs, repères cliniques|palliatif
140|Soins palliatifs, accompagnement et éthique|palliatif
141|Sédation et fin de vie|palliatif
142|Soins palliatifs en pédiatrie|palliatif,pedia
143|Soins palliatifs en réanimation|palliatif,urgences
144|Deuil normal et pathologique|psy
145|Surveillance des maladies infectieuses transmissibles|sp,infectio
146|Vaccinations|infectio,pedia
147|Fièvre aiguë chez l'enfant et l'adulte|infectio,pedia
148|Infections naso-sinusiennes|orl,infectio
149|Angines et rhinopharyngites|orl,infectio
150|Otites infectieuses|orl,infectio,pedia
151|Méningites et abcès cérébral|infectio,neuro
152|Endocardite infectieuse|cardio,infectio
153|Porteurs de valve et prothèses vasculaires|cardio,infectio
154|Infections bronchopulmonaires communautaires|pneumo,infectio
155|Infections cutanéo-muqueuses et des phanères|dermato,infectio
156|Infections ostéo-articulaires|rhumato,ortho,infectio
157|Bactériémie et fongémie|infectio
158|Sepsis et choc septique|infectio,urgences
159|Tuberculose|pneumo,infectio
160|Tétanos|infectio
161|Infections urinaires|uro,infectio
162|Infections sexuellement transmissibles|infectio,dermato,gyneco
163|Coqueluche|infectio,pedia
164|Exanthèmes fébriles de l'enfant|infectio,pedia,dermato
165|Oreillons|infectio,pedia
166|Grippe|infectio
167|Hépatites virales|hge,infectio
168|Infections à herpès virus|infectio,dermato
169|Infection par le VIH|infectio
170|Paludisme|infectio
171|Gale et pédiculose|dermato,infectio
172|Parasitoses digestives|infectio
173|Zoonoses|infectio
174|Pathologie infectieuse des migrants|infectio
175|Voyage en pays tropical et pathologies du retour|infectio
176|Diarrhées infectieuses|infectio,hge
177|Prescription des anti-infectieux|infectio,therapeutique
178|Risques émergents et bioterrorisme|infectio,sp
179|Risques sanitaires liés à l'eau et l'alimentation|sp
180|Irradiations et radioprotection|travail
181|Sécurité sanitaire des produits de santé|sp
182|Environnement professionnel et santé au travail|travail
183|Organisation de la médecine du travail|travail
184|Accidents du travail et maladies professionnelles|travail
185|Réaction inflammatoire|interne
186|Hypersensibilités et allergies|interne,pneumo
187|Allergies cutanéo-muqueuses|dermato,interne
188|Allergies respiratoires|pneumo,pedia
189|Déficit immunitaire|interne
190|Fièvre prolongée|interne,infectio
191|Fièvre chez le patient immunodéprimé|infectio,hemato
192|Pathologies auto-immunes|interne,rhumato
193|Vascularites systémiques|interne,rhumato
194|Lupus et syndrome des antiphospholipides|interne,rhumato
195|Artérite à cellules géantes|interne,rhumato
196|Polyarthrite rhumatoïde|rhumato
197|Spondyloarthrite|rhumato
198|Arthropathie microcristalline|rhumato
199|Syndrome douloureux régional complexe|rhumato
200|Épanchement articulaire et arthrite récente|rhumato
201|Transplantation d'organes|nephro,therapeutique
202|Biothérapies et thérapies ciblées|rhumato,therapeutique
203|Dyspnée aiguë et chronique|pneumo,cardio
204|Toux chez l'enfant et l'adulte|pneumo,pedia
205|Hémoptysie|pneumo
206|Épanchement pleural liquidien|pneumo
207|Opacités et masses intra-thoraciques|pneumo
208|Insuffisance respiratoire chronique|pneumo
209|BPCO|pneumo
210|Pneumopathie interstitielle diffuse|pneumo
211|Sarcoïdose|pneumo,interne
212|Hémogramme, indications et interprétation|hemato
213|Anémie chez l'adulte et l'enfant|hemato
214|Thrombopénie chez l'adulte et l'enfant|hemato
215|Purpuras chez l'adulte et l'enfant|hemato
216|Syndrome hémorragique d'origine hématologique|hemato
217|Syndrome mononucléosique|hemato
218|Éosinophilie|hemato
219|Pathologie du fer|hemato
220|Adénopathie superficielle|hemato,orl
221|Athérome et malade polyathéromateux|cardio
222|Facteurs de risque cardiovasculaire et prévention|cardio
223|Dyslipidémies|endo,cardio
224|Hypertension artérielle de l'adulte et de l'enfant|cardio
225|Artériopathie oblitérante et anévrysmes|cardio
226|Thrombose veineuse profonde et embolie pulmonaire|cardio
227|Insuffisance veineuse chronique et varices|cardio
228|Ulcère de jambe|cardio,dermato
229|Abords veineux, surveillance et complications|cardio
230|Douleur thoracique aiguë|cardio
231|Électrocardiogramme|cardio
232|Fibrillation atriale|cardio
233|Valvulopathies|cardio
234|Insuffisance cardiaque de l'adulte|cardio
235|Péricardite aiguë|cardio
236|Troubles de la conduction intracardiaque|cardio
237|Palpitations|cardio
238|Souffle cardiaque chez l'enfant|pedia,cardio
239|Acrosyndromes|cardio,interne
240|Hypoglycémie chez l'adulte et l'enfant|endo
241|Goitre, nodules et cancers thyroïdiens|endo
242|Hyperthyroïdie|endo
243|Hypothyroïdie|endo
244|Adénome hypophysaire|endo
245|Insuffisance surrénale|endo
246|Gynécomastie|endo
247|Diabète de type 1 et de type 2|endo
248|Prévention primaire par la nutrition|endo
249|Modifications du mode de vie et nutrition|endo
250|Dénutrition chez l'adulte et l'enfant|endo,pedia
251|Amaigrissement à tous les âges|endo
252|Troubles nutritionnels du sujet âgé|endo,geriatrie
253|Obésité de l'enfant et de l'adulte|endo,pedia
254|Besoins nutritionnels et grossesse|endo,gyneco
255|Diabète gestationnel|endo,gyneco
256|Aptitude au sport et nutrition du sportif|endo
257|Œdèmes des membres inférieurs|nephro,cardio
258|Élévation de la créatininémie|nephro
259|Protéinurie et syndrome néphrotique|nephro
260|Hématurie|nephro
261|Néphropathie glomérulaire|nephro
262|Néphropathies interstitielles|nephro
263|Néphropathies vasculaires|nephro
264|Insuffisance rénale chronique|nephro
265|Lithiase urinaire|uro,nephro
266|Polykystose rénale|nephro
267|Troubles acido-basiques et électrolytiques|nephro
268|Hypercalcémie|nephro,endo,rhumato
269|Douleurs abdominales aiguës|hge
270|Douleurs lombaires aiguës|uro,hge
271|Reflux gastro-œsophagien et hernie hiatale|hge
272|Ulcère gastrique et duodénal|hge
273|Dysphagie|hge
274|Vomissements chez l'enfant et l'adulte|hge,pedia
275|Splénomégalie|hemato,hge
276|Hépatomégalie et masse abdominale|hge
277|Lithiase biliaire et complications|hge
278|Ictère|hge
279|Cirrhose et complications|hge
280|Ascite|hge
281|Pancréatite chronique|hge
282|Maladies inflammatoires chroniques de l'intestin|hge
283|Constipation chez l'enfant et l'adulte|hge,pedia
284|Troubles fonctionnels intestinaux|hge
285|Diarrhée chronique|hge
286|Diarrhée aiguë et déshydratation|hge,pedia
287|Diverticulose et diverticulite du sigmoïde|hge
288|Pathologie hémorroïdaire|hge
289|Hernie pariétale|hge
290|Épidémiologie et dépistage des cancers|cancero
291|Cancérogenèse et oncogénétique|cancero
292|Diagnostic des cancers et stadification|cancero
293|Prélèvements en anatomie pathologique|cancero
294|Traitement des cancers et complications|cancero
295|Prise en charge palliative en cancérologie|cancero,palliatif
296|Agranulocytose médicamenteuse|hemato,therapeutique
297|Cancer de l'enfant|pedia,cancero
298|Tumeurs des voies aérodigestives supérieures|orl,cmf,cancero
299|Tumeurs intracrâniennes|neuro,cancero
300|Tumeurs du col et du corps utérin|gyneco,cancero
301|Tumeurs du côlon et du rectum|hge,cancero
302|Tumeurs cutanées épithéliales et mélaniques|dermato,cancero
303|Tumeurs de l'estomac|hge,cancero
304|Tumeurs du foie|hge,cancero
305|Tumeurs de l'œsophage|hge,cancero
306|Tumeurs de l'ovaire|gyneco,cancero
307|Tumeurs osseuses primitives et secondaires|rhumato,ortho,cancero
308|Tumeurs du pancréas|hge,cancero
309|Tumeurs du poumon|pneumo,cancero
310|Tumeurs de la prostate|uro,cancero
311|Tumeurs du rein de l'adulte|uro,cancero
312|Tumeurs du sein|gyneco,cancero
313|Tumeurs du testicule|uro,cancero
314|Tumeurs de la vessie|uro,cancero
315|Leucémies aiguës|hemato
316|Syndromes myélodysplasiques|hemato
317|Syndromes myéloprolifératifs|hemato
318|Leucémie lymphoïde chronique|hemato
319|Lymphomes malins|hemato
320|Myélome multiple|hemato,rhumato
321|Bon usage du médicament|therapeutique
322|Décision thérapeutique personnalisée|therapeutique
323|Analyse critique des études cliniques|lca,therapeutique
324|Éducation thérapeutique et observance|therapeutique,endo
325|Risques liés aux médicaments et biomatériaux|therapeutique
326|Cadre réglementaire de la prescription|therapeutique
327|Médecine intégrative et thérapies complémentaires|therapeutique
328|Thérapeutiques non médicamenteuses et dispositifs|therapeutique
329|Transfusion sanguine et produits dérivés|hemato
330|Médicaments courants : prescription et surveillance|therapeutique
331|Arrêt cardio-circulatoire|urgences,cardio
332|État de choc|urgences
333|Situations sanitaires exceptionnelles|urgences,sp
334|Prise en charge immédiate du traumatisé|urgences,ortho
335|Traumatisme maxillo-facial et oculaire|cmf,ophtalmo,orl
336|Coma non traumatique|urgences,neuro
337|Principales intoxications aiguës|urgences
338|Œdème de Quincke et anaphylaxie|urgences,interne
339|Syndromes coronariens aigus|cardio,urgences
340|Accidents vasculaires cérébraux|neuro,urgences
341|Hémorragie méningée|neuro
342|Malaise, perte de connaissance, crise convulsive|neuro,urgences
343|État confusionnel et troubles de conscience|neuro,urgences
344|Pré-éclampsie et HTA gravidique|gyneco
345|Malaise grave et mort inattendue du nourrisson|pedia
346|Convulsions chez le nourrisson et l'enfant|pedia
347|Rétention aiguë d'urine|uro
348|Insuffisance rénale aiguë|nephro,urgences
349|Infections aiguës des parties molles|dermato,infectio
350|Grosse jambe rouge aiguë|dermato,cardio
351|Agitation et délire aigus|psy
352|Crise d'angoisse et attaque de panique|psy
353|Risque et conduite suicidaires|psy
354|Syndrome occlusif|hge
355|Hémorragie digestive|hge,urgences
356|Appendicite chez l'enfant et l'adulte|hge,pedia
357|Péritonite aiguë|hge
358|Pancréatite aiguë|hge
359|Détresse et insuffisance respiratoire aiguë|pneumo,urgences
360|Pneumothorax|pneumo
361|Lésions périarticulaires et ligamentaires|rhumato,ortho
362|Prothèses et ostéosynthèses|ortho
363|Fractures fréquentes de l'adulte et du sujet âgé|ortho,geriatrie
364|Fractures de l'enfant|ortho,pedia
365|Surveillance d'un malade plâtré|ortho
366|Exposition accidentelle aux liquides biologiques|travail,infectio
367|Impact de l'environnement sur la santé|sp,travail
`;

/* Poids par défaut : "long" = gros item, "court" = petit item, sinon "moyen".
   Réglable item par item dans l'appli. */
EDN.ITEM_WEIGHTS = {
  long: [63, 64, 66, 105, 108, 154, 169, 196, 197, 209, 224, 226, 232, 233, 234, 247, 264, 267, 279, 282, 294, 312, 319, 330, 339, 340],
  court: [52, 85, 86, 87, 160, 163, 165, 227, 228, 238, 246, 288, 289, 360, 365]
};

EDN.ITEMS = (function () {
  const map = {};
  EDN.ITEMS_RAW.trim().split('\n').forEach(function (line) {
    const p = line.split('|');
    const num = Number(p[0]);
    map[num] = { num: num, title: p[1], colleges: p[2].split(',') };
  });
  return map;
})();

EDN.defaultWeight = function (num) {
  if (EDN.ITEM_WEIGHTS.long.indexOf(num) >= 0) return 'long';
  if (EDN.ITEM_WEIGHTS.court.indexOf(num) >= 0) return 'court';
  return 'moyen';
};
