/**
 * Bibliographie du webdocumentaire.
 *
 * Chaque référence a été vérifiée (PubMed, Crossref, OpenEdition, Radio France,
 * notices Open Library, pages éditeurs). `origin` distingue :
 *  - "articles" : référence présente dans les deux articles ou dans la
 *    bibliographie de l'équipe ;
 *  - "ajout"    : complément documentaire ajouté pour le webdocumentaire.
 */

export type SourceCategory =
  | 'etude'
  | 'ouvrage'
  | 'oeuvre'
  | 'podcast'
  | 'complement';

export interface Source {
  id: string;
  category: SourceCategory;
  origin: 'articles' | 'ajout';
  authors: string;
  year: string;
  title: string;
  container?: string; // revue, éditeur, émission…
  details?: string;
  url: string;
  linkLabel?: string;
  extraLinks?: { label: string; url: string }[];
  note?: string; // ce que la source soutient dans le récit
  chapters: string[]; // ancres des séquences où la source est mobilisée
}

export const CATEGORY_LABELS: Record<SourceCategory, string> = {
  etude: 'Études scientifiques',
  ouvrage: 'Ouvrages',
  oeuvre: 'Œuvres & spectacle',
  podcast: 'Émissions & podcasts',
  complement: 'Compléments documentaires',
};

