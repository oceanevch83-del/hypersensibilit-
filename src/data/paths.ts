/** Le choix de la séquence 4 : une même situation, deux réactions (textes issus de nos articles). */
export type PathId = 'dire' | 'taire';

export interface Path {
  label: string;
  act: string;
  now: string;
  cost: string;
  opens: string;
}

export const PATHS: Record<PathId, Path> = {
  dire: {
    label: 'Dire ce que je ressens',
    act: '« Est-ce qu’on peut arrêter ? Ça me met mal à l’aise. »',
    now: 'Demander d’arrêter est souvent perçu comme une façon de gâcher l’ambiance.',
    cost: 'Le regard des autres, le risque de passer pour « trop sensible ».',
    opens:
      'Reconnaître ce qui nous atteint, accepter sa vulnérabilité. Et rappeler que certaines choses ne devraient pas devenir normales.',
  },
  taire: {
    label: 'Garder ça pour moi',
    act: 'Sourire, se taire. Et répondre « ça va » si l’on demande.',
    now: 'Rire devant une vidéo violente semble normal. Personne ne remarque rien.',
    cost: 'Souffrir de la violence que l’on voit, mais aussi de ne pas pouvoir exprimer ce que l’on ressent.',
    opens:
      'Se protéger du regard des autres, sur le moment. Mais à force de cacher ce que nous ressentons, ne risquons-nous pas de moins reconnaître ce que ressentent les autres ?',
  },
};

export const PATH_IDS: PathId[] = ['dire', 'taire'];
