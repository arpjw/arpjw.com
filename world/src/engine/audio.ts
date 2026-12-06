/**
 * All sound is synthesised at runtime with the Web Audio API.
 * There are no audio files and nothing plays until the visitor enables sound.
 */
import { NOTE_OF, note, playLayer, type LayerId } from './music';

type Bed = { stop: () => void };

export class Sound {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private enabled = false;
  private volume = 0.6;
  private beds = new Map<string, Bed>();
  private wantedBeds = new Map<string, () => Bed | null>();

  get on(): boolean {
    return this.enabled && !!this.ctx;
  }

  configure(enabled: boolean, volume: number): void {
    this.volume = volume;
    if (enabled && !this.ctx) this.init();
    this.enabled = enabled && !!this.ctx;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.enabled ? this.volume : 0, this.ctx.currentTime, 0.15);
    }
    if (this.enabled) {
      void this.ctx?.resume();
      this.wantedBeds.forEach((make, id) => {
        if (!this.beds.has(id)) {
          const b = make();
          if (b) this.beds.set(id, b);
        }
      });
    }
  }

  private init(): void {
    try {
      const AC =
        window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0;
      this.master.connect(this.ctx.destination);
    } catch {
      this.ctx = null;
    }
  }

  /** Register a continuous background layer; starts when sound is on. */
  bed(id: string, kind: BedKind): () => void {
    const make = (): Bed | null => (this.ctx && this.master ? makeBed(kind, this.ctx, this.master) : null);
    this.wantedBeds.set(id, make);
    if (this.on && !this.beds.has(id)) {
      const b = make();
      if (b) this.beds.set(id, b);
    }
    return () => {
      this.wantedBeds.delete(id);
      this.beds.get(id)?.stop();
      this.beds.delete(id);
    };
  }

  /** One-shot effects. Silent when sound is off. */
  play(kind: Shot, opts: { freq?: number; digit?: string } = {}): void {
    if (!this.on || !this.ctx || !this.master) return;
    playShot(kind, this.ctx, this.master, opts);
  }

  /** Timed tone such as a dial tone; returns a stop function. */
  tone(kind: 'dial' | 'ring' | 'busy'): () => void {
    if (!this.on || !this.ctx || !this.master) return () => undefined;
    return playTone(kind, this.ctx, this.master);
  }

  /** A single soft note for entering a place. */
  motif(place: string): void {
    const m = NOTE_OF[place];
    if (m === undefined || !this.on || !this.ctx || !this.master) return;
    note(this.ctx, this.master, this.ctx.currentTime + 0.05, m, 2.4, 0.06);
  }

  /** A short phrase of places, one note each. */
  phrase(places: string[], spacing = 0.55): void {
    if (!this.on || !this.ctx || !this.master) return;
    const t0 = this.ctx.currentTime + 0.1;
    places.forEach((p, i) => note(this.ctx!, this.master!, t0 + i * spacing, NOTE_OF[p] ?? 62, 1.6, 0.09));
  }

  /** One layer of the piece, in time with every other tab. Returns a stop function. */
  layer(id: string, kind: LayerId): () => void {
    const make = (): Bed | null => (this.ctx && this.master ? { stop: playLayer(kind, this.ctx, this.master) } : null);
    return this.bedWith(`layer:${id}`, make);
  }

  private bedWith(id: string, make: () => Bed | null): () => void {
    this.wantedBeds.set(id, make);
    if (this.on && !this.beds.has(id)) {
      const b = make();
      if (b) this.beds.set(id, b);
    }
    return () => {
      this.wantedBeds.delete(id);
      this.beds.get(id)?.stop();
      this.beds.delete(id);
    };
  }

  /** Side B of the cassette, or the same knocks heard from under the water. */
  recording(kind: 'side-b' | 'under-water'): () => void {
    if (!this.on || !this.ctx || !this.master) return () => undefined;
    const ctx = this.ctx;
    const master = this.master;
    if (ctx.state === 'running') return playRecording(kind, ctx, master);
    // Arrived without a gesture: the browser holds audio until the first one.
    let stop: () => void = () => undefined;
    let cancelled = false;
    const go = () => {
      off();
      void ctx.resume().then(() => {
        if (!cancelled) stop = playRecording(kind, ctx, master);
      });
    };
    const off = () => {
      window.removeEventListener('pointerdown', go);
      window.removeEventListener('keydown', go);
    };
    window.addEventListener('pointerdown', go, { once: true });
    window.addEventListener('keydown', go, { once: true });
    return () => {
      cancelled = true;
      off();
      stop();
    };
  }

  analyser(): AnalyserNode | null {
    if (!this.ctx || !this.master) return null;
    const a = this.ctx.createAnalyser();
    a.fftSize = 2048;
    this.master.connect(a);
    return a;
  }
}

