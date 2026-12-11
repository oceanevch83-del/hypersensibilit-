/**
 * Ambiance sonore générée en direct avec la Web Audio API.
 * Aucun fichier n'est téléchargé.
 * - Une nappe grave et respirante, qui change de couleur selon le climat.
 * - Un piano génératif : quelques notes éparses, tirées d'une gamme propre à
 *   chaque séquence (calme, tendue, froide, chaleureuse). L'ouverture garde
 *   sa seule nappe.
 * - Des sons ponctuels (sirène, murmure, notes de piano) déclenchés
 *   uniquement par une action du lecteur.
 */

type Mood = 'surcharge' | 'definir' | 'intense' | 'froid' | 'chaleur';

const MOOD_TONES: Record<Mood, { base: number; fifth: number; cutoff: number; noise: number; pad: number }> = {
  surcharge: { base: 55, fifth: 82.4, cutoff: 520, noise: 0.05, pad: 1 },
  definir: { base: 65.4, fifth: 98, cutoff: 700, noise: 0.02, pad: 0.55 },
  intense: { base: 73.4, fifth: 110, cutoff: 620, noise: 0.035, pad: 0.6 },
  froid: { base: 55, fifth: 82.4, cutoff: 380, noise: 0.02, pad: 0.5 },
  chaleur: { base: 87.3, fifth: 130.8, cutoff: 1000, noise: 0.01, pad: 0.45 },
};

/** Gammes du piano génératif (notes MIDI) et rythme, par climat. */
const PIANO: Partial<Record<Mood, { notes: number[]; min: number; max: number; dyad: number; vel: number }>> = {
  definir: { notes: [60, 64, 66, 67, 71, 72, 74, 76, 79], min: 1900, max: 3600, dyad: 0.25, vel: 0.34 },
  intense: { notes: [62, 63, 65, 67, 69, 70, 74, 75, 77], min: 650, max: 1500, dyad: 0.35, vel: 0.3 },
  froid: { notes: [69, 72, 76, 79, 81, 84, 88], min: 3200, max: 5600, dyad: 0.05, vel: 0.26 },
  chaleur: { notes: [53, 57, 60, 65, 67, 69, 72, 74, 77, 81], min: 1300, max: 2600, dyad: 0.45, vel: 0.34 },
};

