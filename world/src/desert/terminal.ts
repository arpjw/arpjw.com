import { fragments } from '../content/fragments';
import { daysSinceFounding, formatClock, hash, now, rng } from '../engine/time';
import type { WorldState } from '../engine/state';

/**
 * The desert computer: a tiny fictional machine. It never evaluates code,
 * never touches the network and only knows the files listed here.
 */
export interface TerminalOutput {
  lines: string[];
  go?: string;
  clear?: boolean;
  exit?: boolean;
  discovery?: string;
}

export interface TerminalEnv {
  state: WorldState;
  /** Number of times `nothing` has been run in this session. */
  nothings: number;
}

const FILES: Record<string, string[]> = {
  'readme.txt': ['this computer was here when the desert arrived.', 'type help. or don’t. it is very patient.'],
  'notes.txt': [
    '- the cord goes back to the room.',
    '- the telephone rings when nobody is near it.',
    '- 55 is not a channel. it is a frequency.',
    '- the staircase counts.',
  ],
  'frequency.txt': ['55 Hz', 'the lowest A on a bass guitar.', 'also: the hum under everything here.'],
  'weather.log': ['every day: clear, still, bright.', 'except once. nobody wrote down which day.'],
  'life.c': ['/* a program that plays the game of life. */', '/* to watch it, type: run life */'],
  'mandel.c': ['/* the mandelbrot set, in characters. */', '/* type: run mandel */'],
  'old.txt': ['there was another computer before this one.', 'it is still in here somewhere.', 'it answered to: win'],
};

export const COMMANDS = [
  'help',
  'ls',
  'cat',
  'run',
  'about',
  'archive',
  'fragments',
  'signal',
  'clear',
  'time',
  'weather',
  'memory',
  'dream',
  'nothing',
  'channels',
  'exit',
];

export function run(input: string, env: TerminalEnv): TerminalOutput {
  const [cmd = '', ...args] = input.trim().toLowerCase().split(/\s+/);
  const arg = args.join(' ');
  switch (cmd) {
    case '':
      return { lines: [] };
    case 'help':
      return {
        lines: [
          'help        this',
          'ls          what is here',
          'cat <file>  read a file',
          'run <prog>  life, mandel, primes',
          'about       the computer',
          'archive     open the archive',
          'fragments   a thought',
          'signal      listen',
          'time        the time here',
          'weather     the weather here',
          'memory      what this place remembers about you',
          'dream       ',
          'clear, exit',
        ],
      };
    case 'ls':
      return { lines: [Object.keys(FILES).join('   ')] };
    case 'cat': {
      if (!arg) return { lines: ['cat what?'] };
      const f = FILES[arg] ?? FILES[`${arg}.txt`];
      return f ? { lines: f } : { lines: [`${arg}: no such file. there are not many files.`] };
    }
    case 'about':
      return {
        lines: [
          'DESERT COMPUTER',
          'memory: enough',
          'storage: seven files',
          'network: none',
          `uptime: ${daysSinceFounding()} days`,
        ],
      };
    case 'archive':
      return { lines: ['opening the archive…'], go: '/archive' };
    case 'win':
    case 'c:':
      return { lines: ['starting somewhere 98…'], go: '/c', discovery: 'terminal-win' };
    case 'fragments': {
      const r = rng(hash(String(Date.now())));
      const f = fragments[Math.floor(r() * fragments.length)];
      return { lines: f.text.split('\n').concat(f.aside ? [`  — ${f.aside}`] : []) };
    }
    case 'signal':
      return {
        lines: ['listening…', '', 'a telephone is ringing somewhere over water.'],
        go: '/telephone',
        discovery: 'terminal-signal',
      };
    case 'clear':
      return { lines: [], clear: true };
    case 'time':
      return { lines: [`${formatClock()} here.`, 'it is always about this time in the desert.'] };
    case 'weather':
      return { lines: ['clear. still. 31°C. visibility: as far as you would like.', '(this is not a real forecast.)'] };
    case 'memory': {
      const s = env.state;
      return {
        lines: [
          `visits: ${s.visits}`,
          `places seen: ${s.visited.length ? s.visited.join(', ') : 'none yet'}`,
          `small discoveries: ${s.discoveries.length}`,
          'all of this is stored in your browser only. type `forget` to erase it.',
        ],
      };
    }
    case 'forget':
      return { lines: ['to forget, use “forget” in the room. the computer is not allowed to.'] };
    case 'dream': {
      const r = rng(hash(`${now().toDateString()}-${Math.random()}`));
      const a = ['a red chair', 'the sea', 'a corridor', 'a television', 'a staircase', 'a telephone'];
      const b = ['under water', 'in the desert', 'that was also a door', 'with nobody in it', 'left on', 'in december'];
      const pick = (x: string[]) => x[Math.floor(r() * x.length)];
      return { lines: [`${pick(a)} ${pick(b)}.`] };
    }
    case 'nothing':
      if (env.nothings >= 2)
        return { lines: ['you are very persistent. here it is.'], discovery: 'nothing', go: '/nothing' };
      return { lines: env.nothings === 0 ? [''] : ['still nothing.'], discovery: 'nothing' };
    case 'channels':
      return { lines: ['00 01 02 03 04 05 06 07', 'there is one more. it comes on late.'] };
    case 'run':
      if (arg === 'life') return { lines: life(Date.now()) };
      if (arg === 'mandel') return { lines: mandel() };
      if (arg === 'primes') return { lines: [primes(200).join(' ')] };
      return { lines: [arg ? `${arg}: nothing by that name.` : 'run what? (life, mandel, primes)'] };
    case 'exit':
    case 'quit':
    case 'logout':
      return { lines: ['goodbye.'], exit: true };
    case 'sudo':
      return { lines: ['there is no one here to ask.'] };
    case 'hello':
    case 'hi':
      return { lines: ['hello.'] };
    case '00':
      return { lines: ['the television is still on.'], go: '/tv/00' };
    default:
      return { lines: [`${cmd}: not here. try help.`] };
  }
}

