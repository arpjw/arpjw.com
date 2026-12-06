import { beforeEach, describe, expect, it } from 'vitest';
import { Store } from '../../world/src/engine/state';
import {
  BETWEEN,
  MAX_SITES,
  cupFor,
  cupPhase,
  narrowed,
  otherVisit,
  signText,
  siteFor,
} from '../../world/src/world/perplex';
import { papers } from '../../world/src/content/papers';

const H = 3_600_000;

describe('six perplexities', () => {
  let store: Store;
  beforeEach(() => {
    localStorage.clear();
    store = new Store();
  });

  it('the cup is full for a day, half for a week, then a ring', () => {
    expect(cupPhase(0, 23 * H)).toBe('full');
    expect(cupPhase(0, 24 * H)).toBe('half');
    expect(cupPhase(0, 7 * 24 * H - 1)).toBe('half');
    expect(cupPhase(0, 7 * 24 * H)).toBe('ring');
    expect(cupFor(store, 1000)).toBe('full');
    expect(store.flag('cup:placed', 0)).toBe(1000);
    expect(cupFor(store, 1000 + 30 * H)).toBe('half');
  });

  it('someone else visits once, from the third visit, reading a fragment and changing the channel', () => {
    store.update((s) => {
      s.visits = 2;
      s.lastChannel = '07';
    });
    expect(otherVisit(store, ['a', 'b'], ['07', '05'])).toBeNull();
    store.update((s) => (s.visits = 3));
    const v = otherVisit(store, ['a', 'b'], ['07', '05']);
    expect(v?.channel).toBe('05');
    expect(store.get().lastChannel).toBe('05');
    expect(store.get().fragmentsRead).toContain(v?.fragment);
    expect(store.flag('other:fragment', '')).toBe(v?.fragment);
    expect(otherVisit(store, ['a', 'b'], ['07', '05'])).toBeNull();
  });

  it('only a real narrowing to portrait counts', () => {
    expect(narrowed(1280, 1200, 800)).toBe(false);
    expect(narrowed(1280, 900, 800)).toBe(false);
    expect(narrowed(1280, 600, 800)).toBe(true);
    expect(narrowed(400, 390, 844)).toBe(false);
  });

  it('a missing place is put up, then finished an hour later, and the list stays small', () => {
    expect(siteFor(store, '/x', 1).phase).toBe('unbuilt');
    expect(siteFor(store, '/x', H).phase).toBe('unbuilt');
    expect(siteFor(store, '/x', H + 1).phase).toBe('built');
    for (let i = 0; i < MAX_SITES + 5; i++) siteFor(store, `/p${i}`, 0);
    expect(Object.keys(store.get().flags).filter((k) => k.startsWith('site:')).length).toBe(MAX_SITES);
  });

  it('long paths are remembered across a reload and shortened on the sign', () => {
    const long = '/' + 'a'.repeat(120);
    siteFor(store, long, 1);
    expect(siteFor(new Store(), long, H + 2).phase).toBe('built');
    expect(signText(long).length).toBeLessThanOrEqual(43);
    expect(signText('/short')).toBe('/short');
  });

  it('every between-line belongs to a paper with sections', () => {
    for (const slug of Object.keys(BETWEEN))
      expect(papers.find((p) => p.slug === slug)?.sections?.length).toBeGreaterThan(0);
  });

  it('forget clears the cup, the visitor and the sites', () => {
    cupFor(store, 1);
    siteFor(store, '/x', 1);
    store.setFlag('other:came', 1);
    store.forget();
    expect(Object.keys(store.get().flags)).toHaveLength(0);
  });
});
