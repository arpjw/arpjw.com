/**
 * Local, private persistence. Nothing here is ever transmitted.
 * Everything degrades gracefully when storage is unavailable.
 */
export interface Preferences {
  sound: boolean;
  volume: number;
  reducedMotion: 'system' | 'on' | 'off';
  effects: boolean;
}

export type FlagValue = string | number | boolean;

export interface WorldState {
  version: 2;
  firstVisit: number;
  visits: number;
  lastVisit: number;
  visited: string[];
  discoveries: string[];
  fragmentsRead: string[];
  lastChannel: string;
  tvMoved: boolean;
  staircase: { up: number; down: number };
  calls: number;
  /** Authored world facts that continuity variants read (v2). */
  flags: Record<string, FlagValue>;
  /** Layers of the composition that have been heard, by place id (v2). */
  layers: string[];
  prefs: Preferences;
}

export const STATE_VERSION = 2;

const KEY = 'arpjw:somewhere';

export const defaultPrefs = (): Preferences => ({
  sound: false,
  volume: 0.6,
  reducedMotion: 'system',
  effects: true,
});

export const freshState = (now = Date.now()): WorldState => ({
  version: 2,
  firstVisit: now,
  visits: 0,
  lastVisit: now,
  visited: [],
  discoveries: [],
  fragmentsRead: [],
  lastChannel: '00',
  tvMoved: false,
  staircase: { up: 0, down: 0 },
  calls: 0,
  flags: {},
  layers: [],
  prefs: defaultPrefs(),
});

type Listener = (s: WorldState) => void;

export class Store {
  private state: WorldState;
  private listeners = new Set<Listener>();
  private memoryOnly = false;

  constructor(private storage: Storage | null = safeStorage()) {
    this.state = this.load();
  }

  private load(): WorldState {
    if (!this.storage) {
      this.memoryOnly = true;
      return freshState();
    }
    try {
      const raw = this.storage.getItem(KEY);
      if (!raw) return freshState();
      const parsed = JSON.parse(raw) as Parameters<typeof sanitize>[0];
      return sanitize(parsed);
    } catch {
      return freshState();
    }
  }

  get(): WorldState {
    return this.state;
  }

  get persistent(): boolean {
    return !this.memoryOnly;
  }

  update(fn: (s: WorldState) => void): void {
    fn(this.state);
    this.save();
    this.listeners.forEach((l) => l(this.state));
  }

  subscribe(l: Listener): () => void {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  }

  /** Records a discovery; returns true the first time. */
  discover(id: string): boolean {
    if (this.state.discoveries.includes(id)) return false;
    this.update((s) => s.discoveries.push(id));
    return true;
  }

  flag<T extends FlagValue>(key: string, fallback: T): T {
    const v = this.state.flags[key];
    return (typeof v === typeof fallback ? v : fallback) as T;
  }

  setFlag(key: string, value: FlagValue | null): void {
    this.update((s) => {
      if (value === null) delete s.flags[key];
      else s.flags[key] = value;
    });
  }

  has(id: string): boolean {
    return this.state.discoveries.includes(id);
  }

  visit(sceneId: string): boolean {
    const first = !this.state.visited.includes(sceneId);
    if (first) this.update((s) => s.visited.push(sceneId));
    return first;
  }

  forget(): void {
    const prefs = this.state.prefs;
    this.state = freshState();
    this.state.prefs = prefs;
    this.save();
    this.listeners.forEach((l) => l(this.state));
  }

  private save(): void {
    if (!this.storage) return;
    try {
      this.storage.setItem(KEY, JSON.stringify(this.state));
    } catch {
      this.memoryOnly = true;
    }
  }
}

function safeStorage(): Storage | null {
  try {
    const s = window.localStorage;
    const probe = '__arpjw_probe__';
    s.setItem(probe, '1');
    s.removeItem(probe);
    return s;
  } catch {
    return null;
  }
}

const strings = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').slice(0, 500) : [];
const num = (v: unknown, d: number): number => (typeof v === 'number' && Number.isFinite(v) ? v : d);

const flagsOf = (v: unknown): Record<string, FlagValue> => {
  const out: Record<string, FlagValue> = {};
  if (!v || typeof v !== 'object' || Array.isArray(v)) return out;
  for (const [k, x] of Object.entries(v as Record<string, unknown>).slice(0, 200)) {
    if (k.length > 64) continue;
    if (typeof x === 'boolean' || (typeof x === 'number' && Number.isFinite(x))) out[k] = x;
    else if (typeof x === 'string') out[k] = x.slice(0, 200);
  }
  return out;
};

/**
 * Accepts any earlier shape of the state (v1 had no flags or layers) and
 * returns a current one. Preferences and discoveries are always carried over.
 */
export function sanitize(p: Partial<Omit<WorldState, 'version'>> & { version?: number }): WorldState {
  const base = freshState();
  const prefs = (p.prefs ?? {}) as Partial<Preferences>;
  return {
    version: 2,
    firstVisit: num(p.firstVisit, base.firstVisit),
    visits: Math.max(0, Math.floor(num(p.visits, 0))),
    lastVisit: num(p.lastVisit, base.lastVisit),
    visited: strings(p.visited),
    discoveries: strings(p.discoveries),
    fragmentsRead: strings(p.fragmentsRead),
    lastChannel: typeof p.lastChannel === 'string' && /^\d{2}$/.test(p.lastChannel) ? p.lastChannel : '00',
    tvMoved: p.tvMoved === true,
    staircase: {
      up: Math.max(0, num(p.staircase?.up, 0)),
      down: Math.max(0, num(p.staircase?.down, 0)),
    },
    calls: Math.max(0, num(p.calls, 0)),
    flags: flagsOf(p.flags),
    layers: strings(p.layers),
    prefs: {
      sound: prefs.sound === true,
      volume: Math.min(1, Math.max(0, num(prefs.volume, base.prefs.volume))),
      reducedMotion: ['system', 'on', 'off'].includes(prefs.reducedMotion as string)
        ? (prefs.reducedMotion as Preferences['reducedMotion'])
        : 'system',
      effects: prefs.effects !== false,
    },
  };
}
