/**
 * Contenus des interactions. Les textes proviennent de nos deux articles
 * (reformulés ou cités). Les « voix » émotionnelles sont une mise en forme
 * graphique, inspirée de la personnification des émotions : elles illustrent,
 * elles ne mesurent rien.
 */

/* ------------------------------------------------------------------ */
/*  Les voix intérieures                                               */
/* ------------------------------------------------------------------ */

export type VoiceId = 'vigilance' | 'inquietude' | 'irritation' | 'peine' | 'gene' | 'compassion';

export interface Voice {
  id: VoiceId;
  name: string;
  color: string;
  line: string; // ce que dit la voix
  note: number; // note de piano (MIDI), sur une gamme pentatonique pour que tout s'accorde
}

export const VOICES: Record<VoiceId, Voice> = {
  vigilance: { id: 'vigilance', note: 74, name: 'Vigilance', color: '#f2a541', line: 'Quelque chose se passe.' },
  inquietude: { id: 'inquietude', note: 71, name: 'Inquiétude', color: '#e5482f', line: 'Et si c’était grave ?' },
  irritation: { id: 'irritation', note: 69, name: 'Irritation', color: '#c8243a', line: 'C’est trop. Trop fort.' },
  peine: { id: 'peine', note: 62, name: 'Peine', color: '#5b7fd6', line: 'Quelqu’un a mal.' },
  gene: { id: 'gene', note: 64, name: 'Gêne', color: '#b56a8f', line: 'Qu’est-ce qu’ils pensent ?' },
  compassion: { id: 'compassion', note: 66, name: 'Compassion', color: '#e9a27c', line: 'Je voudrais aider.' },
};

/* ------------------------------------------------------------------ */
/*  Séquence 2 — le laboratoire des stimuli                            */
/* ------------------------------------------------------------------ */

export interface ThoughtNode {
  id: string;
  parent?: string;
  text: string;
  kind: 'stimulus' | 'sensation' | 'pensee' | 'question' | 'reste';
  voice?: VoiceId;
}

export interface Stimulus {
  id: string;
  label: string;
  glyph: 'sound' | 'light' | 'word' | 'eye' | 'silence' | 'image';
  sound?: 'siren' | 'murmur';
  intro: string;
  voices: Partial<Record<VoiceId, number>>; // 0 → 1, purement illustratif
  nodes: ThoughtNode[];
  closing: string;
  source: string; // provenance dans nos articles
}

