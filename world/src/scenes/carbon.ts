import type { SceneContext } from '../engine/types';
import { h } from '../ui/dom';
import { CARBON_SECTIONS, sectionsOf } from '../world/errands';

const W = 600;
const H = 400;
const COLS = 3;
const ROWS = 2;

/** What each part of the sheet shows once rubbed, in reading order. */
export const CARBON_MARKS = [
  'a wall drawn as a double line, with a doorway in it and a door swinging inward. labelled, small: theirs.',
  'a long passage written along in capitals: corridor. a door in the far wall with a little square window.',
  'the end of the corridor, closed off by a door pressed in harder than the rest.',
  'a large room on this side of the wall. nothing drawn in it.',
  'a very small door in the wall, so small it is only a notch.',
  'a tall door in the wall, opening onto a narrow box no bigger than a wardrobe. labelled, neatly: cupboard.',
];

type Stroke = (g: CanvasRenderingContext2D) => void;
const line =
  (x1: number, y1: number, x2: number, y2: number): Stroke =>
  (g) => {
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.stroke();
  };
const arc =
  (x: number, y: number, r: number, a: number, b: number): Stroke =>
  (g) => {
    g.beginPath();
    g.arc(x, y, r, a, b);
    g.stroke();
  };
const word =
  (text: string, x: number, y: number, size = 20): Stroke =>
  (g) => {
    g.font = `italic ${size}px Georgia, serif`;
    g.fillText(text, x, y);
  };

/** The plan, as pressure marks: the corridor drawn from behind its right-hand wall. */
const PLAN: Stroke[] = [
  // far wall of the corridor, with the white door and the door with a window
  line(20, 110, 80, 110),
  line(122, 110, 290, 110),
  line(332, 110, 560, 110),
  line(20, 118, 80, 118),
  line(122, 118, 290, 118),
  line(332, 118, 560, 118),
  arc(80, 118, 42, 0, Math.PI / 2.4),
  word('theirs', 70, 90, 16),
  (g) => g.strokeRect(302, 98, 16, 10),
  word('CORRIDOR', 240, 168, 22),
  // the end door
  line(560, 110, 560, 136),
  line(560, 182, 560, 210),
  (g) => {
    g.lineWidth = 4;
    line(566, 136, 566, 182)(g);
    g.lineWidth = 2;
  },
  // the near wall, which the drawer is behind
  line(20, 202, 296, 202),
  line(312, 202, 440, 202),
  line(486, 202, 560, 202),
  line(20, 210, 296, 210),
  line(312, 210, 440, 210),
  line(486, 210, 560, 210),
  line(296, 202, 296, 196),
  line(312, 202, 312, 196),
  // this side: a room, and behind the tall door a box
  line(20, 210, 20, 380),
  line(20, 380, 420, 380),
  line(420, 210, 420, 380),
  (g) => g.strokeRect(436, 214, 54, 74),
  arc(440, 210, 46, 0, Math.PI / 2.2),
  word('cupboard', 428, 316, 22),
];

