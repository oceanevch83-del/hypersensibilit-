import { useEffect, useRef } from 'react';
import { usePrefs } from '../lib/prefs';
import { world } from '../lib/world';

/**
 * Le monde intérieur : un fond vivant, dessiné en WebGL (shader original),
 * fil conducteur visuel de tout le récit.
 * - À l'ouverture : une silhouette humaine, les mains sur la tête, traversée
 *   de flux de couleurs ; de sa tête s'échappent des traînées lumineuses.
 * - Ensuite, la silhouette s'efface et les flux changent selon la séquence :
 *   des courants organisés (définir), une saturation de couches rapides (trop
 *   intense), des couleurs éteintes au mouvement saccadé (s'endurcir), des
 *   flux intenses mais harmonieux (la force), une composition apaisée (fin).
 * Purement décoratif. Image fixe si les animations sont réduites.
 */

interface Params {
  bg: number;
  sat: number;
  speed: number;
  warp: number;
  step: number;
  dim: number;
  chaos: number;
  order: number;
  fig: number;
}

const MOODS: Record<string, Params> = {
  ouverture: { bg: 0.5, sat: 1.15, speed: 0.6, warp: 1, step: 0, dim: 1, chaos: 0.35, order: 0.35, fig: 1 },
  definir: { bg: 1, sat: 1, speed: 0.5, warp: 0.7, step: 0, dim: 0.75, chaos: 0.15, order: 0.75, fig: 0 },
  intense: { bg: 1, sat: 1.3, speed: 1.15, warp: 1.7, step: 0, dim: 0.85, chaos: 1, order: 0, fig: 0 },
  froid: { bg: 1, sat: 0.12, speed: 0.35, warp: 0.35, step: 1, dim: 0.5, chaos: 0, order: 0.9, fig: 0 },
  chaleur: { bg: 1, sat: 1.2, speed: 0.45, warp: 0.6, step: 0, dim: 0.8, chaos: 0.2, order: 1, fig: 0 },
  apaise: { bg: 1, sat: 0.95, speed: 0.28, warp: 0.5, step: 0, dim: 0.7, chaos: 0.1, order: 0.85, fig: 0 },
};

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;
uniform float uTime, uBg, uFig, uEnter, uZoom, uSat, uSpeed, uWarp, uStep, uDim, uChaos, uOrder, uFigScale, uFigY;
uniform vec2 uMouse;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = m * p + 3.1; a *= 0.5; }
  return v;
}
// rose fluo, violet électrique, cyan, jaune solaire, orange, rouge
vec3 neon(float t) {
  t = fract(t) * 6.0;
  vec3 c = mix(vec3(1.0, 0.16, 0.6), vec3(0.55, 0.16, 1.0), smoothstep(0.0, 1.0, t));
  c = mix(c, vec3(0.1, 0.85, 1.0), smoothstep(1.0, 2.0, t));
  c = mix(c, vec3(1.0, 0.86, 0.22), smoothstep(2.0, 3.0, t));
  c = mix(c, vec3(1.0, 0.45, 0.1), smoothstep(3.0, 4.0, t));
  c = mix(c, vec3(1.0, 0.1, 0.22), smoothstep(4.0, 5.0, t));
  c = mix(c, vec3(1.0, 0.16, 0.6), smoothstep(5.0, 6.0, t));
  return c;
}
float smin(float a, float b, float k) { float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0); return mix(b, a, h) - k * h * (1.0 - h); }
float sdCap(vec2 p, vec2 a, vec2 b, float r) { vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return length(pa - ba * h) - r; }
float sdTrap(vec2 p, float r1, float r2, float he) {
  vec2 k1 = vec2(r2, he), k2 = vec2(r2 - r1, 2.0 * he);
  p.x = abs(p.x);
  vec2 ca = vec2(p.x - min(p.x, (p.y < 0.0) ? r1 : r2), abs(p.y) - he);
  vec2 cb = p - k1 + k2 * clamp(dot(k1 - p, k2) / dot(k2, k2), 0.0, 1.0);
  float s = (cb.x < 0.0 && ca.y < 0.0) ? -1.0 : 1.0;
  return s * sqrt(min(dot(ca, ca), dot(cb, cb)));
}
// la silhouette : buste, coudes levés, mains posées sur le haut de la tête
float figure(vec2 p, float t) {
  float br = sin(t * 1.1) * 0.006;
  vec2 q = vec2(abs(p.x), p.y);
  float head = length((p - vec2(0.0, 0.33)) / vec2(0.165, 0.2)) * 0.165 - 0.165;
  float neck = sdCap(p, vec2(0.0, 0.16), vec2(0.0, -0.02), 0.058);
  float torso = sdTrap(p - vec2(0.0, -0.62), 0.2 + br, 0.27 + br, 0.5) - 0.1;
  vec2 el = vec2(0.52 + sin(t * 0.7) * 0.01, 0.3);
  float arm = sdCap(q, vec2(0.3, -0.07), el, 0.055);
  float fore = sdCap(q, el, vec2(0.15, 0.47), 0.043);
  float hand = length((q - vec2(0.12, 0.47)) / vec2(0.07, 0.045)) * 0.045 - 0.045;
  float d = smin(head, neck, 0.05);
  d = smin(d, torso, 0.09);
  d = smin(d, arm, 0.06);
  d = smin(d, fore, 0.03);
  return smin(d, hand, 0.03);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float asp = uRes.x / uRes.y;
  float t = uTime * uSpeed;
  float tm = mix(t, floor(t * 1.5) / 1.5, uStep); // mouvement mécanique, saccadé

  // la caméra plonge vers la tête, l'image tourbillonne
  vec2 c = vec2(0.5, uFigY + 0.33 * uFigScale);
  vec2 cuv = (uv - c) / (1.0 + uZoom * uZoom * 7.0) + c;
  vec2 dv = (cuv - c) * vec2(asp, 1.0);
  float ang = uEnter * 1.4 * exp(-length(dv) * 2.5);
  dv = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * dv;
  cuv = c + dv / vec2(asp, 1.0);
  cuv += (uWarp * 0.004 + uEnter * 0.012) * vec2(sin(cuv.y * 20.0 + t * 2.0), cos(cuv.x * 18.0 - t * 1.7));

  vec2 p = (cuv - 0.5) * vec2(asp, 1.0);

  // ---- les flux de fond ----
  vec2 q = p * 1.4 + uMouse * 0.06;
  vec2 w = vec2(fbm(q * 1.2 + vec2(0.0, tm * 0.12)), fbm(q * 1.2 + vec2(5.2, 1.3) - vec2(tm * 0.1, 0.0)));
  float n = fbm(q + (w - 0.5) * uWarp * 2.2 + vec2(tm * 0.05, -tm * 0.08));
  float bands = n * mix(7.0, 4.0, uOrder) + w.x * mix(2.0, 0.5, uOrder);
  float rib = 1.0 - smoothstep(0.0, mix(0.18, 0.1, uOrder), abs(fract(bands - tm * 0.06) - 0.5));
  rib *= smoothstep(0.25, 0.7, n);
  vec3 col = neon(n * 1.3 + w.y * 0.6 + tm * 0.02) * rib * 0.85;
  col += neon(w.x + 0.3 + tm * 0.015) * pow(n, 3.0) * 0.9;
  float n2 = fbm(q * 2.3 - w * 1.5 + vec2(-tm * 0.13, tm * 0.07));
  float rib2 = 1.0 - smoothstep(0.0, 0.06, abs(fract(n2 * 9.0 + tm * 0.1) - 0.5));
  col += neon(n2 * 1.7 + 0.5 + tm * 0.03) * rib2 * uChaos * 0.6 * smoothstep(0.3, 0.7, n2);
  col = col * uBg + vec3(0.03, 0.008, 0.045);

  // ---- la silhouette ----
  if (uFig > 0.001) {
    vec2 fp = (cuv - vec2(0.5, uFigY)) * vec2(asp, 1.0) / uFigScale;
    float ab = 0.012 + uEnter * 0.05; // aberration chromatique
    vec3 d3 = vec3(figure(fp + vec2(ab, 0.0), t), figure(fp, t), figure(fp - vec2(ab, 0.0), t));
    vec2 iq = fp * 2.2;
    float f = fbm(iq + vec2(0.0, -t * 0.35) + fbm(iq * 1.3 + t * 0.1) * 1.6);
    vec3 inner = neon(f * 1.6 + fp.y * 0.35 + t * 0.04);
    float veins = pow(1.0 - abs(sin(f * 14.0 + t * 0.8)), 6.0);
    float pulse = 0.65 + 0.35 * sin(t * 1.3);
    vec3 inside = smoothstep(0.006, -0.006, d3);
    float headLight = pow(max(0.0, 1.0 - length(fp - vec2(0.0, 0.33)) * 2.4), 2.0);
    vec3 body = inner * (0.3 + 0.9 * veins) * (0.7 + 0.3 * pulse) * (1.0 + uEnter * 1.5)
      + vec3(1.0, 0.95, 0.98) * headLight * (0.55 + uEnter * 2.0);
    vec3 rimCol = neon(atan(fp.y, fp.x) * 0.16 + t * 0.05);
    vec3 rim = exp(-abs(d3) * 55.0) * 1.3;
    vec3 halo = exp(-max(d3, 0.0) * 7.0) * 0.45;
    vec3 fig = inside * body + rim * mix(rimCol, vec3(1.0), 0.35) + halo * rimCol * (0.6 + 0.4 * pulse);
    // les traînées qui s'échappent de la tête
    float sy = fp.y - 0.45;
    float spread = 0.16 + max(sy, 0.0) * 1.3;
    float sx = fp.x / spread;
    float fl = fbm(vec2(sx * 2.5, sy * 2.0 - t * 0.7));
    float str = pow(0.5 + 0.5 * sin(sx * 9.0 + fl * 7.0 - t * 0.9), 3.0);
    float m = smoothstep(1.3, 0.1, abs(sx)) * smoothstep(-0.05, 0.15, sy) * smoothstep(2.6, 0.4, sy);
    fig += neon(sx * 0.3 + fl * 0.8 + t * 0.05) * str * m * (1.25 + uEnter * 1.6);
    col = col * (1.0 - 0.6 * uFig * inside.g) + fig * uFig;
  }

  // ---- les particules ----
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    vec2 pp = p * (14.0 + fi * 10.0) + vec2(t * (0.6 + fi * 0.5) * (1.0 + uChaos), t * (0.2 + fi * 0.15));
    vec2 id = floor(pp);
    vec2 gv = fract(pp) - 0.5;
    float h = hash(id + fi * 17.0);
    if (h > 0.84 - uChaos * 0.1) {
      vec2 o = vec2(hash(id + 3.1), hash(id + 7.7)) - 0.5;
      float tw = 0.5 + 0.5 * sin(t * 3.0 + h * 40.0);
      col += neon(h * 3.0 + t * 0.05) * smoothstep(0.09, 0.0, length(gv - o * 0.7)) * tw * (1.2 - fi * 0.3);
    }
  }

  float l = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(vec3(l), col, uSat);
  float vig = smoothstep(1.3, 0.2, length((uv - 0.5) * vec2(asp, 1.0)));
  col *= mix(0.3, 1.0, vig) * uDim;
  col = 1.0 - exp(-col * 1.3);
  gl_FragColor = vec4(col, 1.0);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.warn(gl.getShaderInfoLog(s));
    return null;
  }
  return s;
}

