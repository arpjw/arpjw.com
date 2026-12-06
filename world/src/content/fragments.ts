/**
 * The seed fragments. Add new ones at the end; ids must be unique and stable.
 * `kind` controls how a fragment is drawn; `motifs` link fragments together.
 * Nothing here is autobiography or a statement of belief unless it says so.
 */
export type FragmentKind = 'note' | 'question' | 'equation' | 'list' | 'quote' | 'drawing' | 'record';

export interface Fragment {
  id: string;
  kind: FragmentKind;
  text: string;
  /** Optional second line: a date, a source, a footnote. */
  aside?: string;
  motifs: string[];
  /** Where in the world this fragment points, if anywhere. */
  leadsTo?: string;
}

export const fragments: Fragment[] = [
  { id: 'f01', kind: 'note', text: 'nothing here is particularly important.', motifs: ['room', 'nothing'] },
  {
    id: 'f02',
    kind: 'question',
    text: 'If a channel broadcasts to nobody, is it still on air?',
    motifs: ['television', 'nothing'],
    leadsTo: '/tv/00',
  },
  {
    id: 'f03',
    kind: 'equation',
    text: 'xₙ₊₁ = sin(a·yₙ) + c·cos(a·xₙ)',
    aside: 'a small rule. an enormous shape.',
    motifs: ['infinity', 'machine'],
    leadsTo: '/tv/02',
  },
  {
    id: 'f04',
    kind: 'note',
    text: 'The chair was here before the television.',
    motifs: ['room', 'chair'],
    leadsTo: '/',
  },
  {
    id: 'f05',
    kind: 'question',
    text: 'How long does a room stay empty before it becomes a different room?',
    motifs: ['room', 'time'],
  },
  {
    id: 'f06',
    kind: 'list',
    text: 'things left on:\n— a television\n— a light in the corridor\n— a computer in the desert\n— this',
    motifs: ['television', 'desert', 'corridor'],
  },
  {
    id: 'f07',
    kind: 'equation',
    text: 'P(tomorrow | today) ≈ 1 − ε',
    aside: 'every forecast is a small act of faith.',
    motifs: ['tomorrow', 'time'],
    leadsTo: '/tv/03',
  },
  {
    id: 'f08',
    kind: 'note',
    text: '55 Hz is low enough to feel in the floor before you hear it.',
    motifs: ['frequency', 'signal'],
    leadsTo: '/signal',
  },
  {
    id: 'f09',
    kind: 'question',
    text: 'Who picks up a telephone in the middle of the sea?',
    motifs: ['telephone', 'sea'],
    leadsTo: '/telephone',
  },
  {
    id: 'f10',
    kind: 'drawing',
    text: '□ → □ → □ → ■',
    aside: 'a corridor, seen from above, by someone in a hurry.',
    motifs: ['corridor', 'door'],
    leadsTo: '/corridor',
  },
  {
    id: 'f11',
    kind: 'note',
    text: 'Every staircase is two staircases, depending on which way you are facing.',
    motifs: ['staircase', 'door'],
    leadsTo: '/staircase',
  },
  {
    id: 'f12',
    kind: 'equation',
    text: 'dx/dt = σ(y − x)\ndy/dt = x(ρ − z) − y\ndz/dt = xy − βz',
    aside: 'a weather system that never repeats.',
    motifs: ['infinity', 'window', 'time'],
  },
  {
    id: 'f13',
    kind: 'quote',
    text: '"Please stand by."',
    aside: 'every television, eventually.',
    motifs: ['television', 'time'],
  },
  {
    id: 'f14',
    kind: 'question',
    text: 'Is a window a picture that refuses to stay still?',
    motifs: ['window', 'room'],
    leadsTo: '/window',
  },
  {
    id: 'f15',
    kind: 'note',
    text: 'The desert computer has never been turned off. Nobody remembers turning it on.',
    motifs: ['desert', 'machine'],
    leadsTo: '/desert',
  },
  {
    id: 'f16',
    kind: 'record',
    text: 'ARCHIVE ITEM 017 — envelope, unopened.',
    aside: 'contents: unknown. condition: patient.',
    motifs: ['archive', 'nothing'],
    leadsTo: '/archive',
  },
  {
    id: 'f17',
    kind: 'list',
    text: 'possible titles for this place:\n— somewhere\n— somewhere else\n— the room\n— (untitled)',
    motifs: ['room', 'nothing'],
  },
  {
    id: 'f18',
    kind: 'equation',
    text: '1 + 1/2 + 1/3 + 1/4 + … = ∞',
    aside: 'slowly. but surely.',
    motifs: ['infinity', 'time'],
  },
  {
    id: 'f19',
    kind: 'note',
    text: 'Four kinds of particle, sixteen rules about who likes whom. Something like life happens anyway.',
    motifs: ['machine'],
    leadsTo: '/tv/06',
  },
  { id: 'f20', kind: 'question', text: 'What does a forecast owe the future?', motifs: ['tomorrow'] },
  { id: 'f21', kind: 'note', text: 'Dead air is also air.', motifs: ['television', 'nothing', 'signal'] },
  {
    id: 'f22',
    kind: 'drawing',
    text: '~~~~~~~~~ ☐ ~~~~~~~~~',
    aside: 'the booth, from a distance, at high tide.',
    motifs: ['telephone', 'sea'],
  },
  {
    id: 'f23',
    kind: 'note',
    text: 'Some of what is here is real. Some of it is imagined.',
    motifs: ['archive', 'room'],
  },
  {
    id: 'f24',
    kind: 'question',
    text: 'If you turn around on the staircase, are you going back or going on?',
    motifs: ['staircase'],
  },
  {
    id: 'f25',
    kind: 'equation',
    text: 'e^{iπ} + 1 = 0',
    aside: 'five strangers in a small room, getting along.',
    motifs: ['infinity', 'room'],
  },
  {
    id: 'f26',
    kind: 'note',
    text: 'The light on the wall moves about one window-width an hour.',
    motifs: ['window', 'time', 'room'],
  },
  {
    id: 'f27',
    kind: 'list',
    text: 'channels:\n00 — 07, and one more\nthat only comes on late.',
    motifs: ['television', 'time'],
    leadsTo: '/after',
  },
  {
    id: 'f28',
    kind: 'record',
    text: 'LOG — the corridor light was replaced. the new one hums at a different pitch.',
    motifs: ['corridor', 'frequency'],
  },
  {
    id: 'f29',
    kind: 'question',
    text: 'Is it still a secret if you leave it in the source code?',
    motifs: ['nothing', 'machine'],
  },
  {
    id: 'f30',
    kind: 'note',
    text: 'Every visitor arrives at the same moment of the broadcast. The broadcast does not wait.',
    motifs: ['television', 'time', 'signal'],
  },
  {
    id: 'f31',
    kind: 'drawing',
    text: '⌐■-■',
    aside: 'a doodle in the margin. it is not clear of what.',
    motifs: ['nothing'],
  },
  {
    id: 'f32',
    kind: 'note',
    text: 'Rooms remember the furniture after it is gone. Look at the floor.',
    motifs: ['room', 'chair', 'time'],
  },
];
