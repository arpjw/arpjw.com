import { describe, expect, it } from 'vitest';
import { byId, match, places, staticPaths } from '../../world/src/world/graph';
import { fragments } from '../../world/src/content/fragments';
import { channels, dialSequence, findChannel } from '../../world/src/television/channels';
import { run, primes, lifeStep, mandel } from '../../world/src/desert/terminal';
import { Store, freshState, sanitize } from '../../world/src/engine/state';
import { isAfterHours, scheduleSlot, daysSinceFounding, rng } from '../../world/src/engine/time';
import { ParticleLife } from '../../world/src/simulations/particle-life';
import { DensityField, lorenz, paramsAt } from '../../world/src/simulations/attractors';
import { artifacts } from '../../world/src/content/archive';

describe('world graph', () => {
  it('has at least seven main locations', () => {
    expect(places.filter((p) => !p.hidden && !['credits', 'tv'].includes(p.id)).length).toBeGreaterThanOrEqual(7);
  });
  it('only connects to places that exist', () => {
    for (const p of places) for (const c of p.connections) expect(byId.has(c.to), `${p.id} -> ${c.to}`).toBe(true);
  });
  it('has no dead ends: every place can reach the room', () => {
    for (const p of places) {
      const seen = new Set<string>();
      const stack = [p.id];
      while (stack.length) {
        const id = stack.pop()!;
        if (seen.has(id)) continue;
        seen.add(id);
        byId.get(id)!.connections.forEach((c) => stack.push(c.to));
      }
      expect(seen.has('room'), p.id).toBe(true);
    }
  });
  it('routes direct links, aliases and unknown paths', () => {
    expect(match('/').place.id).toBe('room');
    expect(match('/corridor/').place.id).toBe('corridor');
    expect(match('/tv/04').params.channel).toBe('04');
    expect(match('/00').place.id).toBe('tv');
    expect(match('/no/such/place').place.id).toBe('nowhere');
    expect(match('/tv/not-a-channel').place.id).toBe('nowhere');
  });
  it('publishes every static path', () => {
    expect(staticPaths()).toContain('/tv/99');
    expect(staticPaths()).not.toContain('/404');
  });
});

describe('content', () => {
  it('has 25+ fragments with unique ids that lead to real places', () => {
    expect(fragments.length).toBeGreaterThanOrEqual(25);
    expect(new Set(fragments.map((f) => f.id)).size).toBe(fragments.length);
    for (const f of fragments) if (f.leadsTo) expect(match(f.leadsTo.split('?')[0]).place.id).not.toBe('nowhere');
  });
  it('archive artifacts lead to real places', () => {
    for (const a of artifacts) if (a.leadsTo) expect(match(a.leadsTo).place.id).not.toBe('nowhere');
  });
});

describe('television', () => {
  const none = () => false;
  it('has nine channels including 00 and 99', () => {
    expect(channels.map((c) => c.number)).toEqual(['00', '01', '02', '03', '04', '05', '06', '07', '99']);
    for (const c of channels) expect(c.description.length).toBeGreaterThan(10);
  });
  it('keeps channel 99 off air until after midnight', () => {
    const day = new Date('2026-12-06T15:00:00');
    const late = new Date('2026-12-07T01:30:00');
    expect(findChannel('99', day, none).name).not.toBe('After Hours');
    expect(findChannel('99', late, none).name).toBe('After Hours');
    expect(dialSequence(day, none)).not.toContain('99');
    expect(dialSequence(late, none)).toContain('99');
    expect(findChannel('42', day, none).description).toMatch(/Nothing/);
  });
});

describe('time', () => {
  it('is deterministic', () => {
    expect(isAfterHours(new Date('2026-12-05T02:00:00'))).toBe(true);
    expect(daysSinceFounding(new Date('2026-12-15T12:00:00'))).toBe(10);
    expect(scheduleSlot(10, 3, new Date('2026-12-05T00:00:25'))).toBe(2);
    const a = rng(1),
      b = rng(1);
    expect(a()).toBe(b());
  });
});

describe('state', () => {
  it('persists locally and survives corrupt data', () => {
    const mem = new Map<string, string>();
    const storage = {
      getItem: (k: string) => mem.get(k) ?? null,
      setItem: (k: string, v: string) => void mem.set(k, v),
      removeItem: (k: string) => void mem.delete(k),
    } as Storage;
    const s = new Store(storage);
    expect(s.discover('chair')).toBe(true);
    expect(s.discover('chair')).toBe(false);
    expect(new Store(storage).has('chair')).toBe(true);
    mem.set('arpjw:somewhere', '{not json');
    expect(new Store(storage).get().discoveries).toEqual([]);
    expect(sanitize({ lastChannel: 'x', prefs: { volume: 9 } as never }).prefs.volume).toBe(1);
    s.forget();
    expect(s.get().discoveries).toEqual([]);
  });
  it('defaults to sound off', () => expect(freshState().prefs.sound).toBe(false));
});

describe('desert computer', () => {
  const env = { state: freshState(), nothings: 0 };
  it('answers commands and never evaluates input', () => {
    expect(run('help', env).lines.join(' ')).toMatch(/ls/);
    expect(run('cat notes.txt', env).lines.length).toBeGreaterThan(1);
    expect(run('signal', env).go).toBe('/telephone');
    expect(run('alert(1)', env).lines[0]).toMatch(/not here/);
    expect(run('exit', env).exit).toBe(true);
  });
  it('computes real things', () => {
    expect(primes(30)).toEqual([2, 3, 5, 7, 11, 13, 17, 19, 23, 29]);
    const blinker = Array.from({ length: 5 }, (_, y) => Array.from({ length: 5 }, (_, x) => y === 2 && x > 0 && x < 4));
    expect(lifeStep(lifeStep(blinker))).toEqual(blinker);
    expect(mandel(20, 8).join('')).toContain('@');
  });
});

describe('simulations', () => {
  it('particle life stays bounded', () => {
    const sim = new ParticleLife(7, 120);
    for (let i = 0; i < 30; i++) sim.step();
    for (let i = 0; i < sim.n; i++) (expect(sim.x[i]).toBeGreaterThanOrEqual(0), expect(sim.x[i]).toBeLessThan(1));
    expect(Number.isFinite(sim.energy())).toBe(true);
  });
  it('attractors accumulate density and lorenz stays on its attractor', () => {
    const f = new DensityField(64, 48);
    f.iterate('clifford', paramsAt('clifford', 0), 5000);
    expect(f.max).toBeGreaterThan(1);
    let s: [number, number, number] = [1, 1, 1];
    for (let i = 0; i < 2000; i++) s = lorenz(s, 0.005);
    expect(Math.abs(s[0])).toBeLessThan(30);
  });
});
