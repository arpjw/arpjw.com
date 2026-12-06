/**
 * The world's clock. Deterministic and overridable so that time-based
 * behaviour can be tested: `?t=2026-12-05T23:30` (dev and tests only via
 * setClockOverride) or `setClockOverride(date)`.
 */
export const FOUNDED = new Date('2026-12-05T00:00:00');

let override: number | null = null;
let offsetFromOverride = 0;

export function setClockOverride(d: Date | null): void {
  override = d ? d.getTime() : null;
  offsetFromOverride = performance.now();
}

export function now(): Date {
  if (override !== null) return new Date(override + (performance.now() - offsetFromOverride));
  return new Date();
}

export type DayPart = 'morning' | 'day' | 'evening' | 'night' | 'late';

export function dayPart(d = now()): DayPart {
  const h = d.getHours();
  if (h < 4) return 'late';
  if (h < 6) return 'night';
  if (h < 11) return 'morning';
  if (h < 18) return 'day';
  if (h < 21) return 'evening';
  return 'night';
}

export const isNight = (d = now()): boolean => {
  const p = dayPart(d);
  return p === 'night' || p === 'late';
};

/** After Hours broadcasts between midnight and 4am local time. */
export const isAfterHours = (d = now()): boolean => d.getHours() < 4;

export function daysSinceFounding(d = now()): number {
  return Math.floor((d.getTime() - FOUNDED.getTime()) / 86_400_000);
}

export const isAnniversary = (d = now()): boolean => d.getMonth() === 11 && d.getDate() === 5 && d.getFullYear() > 2026;

/** Seconds since the founding, used to keep broadcasts in sync for every visitor. */
export function broadcastSeconds(d = now()): number {
  return (d.getTime() - FOUNDED.getTime()) / 1000;
}

/** Which slot of a repeating schedule is on air. */
export function scheduleSlot(lengthSeconds: number, slots: number, d = now()): number {
  const s = Math.floor(broadcastSeconds(d) / lengthSeconds);
  return ((s % slots) + slots) % slots;
}

export function season(d = now()): 'winter' | 'spring' | 'summer' | 'autumn' {
  const m = d.getMonth();
  if (m === 11 || m < 2) return 'winter';
  if (m < 5) return 'spring';
  if (m < 8) return 'summer';
  return 'autumn';
}

export function formatClock(d = now()): string {
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/** Small seeded PRNG (mulberry32) so procedural content is reproducible. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
