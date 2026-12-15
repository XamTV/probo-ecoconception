// Calcul de l'ACV simplifiée de Probo, par unité fonctionnelle (UF).
//
// UF : traiter une candidature de trois documents — import, analyse aux deux
// niveaux, consultation, conservation 90 jours (voir le document 01).
//
// Chaque hypothèse et chaque facteur porte sa source. Corriger un chiffre se
// fait ici, puis on relance :  node exercice/acv/calcul.mjs
//
// Trois indicateurs : g CO2e, mg Sb eq, mL d'eau. Une valeur `null` signifie
// « pas de facteur sourcé » : elle est affichée comme un trou, jamais comptée
// comme zéro.

import { pathToFileURL } from 'node:url';

// ---------------------------------------------------------------------------
// Hypothèses — tirées du dépôt Probo (révision v0.1-baseline)
// ---------------------------------------------------------------------------

const BASE = {
  // Maquettes Main, Reconciliation, ImportTermine : 1 248 documents, 412 candidatures.
  documentsParCandidature: 3,
  // Maquette ImportTermine : 37 atypiques sur 1 248.
  partAtypiques: 0.03,
  // Part des documents illisibles, inclus dans les atypiques : RG-03 les écarte
  // sans aucun appel au modèle. Les maquettes ne ventilent pas les trois motifs ;
  // hypothèse d'un tiers des atypiques. [à mesurer]
  partIllisibles: 0.01,
  // Journal Probo, 11/11/2026 (Q-04) : hypothèse majorante.
  poidsDocumentMo: 1,
  // Q-01 ouverte : l'identité est-elle lue par un appel dédié ? Base : non.
  appelIdentiteDedie: false,
  // analysis.ts : justification de 600 caractères au plus, une au niveau 1, trois au niveau 2.
  caracteresJustification: 600,
  // Hypothèse de l'exercice : 4 caractères par jeton, texte français.
  caracteresParJeton: 4,
  // Hypothèse de l'exercice : enveloppe JSON (clés, scores, type détecté).
  jetonsEnveloppeN1: 30,
  jetonsEnveloppeN2: 50,
  // Jetons d'entrée. Les compter est la méthode depuis la v0.2 ; `false`
  // reproduit la v0.1, qui ne comptait que la sortie.
  compterEntree: true,
  // Hypothèse : un CV ou une lettre font 1 à 2 pages. La maquette
  // DetailCandidature affiche 24 pages pour 4 documents, soit 6 : sensibilité.
  pagesParDocument: 2,
  // Hypothèse : une page de texte dense en français.
  caracteresParPage: 3000,
  // Hypothèse : consignes des prompts, qui ne sont pas écrites (lot 4).
  jetonsConsigneN1: 300,
  jetonsConsigneN2: 400,
  // campaign.ts, REFERENCE_TEXT_MAX_LENGTH : le profil de référence envoyé au
  // niveau 2, compté à son plafond (majorant).
  caracteresProfilReference: 4000,
  // Leviers, désactivés dans la base. Pages du document lues par le niveau 1
  // (null : toutes) ; mise en cache de la partie commune des prompts.
  pagesLuesN1: null,
  cacheConsignes: false,
  // Parcours Main → DetailCandidature → DetailDocument. [à mesurer]
  minutesConsultation: 3,
  // Hypothèse de l'exercice : JSON des écrans consultés, front en cache. [à mesurer]
  moConsultation: 0.5,
  // Aucune source dans Probo : nombre d'UF que le serveur sert par an.
  // 20 établissements × une campagne de 412 candidatures.
  ufParAn: 20 * 412,
};

// ---------------------------------------------------------------------------
// Facteurs d'impact
// ---------------------------------------------------------------------------

const MISTRAL_LARGE_400_JETONS = { co2: 1.14, sb: 0.16, eau: 45 }; // Mistral AI, 22/07/2025
const FACTEURS = {
  // Par jeton de sortie de Mistral Large 2 : la publication donne une réponse de 400 jetons.
  jetonLarge: {
    co2: MISTRAL_LARGE_400_JETONS.co2 / 400,
    sb: MISTRAL_LARGE_400_JETONS.sb / 400,
    eau: MISTRAL_LARGE_400_JETONS.eau / 400,
  },
  // Hypothèse : impact proportionnel au nombre de paramètres, 24 Md (Small 3) contre 123 Md (Large 2).
  ratioSmallSurLarge: 24 / 123,

  // Coût d'un jeton d'entrée rapporté à un jeton de sortie. Aucune publication
  // ne le chiffre en impact : on prend le rapport des prix de Mistral comme
  // indicateur du coût de calcul. Grille tarifaire consultée le 15/12/2026 :
  // Large 3 à 0,5 $ / 1,5 $ par million de jetons, Small 4 à 0,15 $ / 0,6 $.
  entreeSurSortie: { large: 0.5 / 1.5, small: 0.15 / 0.6 },
  // Même grille : une entrée lue en cache coûte un dixième d'une entrée
  // (Large 3 : 0,05 $ contre 0,5 $ ; Small 4 : 0,015 $ contre 0,15 $).
  cacheSurEntree: 0.1,

  // Boavizta API v1, archétype laptop-pro : 181 kg CO2e à la fabrication,
  // 35 040 h de vie dont 30 % d'usage, 75 W en moyenne.
  posteFabricationGParHeure: 181_000 / (35_040 * 0.3),
  posteFabricationSbParHeure: null, // Boavizta : « not implemented » pour les terminaux
  postePuissanceKw: 0.075,

  // Boavizta API v1, usage_location FRA (source ADEME Base IMPACTS pour l'ADP).
  electriciteFrance: { co2: 98, sb: 4.858e-5 }, // g CO2e/kWh, mg Sb eq/kWh

  // Arcep, enquête annuelle pour un numérique soutenable, édition 2024 : réseau fixe.
  reseauFixeKwhParGo: 0.05,

  // Boavizta API v1, instance Scaleway DEV1-L (4 vCPU, 8 Go), FRA, 30 % de charge, un an.
  serveurAn: {
    fabrication: { co2: 7_700, sb: 1_060 },
    usage: { co2: 15_200, sb: 7.5 },
  },
};

