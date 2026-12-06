import type { PlaceNode } from '../engine/types';

/**
 * The declarative world graph: every place, how it is reached, and what it
 * connects to. Scenes render these connections as objects; the graph is the
 * source of truth for routing, the places list, publishing and tests.
 */
export const places: PlaceNode[] = [
  {
    id: 'room',
    path: '/',
    title: 'The Room',
    description:
      'An empty room in late light. A television sits on a worn red chair, switched on. A doorway, a window, a cord running out of the room.',
    connections: [
      { to: 'tv', via: 'the television' },
      { to: 'corridor', via: 'enter' },
      { to: 'archive', via: 'the date' },
      { to: 'window', via: 'the light on the wall' },
      { to: 'desert', via: 'the cord' },
      { to: 'outside', via: 'leave' },
    ],
    load: () => import('../scenes/room'),
  },
  {
    id: 'tv',
    path: '/tv',
    aliases: ['/tv/:channel', '/00'],
    title: 'Channel 00',
    description: 'The television, close enough to change the channel.',
    connections: [
      { to: 'room', via: 'step back' },
      { to: 'after', via: 'channel 99' },
    ],
    load: () => import('../scenes/television'),
  },
  {
    id: 'corridor',
    path: '/corridor',
    title: 'The Corridor',
    description:
      'A long corridor of mismatched doors: a white door left ajar with warm light, a wooden door with a frosted blue window, a green door, a very small door near the floor, and a red door at the far end.',
    connections: [
      { to: 'behind', via: 'the white door' },
      { to: 'window', via: 'the frosted door' },
      { to: 'desert', via: 'the green door' },
      { to: 'fragments', via: 'the small door' },
      { to: 'staircase', via: 'the red door' },
      { to: 'room', via: 'turn around' },
    ],
    load: () => import('../scenes/corridor'),
  },
  {
    id: 'telephone',
    path: '/telephone',
    title: 'The Telephone',
    description: 'A red telephone booth standing in calm, shallow water under a pale sky. The receiver is waiting.',
    connections: [
      { to: 'window', via: 'the horizon' },
      { to: 'tv', via: 'dial 00' },
      { to: 'room', via: 'hang up' },
    ],
    load: () => import('../scenes/telephone'),
  },
  {
    id: 'desert',
    path: '/desert',
    aliases: ['/desert/terminal'],
    title: 'The Desert Computer',
    description:
      'A beige computer on a small table in a salt flat. The screen is on. Its cord runs back across the ground toward somewhere else.',
    connections: [
      { to: 'room', via: 'follow the cord' },
      { to: 'telephone', via: 'signal' },
      { to: 'archive', via: 'open archive' },
    ],
    load: () => import('../scenes/desert'),
  },
  {
    id: 'window',
    path: '/window',
    title: 'The Window',
    description:
      'A tall window. What is outside changes slowly: the sea, a city at night, a storm, a field, mountains, an unfamiliar sky.',
    connections: [
      { to: 'room', via: 'step away' },
      { to: 'staircase', via: 'the small red light' },
      { to: 'telephone', via: 'the sea' },
    ],
    load: () => import('../scenes/window'),
  },
  {
    id: 'archive',
    path: '/archive',
    title: 'The Archive',
    description: 'A wooden desk covered in envelopes, photographs, index cards and small objects, arranged by nobody.',
    connections: [
      { to: 'room', via: 'the photograph of a room' },
      { to: 'fragments', via: 'the index cards' },
      { to: 'telephone', via: 'the photograph of the sea' },
      { to: 'staircase', via: 'the photograph of a staircase' },
    ],
    load: () => import('../scenes/archive'),
  },
  {
    id: 'staircase',
    path: '/staircase',
    title: 'The Staircase',
    description: 'A concrete staircase turning back on itself. Something has been left on the landing.',
    connections: [
      { to: 'room', via: 'keep going up' },
      { to: 'archive', via: 'keep going down' },
      { to: 'corridor', via: 'turn around' },
    ],
    load: () => import('../scenes/staircase'),
  },
  {
    id: 'fragments',
    path: '/fragments',
    title: 'The Inside of My Head',
    description:
      'A dark field of fragments: notes, equations, questions, half-finished thoughts. They drift apart and connect.',
    connections: [
      { to: 'room', via: 'surface' },
      { to: 'archive', via: 'file it' },
    ],
    load: () => import('../scenes/fragments'),
  },
  {
    id: 'behind',
    path: '/behind',
    title: 'Behind the Television',
    description: 'The same room, seen from behind the television. It is still on.',
    connections: [
      { to: 'room', via: 'walk around' },
      { to: 'corridor', via: 'the doorway' },
      { to: 'window', via: 'the window' },
    ],
    hidden: true,
    load: () => import('../scenes/behind'),
  },
  {
    id: 'outside',
    path: '/outside',
    title: 'Outside',
    description: 'You left. It is approximately the same out here.',
    connections: [{ to: 'room', via: 'come back' }],
    hidden: true,
    load: () => import('../scenes/small'),
  },
  {
    id: 'nothing',
    path: '/nothing',
    title: 'Nothing',
    description: 'Nothing is here, except one small thing.',
    connections: [{ to: 'room', via: 'the small thing' }],
    hidden: true,
    load: () => import('../scenes/small'),
  },
  {
    id: 'signal',
    path: '/signal',
    title: 'Signal',
    description: 'A transmission on 55 hertz.',
    connections: [
      { to: 'after', via: 'stay' },
      { to: 'room', via: 'return' },
    ],
    hidden: true,
    load: () => import('../scenes/small'),
  },
  {
    id: 'before',
    path: '/before',
    title: 'Before',
    description: 'The first version of this place, preserved as it was left.',
    connections: [{ to: 'room', via: 'after' }],
    hidden: true,
    load: () => import('../scenes/small'),
  },
  {
    id: 'after',
    path: '/after',
    title: 'After Hours',
    description: 'Channel 99. The room, very late. You can stay if you want.',
    connections: [{ to: 'room', via: 'morning' }],
    hidden: true,
    load: () => import('../scenes/small'),
  },
  {
    id: 'credits',
    path: '/credits',
    title: 'Credits',
    description: 'Where things came from, and what is kept about you: nothing leaves your browser.',
    connections: [{ to: 'room', via: 'return' }],
    load: () => import('../scenes/small'),
  },
  {
    id: 'nowhere',
    path: '/404',
    title: 'Nowhere',
    description: 'A place that does not exist yet.',
    connections: [{ to: 'room', via: 'the door' }],
    hidden: true,
    load: () => import('../scenes/small'),
  },
];