export const STIMULI: Stimulus[] = [
  {
    id: 'bruit',
    label: 'Un bruit',
    glyph: 'sound',
    sound: 'siren',
    intro: 'Une sirène de pompiers retentit sous la fenêtre, en plein cours.',
    voices: { vigilance: 0.9, inquietude: 0.85, irritation: 0.7, peine: 0.45, compassion: 0.5 },
    nodes: [
      { id: 's', text: 'Une sirène', kind: 'stimulus' },
      { id: 'a1', parent: 's', text: 'gênant', kind: 'sensation', voice: 'irritation' },
      { id: 'a2', parent: 's', text: 'strident', kind: 'sensation', voice: 'irritation' },
      { id: 'a3', parent: 's', text: 'insoutenable', kind: 'sensation', voice: 'irritation' },
      { id: 'p', parent: 'a2', text: 'Si les secours passent, c’est qu’il se passe quelque chose de grave.', kind: 'pensee', voice: 'vigilance' },
      { id: 'q1', parent: 'p', text: 'Un accident de la route ?', kind: 'question', voice: 'inquietude' },
      { id: 'q2', parent: 'p', text: 'Un incendie ?', kind: 'question', voice: 'inquietude' },
      { id: 'q3', parent: 'p', text: 'Quelqu’un est blessé ?', kind: 'question', voice: 'peine' },
      { id: 'q4', parent: 'p', text: 'Quelqu’un attend de l’aide ?', kind: 'question', voice: 'compassion' },
      { id: 'q5', parent: 'p', text: 'Quelqu’un est peut-être en train de mourir ?', kind: 'question', voice: 'peine' },
      { id: 'r', parent: 'q3', text: 'Et l’esprit, lui, ne s’arrête plus.', kind: 'reste' },
    ],
    closing: 'Le bruit n’est plus seulement un bruit : c’est une information qu’elle ressent.',
    source: 'Article 1 — la sirène pendant un cours',
  },
  {
    id: 'remarque',
    label: 'Une remarque',
    glyph: 'word',
    intro: '« T’inquiètes, c’était juste une blague. »',
    voices: { gene: 0.9, peine: 0.7, vigilance: 0.6, irritation: 0.3 },
    nodes: [
      { id: 's', text: '« C’était juste une blague »', kind: 'stimulus' },
      { id: 'a1', parent: 's', text: 'le ton de la voix', kind: 'sensation', voice: 'vigilance' },
      { id: 'a2', parent: 's', text: 'le regard', kind: 'sensation', voice: 'gene' },
      { id: 'a3', parent: 's', text: 'le silence qui a suivi', kind: 'sensation', voice: 'gene' },
      { id: 'p', parent: 'a1', text: 'Tout est analysé, repassé dans la tête.', kind: 'pensee', voice: 'gene' },
      { id: 'q1', parent: 'p', text: 'Pourquoi ce ton-là ?', kind: 'question', voice: 'vigilance' },
      { id: 'q2', parent: 'p', text: 'Les autres ont ri. Pas moi.', kind: 'question', voice: 'gene' },
      { id: 'q3', parent: 'p', text: 'Est-ce que je l’ai mal pris ?', kind: 'question', voice: 'peine' },
      { id: 'r', parent: 'q3', text: 'Ressenti encore, et encore.', kind: 'reste' },
    ],
    closing:
      'Une phrase que certains oublieront quelques secondes après l’avoir prononcée. Pour d’autres, elle peut résonner pendant des heures.',
    source: 'Article 1 — ouverture',
  },
  {
    id: 'lumiere',
    label: 'Une lumière',
    glyph: 'light',
    intro: 'Une lumière trop vive, dans une pièce déjà bruyante.',
    voices: { irritation: 0.85, vigilance: 0.55, gene: 0.3 },
    nodes: [
      { id: 's', text: 'Une lumière trop vive', kind: 'stimulus' },
      { id: 'a1', parent: 's', text: 'éblouissante', kind: 'sensation', voice: 'irritation' },
      { id: 'a2', parent: 's', text: 'impossible à ignorer', kind: 'sensation', voice: 'vigilance' },
      { id: 'p', parent: 'a2', text: 'Tout le reste devient plus difficile à supporter : les bruits, les odeurs.', kind: 'pensee', voice: 'irritation' },
      { id: 'q1', parent: 'p', text: 'Comment se concentrer ?', kind: 'question', voice: 'irritation' },
      { id: 'q2', parent: 'p', text: 'Pourquoi suis-je le·la seul·e à être gêné·e ?', kind: 'question', voice: 'gene' },
      { id: 'r', parent: 'q1', text: 'Le besoin d’un endroit calme.', kind: 'reste' },
    ],
    closing:
      'L’hypersensibilité peut être sensorielle. Et ces personnes se sentent souvent mieux dans un environnement calme et rassurant.',
    source: 'Article 1 — dimension sensorielle',
  },
  {
    id: 'regard',
    label: 'Un regard',
    glyph: 'eye',
    intro: 'En entrant dans une pièce, un regard échangé. Une tension.',
    voices: { vigilance: 0.85, gene: 0.7, peine: 0.4, compassion: 0.45 },
    nodes: [
      { id: 's', text: 'Un regard', kind: 'stimulus' },
      { id: 'a1', parent: 's', text: 'une tension dans la pièce', kind: 'sensation', voice: 'vigilance' },
      { id: 'a2', parent: 's', text: 'un sous-entendu', kind: 'sensation', voice: 'gene' },
      { id: 'p', parent: 'a1', text: 'Tout observer, tout analyser.', kind: 'pensee', voice: 'vigilance' },
      { id: 'q1', parent: 'p', text: 'Que s’est-il passé avant que j’arrive ?', kind: 'question', voice: 'vigilance' },
      { id: 'q2', parent: 'p', text: 'Est-ce que quelqu’un ne va pas bien ?', kind: 'question', voice: 'compassion' },
      { id: 'q3', parent: 'p', text: 'Est-ce que c’est à cause de moi ?', kind: 'question', voice: 'gene' },
      { id: 'r', parent: 'q2', text: 'Des détails que d’autres ne remarquent pas.', kind: 'reste' },
    ],
    closing:
      'Voir les détails et les sous-entendus que d’autres ne remarquent pas : une manière de percevoir, qui peut épuiser autant qu’éclairer.',
    source: 'Article 1 — dimensions émotionnelle et cognitive',
  },
  {
    id: 'silence',
    label: 'Un silence',
    glyph: 'silence',
    intro: 'On attend une réponse. Elle ne vient pas.',
    voices: { gene: 0.75, inquietude: 0.6, peine: 0.5 },
    nodes: [
      { id: 's', text: 'Un silence', kind: 'stimulus' },
      { id: 'a1', parent: 's', text: 'trop long', kind: 'sensation', voice: 'inquietude' },
      { id: 'a2', parent: 's', text: 'pesant', kind: 'sensation', voice: 'gene' },
      { id: 'p', parent: 'a2', text: 'Ce silence veut-il dire quelque chose ?', kind: 'pensee', voice: 'inquietude' },
      { id: 'q1', parent: 'p', text: 'Ai-je dit ce qu’il ne fallait pas ?', kind: 'question', voice: 'gene' },
      { id: 'q2', parent: 'p', text: 'Est-il·elle blessé·e ?', kind: 'question', voice: 'peine' },
      { id: 'r', parent: 'q1', text: 'Le silence aussi se repasse dans la tête.', kind: 'reste' },
    ],
    closing: 'Le ton, le regard, le silence : pour certaines personnes, rien n’est tout à fait anodin.',
    source: 'Article 1 — ouverture',
  },
  {
    id: 'image',
    label: 'Une image',
    glyph: 'image',
    intro: 'Dans un groupe d’amis, quelqu’un montre une vidéo violente sur son téléphone. Tout le monde rit.',
    voices: { peine: 0.9, compassion: 0.75, gene: 0.7, inquietude: 0.55 },
    nodes: [
      { id: 's', text: 'Une vidéo violente', kind: 'stimulus' },
      { id: 'a1', parent: 's', text: 'l’image reste', kind: 'sensation', voice: 'peine' },
      { id: 'a2', parent: 's', text: 'les rires autour', kind: 'sensation', voice: 'gene' },
      { id: 'p', parent: 'a2', text: 'Demander d’arrêter ? Ce serait « gâcher l’ambiance ».', kind: 'pensee', voice: 'gene' },
      { id: 'q1', parent: 'p', text: 'Qui est cette personne ?', kind: 'question', voice: 'compassion' },
      { id: 'q2', parent: 'p', text: 'Pourquoi personne ne réagit ?', kind: 'question', voice: 'inquietude' },
      { id: 'q3', parent: 'p', text: 'Se taire.', kind: 'question', voice: 'peine' },
      { id: 'r', parent: 'q3', text: 'L’image revient, longtemps après.', kind: 'reste' },
    ],
    closing:
      'Elle souffre de la violence qu’elle voit, mais aussi de ne pas pouvoir exprimer ce qu’elle ressent.',
    source: 'Article 1 — le regard des autres',
  },
];

