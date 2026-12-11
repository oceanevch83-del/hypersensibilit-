import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { VOICES, type VoiceId } from '../data/interactions';
import { usePrefs } from '../lib/prefs';
import { sound } from '../lib/sound';
import './emotion-orbs.css';

const IDS = Object.keys(VOICES) as VoiceId[];

const START: Record<VoiceId, { x: number; y: number }> = {
  vigilance: { x: 22, y: 30 },
  inquietude: { x: 50, y: 22 },
  irritation: { x: 78, y: 32 },
  peine: { x: 28, y: 70 },
  gene: { x: 72, y: 72 },
  compassion: { x: 50, y: 56 },
};

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

function message(active: VoiceId[]) {
  const n = active.length;
  if (n === 0) return { big: 'Touchez une émotion.', small: 'Écoutez-la, faites-la glisser, mélangez-la aux autres.' };
  if (n === 1) {
    const v = VOICES[active[0]];
    return { big: `« ${v.line} »`, small: `${v.name}. Ajoutez-en une autre.` };
  }
  if (n <= 3)
    return {
      big: 'Les couleurs se mélangent.',
      small: 'Face à une même situation, plusieurs émotions peuvent coexister, et se répondre.',
    };
  if (n < IDS.length)
    return { big: 'Elles parlent de plus en plus fort.', small: 'Et de plus en plus vite. Laquelle écouter en premier ?' };
  return { big: 'Toutes parlent en même temps.', small: 'Et l’esprit, lui, ne s’arrête plus.' };
}

/**
 * Le chœur des émotions : six halos de couleur, inspirés de la
 * personnification des émotions. Chacun a sa note de piano ; ensemble, ils
 * composent une phrase musicale qui s'accélère quand ils sont nombreux.
 * Illustration : rien n'est mesuré.
 */
