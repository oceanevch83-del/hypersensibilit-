import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { usePrefs } from '../lib/prefs';
import { plunge, world } from '../lib/world';
import './opening.css';

const PHRASE = '« T’inquiètes, c’était juste une blague. »';

// Échos de la phrase chez « celui qui la reçoit »
const ECHOES = [
  { t: PHRASE, x: 8, y: 14, s: 0.7, b: 3, o: 0.35 },
  { t: 'le ton de la voix', x: 60, y: 10, s: 0.9, b: 0, o: 0.8 },
  { t: 'juste une blague', x: 70, y: 32, s: 1.2, b: 2, o: 0.45 },
  { t: 'le regard', x: 6, y: 42, s: 1.1, b: 0, o: 0.85 },
  { t: PHRASE, x: 22, y: 64, s: 0.85, b: 5, o: 0.25 },
  { t: 'le silence qui a suivi', x: 54, y: 72, s: 1, b: 0, o: 0.8 },
  { t: 'c’était juste…', x: 12, y: 84, s: 0.8, b: 1, o: 0.5 },
  { t: 'une blague ?', x: 76, y: 52, s: 0.95, b: 3, o: 0.4 },
  { t: PHRASE, x: 40, y: 26, s: 0.6, b: 6, o: 0.2 },
];

const TITLE = ['Trop ressentir.', 'Dans un monde qui ne ressent plus.'];

export function Opening({ onEnter }: { onEnter: () => void }) {
  const { reduceMotion, setSound } = usePrefs();
  const [step, setStep] = useState(0);
  const [music, setMusic] = useState(true);
  const [entering, setEntering] = useState(false);
  const flash = useRef<HTMLDivElement>(null);

  // pendant le prologue, la silhouette reste en retrait ; elle s'allume avec le titre
  useEffect(() => {
    world.reveal = step >= 3 ? 1 : 0.3;
  }, [step]);

  useEffect(() => {
    if (reduceMotion) {
      setStep(4);
      return;
    }
    const timers = [
      setTimeout(() => setStep(1), 2600),
      setTimeout(() => setStep(2), 3600),
      setTimeout(() => setStep(3), 7600),
      setTimeout(() => setStep(4), 9400),
    ];
    return () => timers.forEach(clearTimeout);
  }, [reduceMotion]);

  /** Entrer : la silhouette s'illumine, la caméra plonge dans les flux, puis la première séquence. */
  const enter = async () => {
    if (entering) return;
    setEntering(true);
    await setSound(music);
    if (reduceMotion) {
      onEnter();
      setEntering(false);
      return;
    }
    await plunge(() => {
      document.getElementById('definir')?.scrollIntoView({ behavior: 'instant' as ScrollBehavior });
    }, flash.current);
    setEntering(false);
  };

  return (
    <section
      id="ouverture"
      className={`opening step-${step} ${entering ? 'is-entering' : ''}`}
      data-mood="ouverture"
      aria-labelledby="titre-principal"
    >
      <div className="opening__flash" ref={flash} aria-hidden="true" />

      {/* Acte 1 : la phrase */}
      <div className="opening__phrase" aria-hidden={step >= 3}>
        <p className="opening__said">{PHRASE}</p>
        <div className="opening__split">
          <div className="opening__side opening__side--forget">
            <span className="kicker">Pour celui qui la prononce</span>
            <p className="opening__fade">{PHRASE}</p>
            <span className="opening__note ui">oubliée en quelques secondes</span>
          </div>
          <div className="opening__side opening__side--keep">
            <span className="kicker">Pour celui qui la reçoit</span>
            <div className="opening__echoes" aria-hidden="true">
              {ECHOES.map((e, i) => (
                <span
                  key={i}
                  style={
                    {
                      '--x': `${e.x}%`,
                      '--y': `${e.y}%`,
                      '--s': e.s,
                      '--b': `${e.b}px`,
                      '--o': e.o,
                      '--i': i,
                    } as CSSProperties
                  }
                >
                  {e.t}
                </span>
              ))}
            </div>
            <span className="opening__note ui">des heures, encore et encore</span>
          </div>
        </div>
      </div>

      {/* Acte 2 : le titre */}
      <div className="opening__title wrap">
        <p className="kicker opening__kicker">Un webdocumentaire sur l’hypersensibilité</p>
        <h1 id="titre-principal" className="display opening__h1">
          {TITLE.map((line, i) => (
            <span key={i} className="opening__line" style={{ '--i': i } as CSSProperties}>
              {line}
            </span>
          ))}
        </h1>
        <p className="opening__question lede">Et si notre sensibilité était une force plutôt qu’une faiblesse&nbsp;?</p>
        <div className="opening__actions">
          <button type="button" className="opening__enter" onClick={enter} disabled={entering}>
            <span>Entrer dans le monde des émotions</span>
          </button>
          <button
            type="button"
            className="opening__music"
            aria-pressed={music}
            onClick={() => setMusic((m) => !m)}
            disabled={entering}
          >
            <span className="opening__switch" aria-hidden="true" />
            Bande-son {music ? 'activée' : 'désactivée'}
          </button>
        </div>
        <p className="opening__meta ui muted">7 séquences · environ 25 minutes · casque conseillé · la musique démarre à l’entrée, réglable à tout moment</p>
      </div>

      {step < 4 && (
        <button type="button" className="opening__skip text-btn" onClick={() => setStep(4)}>
          Passer l’introduction
        </button>
      )}
    </section>
  );
}