/* ------------------------------------------------------------------ */
/*  Séquence 3 — la carte des manifestations                           */
/* ------------------------------------------------------------------ */

export interface Facet {
  id: string;
  title: string;
  short: string;
  body: string;
  example: string;
  from: string;
}

export const FACETS: Facet[] = [
  {
    id: 'sens',
    title: 'Sensibilité sensorielle',
    short: 'Les sens',
    body: 'Les stimuli extérieurs prennent plus de place : la lumière trop vive, les bruits, les odeurs, les sons irritants.',
    example: 'La sirène sous la fenêtre, à peine perçue par les autres, devient gênante, stridente, jusqu’à en être insoutenable.',
    from: 'Article 1',
  },
  {
    id: 'emotion',
    title: 'Réactivité émotionnelle',
    short: 'Les émotions',
    body: 'Une remarque, un regard, une tension dans une pièce suffisent à déclencher une réaction intense.',
    example: '« T’inquiètes, c’était juste une blague » : une phrase qui peut résonner pendant des heures.',
    from: 'Article 1',
  },
  {
    id: 'traitement',
    title: 'Traitement de l’information',
    short: 'L’analyse',
    body: 'Les chercheurs parlent de sensibilité au traitement sensoriel (SPS) : un traitement plus approfondi des informations venues de l’environnement.',
    example: 'Le ton de la voix, le regard, le silence qui a suivi : tout est analysé, repassé dans la tête.',
    from: 'Articles 1 et 2 — Acevedo et al., 2018',
  },
  {
    id: 'details',
    title: 'Attention aux détails',
    short: 'Les détails',
    body: 'Tout observer, voir les détails et les sous-entendus que d’autres ne remarquent pas.',
    example: 'Si certains détails peuvent paraître insignifiants, c’est pourtant à partir d’eux que commence l’empathie.',
    from: 'Articles 1 et 2',
  },
  {
    id: 'autrui',
    title: 'Souffrance d’autrui',
    short: 'Les autres',
    body: 'Ressentir la peine d’autrui comme si elle était la sienne, parfois sans même connaître la personne. Et avoir du mal à prendre de la distance.',
    example: 'Une vidéo violente ne reste pas une simple image : elle peut continuer à bouleverser longtemps après l’avoir regardée.',
    from: 'Article 1',
  },
];