export function EmotionOrbs() {
  const { soundOn, setSound } = usePrefs();
  const [active, setActive] = useState<VoiceId[]>([]);
  const [pos, setPos] = useState(START);
  const [ping, setPing] = useState<{ id: VoiceId; k: number } | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: VoiceId; moved: boolean; sx: number; sy: number } | null>(null);
  const suppress = useRef(false);

  const toggle = (id: VoiceId) => {
    const on = active.includes(id);
    if (!on && soundOn) sound.note(VOICES[id].note, 0.55);
    setActive(on ? active.filter((x) => x !== id) : [...active, id]);
  };

  // la phrase musicale : les émotions actives jouent chacune leur tour
  useEffect(() => {
    if (!active.length) return;
    let i = 0;
    const speed = Math.max(260, 1200 - active.length * 160);
    const t = window.setInterval(() => {
      const id = active[i % active.length];
      i += 1;
      // la phrase ne joue que si la scène est à l'écran (et jamais pendant un extrait audio)
      const r = stage.current?.getBoundingClientRect();
      const visible = !!r && r.bottom > 0 && r.top < window.innerHeight;
      if (soundOn && visible && !sound.isDucked)
        sound.note(VOICES[id].note + (active.length > 4 && i % 3 === 0 ? 12 : 0), 0.28 + active.length * 0.03);
      setPing({ id, k: i });
    }, speed);
    return () => window.clearInterval(t);
  }, [active, soundOn]);

  const all = active.length === IDS.length;
  const toggleAll = () => {
    if (all) setActive([]);
    else {
      setActive(IDS);
      if (soundOn) sound.chord(IDS.map((id) => VOICES[id].note).sort((a, b) => a - b), 0.32, 0.05);
    }
  };

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>, id: VoiceId) => {
    drag.current = { id, moved: false, sx: e.clientX, sy: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    const box = stage.current?.getBoundingClientRect();
    if (!d || !box) return;
    if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 6) return;
    d.moved = true;
    const x = clamp(((e.clientX - box.left) / box.width) * 100, 8, 92);
    const y = clamp(((e.clientY - box.top) / box.height) * 100, 10, 90);
    setPos((p) => ({ ...p, [d.id]: { x, y } }));
  };
  const onPointerUp = () => {
    if (drag.current?.moved) suppress.current = true;
    drag.current = null;
  };
  const onKey = (e: KeyboardEvent<HTMLButtonElement>, id: VoiceId) => {
    const step = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -6], ArrowDown: [0, 6] }[e.key];
    if (!step) return;
    e.preventDefault();
    setPos((p) => ({ ...p, [id]: { x: clamp(p[id].x + step[0], 8, 92), y: clamp(p[id].y + step[1], 10, 90) } }));
  };

  const wash = active
    .map((id) => `radial-gradient(circle at ${pos[id].x}% ${pos[id].y}%, ${VOICES[id].color}88 0%, transparent 42%)`)
    .join(', ');
  const msg = message(active);

  return (
    <div className="eorbs wrap">
      <div className="eorbs__intro">
        <p className="kicker">Jouer</p>
        <h3 className="h3">Les émotions ont une couleur, et une voix</h3>
        <p className="muted">
          Vigilance, inquiétude, irritation, peine, gêne, compassion. Touchez-les pour les réveiller&nbsp;: chacune a sa
          couleur et sa note. Faites-les glisser pour les rapprocher.
        </p>
      </div>

      <div
        className={`eorbs__stage ${all ? 'is-full' : ''}`}
        ref={stage}
        style={{ '--n': active.length, backgroundImage: wash || undefined } as CSSProperties}
      >
        {/* des fils de lumière entre les émotions éveillées */}
        <svg className="eorbs__threads" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            {active.flatMap((a, i) =>
              active.slice(i + 1).map((b) => (
                <linearGradient
                  key={`${a}-${b}`}
                  id={`th-${a}-${b}`}
                  gradientUnits="userSpaceOnUse"
                  x1={pos[a].x}
                  y1={pos[a].y}
                  x2={pos[b].x}
                  y2={pos[b].y}
                >
                  <stop offset="0" stopColor={VOICES[a].color} />
                  <stop offset="1" stopColor={VOICES[b].color} />
                </linearGradient>
              )),
            )}
          </defs>
          {active.flatMap((a, i) =>
            active.slice(i + 1).map((b) => (
              <line
                key={`${a}-${b}`}
                x1={pos[a].x}
                y1={pos[a].y}
                x2={pos[b].x}
                y2={pos[b].y}
                stroke={`url(#th-${a}-${b})`}
                className="eorbs__thread"
                vectorEffect="non-scaling-stroke"
              />
            )),
          )}
        </svg>
        {IDS.map((id, i) => {
          const v = VOICES[id];
          const on = active.includes(id);
          return (
            <button
              key={id}
              type="button"
              className={`eorb ${on ? 'is-on' : ''} ${ping?.id === id ? 'is-ping' : ''} ${active[active.length - 1] === id ? 'is-last' : ''}`}
              data-k={ping?.id === id ? ping.k : undefined}
              style={{ '--c': v.color, '--x': `${pos[id].x}%`, '--y': `${pos[id].y}%`, '--i': i } as CSSProperties}
              aria-pressed={on}
              aria-label={`${v.name}${on ? ', éveillée' : ''}. Flèches pour la déplacer.`}
              onClick={() => {
                if (suppress.current) {
                  suppress.current = false;
                  return;
                }
                toggle(id);
              }}
              onPointerDown={(e) => onPointerDown(e, id)}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              onKeyDown={(e) => onKey(e, id)}
            >
              <span className="eorb__core" aria-hidden="true" key={ping?.id === id ? ping.k : 'still'} />
              <span className="eorb__name ui">{v.name}</span>
              {on && <span className="eorb__line">{v.line}</span>}
            </button>
          );
        })}
      </div>

      <div className="eorbs__foot">
        <div className="eorbs__msg" aria-live="polite">
          <p className="eorbs__big">{msg.big}</p>
          <p className="eorbs__small muted">{msg.small}</p>
        </div>
        <div className="eorbs__actions">
          <button type="button" className="btn btn--ghost" onClick={toggleAll}>
            {all ? 'Faire silence' : 'Tout ressentir à la fois'}
          </button>
          {!soundOn && (
            <button type="button" className="btn btn--ghost eorbs__sound" onClick={() => setSound(true)}>
              Activer le son pour les entendre
            </button>
          )}
        </div>
      </div>
      <p className="disclaimer eorbs__note">
        Une mise en forme, inspirée de la personnification des émotions&nbsp;: les couleurs et les notes illustrent, elles ne
        mesurent rien.
      </p>
    </div>
  );
}
