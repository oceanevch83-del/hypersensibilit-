/**
 * La bande originale et les sons du webdocumentaire, générés en direct avec
 * la Web Audio API (aucun fichier audio, aucune musique existante reprise).
 *
 * - Une composition originale : un thème simple en ré majeur (8 mesures),
 *   joué par un piano doux, des cordes chaudes, un célesta cristallin et des
 *   textures aériennes. Le thème évolue avec le récit, en cinq variations :
 *     ouverture / définir : la découverte, piano délicat et notes cristallines ;
 *     trop intense        : la surcharge, couches qui se superposent, sans agressivité ;
 *     s'endurcir          : froid, espacé, mécanique (si mineur, staccato) ;
 *     la force            : la chaleur revient, les cordes prennent leur place ;
 *     la fin              : apaisé, le thème au piano seul, des cordes très douces.
 *   Le passage d'une variation à l'autre se fait par fondu enchaîné.
 * - Des sons d'interaction (clics, émotions, cartes…), dans la même tonalité.
 * - La musique reste en retrait : elle s'efface sous chaque son interactif et
 *   se coupe pendant l'écoute des extraits audio. Rien ne joue sans un geste
 *   du lecteur ; le volume est réglable.
 */

type Cue = 'ouverture' | 'definir' | 'intense' | 'froid' | 'chaleur' | 'apaise';
/** Les climats du récit ; « surcharge » est celui de l'ouverture. */
type Mood = Cue | 'surcharge';

export const midiToFreq = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

/* ------------------------------ la partition ------------------------------ */

/** Le thème : [position en croches dans la phrase de 8 mesures, note MIDI, durée en croches]. */
const THEME: [number, number, number][] = [
  [0, 66, 1], [1, 69, 1], [2, 74, 4], [6, 73, 2],
  [8, 71, 3], [11, 69, 1], [12, 66, 4],
  [16, 67, 1], [17, 71, 1], [18, 76, 4], [22, 74, 2],
  [24, 73, 3], [27, 69, 1], [28, 76, 4],
  [32, 66, 1], [33, 69, 1], [34, 74, 4], [38, 73, 2],
  [40, 71, 3], [43, 74, 1], [44, 78, 4],
  [48, 76, 2], [50, 74, 2], [52, 71, 2], [54, 73, 2],
  [56, 74, 8],
];
const THEME_AT = new Map(THEME.map((n) => [n[0], n]));

/** Les accords, une mesure chacun (la 7e mesure : sol puis la). */
interface Chord {
  root: number; // basse, main gauche
  tones: number[]; // voix des cordes
}
const D: Chord = { root: 50, tones: [62, 66, 69] };
const Bm: Chord = { root: 47, tones: [62, 66, 71] };
const G: Chord = { root: 43, tones: [62, 67, 71] };
const A: Chord = { root: 45, tones: [61, 64, 69] };
const Em: Chord = { root: 52, tones: [59, 64, 67] };
const PROG = [D, Bm, G, A, D, Bm, G, D];
const chordAt = (step: number) => {
  const bar = Math.floor((step % 64) / 8);
  if (bar === 6 && step % 8 >= 4) return A;
  return PROG[bar];
};
/** La grille froide de « s'endurcir » : si mineur. */
const COLD = [Bm, G, Em, Bm];

/** Notes des sons d'interaction : pentatonique de ré majeur (= si mineur). */
const PENTA = [74, 76, 78, 81, 83, 86];

interface CueDef {
  /** durée d'une croche (s) */
  eighth: number;
  play(e: SoundEngine, step: number, t: number, out: AudioNode): void;
}

const lh = (c: Chord, i: number) => [c.root, c.root + 7, c.root + 12, c.root + 7][i % 4];

