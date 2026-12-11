import { useEffect, useState, type CSSProperties } from 'react';
import { usePrefs } from '../lib/prefs';
import { Orbs } from '../components/Orbs';
import { IMAGES } from '../data/images';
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

const TITLE = ['Trop ressentir', 'pour vivre dans un monde', 'qui ne ressent plus.'];

export function Opening({ onEnter }: { onEnter: () => void }) {
  const { reduceMotion, setSound } = usePrefs();
  const [step, setStep] = useState(0);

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

  const enter = async (withSound: boolean) => {
    await setSound(withSound);
    onEnter();
  };

  return (
    <section id="ouverture" className={`opening step-${step}`} data-mood="surcharge" aria-labelledby="titre-principal">
      <div className="opening__bg" aria-hidden="true">
        <img src={IMAGES.cri.src} alt="" className="opening__art" />
        <Orbs voices={{ inquietude: 0.9, peine: 0.7, gene: 0.6, vigilance: 0.8, irritation: 0.5 }} className="opening__orbs" />
      </div>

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
        <p className="opening__question lede">Et si ressentir était une forme de résistance&nbsp;?</p>
        <div className="opening__actions">
          <button type="button" className="btn btn--solid" onClick={() => enter(true)}>
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M4 9v6h4l5 4V5L8 9H4z" />
              <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />
            </svg>
            Entrer avec le son
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => enter(false)}>
            Entrer sans le son
          </button>
        </div>
        <p className="opening__meta ui muted">7 séquences · environ 25 minutes · casque conseillé</p>
      </div>

      {step < 4 && (
        <button type="button" className="opening__skip text-btn" onClick={() => setStep(4)}>
          Passer l’introduction
        </button>
      )}
    </section>
  );
}
