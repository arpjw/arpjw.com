import type { WorldState } from '../engine/state';
import type { Session } from '../engine/session';
import { daysSinceFounding } from '../engine/time';

/**
 * The continuity model. A place has a normal state (see docs/world-continuity.md)
 * and a set of authored variants. Each variant is a pure function of what the
 * visitor has done, the date, the session and the other open tabs, so the same
 * history always produces the same room. Nothing here is random.
 */
export interface WorldView {
  state: WorldState;
  now: Date;
  session: Session;
  query: URLSearchParams;
  tabs: {
    count: number;
    /** Other tabs currently standing in a place. */
    elsewhere: (place: string) => number;
    /** Whether this tab is the eldest of those in a place (and so holds what is there). */
    eldestIn: (place: string) => boolean;
  };
}

export interface Variant {
  id: string;
  scene: string;
  /** What changes, for the debugging panel and the continuity document. */
  note: string;
  /** Lower numbers win when two variants of a scene are mutually exclusive. */
  group?: string;
  when: (w: WorldView) => boolean;
}

const has = (w: WorldView, id: string) => w.state.discoveries.includes(id);
const flag = (w: WorldView, k: string) => w.state.flags[k];

export const variants: Variant[] = [
  {
    id: 'room.elsewhere',
    scene: 'room',
    group: 'image',
    note: 'Another tab is already in the room and has the television. This chair is empty.',
    when: (w) => w.tabs.elsewhere('room') > 0 && !w.tabs.eldestIn('room'),
  },
  {
    id: 'room.mirrored',
    scene: 'room',
    note: 'Gone down the staircase three more times than up: the room is the other way round.',
    when: (w) => w.state.staircase.down - w.state.staircase.up >= 3,
  },
  {
    id: 'room.second-window',
    scene: 'room',
    group: 'image',
    note: 'After seeing the window change five times, the room has a second window. It always did.',
    when: (w) => Number(flag(w, 'window-views') ?? 0) >= 5,
  },
  {
    id: 'room.blue-chair',
    scene: 'room',
    group: 'image',
    note: 'After reading The Chair Problem, the chair is blue on even days since the founding.',
    when: (w) => flag(w, 'read:chair') === true && daysSinceFounding(w.now) % 2 === 0,
  },
  {
    id: 'room.self-portrait',
    scene: 'room',
    note: 'Object 041 was taken from the archive. A photograph of this room hangs in this room.',
    when: (w) => flag(w, 'object:041') === 'room',
  },
  {
    id: 'room.label',
    scene: 'room',
    note: 'After visiting the Institute, the chair has acquired a catalogue label: 001.',
    when: (w) => has(w, 'institute'),
  },
  {
    id: 'room.clock',
    scene: 'room',
    note: 'After the impossible room, a clock hangs on the wall. It is in a different place every visit.',
    when: (w) => has(w, 'frame-end'),
  },
  {
    id: 'room.caption-again',
    scene: 'room',
    group: 'caption',
    note: 'From the seventh visit the sentence is different.',
    when: (w) => w.state.visits >= 7,
  },
  {
    id: 'room.caption-returned',
    scene: 'room',
    group: 'caption',
    note: 'From the third visit the sentence has changed slightly.',
    when: (w) => w.state.visits >= 3,
  },
  {
    id: 'room.corridor-on-tv',
    scene: 'room',
    note: 'Arrived through the white door: the television is showing the corridor.',
    when: (w) => w.session.loop === 1,
  },
  {
    id: 'tv.photograph',
    scene: 'tv',
    note: 'Came from the room while the loop is open: the screen holds a photograph of the room.',
    when: (w) => w.session.loop === 2,
  },
  {
    id: 'corridor.reversed',
    scene: 'corridor',
    note: 'Entered through the photograph: the corridor is seen from the other end.',
    when: (w) => w.query.get('from') === 'photograph' || w.session.loop === 3,
  },
  {
    id: 'corridor.white-door',
    scene: 'corridor',
    note: 'Once you have been behind the television, the white door opens into the room instead.',
    when: (w) => has(w, 'behind-seen'),
  },
  {
    id: 'corridor.sixth-door',
    scene: 'corridor',
    note: 'With three or more tabs open, there is a sixth door.',
    when: (w) => w.tabs.count >= 3,
  },
  {
    id: 'window.faces-itself',
    scene: 'window',
    note: 'If the room is open in another tab, one of the views is the room, from outside.',
    when: (w) => w.tabs.elsewhere('room') > 0,
  },
];

/** Active variant ids for a scene; within a group only the first match applies. */
export function activeVariants(scene: string, w: WorldView): string[] {
  const groups = new Set<string>();
  const out: string[] = [];
  for (const v of variants) {
    if (v.scene !== scene || !v.when(w)) continue;
    if (v.group) {
      if (groups.has(v.group)) continue;
      groups.add(v.group);
    }
    out.push(v.id);
  }
  return out;
}