export const byId = new Map(places.map((p) => [p.id, p]));

export const pathFor = (id: string): string => byId.get(id)?.path ?? '/';

export interface Match {
  place: PlaceNode;
  params: Record<string, string>;
}

function matchPattern(pattern: string, path: string): Record<string, string> | null {
  const a = pattern.split('/').filter(Boolean);
  const b = path.split('/').filter(Boolean);
  if (a.length !== b.length) return null;
  const params: Record<string, string> = {};
  for (let i = 0; i < a.length; i++) {
    if (a[i].startsWith(':')) {
      const value = decodeURIComponent(b[i]);
      if (a[i] === ':channel' && !/^\d{1,2}$/.test(value)) return null;
      params[a[i].slice(1)] = value;
    } else if (a[i] !== b[i]) return null;
  }
  return params;
}

export function normalise(path: string): string {
  const p = path.replace(/\/index\.html$/, '/').replace(/\/+$/, '');
  return p === '' ? '/' : p.toLowerCase();
}

export function match(rawPath: string): Match {
  const path = normalise(rawPath);
  for (const place of places) {
    for (const pattern of [place.path, ...(place.aliases ?? [])]) {
      const params = matchPattern(pattern, path);
      if (params) return { place, params };
    }
  }
  return { place: byId.get('nowhere')!, params: { missing: path } };
}

export const CHANNEL_PATHS = ['00', '01', '02', '03', '04', '05', '06', '07', '99'];

/** Every concrete path that should exist as a static file when published. */
export function staticPaths(): string[] {
  const out = new Set<string>();
  for (const p of places) {
    if (p.id === 'nowhere') continue;
    for (const pattern of [p.path, ...(p.aliases ?? [])]) if (!pattern.includes(':')) out.add(pattern);
  }
  for (const ch of CHANNEL_PATHS) out.add(`/tv/${ch}`);
  return [...out];
}
