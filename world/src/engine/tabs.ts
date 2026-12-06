/**
 * Cross-tab coordination between open ARPJW tabs on this origin only.
 *
 * Each tab announces where it is (a place id and a few small facts) on a
 * BroadcastChannel, falling back to `storage` events. Nothing leaves the
 * browser and nothing about other websites is ever read. Presence is
 * short-lived: a tab that stops speaking for STALE_MS is forgotten.
 */
export type Facts = Record<string, string | number | boolean>;

export interface Peer {
  id: string;
  born: number;
  place: string;
  facts: Facts;
  seen: number;
}

type Wire =
  | { k: 'here'; id: string; born: number; place: string; facts: Facts; ask?: boolean }
  | { k: 'bye'; id: string }
  | { k: 'event'; id: string; name: string; data: Facts; to?: string };

export interface Transport {
  post(msg: unknown): void;
  listen(fn: (msg: unknown) => void): () => void;
  close(): void;
}

export const BEAT_MS = 2000;
export const STALE_MS = 6500;
const CHANNEL = 'arpjw:tabs';

export function defaultTransport(): Transport | null {
  if (typeof BroadcastChannel !== 'undefined') {
    const bc = new BroadcastChannel(CHANNEL);
    return {
      post: (m) => bc.postMessage(m),
      listen: (fn) => {
        const h = (e: MessageEvent) => fn(e.data);
        bc.addEventListener('message', h);
        return () => bc.removeEventListener('message', h);
      },
      close: () => bc.close(),
    };
  }
  try {
    const ls = window.localStorage;
    return {
      post: (m) => {
        ls.setItem(CHANNEL, JSON.stringify({ m, n: Math.random() }));
        ls.removeItem(CHANNEL);
      },
      listen: (fn) => {
        const h = (e: StorageEvent) => {
          if (e.key !== CHANNEL || !e.newValue) return;
          try {
            fn(JSON.parse(e.newValue).m);
          } catch {
            /* ignore */
          }
        };
        window.addEventListener('storage', h);
        return () => window.removeEventListener('storage', h);
      },
      close: () => {},
    };
  } catch {
    return null;
  }
}

const str = (v: unknown, max = 40): v is string => typeof v === 'string' && v.length > 0 && v.length <= max;

function cleanFacts(v: unknown): Facts {
  const out: Facts = {};
  if (!v || typeof v !== 'object') return out;
  for (const [k, x] of Object.entries(v as Record<string, unknown>).slice(0, 16)) {
    if (k.length > 24) continue;
    if (typeof x === 'boolean' || (typeof x === 'number' && Number.isFinite(x))) out[k] = x;
    else if (typeof x === 'string') out[k] = x.slice(0, 120);
  }
  return out;
}

/** Validates an incoming message; anything unexpected is dropped. */
export function parse(raw: unknown): Wire | null {
  if (!raw || typeof raw !== 'object') return null;
  const m = raw as Record<string, unknown>;
  if (!str(m.id)) return null;
  if (m.k === 'here' && typeof m.born === 'number' && str(m.place))
    return { k: 'here', id: m.id, born: m.born, place: m.place, facts: cleanFacts(m.facts), ask: m.ask === true };
  if (m.k === 'bye') return { k: 'bye', id: m.id };
  if (m.k === 'event' && str(m.name))
    return { k: 'event', id: m.id, name: m.name, data: cleanFacts(m.data), to: str(m.to) ? m.to : undefined };
  return null;
}

type EventFn = (data: Facts, from: Peer | undefined) => void;

export class Tabs {
  readonly id = Math.random().toString(36).slice(2, 10);
  readonly born: number;
  place = '';
  facts: Facts = {};
  private peers = new Map<string, Peer>();
  private handlers = new Map<string, Set<EventFn>>();
  private changeFns = new Set<() => void>();
  private stop: () => void = () => {};
  private timer = 0;

  constructor(
    private transport: Transport | null = defaultTransport(),
    private clock: () => number = () => Date.now(),
  ) {
    this.born = clock();
    if (!transport) return;
    this.stop = transport.listen((raw) => this.receive(raw));
  }

  get available(): boolean {
    return this.transport !== null;
  }

  start(): void {
    if (!this.transport) return;
    this.announce(true);
    this.timer = window.setInterval(() => {
      this.announce();
      this.prune();
    }, BEAT_MS);
    const leave = () => this.transport?.post({ k: 'bye', id: this.id });
    window.addEventListener('pagehide', leave);
    window.addEventListener('pageshow', (e) => (e as PageTransitionEvent).persisted && this.announce(true));
  }

  dispose(): void {
    clearInterval(this.timer);
    this.transport?.post({ k: 'bye', id: this.id });
    this.stop();
    this.transport?.close();
  }

  setPlace(place: string, facts: Facts = {}): void {
    this.place = place;
    this.facts = facts;
    this.announce();
  }

  setFact(key: string, value: string | number | boolean): void {
    if (this.facts[key] === value) return;
    this.facts = { ...this.facts, [key]: value };
    this.announce();
  }

  /** Other live tabs, oldest first. */
  others(): Peer[] {
    this.prune();
    return [...this.peers.values()].sort((a, b) => a.born - b.born || a.id.localeCompare(b.id));
  }

  count(): number {
    return this.others().length + 1;
  }

  in(place: string): Peer[] {
    return this.others().filter((p) => p.place === place);
  }

  /**
   * Of all tabs standing in `place` (this one included), the oldest is the
   * one that has the thing. Ties break on id so every tab agrees.
   */
  isEldestIn(place: string): boolean {
    if (this.place !== place || this.facts.away === true) return false;
    return this.in(place)
      .filter((p) => p.facts.away !== true)
      .every((p) => p.born > this.born || (p.born === this.born && p.id > this.id));
  }

  send(name: string, data: Facts = {}, to?: string): void {
    this.transport?.post({ k: 'event', id: this.id, name, data, to });
  }

  on(name: string, fn: EventFn): () => void {
    if (!this.handlers.has(name)) this.handlers.set(name, new Set());
    this.handlers.get(name)!.add(fn);
    return () => this.handlers.get(name)?.delete(fn);
  }

  onChange(fn: () => void): () => void {
    this.changeFns.add(fn);
    return () => this.changeFns.delete(fn);
  }

  private announce(ask = false): void {
    this.transport?.post({ k: 'here', id: this.id, born: this.born, place: this.place, facts: this.facts, ask });
  }

  private prune(): void {
    const t = this.clock();
    let changed = false;
    for (const [id, p] of this.peers)
      if (t - p.seen > STALE_MS) {
        this.peers.delete(id);
        changed = true;
      }
    if (changed) this.changed();
  }

  private changed(): void {
    this.changeFns.forEach((f) => f());
  }

  receive(raw: unknown): void {
    const m = parse(raw);
    if (!m || m.id === this.id) return;
    if (m.k === 'bye') {
      if (this.peers.delete(m.id)) this.changed();
      return;
    }
    if (m.k === 'here') {
      const prev = this.peers.get(m.id);
      this.peers.set(m.id, { id: m.id, born: m.born, place: m.place, facts: m.facts, seen: this.clock() });
      if (m.ask) this.announce();
      if (!prev || prev.place !== m.place || JSON.stringify(prev.facts) !== JSON.stringify(m.facts)) this.changed();
      return;
    }
    if (m.to && m.to !== this.id) return;
    this.handlers.get(m.name)?.forEach((fn) => fn(m.data, this.peers.get(m.id)));
  }
}