// ---------------------------------------------------------------------------
// Calcul
// ---------------------------------------------------------------------------

const fois = (f, k) => ({
  co2: f.co2 * k,
  sb: f.sb === null ? null : f.sb * k,
  eau: f.eau == null ? null : f.eau * k,
});

export function calculer(h = BASE) {
  if (h.partIllisibles > h.partAtypiques) {
    throw new Error('Un document illisible est atypique : partIllisibles ≤ partAtypiques.');
  }
  const docs = h.documentsParCandidature;
  // RG-03 : un document illisible n'est soumis à aucun appel, pas même au niveau 1.
  const lisibles = docs * (1 - h.partIllisibles);
  const appelsN1 = lisibles * (h.appelIdentiteDedie ? 2 : 1);
  // RG-04 : le niveau 2 ne voit que les documents non atypiques, illisibles compris.
  const appelsN2 = docs * (1 - h.partAtypiques);

  const sortieN1 = h.caracteresJustification / h.caracteresParJeton + h.jetonsEnveloppeN1;
  const sortieN2 = (3 * h.caracteresJustification) / h.caracteresParJeton + h.jetonsEnveloppeN2;
  const jetonsPages = (pages) => (pages * h.caracteresParPage) / h.caracteresParJeton;
  const pagesN1 = Math.min(h.pagesLuesN1 ?? h.pagesParDocument, h.pagesParDocument);
  // La consigne, et au niveau 2 le profil de référence, sont identiques pour tous
  // les documents d'une campagne : c'est la partie qu'un cache peut servir.
  const cache = h.cacheConsignes ? FACTEURS.cacheSurEntree : 1;
  const communN2 = h.jetonsConsigneN2 + h.caracteresProfilReference / h.caracteresParJeton;
  const entreeN1 = cache * h.jetonsConsigneN1 + jetonsPages(pagesN1);
  const entreeN2 = cache * communN2 + jetonsPages(h.pagesParDocument);
  // Un appel vaut ses jetons de sortie, plus ses jetons d'entrée pondérés.
  const k = h.compterEntree ? 1 : 0;
  const equivalentN1 = sortieN1 + k * FACTEURS.entreeSurSortie.small * entreeN1;
  const equivalentN2 = sortieN2 + k * FACTEURS.entreeSurSortie.large * entreeN2;

  const jetonSmall = fois(FACTEURS.jetonLarge, FACTEURS.ratioSmallSurLarge);
  const heures = h.minutesConsultation / 60;
  const kwhPoste = FACTEURS.postePuissanceKw * heures;
  const kwhReseau =
    (FACTEURS.reseauFixeKwhParGo * (docs * h.poidsDocumentMo + h.moConsultation)) / 1000;
  const elec = (kwh) => ({
    co2: kwh * FACTEURS.electriciteFrance.co2,
    sb: kwh * FACTEURS.electriciteFrance.sb,
    eau: null,
  });

  // Chaque ligne : tiers, étape du parcours, phase du cycle de vie.
  return [
    {
      tiers: 'Service tiers',
      etape: 'Analyse niveau 1',
      phase: 'Non séparable',
      ...fois(jetonSmall, appelsN1 * equivalentN1),
    },
    {
      tiers: 'Service tiers',
      etape: 'Analyse niveau 2',
      phase: 'Non séparable',
      ...fois(FACTEURS.jetonLarge, appelsN2 * equivalentN2),
    },
    {
      tiers: 'Centre de données',
      etape: 'Hébergement',
      phase: 'Fabrication',
      ...fois({ ...FACTEURS.serveurAn.fabrication, eau: null }, 1 / h.ufParAn),
    },
    {
      tiers: 'Centre de données',
      etape: 'Hébergement',
      phase: 'Usage',
      ...fois({ ...FACTEURS.serveurAn.usage, eau: null }, 1 / h.ufParAn),
    },
    {
      tiers: 'Terminal',
      etape: 'Consultation',
      phase: 'Fabrication',
      co2: FACTEURS.posteFabricationGParHeure * heures,
      sb: null,
      eau: null,
    },
    { tiers: 'Terminal', etape: 'Consultation', phase: 'Usage', ...elec(kwhPoste) },
    { tiers: 'Réseau', etape: 'Import et consultation', phase: 'Usage', ...elec(kwhReseau) },
  ];
}