export function carbonPad(ctx: SceneContext): HTMLElement {
  const { store } = ctx;
  const cv = h('canvas', {
    class: 'carbon-sheet',
    width: String(W),
    height: String(H),
    tabindex: '0',
    role: 'img',
    'aria-label':
      'the second sheet of a carbon-copy pad. it looks blank. rub it with the side of a pencil, or press enter to rub the next part.',
  });
  const marks = h('ol', { class: 'carbon-marks', 'aria-live': 'polite', 'aria-label': 'what the rubbing shows' });
  const rub = h('button', { type: 'button', class: 'linkish', text: 'rub the next part with the side of the pencil' });
  const g = cv.getContext('2d');
  const lead = document.createElement('canvas');
  lead.width = W;
  lead.height = H;
  const l = lead.getContext('2d');
  let mask = Number(store.flag('carbon:rubbed', 0)) || 0;
  const cover = new Array(CARBON_SECTIONS).fill(0);

  const paint = () => {
    if (!g || !l) return;
    // The pressure marks catch no graphite, so they stay pale wherever it has been rubbed.
    l.save();
    l.globalCompositeOperation = 'source-atop';
    l.strokeStyle = '#ece8dc';
    l.fillStyle = '#ece8dc';
    l.lineWidth = 2;
    l.lineCap = 'round';
    PLAN.forEach((s) => s(l));
    l.restore();
    g.fillStyle = '#f1eee5';
    g.fillRect(0, 0, W, H);
    g.drawImage(lead, 0, 0);
  };
  // The side of a pencil: a broad, uneven band of short grey strokes.
  const shade = (x: number, y: number, dx: number) => {
    if (!l) return;
    const reach = Math.max(18, Math.abs(dx)) / 2 + 10;
    l.save();
    l.strokeStyle = '#4a4a46';
    l.lineCap = 'round';
    for (let k = 0; k < 9; k++) {
      const oy = (Math.random() - 0.5) * 44;
      l.globalAlpha = 0.05 + Math.random() * 0.06;
      l.lineWidth = 2 + Math.random() * 5;
      l.beginPath();
      l.moveTo(x - reach + Math.random() * 6, y + oy + reach * 0.1);
      l.lineTo(x + reach - Math.random() * 6, y + oy - reach * 0.1);
      l.stroke();
    }
    l.restore();
  };
  const sectionAt = (x: number, y: number) =>
    Math.min(ROWS - 1, Math.floor((y / H) * ROWS)) * COLS + Math.min(COLS - 1, Math.floor((x / W) * COLS));
  const reveal = (i: number, announce = true) => {
    if (mask & (1 << i)) return;
    mask |= 1 << i;
    store.setFlag('carbon:rubbed', mask);
    if (announce) list();
    if (i === 5) ctx.discover('carbon-cupboard');
    if (mask === (1 << CARBON_SECTIONS) - 1) {
      ctx.discover('carbon-copy');
      rub.hidden = true;
    }
  };
  const list = () => marks.replaceChildren(...sectionsOf(mask).map((i) => h('li', { text: CARBON_MARKS[i] })));
  const fill = (i: number) => {
    const cx = (i % COLS) * (W / COLS);
    const cy = Math.floor(i / COLS) * (H / ROWS);
    for (let y = cy + 18; y < cy + H / ROWS; y += 26) for (let x = cx + 20; x < cx + W / COLS; x += 50) shade(x, y, 40);
  };

  sectionsOf(mask).forEach(fill);
  paint();
  list();
  rub.hidden = mask === (1 << CARBON_SECTIONS) - 1;

  let last: { x: number; y: number } | null = null;
  const at = (e: PointerEvent) => {
    const r = cv.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  };
  cv.addEventListener('pointerdown', (e) => {
    last = at(e);
    cv.setPointerCapture?.(e.pointerId);
    e.preventDefault();
  });
  cv.addEventListener('pointermove', (e) => {
    if (!last) return;
    const p = at(e);
    const dx = p.x - last.x;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, p.y - last.y) / 12));
    for (let s = 1; s <= steps; s++) {
      const x = last.x + (dx * s) / steps;
      const y = last.y + ((p.y - last.y) * s) / steps;
      shade(x, y, dx / steps);
      const i = sectionAt(x, y);
      if (++cover[i] > 40) reveal(i);
    }
    last = p;
    paint();
  });
  const up = () => {
    if (last) ctx.sound.play('paper');
    last = null;
  };
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', up);
  const next = () => {
    const i = Array.from({ length: CARBON_SECTIONS }, (_, k) => k).find((k) => !(mask & (1 << k)));
    if (i === undefined) return;
    fill(i);
    reveal(i);
    paint();
    ctx.sound.play('paper');
  };
  cv.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      next();
    }
  });
  rub.addEventListener('click', next);

  return h(
    'figure',
    { class: 'carbon' },
    h('p', {
      class: 'meta',
      text: 'Found in the correspondence tray: a carbon-copy pad. The top sheet has been torn off.',
    }),
    cv,
    h('figcaption', {}, rub),
    marks,
  );
}
