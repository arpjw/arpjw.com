/**
 * The object registry. Stable catalogue numbers; the same object keeps its
 * number wherever it appears. `kind` names an interaction implemented in
 * scenes/institute.ts. Fiction, like everything at the Institute.
 */
export type ObjectKind = 'link' | 'scale' | 'stone' | 'move' | 'clock' | 'pick' | 'card' | 'key' | 'measure';

export interface CatalogObject {
  id: string;
  name: string;
  class: string;
  found: string;
  /** Where the object can be seen in the world. */
  href: string;
  description: string;
  properties: string[];
  kind: ObjectKind;
}

export const objects: CatalogObject[] = [
  {
    id: '001',
    name: 'Chair',
    class: 'recurrent',
    found: 'Room 001, under the television',
    href: '/',
    description: 'A worn wooden chair, painted red. Has also been recorded as pale blue and backless. See Working Paper 004.',
    properties: ['has not been sat in', 'carries a label reading 001 once the Institute has been visited'],
    kind: 'link',
  },
  {
    id: '002',
    name: 'Television',
    class: 'exclusive',
    found: 'Room 001; also the floor of Room 001; also the staircase',
    href: '/tv',
    description: 'A small cathode-ray television. Always on. Present in only one copy of the room at a time. See Working Paper 002.',
    properties: ['switched off in one room, dark in all rooms', 'shows the room it is in, on channel 07'],
    kind: 'link',
  },
  {
    id: '009',
    name: 'Telephone',
    class: 'recurrent',
    found: 'a booth standing in shallow water',
    href: '/telephone',
    description: 'A red public telephone. Connected to an internal exchange that reaches only places in Somewhere Else. Cannot call anyone real.',
    properties: ['rings in other rooms when the room is called', 'the receiver is always waiting'],
    kind: 'link',
  },
  {
    id: '018',
    name: 'Cup',
    class: 'attentive',
    found: 'a desk in the Archive',
    href: '/archive',
    description: 'A white ceramic cup, empty, apparently used. Weighs slightly less than nothing. See Working Paper 006.',
    properties: ['negative mass on the Institute scale', 'heavier the longer it is unwatched'],
    kind: 'scale',
  },
  {
    id: '024',
    name: 'Key',
    class: 'anticipatory',
    found: 'the key ring in the Archive (the fourth key)',
    href: '/archive',
    description: 'A small brass key cut for a lock nobody has found. It is thought to fit a door that has not been built yet.',
    properties: ['fits nothing', 'will fit something'],
    kind: 'key',
  },
  {
    id: '037',
    name: 'Stone',
    class: 'resting',
    found: 'the desert, near the computer',
    href: '/desert',
    description: 'A grey stone the size of a palm. Gets heavier every time it is lifted and never lighter. Please do not lift it.',
    properties: ['mass increases with each lift', 'answers the telephone at 37'],
    kind: 'stone',
  },
  {
    id: '041',
    name: 'Photograph',
    class: 'exclusive',
    found: 'the Archive, face down',
    href: '/frame',
    description: 'A small framed photograph of Room 001. It can hang in the Archive or in the room it depicts, not both. Looking into it closely is a way in.',
    properties: ['a destination', 'when moved, it moves in every open room at once'],
    kind: 'move',
  },
  {
    id: '044',
    name: 'Cord',
    class: 'unremarkable',
    found: 'running out of Room 001',
    href: '/desert',
    description: 'A black power cord. One end is plugged into the wall of the room. The other end is in the desert, plugged into a computer. It is longer than the distance it covers.',
    properties: ['its length is the length of the walk you took to measure it'],
    kind: 'measure',
  },
  {
    id: '052',
    name: 'Clock',
    class: 'attentive',
    found: 'the wall of Room 001, in a different place each visit',
    href: '/',
    description: 'A plain wall clock. It only advances while nobody is looking at Somewhere Else. It is therefore always slow, by exactly the time you have been here.',
    properties: ['advances while the page is hidden', 'answers the telephone at 52'],
    kind: 'clock',
  },
  {
    id: '067',
    name: 'Guitar Pick',
    class: 'recurrent',
    found: 'under the chair',
    href: '/',
    description: 'A worn tortoiseshell-coloured guitar pick. Strikes one note for every place you have walked through, in order.',
    properties: ['every place has a note', 'some walks are tunes'],
    kind: 'pick',
  },
  {
    id: '071',
    name: 'Index Card',
    class: 'unremarkable',
    found: 'the Archive, in a stack of identical cards',
    href: '/archive',
    description: 'A ruled index card with something written on both sides. Each side refers to the other.',
    properties: ['has two sides', 'both of them are the back'],
    kind: 'card',
  },
  {
    id: '083',
    name: 'Window',
    class: 'attentive',
    found: 'the wall of Room 001; also its own view',
    href: '/window',
    description: 'A window whose view changes every time it is looked at. One of its views is the room it is in, from outside. See Working Paper 008.',
    properties: ['faces itself when the room is open elsewhere'],
    kind: 'link',
  },
  {
    id: '090',
    name: 'Dot',
    class: 'resting',
    found: 'nothing',
    href: '/nothing',
    description: 'The smallest object in the registry. It is the only thing in its place, and so it is the whole of it.',
    properties: ['no measurable size', 'clickable'],
    kind: 'link',
  },
];
