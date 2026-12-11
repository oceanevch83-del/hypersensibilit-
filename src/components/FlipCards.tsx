import { useState, type CSSProperties } from 'react';
import { CARDS } from '../data/interactions';
import { Cite } from './Cite';
import { usePrefs } from '../lib/prefs';
import { sound } from '../lib/sound';

/**
 * Quatre cartes, quatre verbes : remarquer, ressentir, comprendre, agir.
 * Chaque carte se retourne au clic (ou au clavier). Un fil les relie et
 * s'illumine à mesure : quand les quatre sont retournées, la chaîne est complète.
 */
export function FlipCards() {
  const { soundOn } = usePrefs();
  const [flipped, setFlipped] = useState<Set<string>>(new Set());
  const [seen, setSeen] = useState<Set<string>>(new Set());

  const toggle = (id: string, i: number) => {
    setFlipped((f) => {
      const n = new Set(f);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
    setSeen((s) => new Set(s).add(id));
    if (soundOn) sound.chime(440 * Math.pow(2, (i * 3) / 12));
  };

  const complete = seen.size === CARDS.length;

  return (
    <div className="cards">
      <ol className="cards__chain" aria-hidden="true">
        {CARDS.map((c, i) => (
          <li key={c.id} className={seen.has(c.id) ? 'is-lit' : ''} style={{ '--i': i } as CSSProperties} />
        ))}
      </ol>
      <ul className="cards__grid">
        {CARDS.map((c, i) => {
          const isFlipped = flipped.has(c.id);
          return (
            <li key={c.id} className="cards__item" style={{ '--i': i } as CSSProperties}>
              <div className={`card ${isFlipped ? 'is-flipped' : ''}`}>
                <button
                  type="button"
                  className="card__hit"
                  aria-pressed={isFlipped}
                  aria-label={`${c.verb} — ${isFlipped ? 'revenir au recto' : 'retourner la carte'}`}
                  onClick={() => toggle(c.id, i)}
                />
                <div className="card__inner">
                  <div className="card__face card__face--front" aria-hidden={isFlipped}>
                    <span className="card__num ui">0{i + 1}</span>
                    <h4 className="card__verb">{c.verb}</h4>
                    <p className="card__teaser">{c.teaser}</p>
                    <span className="card__cta ui">
                      Retourner <span aria-hidden="true">↻</span>
                    </span>
                  </div>
                  <div className="card__face card__face--back" aria-hidden={!isFlipped}>
                    <span className="card__num ui">
                      0{i + 1} · {c.verb}
                    </span>
                    <p className="card__body">{c.back}</p>
                    {c.nuance && <p className="card__nuance">{c.nuance}</p>}
                    {c.source && (
                      <span className="card__src ui">
                        {!isFlipped ? <span>{c.sourceLabel}</span> : null}
                        {isFlipped && <Cite id={c.source} label={c.sourceLabel} />}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <p className={`cards__complete ${complete ? 'is-on' : ''}`} aria-live="polite">
        {complete ? (
          <>
            La sensibilité peut donc devenir une ressource&nbsp;: <em>ressentir, remarquer, comprendre et parfois agir.</em>
          </>
        ) : (
          <span className="ui muted">
            {seen.size}/{CARDS.length} cartes retournées
          </span>
        )}
      </p>
    </div>
  );
}
