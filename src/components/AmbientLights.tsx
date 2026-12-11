import { useEffect, useRef, type CSSProperties } from 'react';
import { VOICES } from '../data/interactions';
import { usePrefs } from '../lib/prefs';

const LIGHTS = Object.values(VOICES).map((v, i) => ({
  c: v.color,
  x: [8, 82, 46, 18, 70, 92][i],
  y: [24, 14, 62, 84, 78, 46][i],
  s: [26, 22, 30, 20, 24, 18][i],
}));

/**
 * Des lumières d'émotions qui flottent en fond, sur tout le récit : les six
 * couleurs du chœur, très diffuses. Elles dérivent lentement et s'écartent un
 * peu sous la souris. Purement décoratif.
 */
export function AmbientLights() {
  const ref = useRef<HTMLDivElement>(null);
  const { reduceMotion } = usePrefs();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduceMotion) return;
    let raf = 0;
    let tx = 0;
    let ty = 0;
    const onMove = (e: PointerEvent) => {
      tx = e.clientX / innerWidth - 0.5;
      ty = e.clientY / innerHeight - 0.5;
      if (!raf)
        raf = requestAnimationFrame(() => {
          raf = 0;
          el.style.setProperty('--mx', tx.toFixed(3));
          el.style.setProperty('--my', ty.toFixed(3));
        });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, [reduceMotion]);

  return (
    <div className="ambient" ref={ref} aria-hidden="true">
      {LIGHTS.map((l, i) => (
        <span
          key={l.c}
          className="ambient__light"
          style={{ '--c': l.c, '--x': `${l.x}%`, '--y': `${l.y}%`, '--s': `${l.s}vmax`, '--i': i } as CSSProperties}
        />
      ))}
    </div>
  );
}
