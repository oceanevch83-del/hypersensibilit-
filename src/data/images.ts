/**
 * Images du webdocumentaire. Toutes proviennent de Wikimedia Commons :
 * œuvres du domaine public ou photographies sous licence Creative Commons.
 * Les fichiers ont été redimensionnés et convertis en WebP (public/images).
 */

const base = import.meta.env.BASE_URL;

export interface ImageInfo {
  src: string;
  width: number;
  height: number;
  alt: string;
  title: string;
  author: string;
  date?: string;
  place?: string;
  license: string;
  licenseUrl?: string;
  sourceUrl: string;
  position?: string;
  role: string; // pourquoi cette image dans le récit
}

const ALL_IMAGES = {
  cri: {
    src: `${base}images/munch-le-cri.webp`,
    width: 1280,
    height: 1589,
    alt: 'Le Cri d’Edvard Munch : une silhouette au visage émacié, mains plaquées contre les joues, sur un pont, sous un ciel strié de rouge et d’orange.',
    title: 'Le Cri',
    author: 'Edvard Munch',
    date: '1893',
    place: 'Nasjonalmuseet, Oslo',
    license: 'Domaine public',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Edvard_Munch,_1893,_The_Scream,_oil,_tempera_and_pastel_on_cardboard,_91_x_73_cm,_National_Gallery_of_Norway.jpg',
    position: '50% 40%',
    role: 'L’angoisse, la saturation : être submergé de l’intérieur.',
  },
  angoisse: {
    src: `${base}images/munch-angoisse.webp`,
    width: 1200,
    height: 1548,
    alt: 'Angoisse d’Edvard Munch : des visages blêmes, figés, avancent vers le spectateur sous un ciel rouge et jaune tourbillonnant.',
    title: 'Angoisse',
    author: 'Edvard Munch',
    date: '1894',
    place: 'Munchmuseet, Oslo',
    license: 'Domaine public',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Edvard_Munch_-_Anxiety_-_Google_Art_Project.jpg',
    position: '50% 30%',
    role: 'Le même ciel que Le Cri, mais l’angoisse devient collective.',
  },
  karlJohan: {
    src: `${base}images/munch-karl-johan.webp`,
    width: 1500,
    height: 1042,
    alt: 'Soir sur l’avenue Karl Johan d’Edvard Munch : une foule aux visages pâles et aux yeux fixes marche vers le spectateur ; une silhouette sombre s’éloigne seule au milieu de la rue.',
    title: 'Soir sur l’avenue Karl Johan',
    author: 'Edvard Munch',
    date: '1892',
    place: 'KODE, Bergen',
    license: 'Domaine public',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Edvard_Munch_-_Evening_on_Karl_Johan_Street_(1892).jpg',
    position: '30% 50%',
    role: 'Des visages qui avancent ensemble sans se regarder.',
  },
  mainCrispee: {
    src: `${base}images/rodin-main-crispee.webp`,
    width: 1200,
    height: 2003,
    alt: 'Grande Main crispée avec figure implorante d’Auguste Rodin : une main de plâtre blanc, aux doigts tordus et contractés, dans une vitrine.',
    title: 'Grande Main crispée avec figure implorante',
    author: 'Auguste Rodin (1890) — photographie Koreller',
    date: 'Musée d’arts de Nantes, 2022',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Mus%C3%A9e_d%27arts_de_Nantes_-_096_-_Grande_Main_crisp%C3%A9e_avec_figure_implorante,_Auguste_Rodin,_1890.jpg',
    position: '50% 45%',
    role: 'La tension intérieure, l’effort pour contenir.',
  },
  cour: {
    src: `${base}images/cour-de-recreation.webp`,
    width: 1600,
    height: 1070,
    alt: 'Photographie documentaire : des enfants alignés dans une cour d’école, en plein soleil, regardent tous dans la même direction.',
    title: 'Enfants en récréation dans la cour de leur école, Chattaroy (Virginie-Occidentale)',
    author: 'Jack Corn, pour le programme Documerica (archives nationales américaines)',
    date: 'avril 1974',
    license: 'Domaine public',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:CHILDREN_AT_RECESS_IN_THEIR_SCHOOLYARD_AT_CHATTAROY,_WEST_VIRGINIA,_NEAR_WILLIAMSON._THE_SCHOOL_IS_OPERATED_BY_THE..._-_NARA_-_556437.jpg',
    position: '40% 50%',
    role: 'La cour de récréation, premier lieu d’apprentissage des règles émotionnelles.',
  },
  defilement: {
    src: `${base}images/defilement.webp`,
    width: 1024,
    height: 576,
    alt: 'Dans la pénombre, un index fait défiler une liste d’articles d’actualité sur l’écran lumineux d’un smartphone.',
    title: 'Scrolling on phone',
    author: 'Japanexperterna.se',
    date: '2015',
    license: 'CC BY-SA 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Scrolling_on_phone.jpg',
    role: 'Le geste qui fait tout défiler.',
  },
  poussiere: {
    src: `${base}images/hammershoi-poussiere.webp`,
    width: 1300,
    height: 1527,
    alt: 'Danse des grains de poussière dans les rayons du soleil de Vilhelm Hammershøi : une pièce vide aux murs gris, traversée par un rayon de lumière oblique venu d’une fenêtre.',
    title: 'Danse des grains de poussière dans les rayons du soleil',
    author: 'Vilhelm Hammershøi',
    date: '1900',
    place: 'Ordrupgaard, Charlottenlund',
    license: 'Domaine public',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Hammersh%C3%B8i_Dust_motes_dancing.jpg',
    position: '60% 50%',
    role: 'Remarquer : un tableau entier consacré à ce que personne ne regarde.',
  },
  interieur: {
    src: `${base}images/hammershoi-interieur.webp`,
    width: 1300,
    height: 1555,
    alt: 'Intérieur avec femme vue de dos de Vilhelm Hammershøi : une femme en robe noire, de dos, immobile dans une pièce grise et silencieuse.',
    title: 'Intérieur avec femme vue de dos',
    author: 'Vilhelm Hammershøi',
    date: '1903-1904',
    place: 'Randers Kunstmuseum',
    license: 'Domaine public',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Vilhelm_Hammershoi_-_Interieur_mit_Rueckenansicht_einer_Frau_-_1903-1904_-_Randers_Kunstmuseum.jpg',
    position: '55% 50%',
    role: 'Le silence, l’intériorité, ce qui ne se montre pas.',
  },
  cathedrale: {
    src: `${base}images/rodin-cathedrale.webp`,
    width: 900,
    height: 1345,
    alt: 'La Cathédrale d’Auguste Rodin : deux mains droites sculptées dans la pierre se rapprochent sans tout à fait se toucher, formant une voûte.',
    title: 'La Cathédrale',
    author: 'Auguste Rodin (1908) — photographie Jean-Pierre Dalbéra',
    date: 'Musée Rodin, Paris, 2011',
    license: 'CC BY 2.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:La_Cath%C3%A9drale_by_Auguste_Rodin,_mus%C3%A9e_Rodin,_6_March_2011.jpg',
    position: '50% 40%',
    role: 'Deux mains droites, deux personnes : le lien, l’attention à l’autre.',
  },
} satisfies Record<string, ImageInfo>;

export type ImageKey = keyof typeof ALL_IMAGES;
export const IMAGES: Record<ImageKey, ImageInfo> = ALL_IMAGES;