const CUES: Record<Cue, CueDef> = {
  // 1. la découverte : thème délicat, notes cristallines, cordes à peine là
  ouverture: {
    eighth: 0.46,
    play(e, step, t, out) {
      const s = step % 64;
      const phrase = Math.floor(step / 64);
      const c = chordAt(step);
      const n = THEME_AT.get(s);
      if (n) {
        e.piano(n[1], 0.34, t, out, 0.1);
        if (n[2] >= 4 && phrase % 2 === 1) e.celesta(n[1] + 12, 0.16, t + 0.02, out);
      }
      if (s % 8 === 0) {
        e.piano(c.root, 0.2, t, out, -0.3);
        e.strings(c.tones, t, e.dur(8) + 0.8, 0.1, out, 0.8);
      }
      if (s % 8 === 4) e.piano(c.root + 7, 0.13, t, out, -0.2);
      if (s % 2 === 1 && Math.random() < 0.08) e.celesta(PENTA[Math.floor(Math.random() * PENTA.length)] + 12, 0.08, t, out);
      if (s === 0) e.air(c.tones[2], t, e.dur(32), out);
    },
  },
  // 1 bis. définir : le même thème, un peu plus habité (arpèges, cordes)
  definir: {
    eighth: 0.44,
    play(e, step, t, out) {
      const s = step % 64;
      const c = chordAt(step);
      const n = THEME_AT.get(s);
      if (n) e.piano(n[1] + (Math.floor(step / 64) % 2 ? 12 : 0), 0.32, t, out, 0.1);
      e.piano(lh(c, s), s % 8 === 0 ? 0.2 : 0.11, t, out, -0.3);
      if (s % 8 === 0) e.strings(c.tones, t, e.dur(8) + 0.8, 0.14, out, 0.9);
      if (s % 16 === 10 && Math.random() < 0.6) e.celesta(c.tones[2] + 24, 0.1, t, out);
    },
  },
  // 2. la surcharge : les couches se superposent, le thème en canon, sans agressivité
  intense: {
    eighth: 0.36,
    play(e, step, t, out) {
      const s = step % 64;
      const c = chordAt(step);
      const n = THEME_AT.get(s);
      if (n) e.piano(n[1], 0.3, t, out, 0.15);
      const echo = THEME_AT.get((s + 62) % 64); // le thème, en écho deux croches plus tard, à l'octave
      if (echo) e.piano(echo[1] + 12, 0.16, t, out, 0.5);
      e.piano(lh(c, s), 0.12, t, out, -0.4);
      e.piano(c.tones[s % 3] + 12, 0.07, t + e.dur(0.5), out, 0.35); // contre-arpège
      e.celesta(PENTA[(s * 3) % PENTA.length] + 12, 0.045, t, out);
      if (s % 8 === 0) e.strings([...c.tones, c.tones[0] + 2], t, e.dur(8) + 0.6, 0.13, out, 1.1, true);
    },
  },
  // 3. l'endurcissement : froid, espacé, mécanique
  froid: {
    eighth: 0.5,
    play(e, step, t, out) {
      const s = step % 32;
      const c = COLD[Math.floor(s / 8)];
      if (s % 2 === 0) e.piano(81, 0.1, t, out, 0.4, 0.28); // un battement d'horloge, sec
      if (s % 8 === 0) e.piano(c.root - 12, 0.16, t, out, -0.3, 1.6);
      if (s % 8 === 3 && Math.random() < 0.7) e.piano(c.tones[2] + 12, 0.14, t, out, 0.1, 0.5);
      if (s % 8 === 5 && Math.random() < 0.5) e.piano(c.tones[1] + 12, 0.11, t, out, 0.1, 0.5);
      if (s % 16 === 0) e.glass(c.tones[2] + 24, t, e.dur(16), out);
    },
  },
  // 4. la sensibilité comme force : la chaleur revient, les cordes portent le thème
  chaleur: {
    eighth: 0.42,
    play(e, step, t, out) {
      const s = step % 64;
      const c = chordAt(step);
      const n = THEME_AT.get(s);
      const up = s >= 32 ? 12 : 0;
      if (n) {
        e.piano(n[1] + up, 0.36, t, out, 0.1);
        if (n[2] >= 3) e.strings([n[1] + up], t, e.dur(n[2]) + 0.5, 0.1, out, 1.6);
      }
      e.piano(lh(c, s), s % 8 === 0 ? 0.22 : 0.12, t, out, -0.3);
      if (s % 8 === 0) {
        e.strings([c.root, ...c.tones], t, e.dur(8) + 1, 0.2, out, 1.4);
        if (s % 32 === 0) e.celesta(c.tones[2] + 24, 0.14, t, out);
      }
    },
  },
  // 5. la conclusion : apaisée, le thème au piano seul, des cordes très douces
  apaise: {
    eighth: 0.52,
    play(e, step, t, out) {
      const s = step % 64;
      const c = chordAt(step);
      const n = THEME_AT.get(s);
      if (n) e.piano(n[1], 0.3, t, out, 0.05);
      if (s % 8 === 0) {
        e.piano(c.root, 0.18, t, out, -0.25);
        e.strings(c.tones, t, e.dur(8) + 1.2, 0.09, out, 0.7);
      }
      if (s % 8 === 4) e.piano(c.root + 12, 0.1, t, out, -0.15);
      if (s === 62) e.celesta(86, 0.12, t, out);
    },
  },
};

