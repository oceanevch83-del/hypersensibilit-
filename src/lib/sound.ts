/**
 * Ambiance sonore générée en direct avec la Web Audio API.
 * Aucun fichier n'est téléchargé : une nappe grave et respirante, qui change
 * de couleur selon le climat du récit, et quelques sons ponctuels (sirène,
 * murmure, battement) déclenchés uniquement par une action du lecteur.
 */

type Mood = 'surcharge' | 'definir' | 'froid' | 'chaleur';

const MOOD_TONES: Record<Mood, { base: number; fifth: number; cutoff: number; noise: number }> = {
  surcharge: { base: 55, fifth: 82.4, cutoff: 520, noise: 0.05 },
  definir: { base: 65.4, fifth: 98, cutoff: 700, noise: 0.03 },
  froid: { base: 61.7, fifth: 92.5, cutoff: 380, noise: 0.025 },
  chaleur: { base: 73.4, fifth: 110, cutoff: 1100, noise: 0.012 },
};

class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private drone: { oscs: OscillatorNode[]; filter: BiquadFilterNode; noiseGain: GainNode } | null = null;
  private enabled = false;
  private mood: Mood = 'surcharge';

  get isEnabled() {
    return this.enabled;
  }

  private ensure() {
    if (this.ctx) return this.ctx;
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(this.ctx.destination);
    return this.ctx;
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
    filter.connect(this.master!);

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

  async enable() {
    const ctx = this.ensure();
    if (!ctx) return false;
    if (ctx.state === 'suspended') await ctx.resume();
    if (!this.drone) this.startDrone();
    this.master!.gain.cancelScheduledValues(ctx.currentTime);
    this.master!.gain.setTargetAtTime(0.55, ctx.currentTime, 1.2);
    this.enabled = true;
    return true;
  }

  disable() {
    if (!this.ctx || !this.master) {
      this.enabled = false;
      return;
    }
    this.master.gain.cancelScheduledValues(this.ctx.currentTime);
    this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.3);
    this.enabled = false;
  }

  /** Atténue l'ambiance pendant l'écoute d'un podcast. */
  duck(on: boolean) {
    if (!this.ctx || !this.master || !this.enabled) return;
    this.master.gain.setTargetAtTime(on ? 0.08 : 0.55, this.ctx.currentTime, 0.6);
  }

  setMood(mood: Mood) {
    this.mood = mood;
    if (!this.ctx || !this.drone) return;
    const t = this.ctx.currentTime;
    const tone = MOOD_TONES[mood];
    const [a, b, c] = this.drone.oscs;
    a.frequency.setTargetAtTime(tone.base, t, 2);
    b.frequency.setTargetAtTime(tone.fifth, t, 2);
    c.frequency.setTargetAtTime(tone.base * 2.003, t, 2);
    this.drone.filter.frequency.setTargetAtTime(tone.cutoff, t, 2);
    this.drone.noiseGain.gain.setTargetAtTime(tone.noise, t, 2);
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

  /** Petite note douce (retour de carte, validation). */
  chime(freq = 660) {
    if (!this.enabled || !this.ctx || !this.master) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(0.08, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.4);
    o.connect(g).connect(this.master);
    o.start(t0);
    o.stop(t0 + 1.5);
  }
}

export const sound = new SoundEngine();
export type { Mood };
