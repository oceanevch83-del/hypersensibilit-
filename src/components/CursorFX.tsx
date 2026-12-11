import { useEffect, useRef } from 'react';
import { VOICES } from '../data/interactions';
import { usePrefs } from '../lib/prefs';
import { sound } from '../lib/sound';

const COLORS = Object.values(VOICES).map((v) => v.color);
const NOTES = [62, 64, 66, 69, 71, 74, 76];
const RGB = COLORS.map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
const rgba = (c: number[], a: number) => `rgba(${c[0] | 0}, ${c[1] | 0}, ${c[2] | 0}, ${a})`;

interface Mote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number; // 1 → 0
  decay: number;
  r: number;
  c: string;
}
interface Ring {
  x: number;
  y: number;
  t: number; // 0 → 1
  c: string;
}

/**
 * Le curseur des émotions : une petite lumière qui suit la souris avec un léger
 * retard, respire et glisse lentement d'une couleur d'émotion à l'autre,
 * une traînée de poussières aux couleurs des émotions, et, à chaque clic,
 * une onde et un éclat de couleurs (avec une note de piano si le son est actif).
 * Rien n'est intercepté : le curseur du système reste visible et utilisable.
 */
export function CursorFX() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { reduceMotion, soundOn } = usePrefs();
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;

  useEffect(() => {
    if (reduceMotion) return;
    const cv = canvas.current;
    const ctx = cv?.getContext('2d');
    if (!cv || !ctx) return;

    let w = 0;
    let h = 0;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const resize = () => {
      w = innerWidth;
      h = innerHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const motes: Mote[] = [];
    const rings: Ring[] = [];
    const mouse = { x: -100, y: -100, on: false, hover: false };
    const ring = { x: -100, y: -100, r: 10 };
    const col = [...RGB[0]];
    let colorIdx = 0;
    let lastSpawn = 0;
    let raf = 0;
    let running = false;

    const spawn = (x: number, y: number, n: number, speed: number, big = false) => {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = speed * (0.3 + Math.random());
        motes.push({
          x,
          y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s - (big ? 0.6 : 0.15),
          life: 1,
          decay: big ? 0.012 + Math.random() * 0.012 : 0.02 + Math.random() * 0.02,
          r: big ? 2 + Math.random() * 3.5 : 1 + Math.random() * 1.8,
          c: COLORS[(colorIdx + i) % COLORS.length],
        });
      }
      if (motes.length > 260) motes.splice(0, motes.length - 260);
    };

    const frame = () => {
      ctx.clearRect(0, 0, w, h);
      // la lumière qui suit : un cœur vif, un halo diffus, sans contour
      if (mouse.on) {
        const t = performance.now() / 1000;
        ring.x += (mouse.x - ring.x) * 0.14;
        ring.y += (mouse.y - ring.y) * 0.14;
        ring.r += ((mouse.hover ? 17 : 10) - ring.r) * 0.15;
        // la couleur glisse d'une émotion à l'autre (6 s par émotion)
        const f = (t / 6) % RGB.length;
        const c0 = RGB[Math.floor(f)];
        const c1 = RGB[(Math.floor(f) + 1) % RGB.length];
        const k = f % 1;
        for (let j = 0; j < 3; j++) col[j] += (c0[j] + (c1[j] - c0[j]) * k - col[j]) * 0.08;
        const r = ring.r * (1 + Math.sin(t * 2.4) * 0.08);
        ctx.globalCompositeOperation = 'lighter';
        const halo = ctx.createRadialGradient(ring.x, ring.y, 0, ring.x, ring.y, r * 5);
        halo.addColorStop(0, rgba(col, 0.32));
        halo.addColorStop(0.35, rgba(col, 0.12));
        halo.addColorStop(1, rgba(col, 0));
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, r * 5, 0, Math.PI * 2);
        ctx.fill();
        const core = ctx.createRadialGradient(ring.x - r * 0.15, ring.y - r * 0.2, 0, ring.x, ring.y, r);
        core.addColorStop(0, 'rgba(255, 248, 238, 0.9)');
        core.addColorStop(0.3, rgba(col, 0.75));
        core.addColorStop(1, rgba(col, 0));
        ctx.fillStyle = core;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
      }
      // ondes des clics
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        r.t += 0.022;
        if (r.t >= 1) {
          rings.splice(i, 1);
          continue;
        }
        const e = 1 - Math.pow(1 - r.t, 3);
        ctx.strokeStyle = r.c + Math.round((1 - r.t) * 200).toString(16).padStart(2, '0');
        ctx.lineWidth = 2 * (1 - r.t) + 0.5;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 8 + e * 90, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(r.x, r.y, 4 + e * 52, 0, Math.PI * 2);
        ctx.stroke();
      }
      // poussières d'émotions
      for (let i = motes.length - 1; i >= 0; i--) {
        const m = motes[i];
        m.x += m.vx;
        m.y += m.vy;
        m.vx *= 0.96;
        m.vy = m.vy * 0.96 - 0.01;
        m.life -= m.decay;
        if (m.life <= 0) {
          motes.splice(i, 1);
          continue;
        }
        const mr = m.r * (0.6 + m.life * 0.4);
        ctx.globalAlpha = m.life * 0.35;
        ctx.fillStyle = m.c;
        ctx.beginPath();
        ctx.arc(m.x, m.y, mr * 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = m.life * 0.9;
        ctx.beginPath();
        ctx.arc(m.x, m.y, mr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // la lumière respire tant que la souris est sur la page
      if (motes.length || rings.length || mouse.on) {
        raf = requestAnimationFrame(frame);
      } else {
        running = false;
      }
    };
    const wake = () => {
      if (!running && !document.hidden) {
        running = true;
        raf = requestAnimationFrame(frame);
      }
    };

    const isUI = (t: EventTarget | null) =>
      !!(t as HTMLElement | null)?.closest?.('a, button, input, select, textarea, [role="tab"], [role="button"], .eorb');

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      if (!mouse.on) {
        ring.x = e.clientX;
        ring.y = e.clientY;
      }
      mouse.on = true;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.hover = isUI(e.target);
      const now = performance.now();
      if (now - lastSpawn > 45) {
        lastSpawn = now;
        colorIdx = (colorIdx + 1) % (COLORS.length * 8);
        spawn(e.clientX, e.clientY, 1, 0.5);
      }
      wake();
    };
    const onDown = (e: PointerEvent) => {
      const ui = isUI(e.target);
      const c = COLORS[Math.floor(Math.random() * COLORS.length)];
      rings.push({ x: e.clientX, y: e.clientY, t: 0, c });
      spawn(e.clientX, e.clientY, ui ? 6 : 16, ui ? 1.6 : 2.6, true);
      if (!ui && soundRef.current) sound.note(NOTES[Math.floor(Math.random() * NOTES.length)], 0.3);
      wake();
    };
    const onLeave = () => {
      mouse.on = false;
      wake();
    };
    const onVis = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        running = false;
      } else wake();
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', onVis);
      ctx.clearRect(0, 0, w, h);
    };
  }, [reduceMotion]);

  if (reduceMotion) return null;
  return <canvas ref={canvas} className="cursor-fx" aria-hidden="true" />;
}
