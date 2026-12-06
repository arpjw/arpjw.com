/**
 * Temporary session state: lives in sessionStorage for this tab only and
 * disappears when the tab closes. Used for the route a visitor has walked
 * (for musical phrases and context-dependent doors) and short-lived loops.
 */
export interface Session {
  /** Place ids in the order entered, most recent last (bounded). */
  path: string[];
  /** Stage of the corridor/room/television/photograph loop (0 = not begun). */
  loop: number;
}

const KEY = 'arpjw:session';
const MAX_PATH = 24;

export function readSession(): Session {
  try {
    const raw = JSON.parse(sessionStorage.getItem(KEY) ?? '{}') as Partial<Session>;
    return {
      path: Array.isArray(raw.path) ? raw.path.filter((x) => typeof x === 'string').slice(-MAX_PATH) : [],
      loop: typeof raw.loop === 'number' && raw.loop >= 0 && raw.loop < 10 ? raw.loop : 0,
    };
  } catch {
    return { path: [], loop: 0 };
  }
}

export function writeSession(s: Session): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ path: s.path.slice(-MAX_PATH), loop: s.loop }));
  } catch {
    /* private mode: the session simply isn't kept */
  }
}

export function updateSession(fn: (s: Session) => void): Session {
  const s = readSession();
  fn(s);
  writeSession(s);
  return s;
}

/** Whether the most recent entries of `path` end with `tail`. */
export function endsWith(path: string[], tail: string[]): boolean {
  if (tail.length > path.length) return false;
  return tail.every((t, i) => path[path.length - tail.length + i] === t);
}