export function InnerWorld() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { reduceMotion } = usePrefs();

  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;
    const gl = (cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' }) ||
      cv.getContext('experimental-webgl')) as WebGLRenderingContext | null;
    if (!gl) return;
    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (n: string) => gl.getUniformLocation(prog, n);
    const u = {
      res: U('uRes'),
      time: U('uTime'),
      bg: U('uBg'),
      fig: U('uFig'),
      enter: U('uEnter'),
      zoom: U('uZoom'),
      sat: U('uSat'),
      speed: U('uSpeed'),
      warp: U('uWarp'),
      step: U('uStep'),
      dim: U('uDim'),
      chaos: U('uChaos'),
      order: U('uOrder'),
      figScale: U('uFigScale'),
      figY: U('uFigY'),
      mouse: U('uMouse'),
    };
    document.documentElement.classList.add('has-world');

    const cur: Params = { ...MOODS.ouverture };
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    let w = 0;
    let h = 0;
    let raf = 0;
    let last = performance.now();
    let time = 14; // un instant déjà « en mouvement »

    const draw = (now: number) => {
      const mood = MOODS[document.documentElement.dataset.mood ?? 'ouverture'] ?? MOODS.ouverture;
      // la silhouette suit la page d'ouverture quand on fait défiler
      const scrolled = Math.min(1.5, window.scrollY / innerHeight);
      const dt = Math.min(0.5, Math.max(0, now - last) / 1000);
      const k = reduceMotion ? 1 : 1 - Math.exp(-dt * 1.6);
      (Object.keys(cur) as (keyof Params)[]).forEach((key) => {
        const target = key === 'fig' ? (scrolled < 1.2 ? world.reveal : 0) : mood[key];
        cur[key] += (target - cur[key]) * k;
      });
      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;
      const asp = w / h;
      gl.uniform2f(u.res, w, h);
      gl.uniform1f(u.time, time);
      gl.uniform1f(u.bg, cur.bg);
      gl.uniform1f(u.fig, cur.fig);
      gl.uniform1f(u.enter, world.enter);
      gl.uniform1f(u.zoom, world.zoom);
      gl.uniform1f(u.sat, cur.sat);
      gl.uniform1f(u.speed, cur.speed);
      gl.uniform1f(u.warp, cur.warp);
      gl.uniform1f(u.step, cur.step);
      gl.uniform1f(u.dim, cur.dim);
      gl.uniform1f(u.chaos, cur.chaos);
      gl.uniform1f(u.order, cur.order);
      gl.uniform1f(u.figScale, Math.min(0.52, asp * 0.8));
      gl.uniform1f(u.figY, (asp < 0.8 ? 0.56 : 0.5) + scrolled);
      gl.uniform2f(u.mouse, mouse.x, mouse.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      last = now;
    };

    const resize = () => {
      const scale = innerWidth < 760 ? 0.5 : 0.62;
      w = Math.max(2, Math.round(innerWidth * scale));
      h = Math.max(2, Math.round(innerHeight * scale));
      cv.width = w;
      cv.height = h;
      gl.viewport(0, 0, w, h);
      if (reduceMotion) draw(performance.now());
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      // pleine cadence sur l'ouverture, 30 images/s ensuite
      const fast = world.plunging || window.scrollY < innerHeight;
      const dt = now - last;
      if (!fast && dt < 32) return;
      time += Math.min(0.05, dt / 1000);
      draw(now);
    };

    const onMove = (e: PointerEvent) => {
      mouse.tx = e.clientX / innerWidth - 0.5;
      mouse.ty = 0.5 - e.clientY / innerHeight;
    };
    // en mode réduit, l'image fixe suit quand même le défilement de l'ouverture
    let scrollRaf = 0;
    const onScroll = () => {
      if (!reduceMotion || scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        draw(performance.now());
      });
    };
    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !reduceMotion) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };
    // en mode réduit : une image fixe, redessinée quand le climat change
    const mo = new MutationObserver(() => {
      if (reduceMotion) draw(performance.now());
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mood'] });

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVis);
    if (reduceMotion) draw(performance.now());
    else raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(scrollRaf);
      mo.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVis);
      document.documentElement.classList.remove('has-world');
    };
  }, [reduceMotion]);

  return <canvas ref={canvas} className="inner-world" aria-hidden="true" />;
}
