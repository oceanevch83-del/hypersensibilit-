/**
 * Épisodes de podcasts intégrés au récit.
 *
 * Les fichiers audio sont les fichiers officiels diffusés par Radio France
 * dans ses flux de podcasts publics (media.radiofrance-podcast.net). Le lecteur
 * renvoie toujours vers la page officielle de l'épisode ; si le fichier ne se
 * charge pas, il bascule sur un lien d'écoute vers radiofrance.fr.
 */

export interface Podcast {
  id: string; // correspond à l'id dans sources.ts
  title: string;
  show: string;
  media: string;
  host: string;
  guests?: string;
  date: string;
  duration: string;
  pitch: string; // courte présentation
  why: string; // intérêt pour notre sujet
  audio: string;
  page: string;
}

export const podcasts: Record<string, Podcast> = {
  gbvf: {
    id: 'pod-gbvf',
    title: 'L’hypersensibilité',
    show: 'Grand bien vous fasse !',
    media: 'France Inter',
    host: 'Ali Rebeihi',
    guests: 'Maurice Barthélemy, Charlotte Wils, Fabrice Midal, Aurélia Schneider…',
    date: '19 janvier 2021',
    duration: '51 min',
    pitch:
      'Sons, lumières, critiques, « cerveau en surchauffe » : une émission qui part du vécu quotidien des personnes qui se disent hypersensibles, avec des témoignages et des regards de psychiatre et de philosophe.',
    why:
      'Elle donne chair aux situations décrites dans cette séquence — le bruit qui envahit, les pensées qui s’enchaînent — et rappelle que l’hypersensibilité n’est pas présentée comme une pathologie.',
    audio:
      'https://media.radiofrance-podcast.net/podcast09/18927-19.01.2021-ITEMA_22546837-2021F26104S0019.mp3',
    page: 'https://www.radiofrance.fr/franceinter/podcasts/grand-bien-vous-fasse/l-hypersensibilite-2833944',
  },
  qdj: {
    id: 'pod-qdj',
    title: 'L’hypersensibilité, une notion en vogue ?',
    show: 'La Question du jour',
    media: 'France Culture',
    host: 'Guillaume Erner',
    guests: 'Antoine Pelissolo, psychiatre (CHU Henri-Mondor, Créteil)',
    date: '27 octobre 2021',
    duration: '9 min',
    pitch:
      'L’hypersensibilité fait l’objet de nombreux livres et articles. Mais que recouvre précisément cette notion, et est-elle scientifiquement documentée ?',
    why:
      'Un contrepoint précieux : le psychiatre y décrit plutôt un trait réparti dans la population — « un peu, beaucoup, énormément sensible » — qu’une catégorie à part. Exactement la prudence que nous voulons garder.',
    audio:
      'https://media.radiofrance-podcast.net/podcast09/16362-27.10.2021-ITEMA_22820018-2021C26356S0300-21.mp3',
    page: 'https://www.radiofrance.fr/franceculture/podcasts/la-question-du-jour/l-hypersensibilite-une-notion-en-vogue-9215369',
  },
  virilite: {
    id: 'pod-chemins-virilite',
    title: 'Le mythe de la virilité',
    show: 'Les Chemins de la philosophie',
    media: 'France Culture',
    host: 'Adèle Van Reeth',
    guests: 'Olivia Gazalé, philosophe',
    date: '13 octobre 2017',
    duration: '58 min',
    pitch:
      'Naît-on homme ou le devient-on ? À la parution de son livre, Olivia Gazalé explique pourquoi elle appelle à une refondation de l’identité masculine.',
    why:
      'La source directe des réflexions sur la virilité citées dans notre article : un idéal de force et de maîtrise de soi qui devient une contrainte, pour les hommes comme pour les femmes.',
    audio:
      'https://media.radiofrance-podcast.net/podcast09/10467-13.10.2017-ITEMA_21462588-2017C12410E0286-21.mp3',
    page: 'https://www.radiofrance.fr/franceculture/podcasts/les-chemins-de-la-philosophie/le-mythe-de-la-virilite-4005860',
  },
  doomscrolling: {
    id: 'pod-doomscrolling',
    title: '« Doomscrolling », quand vous êtes piégé dans un fil d’informations anxiogènes',
    show: 'Votre cerveau — L’impact des écrans (4/6)',
    media: 'France Culture',
    host: 'Votre cerveau',
    guests: 'Séverine Erhel, maître de conférences en psychologie cognitive (Université Rennes 2)',
    date: '25 février 2025',
    duration: '9 min',
    pitch:
      'Pourquoi continue-t-on à faire défiler des informations angoissantes sans parvenir à s’en détacher ? Une chercheuse décrit ce « défilement morbide » et le biais de négativité qui l’alimente.',
    why:
      'Il éclaire le fil que vous venez de parcourir : la manière dont les plateformes nous font passer d’une détresse à une autre, et ce que cela fait à nos émotions.',
    audio:
      'https://media.radiofrance-podcast.net/podcast09/26298-25.02.2025-ITEMA_24719758-2024C49620E0020-ITE_00147340_RSCE-21-916606e4d378600657fe2188773d61d9.mp3',
    page: 'https://www.radiofrance.fr/franceculture/podcasts/votre-cerveau/doomscrolling-quand-vous-etes-piege-dans-un-fil-d-informations-anxiogenes-7506965',
  },
  naccache: {
    id: 'pod-naccache',
    title: 'Entre empathie miroir et empathie décentrée, un fragile équilibre',
    show: 'Le Biais de Lionel Naccache',
    media: 'France Culture',
    host: 'Lionel Naccache, neurologue',
    date: '17 novembre 2023',
    duration: '4 min',
    pitch:
      'Face à la souffrance d’autrui, une première empathie, immédiate, nous fait éprouver sa douleur « comme si » c’était la nôtre ; une seconde, plus distanciée, permet de se tourner vers l’autre.',
    why:
      'Une clé pour comprendre le passage de « ressentir » à « agir » : être touché ne suffit pas, il faut aussi pouvoir se décentrer — sans se laisser submerger.',
    audio:
      'https://media.radiofrance-podcast.net/podcast09/24419-17.11.2023-ITEMA_23555009-2023C51851S0321-21.mp3',
    page: 'https://www.radiofrance.fr/franceculture/podcasts/le-biais-de-lionel-naccache/entre-empathie-miroir-et-empathie-decentree-un-fragile-equilibre-6020309',
  },
  dejours: {
    id: 'pod-dejours',
    title: 'Que gagne-t-on à travailler ? (4/5) : la souffrance au travail',
    show: 'Les Chemins de la philosophie',
    media: 'France Culture',
    host: 'Raphaël Enthoven',
    guests: 'Christophe Dejours, psychiatre et psychanalyste',
    date: '10 avril 2008',
    duration: '30 min',
    pitch:
      'Le psychiatre et psychanalyste, auteur de Souffrance en France, analyse la souffrance au travail et la manière dont elle peut devenir invisible.',
    why:
      'Pour entendre directement l’auteur dont les travaux sur la banalisation de la souffrance traversent notre réflexion.',
    audio:
      'https://media.radiofrance-podcast.net/podcast09/10467-10.04.2008-ITEMA_20119070-2008C12410E0104-NET_D710EE84-40F0-4C27-8799-49D6F90ABE17_FC-21.mp3',
    page: 'https://www.radiofrance.fr/franceculture/podcasts/les-chemins-de-la-philosophie/que-gagne-t-on-a-travailler-4-5-la-souffrance-au-travail-9235261',
  },
};
