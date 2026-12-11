import type { ReactNode } from 'react';
import { Reveal } from './Reveal';

interface Props {
  number: string;
  kicker: string;
  title: ReactNode;
  children?: ReactNode;
}

/** Ouverture de séquence : numéro, surtitre, titre et chapô. */
export function ChapterHead({ number, kicker, title, children }: Props) {
  return (
    <header className="chapter-head wrap">
      <Reveal className="chapter-head__num" blur>
        <span aria-hidden="true">{number}</span>
      </Reveal>
      <Reveal delay={120}>
        <p className="kicker">
          <span className="sr-only">Séquence {number} — </span>
          {kicker}
        </p>
      </Reveal>
      <Reveal delay={220}>
        <h2 className="h2">{title}</h2>
      </Reveal>
      {children && (
        <Reveal delay={360} className="chapter-head__lede lede">
          {children}
        </Reveal>
      )}
    </header>
  );
}
