/** Rare messages on Channel 00. Shown in a fixed rotation for every visitor. */
export const deadAir: string[] = [
  'I left it on for you.',
  'this is not a broadcast.',
  'nothing is wrong.',
  'somewhere, it is still december.',
  'the room is empty. that is fine.',
  'please stand by. or don’t.',
  'you can change the channel.',
  'dead air is also air.',
  'try the telephone.',
  '55',
  'it was like this when I got here.',
  'thank you for watching nothing.',
];

/**
 * Channel 03 — Tomorrow. Clearly fictional pages in the style of teletext.
 * These are not forecasts of anything real.
 */
export const tomorrow: { head: string; lines: string[] }[] = [
  {
    head: 'WEATHER · SOMEWHERE',
    lines: [
      'morning: light, mostly from the left',
      'afternoon: rain, indoors only',
      'night: unremarkable',
      'tomorrow is expected to arrive on time',
    ],
  },
  {
    head: 'PUBLIC NOTICE',
    lines: [
      'the staircase will continue',
      'as before.',
      '',
      'residents are reminded that the',
      'corridor has no end, only doors.',
    ],
  },
  {
    head: 'MARKETS',
    lines: [
      'silence ............ unchanged',
      'attention .......... down 0.3',
      'time ............... up 1 day',
      'certainty .......... not traded',
    ],
  },
  {
    head: 'TRAVEL',
    lines: [
      'platform 4: no trains scheduled',
      'the desert: clear, open, still',
      'the sea: the telephone is ringing',
      'all other routes: see map (no map)',
    ],
  },
  {
    head: 'TODAY IN HISTORY',
    lines: [
      'a chair was placed in a room.',
      'a television was placed on it.',
      'it was switched on.',
      'that is the whole story so far.',
    ],
  },
  {
    head: 'LOST & FOUND',
    lines: ['found: one red door, end of corridor', 'lost: the reason for this place', 'found: it did not need one'],
  },
];

/** Telephone: what answers when a number is dialled. Pure text; no voices are recorded. */
export interface Call {
  match: RegExp;
  transcript: string[];
  leadsTo?: string;
  discovery?: string;
}

export const calls: Call[] = [
  {
    match: /^0{2,4}$/,
    transcript: ['(static)', 'the television is still on.', 'it is waiting for you.'],
    leadsTo: '/tv/00',
    discovery: 'call-00',
  },
  { match: /^55$/, transcript: ['(a low hum)', 'you found the frequency.'], leadsTo: '/signal', discovery: 'call-55' },
  {
    match: /^99$/,
    transcript: ['(very quiet)', 'it is late.', 'channel 99 is on, if you want it.'],
    leadsTo: '/after',
    discovery: 'call-99',
  },
  {
    match: /^(1205|120526|12052026)$/,
    transcript: [
      'hello?',
      'oh — it’s today.',
      'nothing particular happened on this day.',
      'that is why it was chosen.',
    ],
    discovery: 'call-founding',
  },
  {
    match: /^(411|0)$/,
    transcript: ['information.', 'there is no information.', 'there is only the room, and some places nearby.'],
    discovery: 'call-info',
  },
  {
    match: /^911$|^999$|^112$/,
    transcript: ['this telephone cannot reach real emergencies.', 'if you need help, please use a real telephone.'],
  },
];

export const wrongNumber: string[][] = [
  ['the number you have dialled is somewhere else.'],
  ['(it rings for a long time.)', '(nobody answers.)', '(it was nice of you to try.)'],
  ['hello?', '…', 'sorry. I thought you were someone else.'],
  ['(the sound of the sea.)'],
];
