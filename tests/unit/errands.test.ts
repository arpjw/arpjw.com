import { beforeEach, describe, expect, it } from 'vitest';
import { Store } from '../../world/src/engine/state';
import {
  DEPART_SECONDS,
  SEATED_NUMBER,
  STILL_SECONDS,
  TAPE_B,
  canPunch,
  departure,
  leaveBooth,
  sectionsOf,
  tapeAt,
} from '../../world/src/world/errands';
import { calls, transcriptFor, type CallEnv } from '../../world/src/content/transmissions';
import { CARBON_MARKS } from '../../world/src/scenes/carbon';

describe('errands', () => {
  let store: Store;
  beforeEach(() => {
    localStorage.clear();
    store = new Store();
  });

  it('records side B only after the cassette is left at the booth and the booth is left', () => {
    expect(tapeAt(store)).toBe('desk');
    leaveBooth(store);
    expect(store.flag('tape:recorded', false)).toBe(false);
    store.setFlag('tape:at', 'carried');
    leaveBooth(store);
    expect(store.flag('tape:recorded', false)).toBe(false);
    store.setFlag('tape:at', 'booth');
    leaveBooth(store);
    expect(store.flag('tape:recorded', false)).toBe(true);
  });

  it('side B is water, the receiver, and exactly three knocks', () => {
    expect(TAPE_B[0].text).toMatch(/shallow water/);
    expect(TAPE_B.some((l) => /receiver settles/.test(l.text))).toBe(true);
    expect(TAPE_B.filter((l) => l.text === '(a knock.)')).toHaveLength(3);
  });

  it('punches the ticket only when 04 was the last channel, and only once', () => {
    store.update((s) => (s.lastChannel = '07'));
    expect(canPunch(store)).toBe(false);
    store.update((s) => (s.lastChannel = '04'));
    expect(canPunch(store)).toBe(true);
    store.setFlag('ticket:punched', 1);
    expect(canPunch(store)).toBe(false);
  });

  it('departs smoothly, or in four distinct stills', () => {
    expect(departure(0, false)).toBe(0);
    expect(departure(DEPART_SECONDS / 2, false)).toBeCloseTo(0.5);
    expect(departure(DEPART_SECONDS * 2, false)).toBe(1);
    const stills = [0, 1, 2, 3].map((k) => departure(k * STILL_SECONDS + 0.1, true));
    expect(stills).toEqual([0, 1 / 3, 2 / 3, 1]);
  });

  it('the number under the sill is free in the dial plan, and asks you to stand', () => {
    const env: CallEnv = {
      now: new Date('2026-12-05T12:00:00Z'),
      others: 0,
      stairs: 0,
      unseenMinutes: 0,
      repeat: false,
    };
    const matched = calls.filter((c) => c.match.test(SEATED_NUMBER));
    expect(matched).toHaveLength(1);
    expect(transcriptFor(matched[0], env)).toEqual(['Could you stand up? We’re trying to photograph the room.']);
  });

  it('the carbon copy has six sections and the green door is a cupboard', () => {
    expect(CARBON_MARKS).toHaveLength(6);
    expect(sectionsOf(0b100001)).toEqual([0, 5]);
    expect(CARBON_MARKS[5]).toContain('cupboard');
  });

  it('forget clears every errand', () => {
    store.setFlag('tape:at', 'booth');
    store.setFlag('ticket:punched', 5);
    store.setFlag('chair:sat', true);
    store.setFlag('carbon:rubbed', 63);
    store.forget();
    for (const k of ['tape:at', 'ticket:punched', 'chair:sat', 'carbon:rubbed'])
      expect(store.flag(k, 'none')).toBe('none');
  });
});

describe('channel 04 departure', () => {
  it('is not used up by the small screen in the room', async () => {
    localStorage.clear();
    const { channels } = await import('../../world/src/television/channels');
    const { bindPlatform } = await import('../../world/src/world/bench');
    const store = new Store();
    bindPlatform(store);
    store.setFlag('ticket:punched', 1);
    const noop = new Proxy({}, { get: () => () => undefined, set: () => true }) as CanvasRenderingContext2D;
    const ch04 = channels.find((c) => c.number === '04')!;
    const env = (t: number, preview: boolean) => ({ w: 64, h: 48, t, dt: 0.016, still: true, preview });
    const small = ch04.create();
    small.draw(noop, env(0, true));
    small.draw(noop, env(500, true));
    expect(store.flag('platform:gone', false)).toBe(false);
    const watched = ch04.create();
    watched.draw(noop, env(500, false));
    watched.draw(noop, env(1000, false));
    expect(store.flag('platform:gone', false)).toBe(true);
  });
});
