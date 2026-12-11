import { useMemo } from 'react';
import type { PathId } from '../data/paths';
import './manga.css';

/**
 * La scène du choix, dessinée façon manga / dessin animé (SVG original) :
 * une soirée entre amis, une vidéo sur un téléphone, des rires — et vous, de dos.
 * Les personnages bougent (rires, lumière, respiration) ; la scène change
 * selon la réaction choisie.
 */

type SceneState = 'idle' | PathId;
type Expr = 'laugh' | 'stunned';
type Hair = 'long' | 'spiky' | 'short';

const INK = '#24152c';
const SKIN = '#ffd9c4';
const SKIN_SH = '#f1b39b';

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Lignes de vitesse : fins triangles qui convergent vers un point. */
function speedLines(cx: number, cy: number, inner: number, seed: number, n = 70) {
  const r = rng(seed);
  const out: string[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + (r() - 0.5) * 0.06;
    const r1 = inner + r() * 160;
    const w = 0.004 + r() * 0.01;
    const p = (rad: number, ang: number) => `${(cx + Math.cos(ang) * rad).toFixed(1)},${(cy + Math.sin(ang) * rad).toFixed(1)}`;
    out.push(`${p(r1, a)} ${p(1600, a - w)} ${p(1600, a + w)}`);
  }
  return out;
}

const HAIR: Record<Hair, { back?: string; front: string; shine: string; extra?: string }> = {
  long: {
    back: 'M-62,-20 C-72,-86 72,-86 62,-20 L68,74 C52,86 40,66 44,44 L-44,44 C-40,66 -52,86 -68,74 Z',
    front: 'M-58,-12 C-60,-70 60,-74 58,-12 L46,-22 L38,-2 L24,-28 L10,-6 L-6,-30 L-20,-6 L-34,-28 L-46,-2 Z',
    shine: 'M-30,-52 Q0,-64 30,-52',
  },
  spiky: {
    front:
      'M-56,-8 L-72,-40 L-48,-46 L-62,-82 L-28,-66 L-24,-106 L2,-72 L26,-106 L32,-66 L66,-82 L52,-46 L76,-40 L56,-8 L42,-22 L32,-2 L18,-28 L4,-6 L-10,-30 L-22,-4 L-36,-28 L-46,-2 Z',
    shine: 'M-28,-58 L-12,-50 M10,-62 L24,-52',
  },
  short: {
    front: 'M-56,-6 C-64,-72 64,-76 56,-6 L44,-20 L34,-2 L20,-24 L6,-4 L-8,-26 L-22,-4 L-36,-22 L-46,-2 Z',
    shine: 'M-26,-50 Q0,-60 26,-50',
    extra: 'M4,-66 C10,-100 38,-96 28,-78 C20,-90 12,-86 4,-66 Z',
  },
};

/** Une tête de personnage d'anime, dessinée autour de (0, 0). */
function Head({ hair, color, expr, iris = '#5b7fd6' }: { hair: Hair; color: string; expr: Expr; iris?: string }) {
  const h = HAIR[hair];
  return (
    <g>
      {h.back && <path d={h.back} fill={color} stroke={INK} strokeWidth={4} strokeLinejoin="round" />}
      <path d="M-14,52 L-14,78 L14,78 L14,52 Z" fill={SKIN_SH} stroke={INK} strokeWidth={3} />
      <path d="M-52,0 C-66,-6 -68,22 -52,24 M52,0 C66,-6 68,22 52,24" fill={SKIN} stroke={INK} strokeWidth={3.5} />
      <path d="M-52,-18 C-54,22 -30,58 0,66 C30,58 54,22 52,-18 C50,-64 -50,-64 -52,-18 Z" fill={SKIN} stroke={INK} strokeWidth={4} />
      <path d="M22,-50 C52,-40 56,16 26,56 C44,50 52,20 52,-18 C52,-40 40,-52 22,-50 Z" fill={SKIN_SH} opacity={0.75} />
      <ellipse cx={-33} cy={24} rx={11} ry={5.5} fill="#ff8fa3" opacity={0.7} />
      <ellipse cx={33} cy={24} rx={11} ry={5.5} fill="#ff8fa3" opacity={0.7} />
      <path d="M2,14 L-2,20" stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
      {expr === 'laugh' ? (
        <>
          <path d="M-38,4 Q-25,-14 -12,4 M12,4 Q25,-14 38,4" fill="none" stroke={INK} strokeWidth={5.5} strokeLinecap="round" />
          <path d="M-20,28 Q0,60 20,28 Z" fill="#7a1f2b" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
          <path d="M-10,43 Q0,53 10,43 Q0,38 -10,43 Z" fill="#ff7b8a" />
          <path d="M-46,8 q-6,8 -2,14 q6,-4 2,-14 Z M46,8 q6,8 2,14 q-6,-4 -2,-14 Z" fill="#9fd8ff" stroke={INK} strokeWidth={1.5} />
        </>
      ) : (
        <>
          <ellipse cx={-24} cy={4} rx={12} ry={15} fill="#fff" stroke={INK} strokeWidth={3} />
          <ellipse cx={24} cy={4} rx={12} ry={15} fill="#fff" stroke={INK} strokeWidth={3} />
          <ellipse cx={-23} cy={7} rx={8} ry={11} fill={iris} />
          <ellipse cx={25} cy={7} rx={8} ry={11} fill={iris} />
          <ellipse cx={-23} cy={9} rx={4} ry={6} fill={INK} />
          <ellipse cx={25} cy={9} rx={4} ry={6} fill={INK} />
          <circle cx={-27} cy={1} r={3.4} fill="#fff" />
          <circle cx={21} cy={1} r={3.4} fill="#fff" />
          <path d="M-38,-22 Q-25,-32 -12,-25 M12,-25 Q25,-32 38,-22" fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
          <path d="M-8,38 Q0,33 8,38" fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
          <path className="mg-sweat" d="M54,-34 q12,18 0,28 q-12,-10 0,-28 Z" fill="#bfe6ff" stroke={INK} strokeWidth={2.5} />
        </>
      )}
      <path d={h.front} fill={color} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {h.extra && <path d={h.extra} fill={color} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />}
      <path d={h.shine} fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.45} />
    </g>
  );
}

