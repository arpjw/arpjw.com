/**
 * Small errands the world keeps track of: a cassette, a ticket, a chair, a
 * carbon copy. Pure functions over local flags, so they can be tested alone.
 */
import type { Store } from '../engine/state';

export type TapeAt = 'desk' | 'carried' | 'booth';

export const tapeAt = (store: Store): TapeAt => {
  const v = String(store.flag('tape:at', 'desk'));
  return v === 'carried' || v === 'booth' ? v : 'desk';
};

/** Side B records the booth only once the visitor has left it there and walked away. */
export function leaveBooth(store: Store): void {
  if (tapeAt(store) === 'booth' && !store.flag('tape:recorded', false)) store.setFlag('tape:recorded', true);
}

export const TAPE_B = [
  { at: 0, text: '(shallow water, close to the microphone.)' },
  { at: 4.2, text: '(the receiver settles in its cradle.)' },
  { at: 7.4, text: '(a knock.)' },
  { at: 8.6, text: '(a knock.)' },
  { at: 9.8, text: '(a knock.)' },
  { at: 12.5, text: '(water, and then the end of the tape.)' },
];

/** The ticket is punched by turning it over while channel 04 is the last thing watched. */
export const canPunch = (store: Store): boolean => store.get().lastChannel === '04' && !store.flag('ticket:punched', 0);

export const DEPART_SECONDS = 48;
/** With reduced motion: four still views, this many seconds apart. */
export const STILL_SECONDS = 6;

/**
 * How far the platform has pulled away, 0..1, for a viewing that started
 * `seconds` ago. Reduced motion steps through still views instead.
 */
export function departure(seconds: number, still: boolean): number {
  const p = Math.min(1, Math.max(0, seconds / DEPART_SECONDS));
  if (!still) return p * p * (3 - 2 * p);
  return Math.min(1, Math.floor(seconds / STILL_SECONDS) / 3);
}

export const SEATED_NUMBER = '746';

/** The carbon copy is uncovered in a 3 × 2 grid of sections for keyboard users. */
export const CARBON_SECTIONS = 6;
export const sectionsOf = (mask: number): number[] =>
  Array.from({ length: CARBON_SECTIONS }, (_, i) => i).filter((i) => mask & (1 << i));
