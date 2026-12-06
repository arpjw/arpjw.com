import type { SceneContext } from '../engine/types';
import { h } from '../ui/dom';
import { caption, exits, src, stage } from '../ui/stage';
import { VIEWS, viewAt, type View } from '../window/views';
import { broadcastSeconds } from '../engine/time';
import { drawBench } from '../world/bench';
import './window.css';

/** Glass of the window photograph, in percent. The view is painted under it. */
const GLASS = [24.5, 10, 51.7, 57.6];
const ROOM_CAPTION = 'it is the room. from outside, through its own window.';

export function mount(ctx: SceneContext): void {
  const st = stage(ctx, {
    image: 'window',
    alt: 'A tall four-paned window with a worn white frame in a pale plaster wall, light falling on the floorboards below. What is outside changes slowly.',
    focus: 0.5,
  });
  const cv = h('canvas', { class: 'window-view', 'aria-hidden': 'true' });
  Object.assign(cv.style, { left: `${GLASS[0]}%`, top: `${GLASS[1]}%`, width: `${GLASS[2]}%`, height: `${GLASS[3]}%` });
  st.frame.insertBefore(cv, st.img);
  st.img.classList.add('window-multiply');
  const g = cv.getContext('2d')!;
  const line = caption(ctx, '');
  const live = h('p', { class: 'sr-only', 'aria-live': 'polite' });
  ctx.root.append(live);

  let paused = false;
  let manual: number | null = null;
  // window.faces-itself: with the room open in another tab, the glass looks into it.
  let facing = ctx.variant('window.faces-itself');
  const roomImg = new Image();
  roomImg.src = src('room-960');
  const n = ctx.store.flag('window-views', 0) + 1;
  ctx.store.setFlag('window-views', n);
  if (facing) {
    ctx.discover('window-faces-itself');
    ctx.tabs.send('window:look', {});
  }
  let current: View | null = null;
  let stopBed = () => {};
  ctx.onCleanup(() => stopBed());

  ctx.loop((t, dt) => {
    const r = cv.getBoundingClientRect();
    const s = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(10, Math.round(r.width * s));
    const hh = Math.max(10, Math.round(r.height * s));
    if (cv.width !== w || cv.height !== hh) {
      cv.width = w;
      cv.height = hh;
    }
    if (facing) {
      if (current !== null) current = null;
      if (line.textContent !== ROOM_CAPTION) {
        line.textContent = ROOM_CAPTION;
        live.textContent = 'outside: the room, seen from outside through its own window. the television is on.';
        stopBed();
        stopBed = () => {};
        light.classList.remove('on');
      }
      if (roomImg.complete && roomImg.naturalWidth) {
        g.save();
        g.translate(w, 0);
        g.scale(-1, 1);
        const sc = Math.max(w / roomImg.naturalWidth, hh / roomImg.naturalHeight) * 1.25;
        const iw = roomImg.naturalWidth * sc,
          ih = roomImg.naturalHeight * sc;
        g.drawImage(roomImg, (w - iw) * 0.62, (hh - ih) * 0.55, iw, ih);
        g.fillStyle = 'rgba(16,17,15,0.28)';
        g.fillRect(0, 0, w, hh);
        g.restore();
      }
      return;
    }
    const idx = manual ?? viewAt(broadcastSeconds());
    const view = VIEWS[idx];
    if (view !== current) {
      current = view;
      line.textContent = view.caption;
      live.textContent = `outside: ${view.description}`;
      stopBed();
      stopBed = view.bed ? ctx.sound.bed('window', view.bed) : () => {};
      light.classList.toggle('on', view.id === 'field');
    }
    if (!paused) view.draw(g, w, hh, t, ctx.reducedMotion() ? dt * 0.15 : dt);
    if (benchAt < 0 && ctx.store.flag('platform:gone', false) && !ctx.store.flag('bench:passed', false))
      benchAt = t + 3;
    if (benchAt >= 0 && t >= benchAt) passBench(t - benchAt, w, hh);
  });

  // After the platform has left channel 04, its bench goes past outside, once.
  let benchAt = -1;
  function passBench(since: number, w: number, hh: number) {
    const still = ctx.reducedMotion();
    const p = still ? 0.2 + 0.3 * Math.floor(since / 5) : since / 24;
    if (p > 1) {
      benchAt = -2;
      ctx.store.setFlag('bench:passed', true);
      ctx.discover('bench-passed');
      return;
    }
    if (line.dataset.bench !== '1') {
      line.dataset.bench = '1';
      line.textContent = 'a bench goes past outside. one of its slats is red.';
      live.textContent =
        'outside: a railway bench drifts slowly past the window, cast iron ends, one red slat with a small brass plate.';
    }
    drawBench(g, w * (1.05 - p * 1.6), hh * 0.58, w * 0.45, 0.9);
  }

  // A small red light far away in the field at dusk.
  const light = st.addHotspot({
    id: 'red-light',
    label: 'a small red light, far away',
    box: [55, 44, 4, 6],
    to: '/staircase',
    hidden: true,
  });
  light.classList.add('red-light');
  st.addHotspot({
    id: 'glass',
    label: 'look at something else',
    box: [GLASS[0], GLASS[1], GLASS[2], GLASS[3] - 12],
    hidden: true,
    onActivate: () => {
      if (facing) {
        facing = false;
        return;
      }
      manual = ((manual ?? viewAt(broadcastSeconds())) + 1) % VIEWS.length;
      ctx.discover('window-changed');
    },
  });
  // Having sat in the chair, you know where to look.
  if (ctx.store.flag('chair:sat', false))
    st.addHotspot({
      id: 'sill',
      label: 'under the windowsill',
      box: [40, 72, 22, 6],
      hint: 'under the windowsill',
      onActivate: () => {
        line.textContent = 'under the sill, in pencil: 746. you know where to look now.';
        live.textContent = 'pencilled under the windowsill: 7 4 6.';
        ctx.discover('sill-number');
      },
    });
  exits(ctx, [
    {
      label: 'pause',
      onClick: () => {
        paused = !paused;
        ctx.announce(paused ? 'the view holds still.' : 'the view moves again.');
      },
    },
    { label: 'step away', to: '/' },
  ]);
  if (ctx.store.get().calls > 0)
    st.addHotspot({
      id: 'sea',
      label: 'the sea, where the telephone is',
      box: [0, 0, 12, 12],
      to: '/telephone',
      hidden: true,
    });
}
