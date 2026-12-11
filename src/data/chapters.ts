export interface Chapter {
  id: string;
  num: string;
  title: string;
  short: string;
}

/** Les séquences du récit, dans l'ordre, pour la navigation. */
export const CHAPTERS: Chapter[] = [
  { id: 'ouverture', num: '01', title: 'Entrer dans le monde des émotions', short: 'Ouverture' },
  { id: 'definir', num: '02', title: 'Qu’est-ce que l’hypersensibilité ?', short: 'Définir' },
  { id: 'trop', num: '03', title: 'Quand tout devient trop intense', short: 'Trop intense' },
  { id: 'endurcir', num: '04', title: 'Apprendre à ne plus ressentir', short: 'S’endurcir' },
  { id: 'ordinaire', num: '05', title: 'Quand la souffrance devient ordinaire', short: 'L’ordinaire' },
  { id: 'force', num: '06', title: 'Et si ressentir était une force ?', short: 'La force' },
  { id: 'submerger', num: '07', title: 'Ressentir sans se laisser submerger', short: 'Sans sombrer' },
  { id: 'sources', num: '—', title: 'Sources & méthode', short: 'Sources' },
];