function Body({ color, shade }: { color: string; shade: string }) {
  return (
    <g>
      <path d="M-72,72 C-98,92 -106,160 -112,270 L112,270 C106,160 98,92 72,72 C40,62 -40,62 -72,72 Z" fill={color} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M40,70 C80,90 96,160 100,270 L112,270 C106,160 98,92 72,72 Z" fill={shade} opacity={0.8} />
      <path d="M-26,66 Q0,94 26,66" fill="none" stroke={INK} strokeWidth={3.5} />
    </g>
  );
}

function Sfx({ x, y, text, size = 66, rot = 0, color = '#ffcf5a', delay = 0 }: { x: number; y: number; text: string; size?: number; rot?: number; color?: string; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <text className="mg-sfx" style={{ animationDelay: `${delay}s` }} fontSize={size} fill={color} stroke={INK} strokeWidth={9} paintOrder="stroke" strokeLinejoin="round">
        {text}
      </text>
    </g>
  );
}

export function MangaScene({ state, className = '' }: { state: SceneState; className?: string }) {
  const dire = state === 'dire';
  const lines = useMemo(() => (dire ? speedLines(330, 460, 300, 7) : speedLines(1135, 290, 190, 3)), [dire]);
  const expr: Expr = dire ? 'stunned' : 'laugh';
  const laughCls = dire ? '' : 'mg-laugh';

  return (
    <svg viewBox="0 0 1600 900" className={`manga manga--${state} ${className}`} aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="mg-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b2457" />
          <stop offset="1" stopColor="#5a3266" />
        </linearGradient>
        <radialGradient id="mg-lamp" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffcf7a" stopOpacity="0.75" />
          <stop offset="1" stopColor="#ffcf7a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="mg-phone" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#eaf6ff" stopOpacity="1" />
          <stop offset="0.4" stopColor="#bfe3ff" stopOpacity="0.7" />
          <stop offset="1" stopColor="#bfe3ff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="mg-aura" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={dire ? '#ffd27a' : '#2a1036'} stopOpacity={dire ? 0.65 : 0.8} />
          <stop offset="1" stopColor={dire ? '#ffd27a' : '#2a1036'} stopOpacity="0" />
        </radialGradient>
        <pattern id="mg-tone" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <circle cx="4.5" cy="4.5" r="1.7" fill={INK} />
        </pattern>
      </defs>

      {/* la pièce */}
      <rect width="1600" height="900" fill="url(#mg-wall)" />
      <g>
        <rect x="1240" y="70" width="280" height="250" rx="6" fill="#1b2556" stroke={INK} strokeWidth={6} />
        <circle cx="1440" cy="140" r="34" fill="#fff4c9" />
        <circle cx="1454" cy="132" r="30" fill="#1b2556" />
        <path d="M1380,70 L1380,320 M1240,195 L1520,195" stroke="#f4e6d8" strokeWidth={10} />
        <path d="M1218,60 C1250,160 1236,260 1250,340 L1214,340 L1206,60 Z M1542,60 C1510,160 1524,260 1510,340 L1546,340 L1554,60 Z" fill="#b94a6a" stroke={INK} strokeWidth={4} />
        {[1270, 1300, 1330, 1470, 1500].map((x, i) => (
          <circle key={x} cx={x} cy={110 + (i % 3) * 40} r={2.5} fill="#fff4c9" opacity={0.8} />
        ))}
      </g>
      <circle cx="560" cy="250" r="260" fill="url(#mg-lamp)" />
      <rect y="690" width="1600" height="210" fill="#4a2a4e" />
      <rect y="690" width="1600" height="210" fill="url(#mg-tone)" opacity={0.18} />

      {/* lignes de vitesse */}
      <g className="mg-lines" fill={dire ? '#ffe2a8' : '#ffffff'} opacity={dire ? 0.5 : 0.32}>
        {lines.map((pts, i) => (
          <polygon key={i} points={pts} />
        ))}
      </g>

      {/* le canapé */}
      <path d="M610,520 Q600,470 650,465 L1360,465 Q1410,470 1400,520 L1400,700 L610,700 Z" fill="#c95f6a" stroke={INK} strokeWidth={6} />
      <path d="M570,640 Q560,600 610,598 L1400,598 Q1450,600 1440,640 L1440,820 L570,820 Z" fill="#d97380" stroke={INK} strokeWidth={6} />
      <rect x="572" y="720" width="866" height="98" fill="#a64a58" opacity={0.75} />
      <rect x="572" y="720" width="866" height="98" fill="url(#mg-tone)" opacity={0.25} />
      <path d="M1005,600 L1005,720" stroke={INK} strokeWidth={4} />

      {/* la lumière du téléphone */}
      <circle className="mg-glow" cx="1135" cy="290" r={dire ? 90 : 170} fill="url(#mg-phone)" />

      {/* les amis */}
      <g transform="translate(830 390)">
        <g className={laughCls} style={{ animationDelay: '0.05s' }}>
          <g transform="translate(0 0)">
            <Body color="#4fb39d" shade="#2f8a77" />
          </g>
          <g transform={`rotate(${dire ? 0 : -8})`}>
            <Head hair="long" color="#7b4fc4" expr={expr} iris="#7b4fc4" />
          </g>
        </g>
      </g>
      <g transform="translate(1010 368)">
        <g className={laughCls} style={{ animationDelay: '0.18s' }}>
          <Body color="#e5584a" shade="#b83a32" />
          <path d="M70,86 C116,70 134,20 122,-34" fill="none" stroke={INK} strokeWidth={38} strokeLinecap="round" />
          <path d="M70,86 C116,70 134,20 122,-34" fill="none" stroke="#e5584a" strokeWidth={28} strokeLinecap="round" />
          <g transform={`rotate(${dire ? 0 : 5})`}>
            <Head hair="spiky" color="#f6b04a" expr={expr} iris="#3a8f6a" />
          </g>
        </g>
      </g>
      <g transform="translate(1210 398)">
        <g className={laughCls} style={{ animationDelay: '0.1s' }}>
          <Body color="#f4d35e" shade="#d3ad3a" />
          <path d="M-74,150 Q0,190 74,150" fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" />
          <path d="M-74,150 Q0,190 74,150" fill="none" stroke="#f4d35e" strokeWidth={20} strokeLinecap="round" />
          <g transform={`rotate(${dire ? 0 : 10})`}>
            <Head hair="short" color="#2f4682" expr={expr} iris="#2f4682" />
          </g>
        </g>
      </g>

      {/* le téléphone, dans la main */}
      <g transform="translate(1135 290) rotate(-8)">
        <rect x="-28" y="-48" width="56" height="96" rx="10" fill={INK} />
        <rect x="-22" y="-40" width="44" height="78" rx="4" fill="#eaf6ff" className="mg-screen" />
        <path d="M-7,-12 L13,0 L-7,12 Z" fill={INK} />
        <circle cx="-6" cy="58" r="20" fill={SKIN} stroke={INK} strokeWidth={4} />
      </g>

      {/* les rires, ou le silence */}
      {!dire ? (
        <g>
          <Sfx x={600} y={235} text="HA HA" rot={-12} />
          <Sfx x={1240} y={230} text="HAHAHA" size={72} rot={9} color="#ff9470" delay={0.3} />
          {state === 'taire' && <Sfx x={880} y={160} text="HA HA HA !" size={60} rot={-4} color="#9fe0ff" delay={0.15} />}
          <path className="mg-tick" d="M760,320 q-16,-12 -10,-30 M748,340 q-22,-8 -26,-28 M1290,330 q18,-10 14,-30 M1300,352 q24,-6 30,-26" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
        </g>
      ) : (
        <g>
          {[
            [905, 292],
            [1300, 288],
          ].map(([x, y]) => (
            <g key={x}>
              <ellipse cx={x} cy={y} rx="58" ry="40" fill="#fff" stroke={INK} strokeWidth={4} />
              <text x={x} y={y + 12} textAnchor="middle" className="mg-dots" fontSize={42} fill={INK}>
                …
              </text>
            </g>
          ))}
        </g>
      )}

      {/* vous, de dos, au premier plan */}
      <circle cx="330" cy="560" r="330" fill="url(#mg-aura)" />
      <g className="mg-breath">
        <path d="M-20,900 L-20,770 Q40,650 220,650 Q330,700 440,650 Q620,650 690,770 L710,900 Z" fill="#ff8a65" stroke={INK} strokeWidth={6} />
        <path d="M430,660 Q620,650 690,770 L710,900 L520,900 Q540,760 430,660 Z" fill="#d9654a" opacity={0.85} />
        <path d="M180,672 C230,624 430,624 480,672 C430,712 230,712 180,672 Z" fill="#c75540" stroke={INK} strokeWidth={5} />
        <path d="M240,720 Q262,790 246,900 M430,720 Q410,790 430,900" fill="none" stroke={INK} strokeWidth={4} opacity={0.6} />
        <g transform="translate(330 500) scale(2.35)">
          <path d="M-14,48 L-14,72 L14,72 L14,48 Z" fill={SKIN_SH} stroke={INK} strokeWidth={2} />
          <path d="M-58,0 C-70,-4 -70,22 -56,26 M58,0 C70,-4 70,22 56,26" fill={SKIN} stroke={INK} strokeWidth={2.2} />
          <path d="M-60,-8 C-66,-80 66,-84 62,-8 C66,40 40,66 0,68 C-40,66 -66,40 -60,-8 Z" fill="#3b2a4a" stroke={INK} strokeWidth={2.6} />
          <path d="M-60,30 L-52,58 L-40,44 L-30,66 L-16,52 L0,70 L16,52 L30,66 L40,44 L52,58 L60,30" fill="#3b2a4a" stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
          <path d="M-34,-50 Q-4,-64 28,-52 M-44,-30 Q-8,-46 36,-34" fill="none" stroke="#a78bd0" strokeWidth={3.2} strokeLinecap="round" opacity={0.8} />
        </g>
      </g>

      {state === 'taire' && (
        <g>
          <g className="mg-gloom">
            {Array.from({ length: 20 }).map((_, i) => (
              <path key={i} d={`M${190 + i * 15},${232 + (i % 3) * 8} L${190 + i * 15},${272 + (i % 4) * 8}`} stroke="#8d7bb3" strokeWidth={4} strokeLinecap="round" opacity={0.85} />
            ))}
          </g>
          <path d="M186,226 q20,-42 52,-12 q20,-42 56,-8 q26,-40 62,-4 q30,-32 56,6 q30,-14 40,22 Z" fill="#4a3a66" stroke={INK} strokeWidth={5} strokeLinecap="round" />
          <ellipse cx="620" cy="410" rx="150" ry="62" fill="#fff" stroke={INK} strokeWidth={4} strokeDasharray="12 9" />
          <path d="M500,440 Q462,470 440,478" fill="none" stroke={INK} strokeWidth={4} strokeDasharray="10 8" />
          <text x="620" y="424" textAnchor="middle" className="mg-speech" fontSize={36} fill={INK}>
            … ça va.
          </text>
        </g>
      )}
      {dire && (
        <g className="mg-bubble">
          <ellipse cx="520" cy="228" rx="275" ry="98" fill="#fff" stroke={INK} strokeWidth={5} />
          <path d="M400,312 L372,382 L452,318" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M404,316 L448,318" stroke="#fff" strokeWidth={8} />
          <text x="520" y="216" textAnchor="middle" className="mg-speech" fontSize={36} fill={INK}>
            Est-ce qu’on peut arrêter ?
          </text>
          <text x="520" y="262" textAnchor="middle" className="mg-speech" fontSize={36} fill={INK}>
            Ça me met mal à l’aise.
          </text>
        </g>
      )}

      {/* bord de case */}
      <rect x="6" y="6" width="1588" height="888" fill="none" stroke={INK} strokeWidth={12} />
    </svg>
  );
}
