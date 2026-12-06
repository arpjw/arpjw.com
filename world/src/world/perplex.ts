/** Six later oddities: pure rules, kept apart from the scenes that show them. */
import type { Store } from '../engine/state';
import { hash } from '../engine/time';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

/** The cup on the floor: fresh for a day, half-drunk for a week, then only the ring. */
export type CupPhase = 'full' | 'half' | 'ring';
export function cupPhase(placedAt: number, at: number): CupPhase {
  const age = Math.max(0, at - placedAt);
  return age < DAY ? 'full' : age < 7 * DAY ? 'half' : 'ring';
}
export function cupFor(store: Store, at: number): CupPhase {
  let placed = Number(store.flag('cup:placed', 0));
  if (!placed) {
    placed = at;
    store.setFlag('cup:placed', placed);
  }
  return cupPhase(placed, at);
}

/** Someone else has been using this browser: once, from the third visit on. */
export const OTHER_FROM_VISIT = 3;
export function otherVisit(
  store: Store,
  fragmentIds: string[],
  channels: string[],
): { fragment: string | null; channel: string } | null {
  const s = store.get();
  if (s.visits < OTHER_FROM_VISIT || store.flag('other:came', 0)) return null;
  const unread = fragmentIds.filter((id) => !s.fragmentsRead.includes(id));
  const fragment = unread.length ? unread[(s.visits * 7) % unread.length] : null;
  const choices = channels.filter((c) => c !== s.lastChannel);
  const channel = choices[(s.visits * 3) % choices.length] ?? s.lastChannel;
  store.update((st) => {
    if (fragment) st.fragmentsRead.push(fragment);
    st.lastChannel = channel;
    st.flags['other:came'] = Date.now();
    if (fragment) st.flags['other:fragment'] = fragment;
  });
  return { fragment, channel };
}

/** The room resists being narrowed: shrink the window by a quarter, to portrait, and it gets a door. */
export function narrowed(widest: number, width: number, height: number): boolean {
  return width <= widest * 0.75 && width / Math.max(1, height) < 0.9;
}

/** Places that do not exist yet are put up, and later finished. */
export const BUILD_HOURS = 1;
export const MAX_SITES = 24;
/** Saved flag keys are capped at 64 characters, so a path is remembered by its hash. */
export const siteKey = (path: string) => `site:${hash(path).toString(36)}`;

/** What fits on the sign: long paths lose their middle. */
export const signText = (path: string) => (path.length > 44 ? `${path.slice(0, 21)}…${path.slice(-21)}` : path);

export type Site = { phase: 'unbuilt' | 'built'; since: number };
export function siteFor(store: Store, path: string, at: number): Site {
  const key = siteKey(path);
  const since = Number(store.flag(key, 0));
  if (since) return { phase: at - since >= BUILD_HOURS * HOUR ? 'built' : 'unbuilt', since };
  const count = Object.keys(store.get().flags).filter((k) => k.startsWith('site:')).length;
  if (count < MAX_SITES) store.setFlag(key, at);
  return { phase: 'unbuilt', since: at };
}

/** A line printed in the gap between paragraphs, visible only while selected. */
export const BETWEEN: Record<string, string> = {
  'recurrence-of-room-001': 'the room has been recorded more times than it has been entered.',
  'missing-television': 'it was not missing. it was watching from somewhere else.',
  'chair-problem': 'nobody has asked the chair.',
  'negative-mass-of-an-ordinary-cup': 'the cup is on the floor of the room. someone keeps refilling it.',
};
