import { useState } from 'react';
import { PATHS, type PathId } from '../data/paths';
import { useChoice } from '../lib/choice';
import { usePrefs } from '../lib/prefs';
import { sound } from '../lib/sound';
import { ChoiceOptions, Consequences, LockIcon, RippleIcon } from './ChoiceGame';
import { MangaScene } from './MangaScene';
import './choice.css';

/**
 * À la fin du récit : retour sur le choix du lecteur. On revoit sa scène,
 * puis on déverrouille l'autre chemin et ses conséquences.
 * Si aucun choix n'a été fait, on peut le faire ici.
 */
export function ChoiceRecap() {
  const { choice, choose } = useChoice();
  const { soundOn } = usePrefs();
  const [unlocked, setUnlocked] = useState(false);
  const [view, setView] = useState<'mine' | 'other'>('mine');

  const head = (
    <div className="recap__head">
      <RippleIcon />
      <p className="kicker">Retour sur votre choix</p>
    </div>
  );

  if (!choice) {
    return (
      <div className="recap wrap" id="retour-choix">
        {head}
        <h3 className="h3 recap__title">Vous n’avez pas encore choisi</h3>
        <p className="recap__mine">
          Entre amis, quelqu’un montre une vidéo violente. Tout le monde rit. Vous, non. Que faites-vous&nbsp;?
        </p>
        <div className="choice__stage">
          <MangaScene state="idle" />
          <ChoiceOptions
            onPick={(id) => {
              choose(id);
              if (soundOn) sound.chord(id === 'dire' ? [62, 66, 69, 74] : [57, 60, 64, 69], 0.4, 0.09);
            }}
          />
        </div>
      </div>
    );
  }

  const other: PathId = choice === 'dire' ? 'taire' : 'dire';
  const shown = view === 'mine' ? choice : other;

  return (
    <div className="recap wrap" id="retour-choix">
      {head}
      <h3 className="h3 recap__title">Et si vous aviez choisi l’autre chemin&nbsp;?</h3>
      <p className="recap__mine">
        Devant la vidéo, vous avez choisi&nbsp;: <strong>{PATHS[choice].label.toLowerCase()}</strong>.
      </p>

      {unlocked && (
        <div className="recap__tabs" role="tablist" aria-label="Les deux chemins">
          <button type="button" role="tab" aria-selected={view === 'mine'} className={view === 'mine' ? 'is-on' : ''} onClick={() => setView('mine')}>
            Votre chemin · {PATHS[choice].label}
          </button>
          <button type="button" role="tab" aria-selected={view === 'other'} className={view === 'other' ? 'is-on' : ''} onClick={() => setView('other')}>
            L’autre chemin · {PATHS[other].label}
          </button>
        </div>
      )}

      <div className={`choice__stage ${unlocked ? '' : 'is-locked'}`}>
        <MangaScene state={unlocked ? shown : choice} />
        {!unlocked && (
          <div className="recap__lock">
            <button
              type="button"
              className="btn recap__unlock"
              onClick={() => {
                setUnlocked(true);
                setView('other');
                if (soundOn) sound.chord([57, 64, 69, 72, 76], 0.36, 0.08);
              }}
            >
              <LockIcon /> Déverrouiller l’autre chemin
            </button>
          </div>
        )}
      </div>

      {unlocked && (
        <>
          <Consequences key={shown} path={PATHS[shown]} id={shown} stagger={shown === other} />
          <p className="recap__nuance">
            Il n’y a pas d’un côté ceux qui disent et de l’autre ceux qui taisent&nbsp;: chacun passe de l’un à l’autre selon
            les moments, et se taire peut être une manière de se protéger. Mais{' '}
            <strong>il existe une différence entre se protéger et devenir indifférent.</strong>
          </p>
        </>
      )}
    </div>
  );
}