export const sources: Source[] = [
  /* ---------------- Ouvrages ---------------- */
  {
    id: 'assenheim-2020',
    category: 'ouvrage',
    origin: 'articles',
    authors: 'Cathy Assenheim',
    year: '2020',
    title: 'Mon cerveau est hyper. Haut potentiel et hypersensibilité',
    container: 'De Boeck Supérieur',
    details: 'ISBN 978-2-8073-3030-6',
    url: 'https://www.deboecksuperieur.com/livre/9782807330306-mon-cerveau-est-hyper-haut-potentiel-et-hypersensibilite',
    linkLabel: 'Page de l’éditeur',
    note: 'Ouvrage de la neuropsychologue auquel renvoie la définition « Assenheim, 2020 » citée dans notre premier article.',
    chapters: ['definir'],
  },
  {
    id: 'gazale-2017',
    category: 'ouvrage',
    origin: 'articles',
    authors: 'Olivia Gazalé',
    year: '2017',
    title: 'Le Mythe de la virilité. Un piège pour les deux sexes',
    container: 'Robert Laffont',
    details: 'ISBN 978-2-221-14501-2',
    url: 'https://openlibrary.org/works/OL32719154W',
    linkLabel: 'Notice bibliographique (Open Library)',
    note: 'La virilité comme idéal contraignant, qui impose aux hommes de « faire leurs preuves ».',
    chapters: ['endurcir'],
  },
  {
    id: 'dejours-1998',
    category: 'ouvrage',
    origin: 'articles',
    authors: 'Christophe Dejours',
    year: '1998',
    title: 'Souffrance en France. La banalisation de l’injustice sociale',
    container: 'Éditions du Seuil, coll. « L’Histoire immédiate »',
    details: 'ISBN 2-02-032346-X',
    url: 'https://openlibrary.org/works/OL2139241W',
    linkLabel: 'Notice bibliographique (Open Library)',
    extraLinks: [
      {
        label: 'Compte rendu — L. Moreau de Bellaing, L’Homme & la Société (Cairn)',
        url: 'https://doi.org/10.3917/lhs.191.0177f',
      },
      {
        label: 'Débat autour du livre — Sociologie du travail (OpenEdition)',
        url: 'https://journals.openedition.org/sdt/36832',
      },
    ],
    note: 'Les mécanismes sociaux qui conduisent à une tolérance croissante face à la souffrance et à l’injustice.',
    chapters: ['endurcir', 'submerger'],
  },

  /* ---------------- Études scientifiques ---------------- */
  {
    id: 'acevedo-2014',
    category: 'etude',
    origin: 'articles',
    authors: 'Bianca P. Acevedo, Elaine N. Aron, Arthur Aron, Matthew-Donald Sangster, Nancy Collins, Lucy L. Brown',
    year: '2014',
    title: 'The highly sensitive brain: an fMRI study of sensory processing sensitivity and response to others’ emotions',
    container: 'Brain and Behavior',
    details: 'vol. 4, n° 4, p. 580-594 — DOI 10.1002/brb3.242',
    url: 'https://pubmed.ncbi.nlm.nih.gov/25161824/',
    linkLabel: 'Notice PubMed',
    extraLinks: [{ label: 'Texte intégral (PMC, libre accès)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4086365/' }],
    note: 'Étude en neuro-imagerie (18 participants) : chez les personnes au score de sensibilité élevé, activation plus forte de régions liées à l’attention, la conscience et l’empathie, notamment face aux émotions de leur partenaire.',
    chapters: ['definir', 'force'],
  },
  {
    id: 'acevedo-2018',
    category: 'etude',
    origin: 'articles',
    authors: 'Bianca Acevedo, Elaine Aron, Sarah Pospos, Dana Jessen',
    year: '2018',
    title: 'The functional highly sensitive brain: a review of the brain circuits underlying sensory processing sensitivity and seemingly related disorders',
    container: 'Philosophical Transactions of the Royal Society B',
    details: 'vol. 373, n° 1744 — DOI 10.1098/rstb.2017.0161',
    url: 'https://pubmed.ncbi.nlm.nih.gov/29483346/',
    linkLabel: 'Notice PubMed',
    extraLinks: [{ label: 'Texte intégral (PMC, libre accès)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5832686/' }],
    note: 'Revue de littérature : la SPS y est décrite comme un trait stable associé à l’empathie, la conscience, la réactivité et la profondeur de traitement des stimuli.',
    chapters: ['definir', 'force'],
  },
  {
    id: 'li-2023',
    category: 'etude',
    origin: 'articles',
    authors: 'Xile Li, Zhi Li, Jialing Jiang, Ni Yan',
    year: '2023',
    title: 'Children’s sensory processing sensitivity and prosocial behaviors: Testing the differential susceptibility theory',
    container: 'Journal of Experimental Psychology: General',
    details: 'vol. 152, n° 5, p. 1334-1350 — DOI 10.1037/xge0001314',
    url: 'https://pubmed.ncbi.nlm.nih.gov/36442035/',
    linkLabel: 'Notice PubMed',
    note: 'Deux études (120 et 151 enfants de 3 à 6 ans) : les enfants très sensibles sont davantage influencés par leur environnement dans le développement de leurs comportements prosociaux — y compris par un environnement négatif.',
    chapters: ['force'],
  },
  {
    id: 'guo-2013',
    category: 'etude',
    origin: 'articles',
    authors: 'Xiuyan Guo, Li Zheng, Hongyi Wang, L. Zhu, J. Li, Q. Wang, Z. Dienes, Z. Yang',
    year: '2013',
    title: 'Exposure to violence reduces empathetic responses to other’s pain',
    container: 'Brain and Cognition',
    details: 'vol. 82, n° 2, p. 187-191 — DOI 10.1016/j.bandc.2013.04.005',
    url: 'https://pubmed.ncbi.nlm.nih.gov/23673251/',
    linkLabel: 'Notice PubMed',
    note: 'Étude en IRM fonctionnelle : une courte exposition à des contenus violents a réduit l’évaluation de la douleur d’autrui et l’activation de régions associées à l’empathie pour la douleur. Référence citée « Xiyuan Gao, 2013 » dans la première version de notre article.',
    chapters: ['ordinaire'],
  },
  {
    id: 'mrug-2015',
    category: 'etude',
    origin: 'articles',
    authors: 'Sylvie Mrug, Anjana Madan, Edwin W. Cook III, Rex A. Wright',
    year: '2015',
    title: 'Emotional and physiological desensitization to real-life and movie violence',
    container: 'Journal of Youth and Adolescence',
    details: 'vol. 44, n° 5, p. 1092-1108 — DOI 10.1007/s10964-014-0202-z',
    url: 'https://pubmed.ncbi.nlm.nih.gov/25326900/',
    linkLabel: 'Notice PubMed',
    extraLinks: [{ label: 'Texte intégral (PMC, libre accès)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4393354/' }],
    note: 'Une nuance : chez 209 étudiants, l’empathie augmente entre une exposition faible et moyenne à la violence réelle, puis diminue aux niveaux élevés. La violence télévisée est globalement peu liée au fonctionnement émotionnel.',
    chapters: ['ordinaire'],
  },

  /* ---------------- Œuvres & spectacle ---------------- */
  {
    id: 'beres-tendresse',
    category: 'oeuvre',
    origin: 'articles',
    authors: 'Julie Berès (mise en scène), texte de Julie Berès, Kevin Keiss et Lisa Guez, avec la collaboration d’Alice Zeniter',
    year: '2021',
    title: 'La Tendresse',
    container: 'Compagnie Les Cambrioleurs',
    details: 'Spectacle consacré aux masculinités contemporaines, second volet d’un diptyque ouvert avec Désobéir.',
    url: 'https://www.artcena.fr/magazine/critiques/la-tendresse-de-julie-beres',
    linkLabel: 'Critique du spectacle (ARTCENA)',
    note: 'La difficulté de jeunes hommes à reconnaître leurs faiblesses, leurs échecs ou leurs difficultés face à l’injonction d’être fort.',
    chapters: ['endurcir'],
  },
  {
    id: 'munch-cri',
    category: 'oeuvre',
    origin: 'ajout',
    authors: 'Edvard Munch',
    year: '1893',
    title: 'Le Cri (Skrik)',
    container: 'Nasjonalmuseet, Oslo',
    details: 'Huile, tempera et pastel sur carton, 91 × 73 cm.',
    url: 'https://commons.wikimedia.org/wiki/File:Edvard_Munch,_1893,_The_Scream,_oil,_tempera_and_pastel_on_cardboard,_91_x_73_cm,_National_Gallery_of_Norway.jpg',
    linkLabel: 'Reproduction (Wikimedia Commons, domaine public)',
    note: 'Œuvre évoquée dans « Trop intense » : la saturation, le sentiment d’être submergé.',
    chapters: ['trop'],
  },

  /* ---------------- Podcasts ---------------- */
  {
    id: 'pod-gbvf',
    category: 'podcast',
    origin: 'ajout',
    authors: 'Ali Rebeihi, avec Maurice Barthélemy, Charlotte Wils, Fabrice Midal, Aurélia Schneider…',
    year: '2021',
    title: 'L’hypersensibilité',
    container: 'Grand bien vous fasse !, France Inter',
    details: '19 janvier 2021 — 51 min',
    url: 'https://www.radiofrance.fr/franceinter/podcasts/grand-bien-vous-fasse/l-hypersensibilite-2833944',
    linkLabel: 'Page de l’épisode',
    chapters: ['trop'],
  },
  {
    id: 'pod-qdj',
    category: 'podcast',
    origin: 'ajout',
    authors: 'Guillaume Erner, avec Antoine Pelissolo',
    year: '2021',
    title: 'L’hypersensibilité, une notion en vogue ?',
    container: 'La Question du jour, France Culture',
    details: '27 octobre 2021 — 9 min',
    url: 'https://www.radiofrance.fr/franceculture/podcasts/la-question-du-jour/l-hypersensibilite-une-notion-en-vogue-9215369',
    linkLabel: 'Page de l’épisode',
    chapters: ['definir'],
  },
  {
    id: 'pod-chemins-virilite',
    category: 'podcast',
    origin: 'ajout',
    authors: 'Adèle Van Reeth, avec Olivia Gazalé',
    year: '2017',
    title: 'Le mythe de la virilité',
    container: 'Les Chemins de la philosophie, France Culture',
    details: '13 octobre 2017 — 58 min',
    url: 'https://www.radiofrance.fr/franceculture/podcasts/les-chemins-de-la-philosophie/le-mythe-de-la-virilite-4005860',
    linkLabel: 'Page de l’épisode',
    chapters: ['endurcir'],
  },
  {
    id: 'pod-journal-idees',
    category: 'podcast',
    origin: 'articles',
    authors: 'Jacques Munier',
    year: '2017',
    title: 'Le mythe de la virilité',
    container: 'Le Journal des idées, France Culture',
    details: '22 novembre 2017 — 5 min',
    url: 'https://www.radiofrance.fr/franceculture/podcasts/le-journal-des-idees/le-mythe-de-la-virilite-8543260',
    linkLabel: 'Page de l’épisode',
    note: 'Chronique consacrée aux travaux d’Olivia Gazalé, citée dans notre deuxième article.',
    chapters: ['endurcir'],
  },
  {
    id: 'pod-doomscrolling',
    category: 'podcast',
    origin: 'ajout',
    authors: 'Séverine Erhel',
    year: '2025',
    title: '« Doomscrolling », quand vous êtes piégé dans un fil d’informations anxiogènes',
    container: 'Votre cerveau — série « L’impact des écrans » (4/6), France Culture',
    details: '25 février 2025 — 9 min',
    url: 'https://www.radiofrance.fr/franceculture/podcasts/votre-cerveau/doomscrolling-quand-vous-etes-piege-dans-un-fil-d-informations-anxiogenes-7506965',
    linkLabel: 'Page de l’épisode',
    chapters: ['ordinaire'],
  },
  {
    id: 'pod-naccache',
    category: 'podcast',
    origin: 'ajout',
    authors: 'Lionel Naccache',
    year: '2023',
    title: 'Entre empathie miroir et empathie décentrée, un fragile équilibre',
    container: 'Le Biais de Lionel Naccache, France Culture',
    details: '17 novembre 2023 — 4 min',
    url: 'https://www.radiofrance.fr/franceculture/podcasts/le-biais-de-lionel-naccache/entre-empathie-miroir-et-empathie-decentree-un-fragile-equilibre-6020309',
    linkLabel: 'Page de l’épisode',
    chapters: ['force'],
  },
  {
    id: 'pod-dejours',
    category: 'podcast',
    origin: 'ajout',
    authors: 'Raphaël Enthoven, avec Christophe Dejours',
    year: '2008',
    title: 'Que gagne-t-on à travailler ? (4/5) : la souffrance au travail',
    container: 'Les Chemins de la philosophie, France Culture',
    details: '10 avril 2008 — 30 min',
    url: 'https://www.radiofrance.fr/franceculture/podcasts/les-chemins-de-la-philosophie/que-gagne-t-on-a-travailler-4-5-la-souffrance-au-travail-9235261',
    linkLabel: 'Page de l’épisode',
    chapters: ['submerger'],
  },

  /* ---------------- Compléments ---------------- */
  {
    id: 'courbet-2014',
    category: 'complement',
    origin: 'articles',
    authors: 'Didier Courbet, Marie-Pierre Fourquet-Courbet',
    year: '2014',
    title: 'L’influence des images violentes sur les comportements et sur le sentiment d’insécurité chez les enfants et les adultes',
    container: 'Rapport pour l’audition à l’Assemblée nationale — archive ouverte @rchiveSIC (HAL)',
    url: 'https://archivesic.ccsd.cnrs.fr/sic_00461551',
    linkLabel: 'Notice et document (HAL)',
    note: 'Synthèse francophone des recherches sur les effets des images violentes : comportements, sentiment d’insécurité et peur, diminution de l’empathie envers les victimes.',
    chapters: ['ordinaire'],
  },
];

export const sourceById = (id: string) => sources.find((s) => s.id === id);
