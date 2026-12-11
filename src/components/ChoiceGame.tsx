import { useEffect, useState } from 'react';
import { PATHS, PATH_IDS, type Path, type PathId } from '../data/paths';
import { useChoice } from '../lib/choice';
import { usePrefs } from '../lib/prefs';
import { sound } from '../lib/sound';
import './choice.css';

/** Icône d'ondes : la petite marque des choix qui comptent. */
export function RippleIcon() {
  return (
    <svg viewBox="0 0 32 32" width="22" height="22" aria-hidden="true" className="ripple-icon">
      <circle cx="16" cy="16" r="3" fill="currentColor" />
      <circle cx="16" cy="16" r="8" fill="none" stroke="currentColor" strokeWidth="1.4" opacity="0.7" />
      <circle cx="16" cy="16" r="13.5" fill="none" stroke="currentColor" strokeWidth="1.1" opacity="0.4" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="5" y="11" width="14" height="9" rx="1.5" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

/** Les conséquences d'un chemin, dévoilées une à une. */
export function Consequences({ path, id, stagger = true }: { path: Path; id: PathId; stagger?: boolean }) {
  const rows: [string, string][] = [
    ['Sur le moment', path.now],
    ['Ce que cela coûte', path.cost],
    ['Ce que cela permet', path.opens],
  ];
  return (
    <div className={`conseq conseq--${id} ${stagger ? 'is-stagger' : ''}`}>
      <p className="conseq__act">{path.act}</p>
      <dl>
        {rows.map(([t, d], i) => (
          <div key={t} style={{ animationDelay: stagger ? `${0.9 + i * 0.9}s` : '0s' }}>
            <dt className="ui">{t}</dt>
            <dd>{d}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/**
 * Une même situation, deux réactions — présentée comme un jeu à choix :
 * une fois la réaction choisie, l'autre chemin se verrouille. On pourra le
 * découvrir à la fin du récit.
 */
export function ChoiceGame() {
  const { choice, choose } = useChoice();
  const { soundOn } = usePrefs();
  const [toast, setToast] = useState(false);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(false), 5200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const pick = (id: PathId) => {
    if (choice) return;
    choose(id);
    setToast(true);
    if (soundOn) sound.chord(id === 'dire' ? [62, 66, 69, 74] : [57, 60, 64, 69], 0.4, 0.09);
  };

  return (
    <div className="choice" id="choix" data-mood="froid">
      <div className="choice__frame wrap">
        <div className={`choice__toast ${toast ? 'is-on' : ''}`} role="status" aria-live="polite">
          {choice && (
            <>
              <RippleIcon />
              <span>Cette action aura des conséquences.</span>
            </>
          )}
        </div>

        <p className="choice__chapter ui">Séquence 04 · Le choix</p>
        <div className="choice__scene">
          <p className="choice__setting ui">Entre amis, un soir.</p>
          <p className="choice__text">
            Quelqu’un montre une vidéo violente sur son téléphone. Tout le monde rit. Vous, non&nbsp;: l’image vous reste.
          </p>
          <p className="choice__ask">Que faites-vous&nbsp;?</p>
        </div>

        {!choice && (
          <p className="choice__warn ui">
            <RippleIcon /> Vous ne pourrez choisir qu’une fois.
          </p>
        )}

        <div className="choice__options" role="group" aria-label="Choisir une réaction">
          {PATH_IDS.map((id, i) => {
            const picked = choice === id;
            const locked = !!choice && !picked;
            return (
              <button
                key={id}
                type="button"
                className={`choice__opt choice__opt--${id} ${picked ? 'is-picked' : ''} ${locked ? 'is-locked' : ''}`}
                onClick={() => pick(id)}
                aria-disabled={!!choice}
                aria-pressed={picked}
              >
                <span className="choice__key ui" aria-hidden="true">
                  {i === 0 ? 'A' : 'B'}
                </span>
                <span className="choice__label">{PATHS[id].label}</span>
                {locked && (
                  <span className="choice__lock ui">
                    <LockIcon /> Chemin verrouillé
                  </span>
                )}
                {picked && <span className="choice__mine ui">Votre choix</span>}
              </button>
            );
          })}
        </div>

        <div className="choice__result" aria-live="polite">
          {choice && (
            <>
              <Consequences path={PATHS[choice]} id={choice} />
              <p className="choice__later ui">
                <LockIcon /> L’autre chemin vous attend à la fin du récit.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