// ---------------------------------------------------------------------------
// Restitution
// ---------------------------------------------------------------------------

const somme = (lignes, k) => lignes.reduce((s, l) => s + (l[k] ?? 0), 0);
const fmt = (v, d = 2) =>
  v === null
    ? 'n.d.'
    : v.toLocaleString('fr-FR', { maximumFractionDigits: d, minimumFractionDigits: d });
const pct = (v, t) => `${Math.round((100 * v) / t)} %`;

// Un groupe dont une ligne n'a pas de facteur est marqué incomplet pour cet
// indicateur : sa valeur est une borne basse, et l'affichage le dit.
function regrouper(lignes, cle) {
  const groupes = new Map();
  for (const l of lignes) {
    const g = groupes.get(l[cle]) ?? { nom: l[cle], co2: 0, sb: 0, eau: 0, trous: new Set() };
    for (const k of ['co2', 'sb', 'eau']) {
      if (l[k] === null || l[k] === undefined) g.trous.add(k);
      else g[k] += l[k];
    }
    groupes.set(l[cle], g);
  }
  return [...groupes.values()].sort((a, b) => b.co2 - a.co2);
}

function cellule(g, k, d, total) {
  if (!g.trous.has(k)) return `${fmt(g[k], d)} | ${pct(g[k], total)}`;
  return g[k] === 0 ? 'n.d. | —' : `≥ ${fmt(g[k], d)} | —`;
}

function tableau(lignes, cle, titre) {
  const t = { co2: somme(lignes, 'co2'), sb: somme(lignes, 'sb'), eau: somme(lignes, 'eau') };
  const rangs = regrouper(lignes, cle).map(
    (g) =>
      `| ${g.nom} | ${cellule(g, 'co2', 2, t.co2)} | ${cellule(g, 'sb', 3, t.sb)} | ${cellule(g, 'eau', 1, t.eau)} |`,
  );
  return [
    `**${titre}**`,
    '',
    `| ${cle} | g CO2e | part | mg Sb eq | part | mL d'eau | part |`,
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: |',
    ...rangs,
    `| **Total par UF** | **${fmt(t.co2)}** | | **≥ ${fmt(t.sb, 3)}** | | **≥ ${fmt(t.eau, 1)}** | |`,
    '',
    "_n.d. : aucun facteur sourcé. ≥ : borne basse, une partie du groupe n'a pas de facteur. Les parts se calculent sur ce qui est chiffré._",
    '',
  ].join('\n');
}

const SCENARIOS = [
  ['Base', {}],
  ["Méthode v0.1 : jetons d'entrée ignorés", { compterEntree: false }],
  ['Six pages par document', { pagesParDocument: 6 }],
  ['Tous les atypiques sont illisibles (3 %)', { partIllisibles: 0.03 }],
  ['Pilote : un seul établissement (412 UF par an)', { ufParAn: 412 }],
  ['Cinq documents par candidature', { documentsParCandidature: 5 }],
  ['Q-01 tranchée en appel dédié', { appelIdentiteDedie: true }],
  ['Documents de 0,1 Mo', { poidsDocumentMo: 0.1 }],
  ['Consultation de 6 minutes', { minutesConsultation: 6 }],
  ['Levier : justifications réduites à 300 caractères', { caracteresJustification: 300 }],
  ['Levier : niveau 1 sur la première page seulement', { pagesLuesN1: 1 }],
  ['Levier : consigne et profil de référence en cache', { cacheConsignes: true }],
  [
    'Les trois leviers ensemble',
    { caracteresJustification: 300, pagesLuesN1: 1, cacheConsignes: true },
  ],
];

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const base = calculer();
  console.log(tableau(base, 'tiers', 'Par tiers'));
  console.log(tableau(base, 'etape', 'Par étape du parcours'));
  console.log(tableau(base, 'phase', 'Par phase du cycle de vie'));
  const ref = somme(base, 'co2');
  console.log(
    '**Sensibilité (g CO2e par UF)**\n\n| Scénario | g CO2e | écart à la base |\n| --- | ---: | ---: |',
  );
  for (const [nom, delta] of SCENARIOS) {
    const v = somme(calculer({ ...BASE, ...delta }), 'co2');
    console.log(
      `| ${nom} | ${fmt(v)} | ${v >= ref ? '+' : ''}${Math.round((100 * (v - ref)) / ref)} % |`,
    );
  }
  console.log(
    `\n**Campagne de référence (412 UF)** : ${fmt((ref * 412) / 1000, 1)} kg CO2e, ${fmt((somme(base, 'eau') * 412) / 1000, 1)} L d'eau.`,
  );
}
