import type { SceneContext } from '../engine/types';
import { h } from '../ui/dom';
import { caption, exits, src, stage } from '../ui/stage';
import './frame.css';

/** The photograph's opening inside white_room, as fractions of the image. */
export const HOLE = { x: 0.459, y: 0.3418, w: 0.0827, h: 0.157 };
export const DEPTH = 4;

const CAPTIONS = [
  'a white room. on the wall, a photograph of a white room.',
  'inside the photograph. the light comes from the other side here.',
  'inside the photograph inside the photograph. it is later here.',
  'someone has left a cord on the floor. it leads back the way you came.',
  'the photograph here is of a different room. you know this one.',
];
const ALTS = [
  'A small, completely white room seen from the doorway. A thin dark frame hangs on the back wall. The photograph in it shows this room, and in that room, the same photograph, smaller.',
  'The same white room, the other way round: the doorway and the light are on the opposite side. The photograph on the wall shows the room again.',
  'The white room, reversed, in warmer, later light. The photograph is still there.',
  'The white room, reversed and late. A black cord lies across the floor from below the photograph to the doorway.',
  'The white room, reversed, late, with the cord. The photograph on the wall is not of a white room: it shows the room with the red chair and the television.',
];

export const levelOf = (q: URLSearchParams) => Math.max(0, Math.min(DEPTH, Number.parseInt(q.get('d') ?? '0', 10) || 0));

/** A bounded recursive room: four photographs deep, then out. */
export function mount(ctx: SceneContext): void {
  const d = levelOf(ctx.query);
  ctx.discover('frame');
  if (d === DEPTH) ctx.discover('frame-end');
  ctx.sound.bed('frame', 'room');
  ctx.onCleanup(() => ctx.sound.bed('frame', 'room')());

  const st = stage(ctx, { image: 'white_room', alt: ALTS[d], focus: 0.5, className: 'frame-stage' });
  const cv = h('canvas', { class: 'frame-canvas', 'aria-hidden': 'true' });
  st.layer.prepend(cv);
  if (!ctx.reducedMotion() && d > 0) st.frame.classList.add('arrive');

  const white = new Image();
  white.src = src('white_room-960');
  const room = new Image();
  room.src = src('room-960');

  // Draw level `lv` of the room into a rect, then recurse into its photograph.
  const draw = (g: CanvasRenderingContext2D, lv: number, x: number, y: number, w: number, hh: number, n: number) => {
    if (w < 2 || !white.complete || !white.naturalWidth) return;
    g.save();
    g.beginPath();
    g.rect(x, y, w, hh);
    g.clip();
    // Cover-crop the room around the photograph's centre so each level lines up.
    const iw = white.naturalWidth,
      ih = white.naturalHeight;
    const scale = Math.max(w / iw, hh / ih);
    const sw = w / scale,
      sh = hh / scale;
    const cx = (HOLE.x + HOLE.w / 2) * iw,
      cy = (HOLE.y + HOLE.h / 2) * ih;
    const sx = Math.max(0, Math.min(iw - sw, cx - sw / 2)),
      sy = Math.max(0, Math.min(ih - sh, cy - sh / 2));
    if (lv >= 1) {
      g.translate(x + w, y);
      g.scale(-1, 1);
      g.translate(-x, -y);
    }
    g.drawImage(white, sx, sy, sw, sh, x, y, w, hh);
    if (lv >= 2) {
      g.fillStyle = 'rgba(214,150,84,0.16)';
      g.fillRect(x, y, w, hh);
    }
    // Where the photograph's opening lands in this rect.
    const hx = x + ((HOLE.x * iw - sx) / sw) * w;
    const hy = y + ((HOLE.y * ih - sy) / sh) * hh;
    const hw = ((HOLE.w * iw) / sw) * w;
    const hh2 = ((HOLE.h * ih) / sh) * hh;
    if (lv >= 3) {
      g.strokeStyle = 'rgba(20,20,18,0.85)';
      g.lineWidth = Math.max(1, w * 0.004);
      g.beginPath();
      g.moveTo(hx + hw / 2, hy + hh2 * 2.3);
      g.bezierCurveTo(hx + hw, y + hh * 0.86, x + w * 0.22, y + hh * 0.8, x + w * 0.02, y + hh * 0.97);
      g.stroke();
    }
    if (lv >= DEPTH) {
      if (room.complete && room.naturalWidth) {
        const rs = Math.max(hw / room.naturalWidth, hh2 / room.naturalHeight);
        const rw = hw / rs,
          rh = hh2 / rs;
        g.drawImage(room, (room.naturalWidth - rw) * 0.55, (room.naturalHeight - rh) / 2, rw, rh, hx, hy, hw, hh2);
      }
    } else if (n > 0) draw(g, lv + 1, hx, hy, hw, hh2, n - 1);
    g.restore();
  };

  const render = () => {
    const r = cv.getBoundingClientRect();
    const s = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.max(1, Math.round(r.width * s));
    cv.height = Math.max(1, Math.round(r.height * s));
    const g = cv.getContext('2d');
    if (!g) return;
    draw(g, d, 0, 0, cv.width, cv.height, 6);
  };
  white.onload = render;
  room.onload = render;
  const ro = new ResizeObserver(render);
  ro.observe(st.frame);
  ctx.onCleanup(() => ro.disconnect());

  st.addHotspot({
    id: 'photo',
    label: d === DEPTH ? 'the photograph of the room with the red chair: step into it' : 'the photograph on the wall: look closer',
    box: [HOLE.x * 100 - 0.6, HOLE.y * 100 - 0.8, HOLE.w * 100 + 1.2, HOLE.h * 100 + 1.6],
    to: d === DEPTH ? '/' : `/frame?d=${d + 1}`,
    hint: d === DEPTH ? 'home' : 'closer',
  });
  ctx.root.append(st.el);
  caption(ctx, CAPTIONS[d]);
  exits(ctx, [
    { label: d === 0 ? 'step back' : 'step back out', to: d === 0 ? '/' : `/frame?d=${d - 1}` },
    { label: 'leave', to: '/corridor' },
  ]);
}
