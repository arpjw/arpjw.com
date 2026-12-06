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
export interface CallEnv {
  now: Date;
  /** Other open ARPJW tabs (same browser, same site). */
  others: number;
  stairs: number;
  unseenMinutes: number;
  repeat: boolean;
}
export interface Call {
  match: RegExp;
  transcript: string[] | ((e: CallEnv) => string[]);
  leadsTo?: string;
  discovery?: string;
  /** Something the call does to the rest of the world. */
  effect?: 'ring-room';
}

export const calls: Call[] = [
  {
    match: /^911$|^999$|^112$/,
    transcript: ['this telephone cannot reach real emergencies.', 'if you need help, please use a real telephone.'],
  },
  {
    match: /^0{2,4}$/,
    transcript: ['(static)', 'the television is still on.', 'it is waiting for you.'],
    leadsTo: '/tv/00',
    discovery: 'call-00',
  },
  {
    match: /^0?0?1$/,
    transcript: (e) =>
      e.others > 0
        ? [
            '(it rings.)',
            '(somewhere close, in another room, a telephone is ringing.)',
            '(you could go and answer it.)',
          ]
        : ['you have reached room 001.', 'nobody is in the room.', 'the television is on anyway.'],
    leadsTo: '/',
    discovery: 'call-room',
    effect: 'ring-room',
  },
  { match: /^55$/, transcript: ['(a low hum)', 'you found the frequency.'], leadsTo: '/signal', discovery: 'call-55' },
  {
    match: /^99$/,
    transcript: ['(very quiet)', 'it is late.', 'channel 99 is on, if you want it.'],
    leadsTo: '/after',
    discovery: 'call-99',
  },
  {
    match: /^404$/,
    transcript: ['the number you have dialled does not exist.', 'you have reached it anyway.', 'please hold the door.'],
    leadsTo: '/nowhere',
    discovery: 'call-404',
  },
  {
    match: /^555$/,
    transcript: [
      'five five five.',
      'this exchange is only used in films.',
      'you are not in a film.',
      '(the line waits, politely, in case you are.)',
    ],
    leadsTo: '/tv/07',
    discovery: 'call-555',
  },
  {
    match: /^1984$/,
    transcript: [
      '(a recording of a dial tone, made in 1984.)',
      'this line has been listening to itself since then.',
      'it has not heard anything worth repeating.',
      'nobody else is listening.',
    ],
    discovery: 'call-1984',
  },
  {
    match: /^2026$/,
    transcript: (e) => {
      const y = e.now.getFullYear();
      if (y < 2026) return ['it is not that year yet.', 'please call back.'];
      if (y === 2026) return ['it is this year.', 'it is still going on.', 'you are in it.'];
      return [
        `that was ${y - 2026} year${y - 2026 === 1 ? '' : 's'} ago.`,
        'the number still works.',
        'nobody is sure why.',
      ];
    },
    discovery: 'call-2026',
  },
  {
    match: /^2046$/,
    transcript: ['the appointment line.', 'december 5, 2046.', 'the appointment has not been cancelled.'],
    leadsTo: '/appointment',
    discovery: 'call-2046',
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
    match: /^411$/,
    transcript: [
      'information.',
      'there is no information.',
      'there is, however, an institute that studies the absence of it.',
    ],
    leadsTo: '/institute',
    discovery: 'call-info',
  },
  {
    match: /^0$/,
    transcript: ['operator.', 'connecting you to somewhere else.', '…', 'you are connected.'],
    leadsTo: '/outside',
    discovery: 'call-operator',
  },
  {
    match: /^18$/,
    transcript: (e) => [
      'the staircase.',
      e.stairs > 0
        ? `you have climbed ${e.stairs} step${e.stairs === 1 ? '' : 's'} so far.`
        : 'you have not climbed it yet.',
      'it is still the eighteenth step.',
    ],
    leadsTo: '/staircase',
    discovery: 'call-18',
  },
  {
    match: /^37$/,
    transcript: [
      '(something heavy is set down near the receiver.)',
      'this is object 037.',
      'it is resting. please do not lift it.',
    ],
    leadsTo: '/institute/objects#037',
    discovery: 'call-37',
  },
  {
    match: /^52$/,
    transcript: (e) => [
      'at the tone, the time will be',
      e.unseenMinutes < 1
        ? 'exactly the time you have spent looking away from here: none yet.'
        : `${Math.round(e.unseenMinutes)} minute${Math.round(e.unseenMinutes) === 1 ? '' : 's'} that nobody watched.`,
      '(tone)',
    ],
    leadsTo: '/institute/objects#052',
    discovery: 'call-52',
  },
  {
    // Pencilled under the windowsill, legible only from the chair.
    match: /^746$/,
    transcript: ['Could you stand up? We’re trying to photograph the room.'],
    discovery: 'call-746',
  },
];

/** Said instead, if the same number is dialled twice in a row. */
export const busy = ['(engaged.)', 'that number is still busy being called by you.'];

export function transcriptFor(call: Call, e: CallEnv): string[] {
  if (e.repeat && call.effect !== 'ring-room') return busy;
  return typeof call.transcript === 'function' ? call.transcript(e) : call.transcript;
}

export const wrongNumber: string[][] = [
  ['the number you have dialled is somewhere else.'],
  ['(it rings for a long time.)', '(nobody answers.)', '(it was nice of you to try.)'],
  ['hello?', '…', 'sorry. I thought you were someone else.'],
  ['(the sound of the sea.)'],
];
