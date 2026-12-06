import { describe, expect, it } from 'vitest';
import { PAPER_SLUGS, match, places, staticPaths } from '../../world/src/world/graph';
import { Tabs, parse, STALE_MS, type Transport } from '../../world/src/engine/tabs';
import { activeVariants, variants, type WorldView } from '../../world/src/world/continuity';
import { endsWith } from '../../world/src/engine/session';
import { calls, transcriptFor, type CallEnv } from '../../world/src/content/transmissions';
import { freshState, sanitize } from '../../world/src/engine/state';
import { objects } from '../../world/src/content/objects';
import { papers, correspondence, FICTION_NOTICE } from '../../world/src/content/papers';
import { unfinished } from '../../world/src/content/unfinished';
import { APPOINTMENT, COMMITMENT } from '../../world/src/content/appointment';
import { NOTE_OF, PHRASE, LAYERS, layerBar } from '../../world/src/engine/music';
import { typedReply, iconFor } from '../../world/src/ui/browser';
import { run } from '../../world/src/desert/terminal';

/** A shared in-memory channel standing in for BroadcastChannel. */
function bus() {
  const fns = new Set<(m: unknown) => void>();
  return (): Transport => {
    let mine: ((m: unknown) => void) | null = null;
    return {
      post: (m) => fns.forEach((f) => f !== mine && f(structuredClone(m))),
      listen: (fn) => {
        mine = fn;
        fns.add(fn);
        return () => fns.delete(fn);
      },
      close: () => mine && fns.delete(mine),
    };
  };
}

describe('phase II routes', () => {
  it('routes every new place directly', () => {
    for (const p of ['/frame', '/home', '/c', '/mirror', '/institute', '/institute/objects', '/unfinished', '/appointment'])
      expect(match(p)?.place.id).not.toBe('nowhere');
    for (const s of PAPER_SLUGS) expect(match(`/institute/papers/${s}`)?.place.id).toBe('institute');
  });
  it('publishes the new routes', () => {
    const paths = staticPaths();
    for (const p of ['/frame', '/home', '/c', '/mirror', '/institute', '/unfinished', '/appointment']) expect(paths).toContain(p);
  });
  it('keeps paper slugs in step with the papers', () => {
    expect(papers.map((p) => p.slug).sort()).toEqual([...PAPER_SLUGS].sort());
  });
  it('hides every new place from the main map', () => {
    for (const id of ['frame', 'home', 'c', 'mirror', 'institute', 'unfinished', 'appointment'])
      expect(places.find((p) => p.id === id)?.hidden).toBe(true);
  });
});

describe('cross-tab presence', () => {
  it('rejects malformed messages', () => {
    expect(parse(null)).toBeNull();
    expect(parse({ k: 'here', id: 'a' })).toBeNull();
    expect(parse({ k: 'event', id: 'a', name: 'x', data: { ok: 1, bad: { deep: 1 } } })).toEqual({ k: 'event', id: 'a', name: 'x', data: { ok: 1 }, to: undefined });
  });
  it('agrees on which room holds the television, and hands it over on closure', () => {
    let t = 1000;
    const clock = () => t;
    const make = bus();
    const a = new Tabs(make(), clock);
    t = 2000;
    const b = new Tabs(make(), clock);
    a.setPlace('room');
    b.setPlace('room');
    expect(a.isEldestIn('room')).toBe(true);
    expect(b.isEldestIn('room')).toBe(false);
    a.setFact('away', true);
    expect(b.isEldestIn('room')).toBe(true);
    a.dispose();
    expect(b.in('room')).toHaveLength(0);
    expect(b.isEldestIn('room')).toBe(true);
  });
  it('forgets tabs that stop answering', () => {
    let t = 0;
    const make = bus();
    const a = new Tabs(make(), () => t);
    const b = new Tabs(make(), () => t);
    b.setPlace('corridor');
    expect(a.others()).toHaveLength(1);
    t = STALE_MS + 1;
    expect(a.others()).toHaveLength(0);
    expect(a.count()).toBe(1);
  });
  it('delivers events to other tabs only, or to one tab', () => {
    const make = bus();
    const a = new Tabs(make());
    const b = new Tabs(make());
    const c = new Tabs(make());
    const got: string[] = [];
    a.on('ping', () => got.push('a'));
    b.on('ping', () => got.push('b'));
    c.on('ping', () => got.push('c'));
    a.send('ping');
    a.send('ping', {}, c.id);
    expect(got).toEqual(['b', 'c', 'c']);
  });
  it('works alone when there is no channel', () => {
    const solo = new Tabs(null);
    solo.setPlace('room');
    expect(solo.available).toBe(false);
    expect(solo.isEldestIn('room')).toBe(true);
  });
});

function view(over: Partial<WorldView> = {}, state = freshState()): WorldView {
  return {
    state,
    now: new Date('2026-12-05T15:00:00'),
    session: { path: [], loop: 0 },
    query: new URLSearchParams(),
    tabs: { count: 0, elsewhere: () => 0, eldestIn: () => true },
    ...over,
  };
}

