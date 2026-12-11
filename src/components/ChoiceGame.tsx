import { useEffect, useRef, useState } from 'react';
import { PATHS, PATH_IDS, type Path, type PathId } from '../data/paths';
import { useChoice } from '../lib/choice';
import { usePrefs } from '../lib/prefs';
import { sound } from '../lib/sound';
import { MangaScene } from './MangaScene';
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

/** Petite bulle de dialogue, de part et d'autre de la question. */
function TalkIcon() {
  return (
    <svg viewBox="0 0 40 34" width="30" height="26" aria-hidden="true" className="talk-icon">
      <path d="M6 3h28a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4H16l-8 7v-7H6a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4z" fill="currentColor" />
      <text x="20" y="18.5" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1a1020">
        …
      </text>
    </svg>
  );
}

export function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="5" y="11" width="14" height="9" rx="1.5" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

/** Les conséquences d'un chemin, en trois cases de manga dévoilées une à une. */
export function Consequences({ path, id, stagger = true }: { path: Path; id: PathId; stagger?: boolean }) {
  const rows: [string, string][] = [
    ['Sur le moment', path.now],
    ['Ce que cela coûte', path.cost],
    ['Ce que cela permet', path.opens],
  ];
  return (
    <div className={`conseq conseq--${id} ${stagger ? 'is-stagger' : ''}`}>
      <p className="conseq__act">{path.act}</p>
      <ol className="conseq__panels">
        {rows.map(([t, d], i) => (
          <li key={t} className="conseq__panel" style={{ animationDelay: stagger ? `${0.8 + i * 0.8}s` : '0s' }}>
            <span className="conseq__cap">{t}</span>
            <p>{d}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Les deux options, à la manière d'un jeu à choix : touches A / D (ou flèches) ou clic. */
export function ChoiceOptions({ onPick, disabled }: { onPick: (id: PathId) => void; disabled?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pressed, setPressed] = useState<PathId | null>(null);
  const pickRef = useRef(onPick);
  pickRef.current = onPick;

  useEffect(() => {
    if (disabled) return;
    let timer = 0;
    const onKey = (e: KeyboardEvent) => {
      const el = ref.current;
      if (!el || e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      // actif dès que les options sont visibles à l'écran
      const r = el.getBoundingClientRect();
      if (r.bottom <= 0 || r.top >= window.innerHeight || r.height === 0) return;
      const k = e.key.toLowerCase();
      let id: PathId | null = null;
      if (k === 'a' || k === 'q' || e.key === 'ArrowLeft' || e.code === 'KeyA' || e.code === 'KeyQ') id = 'dire';
      else if (k === 'd' || e.key === 'ArrowRight' || e.code === 'KeyD') id = 'taire';
      if (!id) return;
      e.preventDefault();
      const chosen = id;
      setPressed(chosen);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        setPressed(null);
        pickRef.current(chosen);
      }, 260);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.clearTimeout(timer);
    };
  }, [disabled]);

  return (
    <div className="choice__overlay" ref={ref}>
      <p className="choice__ask">
        <TalkIcon />
        <span>Que faites-vous&nbsp;?</span>
        <TalkIcon />
      </p>
      <div className="choice__opts" role="group" aria-label="Choisir une réaction (touches A ou D)">
        {PATH_IDS.map((id, i) => (
          <button
            key={id}
            type="button"
            className={`choice__opt choice__opt--${i === 0 ? 'left' : 'right'} ${pressed === id ? 'is-pressed' : ''}`}
            onClick={() => onPick(id)}
            disabled={disabled}
            aria-keyshortcuts={i === 0 ? 'A' : 'D'}
          >
            {i === 0 && <span className="choice__label">{PATHS[id].label}</span>}
            <kbd className="choice__key" aria-hidden="true">
              {i === 0 ? 'A' : 'D'}
            </kbd>
            {i === 1 && <span className="choice__label">{PATHS[id].label}</span>}
          </button>
        ))}
      </div>
      <p className="choice__warn">Vous ne pourrez choisir qu’une fois.</p>
    </div>
  );
}

/**
 * Une même situation, deux réactions — un choix de jeu dessiné comme une
 * case de manga. Une fois la réaction choisie, l'autre chemin se verrouille :
 * on le découvre à la fin du récit.
 */
export function ChoiceGame() {
  const { choice, choose } = useChoice();
  const { soundOn } = usePrefs();
  const [toast, setToast] = useState(false);
  const pick = (id: PathId) => {
    if (choice) return;
    choose(id);
    setToast(true);
    if (soundOn) sound.chord(id === 'dire' ? [62, 66, 69, 74] : [57, 60, 64, 69], 0.4, 0.09);
  };

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(false), 5200);
    return () => window.clearTimeout(t);
  }, [toast]);

  return (
    <div className="choice wrap" id="choix">
      <p className="kicker choice__kicker">Séquence 04 · Le choix</p>
      <p className="choice__setting">
        Entre amis, un soir. Quelqu’un montre une vidéo violente sur son téléphone. Tout le monde rit. Vous, non&nbsp;:
        l’image vous reste.
      </p>

      <div className={`choice__stage ${choice ? 'is-chosen' : ''}`}>
        <MangaScene state={choice ?? 'idle'} />
        <div className={`choice__toast ${toast ? 'is-on' : ''}`} role="status" aria-live="polite">
          {choice && (
            <>
              <RippleIcon />
              <span>Cette action aura des conséquences.</span>
            </>
          )}
        </div>
        {!choice && <ChoiceOptions onPick={pick} />}
        {choice && (
          <p className="choice__picked">
            <span className="choice__mine">Votre choix</span> {PATHS[choice].label}
            <span className="choice__lockedinfo">
              <LockIcon /> {PATHS[choice === 'dire' ? 'taire' : 'dire'].label}
            </span>
          </p>
        )}
      </div>

      <div className="choice__result" aria-live="polite">
        {choice && (
          <>
            <Consequences path={PATHS[choice]} id={choice} />
            <a className="choice__later" href="#retour-choix">
              <LockIcon /> L’autre chemin est verrouillé. Vous pourrez le découvrir à la fin du récit.
            </a>
          </>
        )}
      </div>
    </div>
  );
}
