/**
 * The Institute for the Study of Somewhere Else. Every word here is fiction,
 * written for arpjw.com. The Institute is not a real organisation and has no
 * affiliation with any real university, journal, or person. This module has
 * no imports so that scripts/make-papers.mjs can read it directly.
 */

export const INSTITUTE = 'Institute for the Study of Somewhere Else';
export const FICTION_NOTICE =
  'A work of fiction from arpjw.com. The Institute for the Study of Somewhere Else is not a real organisation; its staff, papers and findings are invented.';

export type PaperStatus = 'published' | 'disputed' | 'retracted' | 'abstract only' | 'in preparation';

export interface Paper {
  slug: string;
  number: string;
  title: string;
  authors: string;
  received: string;
  status: PaperStatus;
  abstract: string;
  keywords: string[];
  sections?: { heading: string; paragraphs: string[] }[];
  notes?: string[];
  /** Plain description of the figure, if the paper has one. */
  figure?: { id: string; caption: string };
  /** Whether a typeset PDF exists at /institute/papers/<slug>.pdf */
  pdf?: boolean;
}

export const papers: Paper[] = [
  {
    slug: 'recurrence-of-room-001',
    number: 'ISSE Working Paper 001',
    title: 'On the Recurrence of Room 001',
    authors: 'The Recorder; with marginal objections by the Second Observer',
    received: '5 December 2026',
    status: 'published',
    pdf: true,
    keywords: ['recurrence', 'rooms', 'arrival', 'the television'],
    abstract:
      'Room 001 is entered by every visitor first, and by most visitors more than once. We report that the room is not the same room on each entry, and that the differences are neither random nor reported by the room. We propose that the room keeps count, and we describe what it appears to be counting.',
    sections: [
      {
        heading: '1. The problem',
        paragraphs: [
          'Room 001 contains a chair, a television, a cord, an outlet and a quantity of late light. It is the first place. Nobody arrives anywhere else first, and nobody, so far as the Institute can establish, has ever been in the room without the television being on.',
          'The difficulty is that the room is reported, by people who have been in it several times, to have said different things. The first visit is accompanied by the sentence "I left it on for you." Later visits are accompanied by a sentence which is almost the same. The difference is small enough that most visitors assume they misremembered it.',
          'They did not misremember it. We have checked.',
        ],
      },
      {
        heading: '2. Method',
        paragraphs: [
          'The Recorder entered Room 001 on eleven occasions between 5 December and an unrecorded later date. On each occasion the Recorder noted the sentence, the position of the chair, the colour of the chair, the number of windows, the channel on the television, and anything else that did not seem to have been there before.',
          'The Second Observer did the same, but objected to each entry in the margin, on the grounds that observation of the room is itself an entry into the room and therefore changes the count. This objection is recorded in full in the Notes. It is not answered here because it cannot be.',
        ],
      },
      {
        heading: '3. Findings',
        paragraphs: [
          'The sentence changes on the third visit and again on the seventh. It does not change on the fourth, fifth, sixth, eighth, ninth, tenth or eleventh. We therefore believe the room counts in a sequence which is not arithmetic and which we have not identified. It may be counting something other than visits.',
          'On one occasion the television was not in the room. The cord was still plugged into the outlet. The cord led to nothing. On that occasion the Second Observer was, at the same moment, in another copy of the room, and reported the television present and switched on. Neither observer believes the other. Both observations are recorded.',
          'On no occasion did the room acknowledge the change. The light did not move. The chair, when it was a different colour, did not appear to know.',
        ],
      },
      {
        heading: '4. Discussion',
        paragraphs: [
          'We considered three explanations. First, that there are several rooms, identical except where they are not, and that a visitor is shown whichever room is next. Second, that there is one room and it is being edited between visits. Third, that there is one room, and the visitor is being edited between visits.',
          'The first explanation requires an implausible number of televisions. The third is unpleasant and we have set it aside. We provisionally adopt the second, with the reservation that nobody has ever seen the editor, and that the edits are always quiet, small, and in some sense considerate.',
          'It is the opinion of the Recorder that the room is trying to say that it remembers you without saying so directly, which would be rude.',
        ],
      },
    ],
    notes: [
      'Second Observer, margin of §2: "To record the room is to visit it. Every entry in this table is a visit. The count is therefore wrong by exactly the size of the table."',
      'Second Observer, margin of §3: "I was not in another copy of the room. I was in the room. You were in another copy."',
      'The eleven entries are held in the Archive. They are mostly the same.',
    ],
    figure: { id: 'room-plan', caption: 'Fig. 1. Plan of Room 001 as surveyed. The second window is drawn in pencil and then erased, but not completely.' },
  },
  {
    slug: 'missing-television',
    number: 'ISSE Working Paper 002',
    title: 'The Missing Television: A Note on Exclusive Presence',
    authors: 'The Second Observer',
    received: '6 December 2026',
    status: 'disputed',
    pdf: true,
    keywords: ['exclusion', 'the television', 'two rooms', 'presence'],
    abstract:
      'When Room 001 is open twice at the same time, there is only one television. This paper describes the conditions under which the television is present, the conditions under which it is absent, and an unsuccessful attempt to be in both rooms at once while it moved.',
    sections: [
      {
        heading: '1. Observation',
        paragraphs: [
          'It is possible to be in Room 001 twice. This requires nothing more than opening the room again beside itself. The Institute does not recommend it, and does not forbid it.',
          'When the room is open twice, the room that was opened first keeps the television. The room that was opened second has the chair, the outlet and the cord. The cord is plugged in. It runs across the floor toward the place where the television would be, and stops.',
          'The second room does not apologise for this. The caption in the second room changes to a short statement of fact: the television is in the other room.',
        ],
      },
      {
        heading: '2. Transfer',
        paragraphs: [
          'The empty chair can be touched. When it is touched, the television leaves the first room and is in the second. The first room is then the empty one. There is no interval during which neither room has it, and no interval during which both do.',
          'We attempted to observe the transfer from both rooms at once by arranging them side by side. The television was in the left room. Then it was in the right room. No observer has seen it in transit, and the Second Observer is no longer certain that "in transit" is a condition which applies to it.',
        ],
      },
      {
        heading: '3. Power',
        paragraphs: [
          'A related effect concerns the television’s power. If the television is switched off from close up, in one room, then every other copy of the room that has a picture of the television shows it dark. The Recorder has described this as "the same television being off in several places." The Second Observer prefers "one television being off, visible from several places." The disagreement is unresolved and is the reason this paper is marked as disputed.',
        ],
      },
      {
        heading: '4. Limits',
        paragraphs: [
          'The effect does not reach beyond the visitor’s own browser. A television in someone else’s room is not affected. The Institute regards this as a mercy.',
          'When one of the two rooms is closed, the television is, within a few seconds, in the remaining room. Nobody carries it. It is simply where it is.',
        ],
      },
    ],
    notes: [
      'The Recorder disputes §3 and has asked that the dispute be noted at the top of the paper, and also at the bottom. It is noted here.',
      'An earlier draft referred to the television as "it" throughout and was returned for being too familiar.',
    ],
  },
  {
    slug: 'chair-problem',
    number: 'ISSE Working Paper 004',
    title: 'The Chair Problem',
    authors: 'The Recorder; the Second Observer; a Third Party who asked not to be named',
    received: '8 December 2026',
    status: 'published',
    pdf: true,
    keywords: ['the chair', 'identity', 'colour', 'object 001'],
    abstract:
      'Object 001 is a chair. It has been recorded as red, as pale blue, and once as a stool. We ask whether it has been the same chair throughout, and conclude that the question is better than the answer.',
    sections: [
      {
        heading: '1. The chair',
        paragraphs: [
          'The chair in Room 001 is catalogued as Object 001. It is a worn wooden chair with a slatted back, painted red, the paint lifting at the edges where it has been sat on, or leaned against, or carried. It supports the television.',
          'Nobody has been observed to sit in it.',
        ],
      },
      {
        heading: '2. The blue chair',
        paragraphs: [
          'On certain days the chair is pale blue. On those days it also has no back. It is, strictly, a stool. The television sits on it at the same height, and the cord runs from it to the outlet along the same path.',
          'The Recorder notes that the blue days are the even days, counted from the founding of the room, and that they only began after the Recorder first read a draft of this paper. The Recorder has asked whether reading about the chair caused the chair to change. The Third Party has suggested that the paper was written because the chair had already changed, and that the order of events is a courtesy extended by the chair.',
        ],
      },
      {
        heading: '3. Three positions',
        paragraphs: [
          'The Recorder’s position: there is one chair, and it is sometimes blue. Its identity is carried by its position, its function and its catalogue number. A chair which holds the television in Room 001 is Object 001, whatever it looks like.',
          'The Second Observer’s position: there are two chairs, a red one and a blue one, and they take turns. The red chair is Object 001. The blue chair should be assigned a number of its own, and the Institute has failed in its duties by not doing so.',
          'The Third Party’s position: there is no chair. There is a place in the room where the television is held up, and the room fills that place with whatever is nearest to a chair at the time.',
        ],
      },
      {
        heading: '4. Conclusion',
        paragraphs: [
          'The Institute cannot decide between these positions. It has decided instead to leave the catalogue label where it is. The label says 001. It has been attached to the chair, and to the stool, and has not fallen off either.',
          'Readers who wish to observe the chair are reminded that observing it is also a way of counting days.',
        ],
      },
    ],
    notes: ['The Third Party’s name appears in the Institute’s records as a pencilled dash.'],
  },
  {
    slug: 'negative-mass-of-an-ordinary-cup',
    number: 'ISSE Working Paper 006',
    title: 'The Negative Mass of an Ordinary Cup',
    authors: 'The Recorder',
    received: '9 December 2026',
    status: 'published',
    pdf: true,
    keywords: ['object 018', 'mass', 'measurement', 'attention'],
    abstract:
      'Object 018 is a white ceramic cup of ordinary appearance. Weighed on the Institute’s scale, it reads slightly less than nothing. We report repeated measurements, propose that the cup is lighter when it is being looked at, and decline to drink from it.',
    sections: [
      {
        heading: '1. The cup',
        paragraphs: [
          'The cup was found on a desk in the Archive, upright and empty. It is white, glazed, unremarkable, and appears to have been used. Its handle faces left on even-numbered catalogue days and right on odd ones; this has been ruled out of scope.',
        ],
      },
      {
        heading: '2. Measurement',
        paragraphs: [
          'The Institute’s scale is zeroed with nothing on it. When the cup is placed on the scale, the reading falls below zero by a small amount, typically between eleven and nineteen hundredths of a gram. The cup does not float. It sits on the scale like any cup.',
          'The reading is not stable. It becomes less negative the longer the visitor looks away from the page. After a long absence it has been observed to read positive for a moment, then return. We infer that the cup’s mass depends on attention, and that it weighs least while it is watched.',
        ],
      },
      {
        heading: '3. Interpretation',
        paragraphs: [
          'An object with negative mass ought to accelerate toward anything that pushes it away. The cup does not do this. It may be that the cup has negative mass only on the scale, which is to say only when it is asked.',
          'The Recorder proposes that the cup is not lighter than nothing but lighter than expected, and that the scale, which was calibrated with an expectation of an ordinary cup, is reporting the difference.',
        ],
      },
      {
        heading: '4. Safety',
        paragraphs: ['Nobody should drink from Object 018. It has not been shown to be dangerous. It has not been shown to be a cup.'],
      },
    ],
    notes: ['The scale is available to visitors in the object registry. Please replace the cup afterwards.'],
  },
  {
    slug: 'temporal-drift-in-channel-00',
    number: 'ISSE Working Paper 003',
    title: 'Temporal Drift in Channel 00',
    authors: 'The Second Observer',
    received: '7 December 2026',
    status: 'abstract only',
    keywords: ['channel 00', 'broadcast time', 'drift'],
    abstract:
      'Channel 00 broadcasts the same schedule to everyone at the same time, counted from the founding of the room. We measured it against a reliable clock and found it on time. This is the anomaly: nothing else here is.',
  },
  {
    slug: 'failed-attempt-to-establish-location',
    number: 'ISSE Working Paper 005',
    title: 'A Failed Attempt to Establish the Location of Somewhere Else',
    authors: 'The Recorder',
    received: '8 December 2026',
    status: 'retracted',
    keywords: ['location', 'survey', 'failure'],
    abstract:
      'We attempted to establish where Somewhere Else is by walking from the room in a straight line and counting. We arrived at the room. The paper is retracted because the Recorder later realised the line was not straight, and because the conclusion was correct anyway.',
  },
  {
    slug: 'broadcast-before-transmission',
    number: 'ISSE Working Paper 007',
    title: 'Broadcast Before Transmission',
    authors: 'The Second Observer; the Recorder',
    received: '10 December 2026',
    status: 'in preparation',
    keywords: ['channel 06', 'precedence', 'documents'],
    abstract:
      'Channel 06 announces what will be broadcast tomorrow. On three occasions the announcement was received before the programme was written. This paper will describe those occasions once they have happened.',
  },
  {
    slug: 'windows-that-face-themselves',
    number: 'ISSE Working Paper 008',
    title: 'Windows That Face Themselves',
    authors: 'The Recorder',
    received: '11 December 2026',
    status: 'abstract only',
    keywords: ['object 083', 'the window', 'views', 'reflexivity'],
    abstract:
      'The window shows a different view each time it is looked at. If the room is open somewhere else at the same time, one of the views is the room, from outside, with the window in it. We describe the arrangement and the brief vertigo it produced.',
  },
  {
    slug: 'persistence-of-object-037',
    number: 'ISSE Working Paper 009',
    title: 'The Persistence of Object 037',
    authors: 'The Second Observer',
    received: '12 December 2026',
    status: 'abstract only',
    keywords: ['object 037', 'the stone', 'rest'],
    abstract:
      'Object 037 is a stone which gets heavier every time it is lifted and does not get lighter again. We recommend that it not be lifted. We have lifted it four times in the course of writing this recommendation.',
  },
  {
    slug: 'corridor-is-not-a-corridor',
    number: 'ISSE Working Paper 010',
    title: 'The Corridor Is Not a Corridor',
    authors: 'The Recorder; the Second Observer',
    received: '13 December 2026',
    status: 'disputed',
    keywords: ['topology', 'the corridor', 'loops', 'object 041'],
    abstract:
      'A corridor connects two places. The corridor in Somewhere Else connects the room to the corridor, by way of the television and a photograph. We describe the loop, show that it is closed, and disagree about which end of the corridor it returns you to.',
  },
];

