import { useMemo } from 'react';
import type { PathId } from '../data/paths';

/**
 * La scène du choix, dessinée comme une case de manga (SVG, dessin original) :
 * une soirée entre amis, une vidéo sur un téléphone, des rires — et vous, de dos.
 * L'état change selon la réaction choisie.
 */

type SceneState = 'idle' | PathId;

const INK = '#16101a';
const PAPER = '#f4eee4';

/** pseudo-aléatoire déterministe, pour que les traits ne bougent pas d'un rendu à l'autre */
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Lignes de concentration : de fins triangles qui convergent vers un point. */
function focusLines(cx: number, cy: number, inner: number, seed: number, n = 96) {
  const r = rng(seed);
  const out: string[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + (r() - 0.5) * 0.05;
    const r1 = inner + r() * 140;
    const r2 = 1500;
    const w = 0.004 + r() * 0.012;
    const p = (rad: number, ang: number) => `${(cx + Math.cos(ang) * rad).toFixed(1)},${(cy + Math.sin(ang) * rad).toFixed(1)}`;
    out.push(`${p(r1, a)} ${p(r2, a - w)} ${p(r2, a + w)}`);
  }
  return out;
}

type Face = 'laugh' | 'stunned';

function Head({ x, y, hair, face, tilt = 0 }: { x: number; y: number; hair: 'bob' | 'spiky' | 'short'; face: Face; tilt?: number }) {
  const hairPath = {
    bob: `M${x - 64},${y + 34} Q${x - 74},${y - 72} ${x},${y - 68} Q${x + 74},${y - 72} ${x + 64},${y + 34} L${x + 46},${y + 30} Q${x + 48},${y - 22} ${x + 4},${y - 26} Q${x - 30},${y - 4} ${x - 46},${y + 30} Z`,
    spiky: `M${x - 60},${y - 2} L${x - 56},${y - 62} L${x - 30},${y - 44} L${x - 18},${y - 92} L${x + 4},${y - 52} L${x + 30},${y - 88} L${x + 38},${y - 44} L${x + 66},${y - 60} L${x + 58},${y - 2} Q${x + 30},${y - 34} ${x - 4},${y - 22} Q${x - 36},${y - 30} ${x - 60},${y - 2} Z`,
    short: `M${x - 58},${y + 4} Q${x - 62},${y - 66} ${x + 2},${y - 64} Q${x + 62},${y - 62} ${x + 58},${y + 4} Q${x + 46},${y - 30} ${x + 14},${y - 30} L${x + 4},${y - 16} L${x - 8},${y - 32} Q${x - 42},${y - 28} ${x - 58},${y + 4} Z`,
  }[hair];
  return (
    <g transform={`rotate(${tilt} ${x} ${y})`}>
      <circle cx={x} cy={y} r={58} fill={PAPER} stroke={INK} strokeWidth={5} />
      <path d={hairPath} fill={INK} />
      {face === 'laugh' ? (
        <>
          <path d={`M${x - 34},${y + 6} L${x - 22},${y - 8} L${x - 10},${y + 6}`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
          <path d={`M${x + 10},${y + 6} L${x + 22},${y - 8} L${x + 34},${y + 6}`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
          <path d={`M${x - 20},${y + 20} Q${x},${y + 50} ${x + 20},${y + 20} Z`} fill={INK} />
          <path d={`M${x - 46},${y + 18} l8,-8 M${x - 40},${y + 22} l8,-8 M${x + 34},${y + 18} l8,-8 M${x + 40},${y + 22} l8,-8`} stroke={INK} strokeWidth={2.5} />
        </>
      ) : (
        <>
          <circle cx={x - 20} cy={y + 2} r={5} fill={INK} />
          <circle cx={x + 20} cy={y + 2} r={5} fill={INK} />
          <path d={`M${x - 10},${y + 30} L${x + 10},${y + 30}`} stroke={INK} strokeWidth={4} strokeLinecap="round" />
          <path d={`M${x + 52},${y - 40} q10,16 0,26 q-10,-10 0,-26 Z`} fill={PAPER} stroke={INK} strokeWidth={3} />
        </>
      )}
    </g>
  );
}

function Torso({ x, y, w = 92 }: { x: number; y: number; w?: number }) {
  return (
    <g>
      <path
        d={`M${x - w * 0.78},${y} Q${x - w},${y + 90} ${x - w * 1.05},${y + 250} L${x + w * 1.05},${y + 250} Q${x + w},${y + 90} ${x + w * 0.78},${y} Q${x},${y - 26} ${x - w * 0.78},${y} Z`}
        fill={PAPER}
        stroke={INK}
        strokeWidth={5}
        strokeLinejoin="round"
      />
      <path d={`M${x - 26},${y - 12} Q${x},${y + 22} ${x + 26},${y - 12}`} fill="none" stroke={INK} strokeWidth={4} />
    </g>
  );
}

function Laugh({ x, y, text, size = 64, rot = 0 }: { x: number; y: number; text: string; size?: number; rot?: number }) {
  return (
    <text
      x={x}
      y={y}
      transform={`rotate(${rot} ${x} ${y})`}
      className="manga__sfx"
      fontSize={size}
      fill={PAPER}
      stroke={INK}
      strokeWidth={7}
      paintOrder="stroke"
      strokeLinejoin="round"
    >
      {text}
    </text>
  );
}

export function MangaScene({ state, className = '' }: { state: SceneState; className?: string }) {
  const lines = useMemo(
    () => (state === 'dire' ? focusLines(330, 470, 300, 7) : focusLines(1110, 300, 210, 3)),
    [state],
  );
  const friendsFace: Face = state === 'dire' ? 'stunned' : 'laugh';

  return (
    <svg viewBox="0 0 1600 900" className={`manga ${className}`} aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <defs>
        <pattern id="mg-dots" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <circle cx="5" cy="5" r="2.1" fill={INK} />
        </pattern>
        <pattern id="mg-dots-w" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <circle cx="4.5" cy="4.5" r="1.4" fill={PAPER} />
        </pattern>
        <linearGradient id="mg-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.45" stopColor="#000" />
          <stop offset="1" stopColor="#fff" />
        </linearGradient>
        <mask id="mg-mask-low">
          <rect width="1600" height="900" fill="url(#mg-fade)" />
        </mask>
        <radialGradient id="mg-glow">
          <stop offset="0" stopColor="#fff" stopOpacity="1" />
          <stop offset="0.55" stopColor="#fff" stopOpacity="0.85" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <filter id="mg-ink" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" />
          <feDisplacementMap in="SourceGraphic" scale="3.5" />
        </filter>
      </defs>

      {/* papier et trame */}
      <rect width="1600" height="900" fill={PAPER} />
      <rect width="1600" height="900" fill="url(#mg-dots)" mask="url(#mg-mask-low)" opacity="0.55" />

      {/* lignes de concentration */}
      <g fill={INK} opacity={0.88}>
        {lines.map((pts, i) => (
          <polygon key={i} points={pts} />
        ))}
      </g>

      {/* la lumière du téléphone, sous les personnages */}
      <circle cx="1112" cy="300" r={state === 'dire' ? 80 : 150} fill="url(#mg-glow)" />

      <g filter="url(#mg-ink)">
        {/* le canapé */}
        <path
          d="M610,520 Q600,470 650,465 L1360,465 Q1410,470 1400,520 L1400,700 L610,700 Z"
          fill={PAPER}
          stroke={INK}
          strokeWidth={6}
        />
        <path d="M570,640 Q560,600 610,598 L1400,598 Q1450,600 1440,640 L1440,820 L570,820 Z" fill={PAPER} stroke={INK} strokeWidth={6} />
        <rect x="570" y="700" width="870" height="120" fill="url(#mg-dots)" opacity="0.5" />
        <path d="M1005,600 L1005,700" stroke={INK} strokeWidth={4} />

        {/* les amis */}
        <Torso x={830} y={460} />
        <Head x={830} y={390} hair="bob" face={friendsFace} tilt={state === 'dire' ? 0 : -8} />

        <Torso x={1010} y={440} w={98} />
        <Head x={1010} y={368} hair="spiky" face={friendsFace} tilt={state === 'dire' ? 0 : 4} />
        {/* le bras qui tend le téléphone */}
        <path d="M1080,480 Q1130,430 1112,352" fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" />
        <path d="M1080,480 Q1130,430 1112,352" fill="none" stroke={PAPER} strokeWidth={20} strokeLinecap="round" />

        <Torso x={1210} y={470} />
        <Head x={1210} y={398} hair="short" face={friendsFace} tilt={state === 'dire' ? 0 : 10} />
      </g>

      {/* le téléphone et sa lumière */}
      <rect x="1084" y="250" width="56" height="96" rx="10" fill={INK} />
      <rect x="1090" y="258" width="44" height="78" rx="4" fill="#fff" />
      <path d="M1104,284 L1124,297 L1104,310 Z" fill={INK} />

      {/* les rires */}
      {state !== 'dire' && (
        <g>
          <Laugh x={640} y={250} text="HA HA" rot={-12} />
          <Laugh x={1270} y={240} text="HAHAHA" size={70} rot={9} />
          {state === 'taire' && <Laugh x={900} y={170} text="HA HA HA !" size={58} rot={-4} />}
          <path d="M770,330 q-16,-12 -10,-30 M760,350 q-22,-8 -26,-28 M1272,340 q18,-10 14,-30 M1282,362 q24,-6 30,-26" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
        </g>
      )}
      {state === 'dire' && (
        <g>
          <ellipse cx="900" cy="290" rx="56" ry="38" fill={PAPER} stroke={INK} strokeWidth={4} />
          <text x="900" y="302" textAnchor="middle" className="manga__dots" fontSize={40} fill={INK}>
            …
          </text>
          <ellipse cx="1290" cy="282" rx="56" ry="38" fill={PAPER} stroke={INK} strokeWidth={4} />
          <text x="1290" y="294" textAnchor="middle" className="manga__dots" fontSize={40} fill={INK}>
            …
          </text>
        </g>
      )}

      {/* vous, de dos, au premier plan */}
      <g filter="url(#mg-ink)">
        <path d="M-20,900 L-20,770 Q40,650 220,650 Q330,700 440,650 Q620,650 690,770 L710,900 Z" fill="#1d1622" stroke={INK} strokeWidth={6} />
        <path d="M-20,900 L-20,770 Q40,650 220,650 Q330,700 440,650 Q620,650 690,770 L710,900 Z" fill="url(#mg-dots-w)" opacity="0.18" />
        <path d="M200,700 Q260,760 240,900 M470,700 Q420,770 440,900" fill="none" stroke="#5a4a66" strokeWidth={4} />
        <circle cx="330" cy="520" r="150" fill={INK} />
        <path d="M230,430 Q300,380 380,400 M250,470 Q320,430 400,440 M262,510 Q330,478 410,486" fill="none" stroke={PAPER} strokeWidth={5} strokeLinecap="round" opacity="0.55" />
      </g>

      {state === 'taire' && (
        <g className="manga__gloom">
          {Array.from({ length: 22 }).map((_, i) => (
            <path key={i} d={`M${185 + i * 14},${300 + (i % 3) * 8} L${185 + i * 14},${380 + (i % 4) * 10}`} stroke={INK} strokeWidth={3} opacity={0.75} />
          ))}
          <path d="M190,300 q20,-40 50,-10 q20,-40 55,-8 q25,-38 60,-4 q30,-30 55,6 q30,-14 40,22" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
          <ellipse cx="610" cy="400" rx="150" ry="62" fill={PAPER} stroke={INK} strokeWidth={4} strokeDasharray="12 9" />
          <path d="M490,430 Q450,460 430,470" fill="none" stroke={INK} strokeWidth={4} strokeDasharray="10 8" />
          <text x="610" y="414" textAnchor="middle" className="manga__speech" fontSize={36} fill={INK}>
            … ça va.
          </text>
        </g>
      )}
      {state === 'dire' && (
        <g>
          <ellipse cx="520" cy="228" rx="275" ry="98" fill={PAPER} stroke={INK} strokeWidth={5} />
          <path d="M400,312 L372,382 L452,318" fill={PAPER} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M404,316 L448,318" stroke={PAPER} strokeWidth={8} />
          <text x="520" y="216" textAnchor="middle" className="manga__speech" fontSize={36} fill={INK}>
            Est-ce qu’on peut arrêter ?
          </text>
          <text x="520" y="262" textAnchor="middle" className="manga__speech" fontSize={36} fill={INK}>
            Ça me met mal à l’aise.
          </text>
        </g>
      )}

      {/* bord de case */}
      <rect x="6" y="6" width="1588" height="888" fill="none" stroke={INK} strokeWidth={12} />
    </svg>
  );
}