/* ------------------------------------------------------------------ */
/*  Séquence 4 — les injonctions                                       */
/* ------------------------------------------------------------------ */

export interface Injunction {
  text: string;
  teaches: string;
}

export const INJUNCTIONS: Injunction[] = [
  { text: 'Ne pleure pas.', teaches: 'à cacher sa tristesse' },
  { text: 'Sois fort(e).', teaches: 'à ne pas montrer sa peur' },
  { text: 'Ce n’est rien.', teaches: 'à minimiser ce qui nous fait mal' },
  { text: 'Prends sur toi.', teaches: 'à garder pour soi ce qui déborde' },
  { text: 'Passe à autre chose.', teaches: 'à faire comme si de rien n’était, et passer outre' },
  { text: 'Ça va.', teaches: 'à continuer, même quand quelque chose en nous voulait s’arrêter' },
  { text: 'Il faut pas pleurer pour ça.', teaches: 'à juger ses propres larmes' },
];

/* ------------------------------------------------------------------ */
/*  Séquence 5 — le fil                                                */
/* ------------------------------------------------------------------ */

export type FeedKind = 'souffrance' | 'divertissement' | 'pratique';

export interface FeedItem {
  id: string;
  kind: FeedKind;
  account: string;
  title: string;
  caption: string;
  palette: [string, string];
  motif: 'smoke' | 'rain' | 'crowd' | 'food' | 'cat' | 'sparkle' | 'shards' | 'tile';
}

export const FEED: FeedItem[] = [
  { id: 'f1', kind: 'souffrance', account: 'actu_direct', title: 'Guerre : une ville sous les bombardements', caption: 'Des familles fuient dans la nuit.', palette: ['#2b2622', '#6d5443'], motif: 'smoke' },
  { id: 'f2', kind: 'pratique', account: 'cuisine.minute', title: 'Tarte aux pommes en 30 secondes', caption: 'La recette qui fait le buzz.', palette: ['#f0c27a', '#c9763b'], motif: 'food' },
  { id: 'f3', kind: 'souffrance', account: 'temoins', title: 'Une femme pleure devant sa maison détruite', caption: '« On n’a plus rien. »', palette: ['#3a4048', '#7b8691'], motif: 'rain' },
  { id: 'f4', kind: 'divertissement', account: 'lol.quotidien', title: 'Ce chat refuse catégoriquement le lundi', caption: '2,3 M de vues.', palette: ['#ffd96a', '#ff9e5e'], motif: 'cat' },
  { id: 'f5', kind: 'souffrance', account: 'info_continue', title: 'Agression filmée dans le métro', caption: 'La vidéo circule depuis ce matin.', palette: ['#1f2a33', '#4b5d6b'], motif: 'shards' },
  { id: 'f6', kind: 'pratique', account: 'maison.zen', title: '5 astuces pour ranger son placard', caption: 'La n°3 va vous surprendre.', palette: ['#cfe3dc', '#86b3a6'], motif: 'tile' },
  { id: 'f7', kind: 'souffrance', account: 'actu_direct', title: 'Attentat : le bilan s’alourdit', caption: 'Mise à jour il y a 3 min.', palette: ['#2d1f22', '#7a3b3f'], motif: 'crowd' },
  { id: 'f8', kind: 'divertissement', account: 'sketchs.fr', title: 'Quand le prof annonce « petite interro surprise »', caption: 'Tag quelqu’un qui fait ça 😂', palette: ['#b9d7ff', '#6d9fe8'], motif: 'sparkle' },
  { id: 'f9', kind: 'souffrance', account: 'temoins', title: 'Harcelée au lycée : « c’était pour rire », répondent-ils', caption: 'Son témoignage.', palette: ['#2f2a3a', '#6a5f80'], motif: 'rain' },
  { id: 'f10', kind: 'pratique', account: 'beaute.tuto', title: 'Le trait d’eye-liner parfait', caption: 'En 3 étapes.', palette: ['#f6d0d6', '#d98a9a'], motif: 'sparkle' },
  { id: 'f11', kind: 'souffrance', account: 'monde.live', title: 'Une personne secourue après des heures sous les décombres', caption: 'Images impressionnantes.', palette: ['#3b3329', '#8a7356'], motif: 'smoke' },
  { id: 'f12', kind: 'divertissement', account: 'lol.quotidien', title: 'Le chien qui a appris à ouvrir le frigo', caption: 'Il recommence chaque nuit.', palette: ['#ffe7a8', '#f3b24f'], motif: 'cat' },
];