/** Volume de la musique, relatif aux sons d'interaction (= 1). */
const MUSIC_LEVEL = 0.7;
const FADE = 4; // secondes de fondu enchaîné entre deux variations

interface Voice {
  mood: Cue;
  gain: GainNode;
  step: number;
  next: number;
  until: number; // fin du fondu de sortie (Infinity si active)
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private dry: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private enabled = false;
  private ducked = false;
  private mood: Cue = 'ouverture';
  private volume = 0.8;
  private timer: number | null = null;
  private voices: Voice[] = [];
  private dipUntil = 0;

  get isEnabled() {
    return this.enabled;
  }

  /** vrai pendant l'écoute d'un extrait audio */
  get isDucked() {
    return this.ducked;
  }

  private ensure() {
    if (this.ctx) return this.ctx;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    const ctx = new AC();
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(ctx.destination);

    // réverbération douce, générée (pas de fichier d'impulsion)
    const conv = ctx.createConvolver();
    conv.buffer = this.impulse(ctx, 3.6);
    const wet = ctx.createGain();
    wet.gain.value = 0.5;
    this.dry = ctx.createGain();
    this.dry.gain.value = 0.8;
    this.dry.connect(this.master);
    this.dry.connect(conv);
    conv.connect(wet).connect(this.master);

    // la musique : un bus feutré (un peu de filtrage), qui s'efface sous les interactions
    const soft = ctx.createBiquadFilter();
    soft.type = 'lowpass';
    soft.frequency.value = 5200;
    this.musicBus = ctx.createGain();
    this.musicBus.gain.value = MUSIC_LEVEL;
    this.musicBus.connect(soft).connect(this.dry);
    return ctx;
  }

