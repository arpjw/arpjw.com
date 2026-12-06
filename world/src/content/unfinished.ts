/**
 * The Department of Unfinished Things. To add an entry, append to this list:
 * an id, a title, a status line, a few sentences, and optionally the name of
 * a small live demonstration implemented in scenes/unfinished.ts.
 */
export interface Unfinished {
  id: string;
  title: string;
  status: string;
  text: string[];
  demo?: 'tomorrow' | 'moon' | 'silence' | 'unwatched' | 'address' | 'forecast' | 'distance';
}

export const unfinished: Unfinished[] = [
  {
    id: 'u-01',
    title: 'A Machine for Remembering Tomorrow',
    status: 'running; has remembered nothing yet',
    text: [
      'The machine keeps a list of tomorrow’s date. Each day it checks whether tomorrow has arrived. It has not.',
      'It will be considered finished on the day it remembers something.',
    ],
    demo: 'tomorrow',
  },
  {
    id: 'u-02',
    title: 'The Second Moon',
    status: 'in orbit, approximately',
    text: [
      'A second moon, in the same orbit as the first, on the opposite side, so it is never visible from anywhere it could be seen.',
      'Its phase is calculated below. It has never been observed, and so it is the best-documented moon there is.',
    ],
    demo: 'moon',
  },
  {
    id: 'u-03',
    title: 'The Weight of Silence',
    status: 'measuring',
    text: [
      'An attempt to weigh silence by listening for it. The instrument counts how long this page has gone without a sound from you.',
      'It does not listen. It only counts how long since you last touched anything.',
    ],
    demo: 'silence',
  },
  {
    id: 'u-04',
    title: 'An Operating System for an Uninhabited Planet',
    status: 'booted; awaiting first user since forever',
    text: [
      'It has a scheduler, a filesystem and a clock. It has no users and never will. It runs perfectly.',
      'Its only log entry: "no one logged in. nothing failed."',
    ],
  },
  {
    id: 'u-05',
    title: 'The Computer That Works While Nobody Looks',
    status: 'working (unobserved)',
    text: [
      'This computer only computes while the page is hidden. Switch to another tab and it will get on with it. When you come back it will show you how far it got.',
    ],
    demo: 'unwatched',
  },
  {
    id: 'u-06',
    title: 'A Map of Places That Have Not Existed',
    status: 'surveying',
    text: [
      'A map of every place that was nearly built here and was not: a lift, a lighthouse, a second staircase going sideways, a room containing only the sound of a fridge.',
      'The map is blank. It is accurate.',
    ],
  },
  {
    id: 'u-07',
    title: 'An Equation That Produces an Address',
    status: 'converging',
    text: [
      'Start with today’s date. Apply the equation. The result is a number. Dial it.',
      'Whether the number connects depends on the date. On most days it does not, and that is part of the equation.',
    ],
    demo: 'address',
  },
  {
    id: 'u-08',
    title: 'A Forecast for the Previous Century',
    status: 'issued; awaiting verification',
    text: ['A weather forecast for one day a hundred years ago. It is generated fresh each day and is always confident.'],
    demo: 'forecast',
  },
  {
    id: 'u-09',
    title: 'A Library Written by Its Readers',
    status: 'one book, one page, mostly margin',
    text: [
      'Every visitor adds a line to the library simply by having visited. The line is the list of places they went, in order. It is kept only in their own browser, so every reader has a library with one book in it, written by them.',
    ],
  },
  {
    id: 'u-10',
    title: 'The Distance Between Two Memories',
    status: 'measuring',
    text: [
      'The time between your first visit here and this one, measured in the only unit the Institute trusts: visits.',
    ],
    demo: 'distance',
  },
];
