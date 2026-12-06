/**
 * Objects on the archive desk. Positions are percentages of the desk.
 * `front` is what you see; `back` is revealed by turning it over.
 */
export interface Artifact {
  id: string;
  kind: 'envelope' | 'photo' | 'card' | 'document' | 'cassette' | 'ticket' | 'key';
  label: string;
  x: number;
  y: number;
  rotate: number;
  front: string;
  back?: string[];
  image?: string;
  leadsTo?: string;
  /** Only appears once this discovery exists. */
  requires?: string;
}

export const founding = [
  'A place for things that do not belong anywhere else.',
  'There is no particular reason for this place to exist.',
  'It is not a company, a publication, a portfolio, or an attempt to become anything in particular.',
  'Some of what is here is real. Some of it is imagined. Some of it will change. Some of it will remain exactly as it was left.',
  'There is no correct way to move through it.',
  'You do not need to understand everything.',
  'Somewhere, December 5, 2026.',
  '— arpjw',
];

export const artifacts: Artifact[] = [
  {
    id: 'a001',
    kind: 'envelope',
    label: 'envelope no. 001',
    x: 8,
    y: 10,
    rotate: -4,
    front: 'no. 001',
    back: founding,
  },
  {
    id: 'a-room',
    kind: 'photo',
    label: 'a photograph of a room',
    x: 34,
    y: 6,
    rotate: 3,
    front: 'the room',
    image: 'room-960',
    back: ['the room, before anything moved.'],
    leadsTo: '/',
  },
  {
    id: 'a-sea',
    kind: 'photo',
    label: 'a photograph of the sea, with a telephone booth',
    x: 62,
    y: 12,
    rotate: -2,
    front: 'the sea',
    image: 'telephone-960',
    back: ['it rang while this was taken.'],
    leadsTo: '/telephone',
  },
  {
    id: 'a-stairs',
    kind: 'photo',
    label: 'a photograph of a staircase',
    x: 70,
    y: 52,
    rotate: 5,
    front: 'stairs',
    image: 'staircase-960',
    back: ['count the flights.'],
    leadsTo: '/staircase',
  },
  {
    id: 'a-roof',
    kind: 'photo',
    label: 'a square snapshot of a red chair on a rooftop',
    x: 44,
    y: 58,
    rotate: -6,
    front: 'roof',
    image: '/assets/photographs/rooftop.webp',
    back: ['the chair has been other places too.'],
  },
  {
    id: 'a-cards',
    kind: 'card',
    label: 'a stack of index cards',
    x: 14,
    y: 56,
    rotate: 2,
    front: 'index cards — 32',
    back: ['a stack of notes, questions and equations.', 'they do not fit in a drawer.'],
    leadsTo: '/fragments',
  },
  {
    id: 'a-tape',
    kind: 'cassette',
    label: 'a cassette tape labelled frequency',
    x: 82,
    y: 32,
    rotate: -10,
    front: 'FREQUENCY — side A',
    back: ['side A: 55 Hz and some company.', 'side B: blank.'],
    leadsTo: '/tv/01',
  },
  {
    id: 'a-ticket',
    kind: 'ticket',
    label: 'a train ticket',
    x: 30,
    y: 40,
    rotate: 8,
    front: 'PLATFORM 4 → ELSEWHERE',
    back: ['valid for one journey.', 'no departure time printed.'],
    leadsTo: '/tv/04',
  },
  {
    id: 'a017',
    kind: 'envelope',
    label: 'envelope no. 017, unopened',
    x: 52,
    y: 34,
    rotate: -3,
    front: 'no. 017',
    back: ['it is still sealed.', 'you decide to leave it that way.'],
  },
  {
    id: 'a-key',
    kind: 'key',
    label: 'a small brass key',
    x: 88,
    y: 70,
    rotate: 30,
    front: 'key',
    back: ['it fits the very small door in the corridor.', 'every door is unlocked anyway.'],
    leadsTo: '/corridor',
  },
  {
    id: 'a099',
    kind: 'envelope',
    label: 'envelope no. 099',
    x: 4,
    y: 80,
    rotate: 6,
    front: 'no. 099',
    back: ['open after midnight.', '(channel 99)'],
    leadsTo: '/after',
    requires: 'stairs-down',
  },
  {
    id: 'a-desert',
    kind: 'document',
    label: 'a printout from the desert computer',
    x: 60,
    y: 78,
    rotate: -1,
    front: 'PRINTOUT',
    back: ['> help', 'there is a computer in the desert.', 'it will answer most questions with a question.'],
    leadsTo: '/desert',
  },
  {
    id: 'a-version',
    kind: 'document',
    label: 'a typed note, dated',
    x: 24,
    y: 82,
    rotate: 4,
    front: 'v0.1 — 5 Dec 2026',
    back: ['the first version of this place.', 'it is kept exactly as it was left.'],
    leadsTo: '/before',
  },
];