export type BedKind = 'room' | 'static' | 'hum' | 'wind' | 'sea' | 'frequency' | 'night' | 'rain';
export type Shot = 'click' | 'thunk' | 'tune' | 'door' | 'step' | 'key' | 'dtmf' | 'paper' | 'power';

function noiseBuffer(ctx: AudioContext, seconds = 2, brown = false): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    if (brown) {
      last = (last + 0.02 * w) / 1.02;
      d[i] = last * 3.5;
    } else d[i] = w;
  }
  return buf;
}

function noiseSource(ctx: AudioContext, brown = false): AudioBufferSourceNode {
  const s = ctx.createBufferSource();
  s.buffer = noiseBuffer(ctx, 3, brown);
  s.loop = true;
  return s;
}

function makeBed(kind: BedKind, ctx: AudioContext, out: AudioNode): Bed {
  const g = ctx.createGain();
  g.gain.value = 0;
  g.connect(out);
  const nodes: AudioScheduledSourceNode[] = [];
  const t = ctx.currentTime;
  const fadeTo = (v: number) => g.gain.setTargetAtTime(v, t, 0.8);

  const filtered = (type: BiquadFilterType, freq: number, q = 0.7, brown = false) => {
    const n = noiseSource(ctx, brown);
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    n.connect(f);
    f.connect(g);
    n.start();
    nodes.push(n);
    return f;
  };
  const osc = (type: OscillatorType, freq: number, gain: number) => {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = freq;
    const og = ctx.createGain();
    og.gain.value = gain;
    o.connect(og);
    og.connect(g);
    o.start();
    nodes.push(o);
    return { o, og };
  };
  const lfo = (target: AudioParam, rate: number, depth: number) => {
    const l = ctx.createOscillator();
    l.frequency.value = rate;
    const lg = ctx.createGain();
    lg.gain.value = depth;
    l.connect(lg);
    lg.connect(target);
    l.start();
    nodes.push(l);
  };

  switch (kind) {
    case 'room':
      filtered('lowpass', 220, 0.5, true);
      osc('sine', 55, 0.05);
      fadeTo(0.35);
      break;
    case 'static':
      filtered('bandpass', 3200, 0.4);
      fadeTo(0.12);
      break;
    case 'hum':
      osc('sine', 55, 0.25);
      osc('sine', 110, 0.08);
      osc('triangle', 165, 0.02);
      fadeTo(0.4);
      break;
    case 'wind': {
      const f = filtered('bandpass', 500, 1.2, false);
      lfo(f.frequency, 0.07, 300);
      fadeTo(0.15);
      break;
    }
    case 'sea': {
      filtered('lowpass', 600, 0.6, true);
      lfo(g.gain, 0.09, 0.15);
      fadeTo(0.35);
      break;
    }
    case 'rain':
      filtered('highpass', 2500, 0.3);
      filtered('lowpass', 300, 0.5, true);
      fadeTo(0.16);
      break;
    case 'night':
      osc('sine', 41.2, 0.18);
      osc('sine', 61.7, 0.05);
      filtered('lowpass', 140, 0.5, true);
      fadeTo(0.35);
      break;
    case 'frequency': {
      // A slowly shifting chord in just intonation over 55 Hz.
      const ratios = [1, 3 / 2, (5 / 4) * 2, (15 / 8) * 2, (9 / 4) * 2];
      ratios.forEach((r, i) => {
        const { o, og } = osc(i % 2 ? 'triangle' : 'sine', 110 * r, 0.06);
        lfo(og.gain, 0.03 + i * 0.017, 0.05);
        lfo(o.frequency, 0.05 + i * 0.01, 0.8);
      });
      fadeTo(0.4);
      break;
    }
  }
  return {
    stop: () => {
      g.gain.setTargetAtTime(0, ctx.currentTime, 0.3);
      setTimeout(() => {
        nodes.forEach((n) => {
          try {
            n.stop();
          } catch {
            /* already stopped */
          }
        });
        g.disconnect();
      }, 1500);
    },
  };
}

