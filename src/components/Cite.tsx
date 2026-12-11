import { sourceById } from '../data/sources';

/** Renvoi discret vers une entrée de la bibliographie. */
export function Cite({ id, label }: { id: string; label?: string }) {
  const s = sourceById(id);
  if (!s) return null;
  const text = label ?? `${s.authors.split(',')[0].split(' (')[0]}, ${s.year}`;
  return (
    <a className="cite" href={`#src-${id}`} title={`Voir la référence : ${s.title}`}>
      {text}
    </a>
  );
}