describe('continuity', () => {
  it('has at least six authored variants with unique ids', () => {
    expect(variants.length).toBeGreaterThanOrEqual(6);
    expect(new Set(variants.map((v) => v.id)).size).toBe(variants.length);
  });
  it('is deterministic for the same world', () => {
    const s = freshState();
    s.visits = 7;
    expect(activeVariants('room', view({}, s))).toEqual(activeVariants('room', view({}, s)));
  });
  it('lets the window face the room only while the room is open elsewhere', () => {
    expect(activeVariants('window', view())).not.toContain('window.faces-itself');
    expect(activeVariants('window', view({ tabs: { count: 1, elsewhere: (p) => (p === 'room' ? 1 : 0), eldestIn: () => true } }))).toContain(
      'window.faces-itself',
    );
  });
  it('matches the end of a walked path', () => {
    expect(endsWith(['room', 'corridor', 'room'], ['corridor', 'room'])).toBe(true);
    expect(endsWith(['room'], ['corridor', 'room'])).toBe(false);
  });
});

describe('telephone exchange', () => {
  const env: CallEnv = { now: new Date('2026-12-05T12:00:00'), others: 0, stairs: 0, unseenMinutes: 0, repeat: false };
  const answer = (n: string) => calls.find((c) => c.match.test(n));
  it('has at least ten distinct numbers', () => {
    const numbers = ['000', '001', '404', '555', '1984', '2026', '2046', '1205', '0', '411', '911', '18', '37', '52'];
    const hit = new Set(numbers.map((n) => answer(n)).filter(Boolean));
    expect(hit.size).toBeGreaterThanOrEqual(10);
  });
  it('never pretends to reach real emergency services', () => {
    for (const n of ['911', '999', '112']) expect(transcriptFor(answer(n)!, env).join(' ')).toMatch(/real telephone/);
  });
  it('sends 2046 to the appointment', () => expect(answer('2046')?.leadsTo).toBe('/appointment'));
});

describe('state migration', () => {
  it('upgrades a version 1 state without losing anything', () => {
    const v1 = { version: 1, visits: 4, discoveries: ['call-55'], prefs: { sound: true, volume: 0.3, reducedMotion: 'on', effects: true } };
    const s = sanitize(v1 as never);
    expect(s.version).toBe(2);
    expect(s.visits).toBe(4);
    expect(s.discoveries).toEqual(['call-55']);
    expect(s.prefs.sound).toBe(true);
    expect(s.flags).toEqual({});
  });
  it('drops flags that are not simple values', () => {
    expect(sanitize({ flags: { ok: 3, no: { x: 1 } } as never }).flags).toEqual({ ok: 3 });
  });
});

describe('institute and registry', () => {
  it('catalogues at least twelve objects with stable unique ids', () => {
    expect(objects.length).toBeGreaterThanOrEqual(12);
    expect(new Set(objects.map((o) => o.id)).size).toBe(objects.length);
    for (const id of ['001', '002', '009', '018', '037', '041', '052', '090']) expect(objects.some((o) => o.id === id)).toBe(true);
  });
  it('has at least six interactive objects', () => {
    expect(objects.filter((o) => o.kind && o.kind !== 'link').length).toBeGreaterThanOrEqual(6);
  });
  it('has at least three full papers, all marked as fiction', () => {
    expect(papers.filter((p) => (p.sections?.length ?? 0) >= 3).length).toBeGreaterThanOrEqual(3);
    expect(FICTION_NOTICE).toMatch(/fiction/);
    expect(correspondence.length).toBeGreaterThanOrEqual(3);
  });
  it('lists ten unfinished things', () => expect(unfinished.length).toBeGreaterThanOrEqual(10));
});

describe('time and music', () => {
  it('keeps the appointment on December 5, 2046 and commits to nothing by default', () => {
    expect(APPOINTMENT.getFullYear()).toBe(2046);
    expect(APPOINTMENT.getMonth()).toBe(11);
    expect(APPOINTMENT.getDate()).toBe(5);
    expect(COMMITMENT === null || /^[0-9a-f]{64}$/.test(COMMITMENT)).toBe(true);
  });
  it('gives every phrase place a note and every layer notes', () => {
    for (const p of PHRASE) expect(NOTE_OF[p]).toBeTypeOf('number');
    for (const l of LAYERS) expect(layerBar(l.id, 0).length).toBeGreaterThan(0);
  });
});

describe('browser', () => {
  it('answers a few typed words', () => {
    expect(typedReply('xxwhere')).toBe('here.');
    expect(typedReply('nothing')).toBeNull();
  });
  it('draws a favicon for every place', () => {
    for (const p of ['room', 'tv', 'frame', 'unknown-place']) expect(iconFor(p)).toMatch(/^data:image\/svg\+xml,/);
  });
  it('lets the desert computer start the old one', () => expect(run('win', {} as never).go).toBe('/c'));
});