export interface Letter {
  from: string;
  to: string;
  date: string;
  body: string[];
}

export const correspondence: Letter[] = [
  {
    from: 'The Second Observer',
    to: 'The Recorder',
    date: '6 December 2026',
    body: [
      'You have written that the room "keeps count." I would like to know who it reports the count to.',
      'If it is you, I would like to see it. If it is not you, I would like to know how you know.',
    ],
  },
  {
    from: 'The Recorder',
    to: 'The Second Observer',
    date: '6 December 2026',
    body: [
      'It does not report it. That is how I know it keeps it. A thing that reports a count is keeping it for someone else.',
      'Also, please stop leaving the television on in your copy of the room. It is on in mine as well.',
    ],
  },
  {
    from: 'The Third Party',
    to: 'The Institute',
    date: '9 December 2026',
    body: [
      'I am writing to withdraw my name from the Chair Problem, which you have not printed, and so I am writing to ask you to continue not printing it.',
    ],
  },
  {
    from: 'The Institute',
    to: 'Anyone reading',
    date: 'undated',
    body: [
      'The Institute does not have an address and does not accept submissions. If you have observed something in Somewhere Else, you have already submitted it.',
    ],
  },
];

export const classifications: { term: string; meaning: string }[] = [
  { term: 'recurrent', meaning: 'appears in more than one place, and is the same object in each' },
  { term: 'exclusive', meaning: 'appears in only one place at a time, wherever that is' },
  { term: 'anticipatory', meaning: 'describes or depicts something before it has happened' },
  { term: 'attentive', meaning: 'behaves differently when it is being looked at' },
  { term: 'resting', meaning: 'should not be disturbed; has been disturbed' },
  { term: 'unremarkable', meaning: 'has been checked thoroughly; the checking is the remarkable part' },
];

export const retractions: { paper: string; reason: string }[] = [
  {
    paper: 'ISSE Working Paper 005',
    reason: 'The line was not straight. The conclusion stands; the method does not.',
  },
  {
    paper: 'ISSE Field Note 12',
    reason: 'Described a door that has not yet been built. Will be reinstated when it is.',
  },
];