export function primes(limit: number): number[] {
  const sieve = new Uint8Array(limit + 1);
  const out: number[] = [];
  for (let i = 2; i <= limit; i++) {
    if (sieve[i]) continue;
    out.push(i);
    for (let j = i * i; j <= limit; j += i) sieve[j] = 1;
  }
  return out;
}

export function mandel(w = 56, h = 20): string[] {
  const chars = ' .:-=+*#%@';
  const out: string[] = [];
  for (let y = 0; y < h; y++) {
    let row = '';
    for (let x = 0; x < w; x++) {
      const cr = -2.2 + (x / w) * 3;
      const ci = -1.2 + (y / h) * 2.4;
      let zr = 0,
        zi = 0,
        i = 0;
      while (i < 40 && zr * zr + zi * zi < 4) {
        [zr, zi] = [zr * zr - zi * zi + cr, 2 * zr * zi + ci];
        i++;
      }
      row += i === 40 ? '@' : chars[Math.floor((i / 40) * (chars.length - 1))];
    }
    out.push(row);
  }
  return out;
}

/** Conway's Game of Life, ten generations from a seeded soup, final frame shown. */
export function life(seed: number, w = 40, h = 14, gens = 10): string[] {
  const r = rng(seed >>> 0);
  let g = Array.from({ length: h }, () => Array.from({ length: w }, () => r() < 0.32));
  for (let n = 0; n < gens; n++) g = lifeStep(g);
  return g.map((row) => row.map((c) => (c ? '█' : '·')).join(''));
}

export function lifeStep(g: boolean[][]): boolean[][] {
  const h = g.length;
  const w = g[0].length;
  return g.map((row, y) =>
    row.map((alive, x) => {
      let n = 0;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && g[(y + dy + h) % h][(x + dx + w) % w]) n++;
      return n === 3 || (alive && n === 2);
    }),
  );
}