const DTMF: Record<string, [number, number]> = {
  '1': [697, 1209],
  '2': [697, 1336],
  '3': [697, 1477],
  '4': [770, 1209],
  '5': [770, 1336],
  '6': [770, 1477],
  '7': [852, 1209],
  '8': [852, 1336],
  '9': [852, 1477],
  '*': [941, 1209],
  '0': [941, 1336],
  '#': [941, 1477],
};

function playShot(kind: Shot, ctx: AudioContext, out: AudioNode, opts: { freq?: number; digit?: string }): void {
  const t = ctx.currentTime;
  const g = ctx.createGain();
  g.connect(out);
  const env = (a: number, d: number, peak = 0.5) => {
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  };
  const tone = (type: OscillatorType, f: number, dur: number, f2?: number) => {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    o.connect(g);
    o.start(t);
    o.stop(t + dur + 0.05);
  };
  const burst = (dur: number, freq: number, type: BiquadFilterType = 'bandpass') => {
    const n = ctx.createBufferSource();
    n.buffer = noiseBuffer(ctx, dur + 0.1);
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    n.connect(f);
    f.connect(g);
    n.start(t);
    n.stop(t + dur + 0.05);
  };
  switch (kind) {
    case 'click':
      env(0.002, 0.05, 0.3);
      burst(0.05, 2500);
      break;
    case 'key':
      env(0.001, 0.04, 0.2);
      burst(0.04, 4000, 'highpass');
      break;
    case 'thunk':
      env(0.005, 0.25, 0.5);
      tone('sine', 120, 0.25, 50);
      break;
    case 'power':
      env(0.01, 0.6, 0.25);
      tone('sine', 15000, 0.6, 9000);
      burst(0.15, 800);
      break;
    case 'tune':
      env(0.01, 0.35, 0.18);
      burst(0.35, opts.freq ?? 1800);
      break;
    case 'door':
      env(0.05, 1.2, 0.25);
      burst(1.2, 300, 'lowpass');
      tone('sine', 70, 1, 60);
      break;
    case 'step':
      env(0.003, 0.18, 0.35);
      burst(0.15, 180, 'lowpass');
      break;
    case 'paper':
      env(0.02, 0.3, 0.12);
      burst(0.3, 5000, 'highpass');
      break;
    case 'dtmf': {
      const pair = DTMF[opts.digit ?? '0'] ?? DTMF['0'];
      env(0.005, 0.18, 0.18);
      tone('sine', pair[0], 0.18);
      tone('sine', pair[1], 0.18);
      break;
    }
  }
  setTimeout(() => g.disconnect(), 3000);
}

