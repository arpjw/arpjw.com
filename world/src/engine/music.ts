/**
 * Musical geography. Every place has a note, and five places each hold one
 * layer of a single piece ("somewhere else, for five rooms"). Layers are
 * scheduled against the wall clock, so a layer heard in one tab and a layer
 * heard in another tab are in time with each other. All synthesised.
 */
export const NOTE_OF: Record<string, number> = {
  room: 62, // D
  corridor: 65, // F
  staircase: 69, // A
  window: 72, // C
  telephone: 64, // E
  desert: 67, // G
  archive: 70, // B flat
  fragments: 74, // D
  tv: 57, // A
  behind: 60, // C
  frame: 76, // E
  institute: 59, // B
  appointment: 50, // D, low
};

/** The phrase is a walk: room, window, telephone, desert, room. */
export const PHRASE = ['room', 'window', 'telephone', 'desert', 'room'];

export type LayerId = 'room' | 'corridor' | 'window' | 'telephone' | 'staircase';
export const LAYERS: { id: LayerId; name: string; text: string }[] = [
  { id: 'room', name: 'the room', text: 'a held chord, D and A, breathing slowly' },
  { id: 'corridor', name: 'the corridor', text: 'a soft pulse, like a light that ticks' },
  { id: 'telephone', name: 'the telephone', text: 'a low line that walks down and back' },
  { id: 'window', name: 'the window', text: 'small bells, rising, never resolving' },
  { id: 'staircase', name: 'the staircase', text: 'a second voice that turns back on itself' },
];

export const BAR = 4.8; // seconds; 50 bpm in 4
export const freq = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/** Seconds into the current bar according to the wall clock (shared by every tab). */
export const barPhase = (epochMs: number) => (epochMs / 1000) % BAR;

/** Notes for one bar of a layer: [beat offset (beats), midi, length (beats), level]. */
export function layerBar(id: LayerId, bar: number): [number, number, number, number][] {
  const chordRoots = [50, 46, 53, 48]; // D, B flat, F, C
  const root = chordRoots[bar % 4];
  switch (id) {
    case 'room':
      return [
        [0, root + 12, 4, 0.18],
        [0, root + 19, 4, 0.12],
      ];
    case 'corridor':
      return [0, 1, 2, 3].map((b) => [b, 86, 0.08, 0.05] as [number, number, number, number]);
    case 'telephone':
      return [
        [0, root - 12, 1.5, 0.3],
        [2, root - 12 + 7, 1, 0.22],
        [3, root - 12 + 5, 1, 0.2],
      ];
    case 'window':
      return [0.5, 1.5, 2.5, 3.5].map(
        (b, i) => [b, root + 24 + [0, 7, 12, 14][(i + bar) % 4], 0.8, 0.07] as [number, number, number, number],
      );
    case 'staircase': {
      const phrase = PHRASE.map((p) => NOTE_OF[p]);
      return [
        [0, phrase[bar % 5], 1.5, 0.12],
        [2, phrase[(bar + 2) % 5], 1.5, 0.1],
      ];
    }
  }
}

/** Plays a layer, scheduling a bar ahead, until stopped. */
export function playLayer(id: LayerId, ctx: AudioContext, out: AudioNode): () => void {
  const g = ctx.createGain();
  g.gain.value = 0;
  g.gain.setTargetAtTime(1, ctx.currentTime, 1.5);
  g.connect(out);
  const beat = BAR / 4;
  // Map wall-clock bar boundaries onto the audio clock.
  const offset = () => Date.now() / 1000 - ctx.currentTime;
  let nextBar = Math.ceil((ctx.currentTime + offset()) / BAR);
  const schedule = () => {
    while (nextBar * BAR - offset() < ctx.currentTime + BAR * 1.5) {
      const start = nextBar * BAR - offset();
      for (const [b, m, len, lvl] of layerBar(id, nextBar)) note(ctx, g, start + b * beat, m, len * beat, lvl, id);
      nextBar++;
    }
  };
  schedule();
  const timer = window.setInterval(schedule, 1000);
  return () => {
    clearInterval(timer);
    g.gain.setTargetAtTime(0, ctx.currentTime, 0.4);
    setTimeout(() => g.disconnect(), 2500);
  };
}

export function note(
  ctx: AudioContext,
  out: AudioNode,
  t: number,
  midi: number,
  len: number,
  level: number,
  timbre: string = 'bell',
): void {
  if (t < ctx.currentTime) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = timbre === 'telephone' || timbre === 'room' ? 'triangle' : 'sine';
  o.frequency.value = freq(midi);
  const attack = timbre === 'room' ? len * 0.4 : 0.01;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(level, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + len + 0.05);
}