export const midiToFreq = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private dry: GainNode | null = null;
  private wet: GainNode | null = null;
  private padBus: GainNode | null = null;
  private drone: { oscs: OscillatorNode[]; filter: BiquadFilterNode; noiseGain: GainNode } | null = null;
  private enabled = false;
  private ducked = false;
  private mood: Mood = 'surcharge';
  private timer: number | null = null;
  private lastNote = -1;

  get isEnabled() {
    return this.enabled;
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
    conv.buffer = this.impulse(ctx, 3.2);
    this.wet = ctx.createGain();
    this.wet.gain.value = 0.42;
    this.dry = ctx.createGain();
    this.dry.gain.value = 0.8;
    this.dry.connect(this.master);
    this.dry.connect(conv);
    conv.connect(this.wet).connect(this.master);

    this.padBus = ctx.createGain();
    this.padBus.gain.value = 1;
    this.padBus.connect(this.master);
    return ctx;
  }

  private impulse(ctx: AudioContext, seconds: number) {
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
    }
    return buf;
  }

  private noiseBuffer(ctx: AudioContext, seconds = 2) {
    const buf = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      // bruit brun, plus doux que le bruit blanc
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    return buf;
  }

  private startDrone() {
    const ctx = this.ctx!;
    const tone = MOOD_TONES[this.mood];
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = tone.cutoff;
    filter.Q.value = 0.7;
    filter.connect(this.padBus!);
    this.padBus!.gain.value = tone.pad;

    const oscs = [tone.base, tone.fifth, tone.base * 2.003].map((f, i) => {
      const o = ctx.createOscillator();
      o.type = i === 2 ? 'triangle' : 'sine';
      o.frequency.value = f;
      const g = ctx.createGain();
      g.gain.value = i === 2 ? 0.05 : 0.12;
      // respiration lente
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.05 + i * 0.03;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.05;
      lfo.connect(lfoGain).connect(g.gain);
      lfo.start();
      o.connect(g).connect(filter);
      o.start();
      return o;
    });

    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer(ctx, 3);
    noise.loop = true;
    const noiseGain = ctx.createGain();
    noiseGain.gain.value = tone.noise;
    noise.connect(noiseGain).connect(filter);
    noise.start();

    this.drone = { oscs, filter, noiseGain };
  }

  /* ---------------------------- piano ---------------------------- */

  /** Une note de piano synthétisée : attaque franche, harmoniques qui s'éteignent. */
  private pianoNote(midi: number, vel = 0.4, when = 0, pan = 0) {
    const ctx = this.ctx;
    if (!ctx || !this.dry) return;
    const t0 = ctx.currentTime + when;
    const f = midiToFreq(midi);
    const dur = Math.max(1.4, 5.2 - (midi - 48) * 0.07);

    const out = ctx.createGain();
    out.gain.setValueAtTime(0, t0);
    out.gain.linearRampToValueAtTime(vel * 0.32, t0 + 0.006);
    out.gain.exponentialRampToValueAtTime(vel * 0.12, t0 + 0.35);
    out.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(12000, f * 9), t0);
    lp.frequency.exponentialRampToValueAtTime(Math.max(400, f * 2.2), t0 + dur * 0.6);

    const panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (panner) panner.pan.value = pan;

    const partials: [number, OscillatorType, number, number][] = [
      [1, 'triangle', 1, 1],
      [2.001, 'sine', 0.35, 0.6],
      [3.003, 'sine', 0.12, 0.35],
      [0.5, 'sine', 0.08, 1],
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
    if (panner) lp.connect(out).connect(panner).connect(this.dry);
    else lp.connect(out).connect(this.dry);
  }

  /** Joue une note (interaction du lecteur). */
  note(midi: number, vel = 0.5, when = 0) {
    if (!this.enabled || !this.ctx) return;
    this.pianoNote(midi, vel, when, (Math.random() - 0.5) * 0.5);
  }

  /** Joue un accord, arpégé si `spread` > 0 (en secondes). */
  chord(midis: number[], vel = 0.4, spread = 0.06) {
    if (!this.enabled || !this.ctx) return;
    midis.forEach((m, i) => this.pianoNote(m, vel, i * spread, ((i / Math.max(1, midis.length - 1)) - 0.5) * 0.6));
  }

  private schedule() {
    if (this.timer !== null) window.clearTimeout(this.timer);
    this.timer = null;
    const cfg = PIANO[this.mood];
    if (!this.enabled || !cfg) return;
    const wait = cfg.min + Math.random() * (cfg.max - cfg.min);
    this.timer = window.setTimeout(() => {
      this.timer = null;
      if (this.enabled && !this.ducked && document.visibilityState === 'visible') this.ambientStep();
      this.schedule();
    }, wait);
  }

  private ambientStep() {
    const cfg = PIANO[this.mood];
    if (!cfg) return;
    // mouvement surtout conjoint, pour une ligne mélodique plutôt qu'un hasard pur
    let idx = this.lastNote < 0 ? Math.floor(cfg.notes.length / 2) : this.lastNote + Math.round((Math.random() - 0.5) * 4);
    idx = Math.max(0, Math.min(cfg.notes.length - 1, idx));
    this.lastNote = idx;
    const vel = cfg.vel * (0.7 + Math.random() * 0.4);
    this.pianoNote(cfg.notes[idx], vel, 0, (Math.random() - 0.5) * 0.8);
    if (Math.random() < cfg.dyad) {
      const low = cfg.notes[Math.max(0, idx - 2 - Math.floor(Math.random() * 2))] - 12;
      this.pianoNote(low, vel * 0.7, 0.02, -0.2);
    }
  }

  /* --------------------------- contrôle --------------------------- */

  async enable() {
    const ctx = this.ensure();
    if (!ctx) return false;
    if (ctx.state === 'suspended') await ctx.resume();
    if (!this.drone) this.startDrone();
    this.master!.gain.cancelScheduledValues(ctx.currentTime);
    this.master!.gain.setTargetAtTime(0.6, ctx.currentTime, 1.2);
    this.enabled = true;
    this.schedule();
    return true;
  }

  disable() {
    this.enabled = false;
    if (this.timer !== null) window.clearTimeout(this.timer);
    this.timer = null;
    if (!this.ctx || !this.master) return;
    this.master.gain.cancelScheduledValues(this.ctx.currentTime);
    this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.3);
  }

  /** Atténue l'ambiance pendant l'écoute d'un podcast. */
  duck(on: boolean) {
    this.ducked = on;
    if (!this.ctx || !this.master || !this.enabled) return;
    this.master.gain.setTargetAtTime(on ? 0.06 : 0.6, this.ctx.currentTime, 0.6);
  }

  setMood(mood: Mood) {
    const changed = mood !== this.mood;
    this.mood = mood;
    if (changed) this.lastNote = -1;
    if (!this.ctx || !this.drone) return;
    const t = this.ctx.currentTime;
    const tone = MOOD_TONES[mood];
    const [a, b, c] = this.drone.oscs;
    a.frequency.setTargetAtTime(tone.base, t, 2);
    b.frequency.setTargetAtTime(tone.fifth, t, 2);
    c.frequency.setTargetAtTime(tone.base * 2.003, t, 2);
    this.drone.filter.frequency.setTargetAtTime(tone.cutoff, t, 2);
    this.drone.noiseGain.gain.setTargetAtTime(tone.noise, t, 2);
    this.padBus?.gain.setTargetAtTime(tone.pad, t, 2);
    if (changed && this.enabled) this.schedule();
  }

  /** Sirène deux tons, qui s'approche puis s'éloigne (≈ 4 s). */
  siren() {
    if (!this.enabled || !this.ctx || !this.master) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime;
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
    for (let i = 0; i < 9; i++) {
      o.frequency.setValueAtTime(i % 2 ? 587 : 440, t0 + i * 0.46);
    }
    o.connect(f).connect(g).connect(this.master);
    o.start(t0);
    o.stop(t0 + 4.3);
  }

  /** Murmure de foule : bruit filtré qui monte. */
  murmur(duration = 2.5) {
    if (!this.enabled || !this.ctx || !this.master) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime;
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

  /** Petite note douce (retour de carte, validation) : désormais une note de piano. */
  chime(freq = 660) {
    if (!this.enabled || !this.ctx) return;
    const midi = Math.round(69 + 12 * Math.log2(freq / 440));
    this.pianoNote(midi, 0.45);
  }
}

export const sound = new SoundEngine();
export type { Mood };
