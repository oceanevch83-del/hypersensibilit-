import { useState } from 'react';
import { PATHS, type PathId } from '../data/paths';
import { useChoice } from '../lib/choice';
import { usePrefs } from '../lib/prefs';
import { sound } from '../lib/sound';
import { Consequences, RippleIcon } from './ChoiceGame';
import './choice.css';

/** En conclusion : retour sur le choix du lecteur, et l'autre chemin enfin déverrouillé. */
export function ChoiceRecap() {
  const { choice } = useChoice();
  const { soundOn } = usePrefs();
  const [showOther, setShowOther] = useState(false);

  if (!choice) {
    return (
      <div className="recap wrap">
        <div className="recap__head">
          <RippleIcon />
          <p className="kicker">Retour sur votre choix</p>
        </div>
        <p className="recap__mine">
          Vous n’avez pas encore choisi, à la séquence 4, entre dire ce que vous ressentiez et le garder pour vous.
        </p>
        <a className="btn btn--ghost" href="#choix">
          Aller faire ce choix
        </a>
      </div>
    );
  }

  const other: PathId = choice === 'dire' ? 'taire' : 'dire';
  return (
    <div className="recap wrap">
      <div className="recap__head">
        <RippleIcon />
        <p className="kicker">Retour sur votre choix</p>
      </div>
      <h3 className="h3 recap__title">Et si vous aviez choisi l’autre chemin&nbsp;?</h3>
      <p className="recap__mine">
        Devant la vidéo, vous avez choisi&nbsp;: <strong>{PATHS[choice].label.toLowerCase()}</strong>.
      </p>
      {!showOther ? (
        <button
          type="button"
          className="btn"
          onClick={() => {
            setShowOther(true);
            if (soundOn) sound.chord([57, 64, 69, 72, 76], 0.36, 0.08);
          }}
        >
          Déverrouiller l’autre chemin
        </button>
      ) : (
        <>
          <div className="recap__cols">
            <div className="recap__col">
              <h4>Votre chemin · {PATHS[choice].label}</h4>
              <Consequences path={PATHS[choice]} id={choice} stagger={false} />
            </div>
            <div className="recap__col recap__col--other">
              <h4>L’autre chemin · {PATHS[other].label}</h4>
              <Consequences path={PATHS[other]} id={other} />
            </div>
          </div>
          <p className="recap__nuance">
            Il n’y a pas d’un côté ceux qui disent et de l’autre ceux qui taisent&nbsp;: chacun passe de l’un à l’autre selon
            les moments, et se taire peut être une manière de se protéger. Reste à savoir jusqu’où l’on peut se protéger
            sans cesser de voir.
          </p>
        </>
      )}
    </div>
  );
}