function playTone(kind: 'dial' | 'ring' | 'busy', ctx: AudioContext, out: AudioNode): () => void {
  const g = ctx.createGain();
  g.gain.value = 0;
  g.connect(out);
  const oscs = (kind === 'dial' ? [350, 440] : kind === 'ring' ? [440, 480] : [480, 620]).map((f) => {
    const o = ctx.createOscillator();
    o.frequency.value = f;
    o.connect(g);
    o.start();
    return o;
  });
  const t0 = ctx.currentTime;
  if (kind === 'dial') g.gain.setTargetAtTime(0.08, t0, 0.02);
  else {
    const [on, off] = kind === 'ring' ? [2, 4] : [0.5, 1];
    for (let i = 0; i < 30; i++) {
      g.gain.setValueAtTime(0.08, t0 + i * off);
      g.gain.setValueAtTime(0, t0 + i * off + on);
    }
  }
  return () => {
    g.gain.cancelScheduledValues(ctx.currentTime);
    g.gain.setTargetAtTime(0, ctx.currentTime, 0.02);
    setTimeout(() => {
      oscs.forEach((o) => o.stop());
      g.disconnect();
    }, 300);
  };
}

/** A few seconds of tape: water, a receiver settling, three knocks. All synthesised. */
function playRecording(kind: 'side-b' | 'under-water', ctx: AudioContext, out: AudioNode): () => void {
  const t0 = ctx.currentTime + 0.05;
  const under = kind === 'under-water';
  const bus = ctx.createGain();
  bus.gain.value = 1;
  const muffle = ctx.createBiquadFilter();
  muffle.type = 'lowpass';
  muffle.frequency.value = under ? 380 : 5200;
  bus.connect(muffle);
  muffle.connect(out);
  const sources: AudioScheduledSourceNode[] = [];
  const water = (start: number, dur: number, level: number) => {
    const n = ctx.createBufferSource();
    n.buffer = noiseBuffer(ctx, dur + 0.2, true);
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 520;
    f.Q.value = 0.6;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(level, start + 0.8);
    g.gain.setValueAtTime(level, start + dur - 1);
    g.gain.linearRampToValueAtTime(0, start + dur);
    const lap = ctx.createOscillator();
    lap.frequency.value = 0.35;
    const lg = ctx.createGain();
    lg.gain.value = level * 0.6;
    lap.connect(lg);
    lg.connect(g.gain);
    n.connect(f);
    f.connect(g);
    g.connect(bus);
    n.start(start);
    n.stop(start + dur);
    lap.start(start);
    lap.stop(start + dur);
    sources.push(n, lap);
  };
  const knock = (at: number, level: number) => {
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(under ? 70 : 150, at);
    o.frequency.exponentialRampToValueAtTime(under ? 40 : 70, at + 0.18);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(level, at + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, at + (under ? 0.5 : 0.22));
    o.connect(g);
    g.connect(bus);
    o.start(at);
    o.stop(at + 0.6);
    const n = ctx.createBufferSource();
    n.buffer = noiseBuffer(ctx, 0.08);
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = under ? 200 : 900;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(level * 0.6, at);
    ng.gain.exponentialRampToValueAtTime(0.0001, at + 0.07);
    n.connect(f);
    f.connect(ng);
    ng.connect(bus);
    n.start(at);
    n.stop(at + 0.08);
    sources.push(o, n);
  };
  if (under) {
    // Only the knocks, slow and heavy, from somewhere below.
    [0, 1.2, 2.4].forEach((d) => knock(t0 + d, 0.9));
  } else {
    water(t0, 13, 0.35);
    // The receiver settling: a small plastic clatter and a click.
    [4.2, 4.32, 4.41].forEach((d, i) => {
      const n = ctx.createBufferSource();
      n.buffer = noiseBuffer(ctx, 0.06);
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = 1400 - i * 300;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.4 - i * 0.1, t0 + d);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + d + 0.05);
      n.connect(f);
      f.connect(g);
      g.connect(bus);
      n.start(t0 + d);
      n.stop(t0 + d + 0.06);
      sources.push(n);
    });
    [7.4, 8.6, 9.8].forEach((d) => knock(t0 + d, 0.55));
  }
  return () => {
    bus.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
    setTimeout(() => {
      sources.forEach((s) => {
        try {
          s.stop();
        } catch {
          /* done */
        }
      });
      muffle.disconnect();
    }, 400);
  };
}
