import type { SceneContext } from '../engine/types';
import { h } from '../ui/dom';
import { caption, exits, stage } from '../ui/stage';
import { VIEWS, viewAt, type View } from '../window/views';
import { broadcastSeconds } from '../engine/time';
import './window.css';

/** Glass of the window photograph, in percent. The view is painted under it. */
const GLASS = [24.5, 10, 51.7, 57.6];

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
  });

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
      manual = ((manual ?? viewAt(broadcastSeconds())) + 1) % VIEWS.length;
      ctx.discover('window-changed');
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