  private impulse(ctx: AudioContext, seconds: number) {
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.8);
    }
    return buf;
  }

  private noiseBuffer(ctx: AudioContext, seconds = 2) {
    const buf = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    return buf;
  }

  private pan(dest: AudioNode, pan: number) {
    const ctx = this.ctx!;
    if (!ctx.createStereoPanner) return dest;
    const p = ctx.createStereoPanner();
    p.pan.value = pan;
    p.connect(dest);
    return p;
  }

  private eighth = 0.46;
  /** durée de n croches dans la variation qui joue */
  dur(n: number) {
    return this.eighth * n;
  }

  /* ------------------------------ les instruments ------------------------------ */

  /** Piano : attaque franche et douce, harmoniques qui s'éteignent. `len` : note étouffée (staccato). */
  piano(midi: number, vel: number, t0: number, dest: AudioNode, pan = 0, len?: number) {
    const ctx = this.ctx!;
    const f = midiToFreq(midi);
    const dur = len ?? Math.max(1.4, 5.2 - (midi - 48) * 0.07);
    const out = ctx.createGain();
    out.gain.setValueAtTime(0, t0);
    out.gain.linearRampToValueAtTime(vel * 0.32, t0 + 0.008);
    out.gain.exponentialRampToValueAtTime(vel * 0.12, t0 + Math.min(0.35, dur * 0.5));
    out.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(9000, f * 7), t0);
    lp.frequency.exponentialRampToValueAtTime(Math.max(400, f * 2), t0 + dur * 0.6);
    const partials: [number, OscillatorType, number, number][] = [
      [1, 'triangle', 1, 1],
      [2.001, 'sine', 0.32, 0.6],
      [3.003, 'sine', 0.1, 0.35],
    ];
    for (const [mult, type, g, life] of partials) {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.value = f * mult;
      const pg = ctx.createGain();
      pg.gain.setValueAtTime(g, t0);
      pg.gain.exponentialRampToValueAtTime(0.0001, t0 + dur * life);
      o.connect(pg).connect(lp);
      o.start(t0);
      o.stop(t0 + dur + 0.05);
    }
    lp.connect(out).connect(this.pan(dest, pan));
  }

  /** Célesta / glockenspiel : des partiels inharmoniques, cristallins, qui s'éteignent vite. */
  celesta(midi: number, vel: number, t0: number, dest: AudioNode) {
    const ctx = this.ctx!;
    const f = midiToFreq(midi);
    const out = this.pan(dest, (Math.random() - 0.5) * 0.9);
    const parts: [number, number, number][] = [
      [1, 1, 1.8],
      [2.76, 0.22, 0.6],
      [5.4, 0.08, 0.25],
    ];
    for (const [mult, g, life] of parts) {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = f * mult;
      const pg = ctx.createGain();
      pg.gain.setValueAtTime(0, t0);
      pg.gain.linearRampToValueAtTime(vel * g * 0.3, t0 + 0.003);
      pg.gain.exponentialRampToValueAtTime(0.0001, t0 + life);
      o.connect(pg).connect(out);
      o.start(t0);
      o.stop(t0 + life + 0.05);
    }
  }

  /** Cordes : scies légèrement désaccordées, filtrées, attaque et relâchement lents, vibrato. */
  strings(notes: number[], t0: number, len: number, vel: number, dest: AudioNode, bright = 1, tremolo = false) {
    const ctx = this.ctx!;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 700 + bright * 700;
    lp.Q.value = 0.4;
    const env = ctx.createGain();
    const att = Math.min(1.4, len * 0.4);
    env.gain.setValueAtTime(0, t0);
    env.gain.linearRampToValueAtTime(vel * 0.11, t0 + att);
    env.gain.setValueAtTime(vel * 0.11, t0 + len - 0.2);
    env.gain.linearRampToValueAtTime(0, t0 + len + 1.6);
    lp.connect(env);
    if (tremolo) {
      const tg = ctx.createGain();
      tg.gain.value = 1;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 5.5;
      const depth = ctx.createGain();
      depth.gain.value = 0.25;
      lfo.connect(depth).connect(tg.gain);
      lfo.start(t0);
      lfo.stop(t0 + len + 1.8);
      env.connect(tg).connect(dest);
    } else env.connect(dest);
    const vib = ctx.createOscillator();
    vib.frequency.value = 4.8;
    const vibDepth = ctx.createGain();
    vibDepth.gain.value = 5;
    vib.connect(vibDepth);
    vib.start(t0);
    vib.stop(t0 + len + 1.8);
    notes.forEach((m) => {
      [-7, 7].forEach((cents) => {
        const o = ctx.createOscillator();
        o.type = 'sawtooth';
        o.frequency.value = midiToFreq(m);
        o.detune.value = cents;
        vibDepth.connect(o.detune);
        const g = ctx.createGain();
        g.gain.value = 1 / notes.length;
        o.connect(g).connect(lp);
        o.start(t0);
        o.stop(t0 + len + 1.8);
      });
    });
  }

  /** Texture aérienne : deux notes très aiguës et très douces, qui apparaissent et s'effacent. */
  air(midi: number, t0: number, len: number, dest: AudioNode) {
    const ctx = this.ctx!;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(0.012, t0 + len * 0.4);
    g.gain.linearRampToValueAtTime(0, t0 + len);
    g.connect(dest);
    [24, 31].forEach((iv, i) => {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = midiToFreq(midi + iv);
      const trem = ctx.createOscillator();
      trem.frequency.value = 0.3 + i * 0.17;
      const tg = ctx.createGain();
      tg.gain.value = 0.5;
      const og = ctx.createGain();
      og.gain.value = 0.5;
      trem.connect(tg).connect(og.gain);
      o.connect(og).connect(g);
      o.start(t0);
      trem.start(t0);
      o.stop(t0 + len + 0.1);
      trem.stop(t0 + len + 0.1);
    });
  }

  /** Verre : une note aiguë, froide et nue, pour l'endurcissement. */
  glass(midi: number, t0: number, len: number, dest: AudioNode) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.value = midiToFreq(midi);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(0.01, t0 + len * 0.3);
    g.gain.linearRampToValueAtTime(0, t0 + len);
    o.connect(g).connect(dest);
    o.start(t0);
    o.stop(t0 + len + 0.1);
  }

  /* ------------------------------ le chef d'orchestre ------------------------------ */

  private tick = () => {
    const ctx = this.ctx;
    if (!ctx || !this.enabled) return;
    const now = ctx.currentTime;
    // retour d'un onglet en arrière-plan : on repart de maintenant, sans rafale
    this.voices.forEach((v) => {
      if (v.next < now - 0.2) v.next = now + 0.05;
    });
    this.voices = this.voices.filter((v) => {
      if (now > v.until) {
        v.gain.disconnect();
        return false;
      }
      return true;
    });
    if (this.ducked || document.visibilityState !== 'visible') return;
    for (const v of this.voices) {
      const cue = CUES[v.mood];
      this.eighth = cue.eighth;
      while (v.next < now + 0.3 && v.next < v.until) {
        cue.play(this, v.step, v.next + (Math.random() - 0.5) * 0.012, v.gain);
        v.next += cue.eighth;
        v.step++;
      }
    }
  };

  /** Fait entrer une variation (fondu) et sortir les autres. */
  private crossfadeTo(mood: Cue, fade = FADE) {
    const ctx = this.ctx;
    if (!ctx || !this.musicBus) return;
    const now = ctx.currentTime;
    if (this.voices.some((v) => v.mood === mood && v.until === Infinity)) return;
    for (const v of this.voices) {
      if (v.until !== Infinity) continue;
      v.gain.gain.cancelScheduledValues(now);
      v.gain.gain.setValueAtTime(v.gain.gain.value, now);
      v.gain.gain.linearRampToValueAtTime(0, now + fade);
      v.until = now + fade + 0.2;
    }
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(1, now + fade);
    gain.connect(this.musicBus);
    this.voices.push({ mood, gain, step: 0, next: now + 0.1, until: Infinity });
  }

  /** La musique s'efface un instant, pour laisser entendre l'interaction. */
  private dipBg(hold = 0.9) {
    if (!this.ctx || !this.musicBus || this.ducked) return;
    const t = this.ctx.currentTime;
    const g = this.musicBus.gain;
    g.cancelScheduledValues(t);
    g.setTargetAtTime(MUSIC_LEVEL * 0.3, t, 0.06);
    g.setTargetAtTime(MUSIC_LEVEL, t + hold, 0.9);
    this.dipUntil = t + hold;
  }

  /* ------------------------------ interactions ------------------------------ */

  /** Joue une note (interaction du lecteur). */
  note(midi: number, vel = 0.5, when = 0) {
    if (!this.enabled || !this.ctx || !this.dry) return;
    this.dipBg();
    this.piano(midi, vel, this.ctx.currentTime + when, this.dry, (Math.random() - 0.5) * 0.5);
  }

  /** Joue un accord, arpégé si `spread` > 0 (en secondes). */
  chord(midis: number[], vel = 0.4, spread = 0.06) {
    if (!this.enabled || !this.ctx || !this.dry) return;
    this.dipBg(1.6);
    const t = this.ctx.currentTime;
    midis.forEach((m, i) => this.piano(m, vel, t + i * spread, this.dry!, (i / Math.max(1, midis.length - 1) - 0.5) * 0.6));
  }

  /** Une note claire, dans la tonalité de la bande originale. */
  moodNote() {
    return PENTA[Math.floor(Math.random() * PENTA.length)];
  }

  /**
   * Petit son de clic sur un élément interactif : un « tic » feutré et une
   * note de célesta. `null` : juste le « tic » (l'élément joue déjà sa musique).
   */
  tap(midi?: number | null) {
    if (!this.enabled || !this.ctx || !this.dry) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime;
    this.dipBg(0.6);
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(1500, t0);
    o.frequency.exponentialRampToValueAtTime(700, t0 + 0.05);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(0.09, t0 + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.08);
    o.connect(g).connect(this.dry);
    o.start(t0);
    o.stop(t0 + 0.1);
    if (midi === null) return;
    this.celesta(midi ?? this.moodNote(), 0.55, t0 + 0.005, this.dry);
  }

  /** Petite note douce (retour de carte, validation). */
  chime(freq = 660) {
    this.note(Math.round(69 + 12 * Math.log2(freq / 440)), 0.45);
  }

  /** Sirène deux tons, qui s'approche puis s'éloigne (≈ 4 s). */
  siren() {
    if (!this.enabled || !this.ctx || !this.master) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime;
    this.dipBg(4);
    const o = ctx.createOscillator();
    o.type = 'square';
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 900;
    f.Q.value = 1.2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(0.16, t0 + 1.6);
    g.gain.linearRampToValueAtTime(0.12, t0 + 2.6);
    g.gain.linearRampToValueAtTime(0, t0 + 4.2);
    for (let i = 0; i < 9; i++) o.frequency.setValueAtTime(i % 2 ? 587 : 440, t0 + i * 0.46);
    o.connect(f).connect(g).connect(this.master);
    o.start(t0);
    o.stop(t0 + 4.3);
  }

  /** Murmure de foule : bruit filtré qui monte. */
  murmur(duration = 2.5) {
    if (!this.enabled || !this.ctx || !this.master) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime;
    this.dipBg(duration);
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer(ctx, duration + 0.5);
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 420;
    f.Q.value = 0.8;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(0.35, t0 + duration * 0.6);
    g.gain.linearRampToValueAtTime(0, t0 + duration);
    src.connect(f).connect(g).connect(this.master);
    src.start(t0);
    src.stop(t0 + duration + 0.1);
  }

  /* ------------------------------ contrôle ------------------------------ */

  async enable() {
    const ctx = this.ensure();
    if (!ctx) return false;
    if (ctx.state === 'suspended') await ctx.resume();
    this.master!.gain.cancelScheduledValues(ctx.currentTime);
    this.master!.gain.setTargetAtTime(this.volume, ctx.currentTime, 0.8);
    this.enabled = true;
    this.crossfadeTo(this.mood, 3);
    if (this.timer === null) this.timer = window.setInterval(this.tick, 60);
    return true;
  }

  disable() {
    this.enabled = false;
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(0, now, 0.25);
    if (this.timer !== null) window.clearInterval(this.timer);
    this.timer = null;
    // les variations s'arrêtent ; elles repartiront en fondu à la réactivation
    this.voices.forEach((v) => window.setTimeout(() => v.gain.disconnect(), 1500));
    this.voices = [];
  }

  /** Volume général (0 à 1). */
  setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.ctx && this.master && this.enabled) this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.1);
  }

  /** Coupe la musique pendant l'écoute d'un extrait audio (podcast), puis la fait revenir en douceur. */
  duck(on: boolean) {
    this.ducked = on;
    if (!this.ctx || !this.musicBus) return;
    const t = this.ctx.currentTime;
    this.musicBus.gain.cancelScheduledValues(t);
    this.musicBus.gain.setTargetAtTime(on ? 0 : MUSIC_LEVEL, Math.max(t, on ? t : this.dipUntil), on ? 0.3 : 1.2);
    if (!on) this.voices.forEach((v) => (v.next = t + 0.1));
  }

  setMood(m: Mood) {
    const mood: Cue = m === 'surcharge' ? 'ouverture' : m;
    if (mood === this.mood) return;
    this.mood = mood;
    if (this.enabled) this.crossfadeTo(mood);
  }
}

export const sound = new SoundEngine();
export type { Mood, SoundEngine };
