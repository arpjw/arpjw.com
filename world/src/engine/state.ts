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

export interface WorldState {
  version: 1;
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
  prefs: Preferences;
}

const KEY = 'arpjw:somewhere';

export const defaultPrefs = (): Preferences => ({
  sound: false,
  volume: 0.6,
  reducedMotion: 'system',
  effects: true,
});

export const freshState = (now = Date.now()): WorldState => ({
  version: 1,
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
      const parsed = JSON.parse(raw) as Partial<WorldState>;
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

export function sanitize(p: Partial<WorldState>): WorldState {
  const base = freshState();
  const prefs = (p.prefs ?? {}) as Partial<Preferences>;
  return {
    version: 1,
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