/* ------------------------------------------------------------------ */
/*  Séquence 6 — les cartes                                            */
/* ------------------------------------------------------------------ */

export interface FlipCardData {
  id: string;
  verb: string;
  teaser: string;
  back: string;
  nuance?: string;
  source?: string; // id de source
  sourceLabel?: string;
}

export const CARDS: FlipCardData[] = [
  {
    id: 'remarquer',
    verb: 'Remarquer',
    teaser: 'Percevoir ce qui échappe aux autres.',
    back:
      'Les chercheurs parlent de sensibilité au traitement sensoriel (SPS) : une sensibilité accrue au traitement des informations qui viennent de l’environnement. Si certains détails peuvent paraître insignifiants, c’est pourtant à partir d’eux que commence l’empathie.',
    source: 'acevedo-2018',
    sourceLabel: 'Acevedo et al., 2018',
  },
  {
    id: 'ressentir',
    verb: 'Ressentir',
    teaser: 'Laisser l’émotion de l’autre arriver jusqu’à soi.',
    back:
      'Dans une étude en neuro-imagerie, les personnes présentant une sensibilité élevée montraient une activité plus importante dans des régions du cerveau impliquées dans l’attention, la conscience et le traitement des émotions — notamment face aux émotions de leurs proches.',
    nuance: 'Une étude sur 18 personnes : un indice, pas une preuve définitive.',
    source: 'acevedo-2014',
    sourceLabel: 'Acevedo et al., 2014',
  },
  {
    id: 'comprendre',
    verb: 'Comprendre',
    teaser: 'Reconnaître ce que l’autre traverse.',
    back:
      'L’empathie ne consiste pas seulement à comprendre que quelqu’un souffre. Elle implique d’être attentif à son état et de reconnaître son émotion. La revue de Bianca Acevedo et de ses collègues décrit des liens entre cette sensibilité, l’attention, la conscience des émotions et certains processus liés à l’empathie.',
    nuance: 'Cela ne signifie pas qu’une personne hypersensible est forcément plus empathique.',
    source: 'acevedo-2018',
    sourceLabel: 'Acevedo et al., 2018',
  },
  {
    id: 'agir',
    verb: 'Agir',
    teaser: 'Se laisser suffisamment toucher pour vouloir aider.',
    back:
      'Les chercheurs parlent de comportements prosociaux : des comportements destinés à aider ou à favoriser le bien-être d’autrui. Chez des enfants de 3 à 6 ans (120 puis 151 participants), les plus sensibles étaient davantage influencés par leur environnement dans le développement de ces comportements.',
    nuance:
      'Y compris par un environnement défavorable : la sensibilité est une réceptivité, pas une garantie de bonté.',
    source: 'li-2023',
    sourceLabel: 'Li et al., 2023',
  },
];

/* ------------------------------------------------------------------ */
/*  Séquence 7 — la juste distance                                      */
/* ------------------------------------------------------------------ */

export interface DistanceZone {
  id: string;
  min: number;
  max: number;
  label: string;
  text: string;
  from: string;
}

export const DISTANCE_ZONES: DistanceZone[] = [
  {
    id: 'submerge',
    min: 0,
    max: 30,
    label: 'Submergé·e',
    text:
      'Ne pas détourner le regard, s’informer encore… jusqu’à l’épuisement : fatigue, irritabilité, troubles du sommeil, sentiment d’impuissance.',
    from: 'Article 1',
  },
  {
    id: 'touche',
    min: 31,
    max: 69,
    label: 'Touché·e, et debout',
    text:
      'On peut être touché et continuer à avancer, avoir peur et agir malgré cette peur, pleurer et rester solide. Se protéger, c’est aussi pouvoir se reposer, dans un environnement plus calme.',
    from: 'Articles 1 et 2',
  },
  {
    id: 'indifferent',
    min: 70,
    max: 100,
    label: 'Indifférent·e',
    text:
      'Voir la souffrance sans vraiment la regarder. L’entendre sans vraiment l’écouter. Faire comme si de rien n’était, et passer outre.',
    from: 'Articles 1 et 2',
  },
];
