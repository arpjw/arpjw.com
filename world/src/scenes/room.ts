import type { SceneContext } from '../engine/types';
import { stage, type Stage } from '../ui/stage';
import { h } from '../ui/dom';
import { findChannel } from '../television/channels';
import { runProgram } from '../television/screen';
import { daysSinceFounding, isAnniversary, isNight, now } from '../engine/time';
import './room.css';

const SCREEN = { normal: [52.1, 39.4, 14.6, 15.2], moved: [25.5, 62, 13, 14] } as const;
const TV = { normal: [50.5, 37, 20.5, 20], moved: [24, 60, 19.7, 18.5] } as const;
const CHAIR = { normal: [50, 57, 22, 29], moved: [50, 30, 22, 56] } as const;

export function mount(ctx: SceneContext): void {
  const { store } = ctx;
  if (ctx.query.get('from') === '07') {
    store.update((s) => (s.tvMoved = true));
    ctx.discover('through-07');
    ctx.whisper('you are back in the room. the television is on the floor now.', 6000);
    history.replaceState(null, '', '/');
  }
  const night = isNight();
  const moved = () => store.get().tvMoved;
  const imageFor = () => (moved() ? 'room_moved' : night ? 'room_night' : 'room');
  const alt = () =>
    moved()
      ? 'An empty room. The red chair stands empty; the television has been set down on the floor beside it, still on.'
      : `An empty room${night ? ' at night' : ' in late light'}. A small television sits on a worn red chair, switched on, its cord running to the wall.`;

  ctx.sound.bed('room', 'room');
  ctx.onCleanup(() => ctx.sound.bed('room', 'room')());

  const st: Stage = stage(ctx, { image: imageFor(), alt: alt(), focus: 0.55, className: night ? 'night' : '' });
  ctx.root.classList.toggle('night', night);

  // The picture on the television is whatever was last watched.
  const screen = h('canvas', { class: 'room-screen', 'aria-hidden': 'true' });
  st.layer.append(screen);
  const channel = () => findChannel(store.get().lastChannel, now(), (id) => store.has(id));
  const prog = runProgram(ctx, screen, channel, { scale: 0.5 });

  const tv = st.addHotspot({ id: 'tv', label: '', box: [...TV.normal], to: '/tv', hint: 'the television' });
  const chair = st.addHotspot({
    id: 'chair',
    label: '',
    box: [...CHAIR.normal],
    hint: 'the chair',
    onActivate: () => {
      store.update((s) => (s.tvMoved = !s.tvMoved));
      ctx.sound.play('thunk');
      if (ctx.discover('chair')) ctx.whisper('the chair is empty now.');
      else ctx.whisper(moved() ? 'on the floor again.' : 'back where it was.');
      layout();
    },
  });
  st.addHotspot({
    id: 'light',
    label: 'the light on the wall',
    box: [0, 20, 20, 42],
    to: '/window',
    hint: 'the light',
    hidden: true,
  });
  st.addHotspot({
    id: 'cord',
    label: 'the cord, running out of the room',
    box: [70, 63, 18, 15],
    to: '/desert',
    hint: 'the cord goes a long way',
    hidden: true,
  });
  let unplugged = false;
  st.addHotspot({
    id: 'outlet',
    label: 'the outlet',
    box: [85.5, 56.5, 5, 7],
    hidden: true,
    onActivate: () => {
      if (unplugged) return;
      unplugged = true;
      screen.classList.add('dark');
      prog.paused(true);
      ctx.sound.play('power');
      ctx.discover('unplug');
      ctx.whisper('you unplugged it.');
      ctx.setTimer(() => {
        screen.classList.remove('dark');
        prog.paused(false);
        ctx.whisper('it came back on anyway.');
        unplugged = false;
      }, 5000);
    },
  });

  function place(el: HTMLElement, b: readonly number[]) {
    Object.assign(el.style, { left: `${b[0]}%`, top: `${b[1]}%`, width: `${b[2]}%`, height: `${b[3]}%` });
  }
  function layout() {
    const m = moved();
    place(screen, m ? SCREEN.moved : SCREEN.normal);
    place(tv, m ? TV.moved : TV.normal);
    place(chair, m ? CHAIR.moved : CHAIR.normal);
    tv.setAttribute('aria-label', `the television, showing channel ${store.get().lastChannel}`);
    chair.setAttribute('aria-label', m ? 'the empty chair' : 'the chair under the television');
    st.setImage(imageFor(), alt());
  }
  layout();

  // Words on the paper.
  const mark = h(
    'div',
    { class: 'room-mark' },
    h('span', { class: 'name', text: 'arpjw' }),
    h('a', {
      href: '/archive',
      class: 'date',
      text: 'somewhere, december 2026',
      'aria-label': 'somewhere, december 2026 (the archive)',
    }),
  );
  const exits = h(
    'nav',
    { class: 'exits', 'aria-label': 'ways out' },
    h('a', { href: '/corridor', text: 'enter' }),
    h('a', { href: '/outside', text: 'leave' }),
    h('button', {
      type: 'button',
      class: 'linkish',
      text: 'forget',
      onclick: () => {
        if (window.confirm('Forget everything this place remembers about your visits?')) {
          store.forget();
          ctx.whisper('forgotten. it was nice to meet you.');
          layout();
        }
      },
    }),
  );
  const line = h('p', { class: 'caption', text: 'I left it on for you.' });
  const foot = h('p', { class: 'room-foot', text: 'nothing here is particularly important.' });
  ctx.root.append(mark, exits, line, foot);

  // The room notices who comes back.
  const s = store.get();
  if (!sessionStorage.getItem('arpjw:greeted')) {
    sessionStorage.setItem('arpjw:greeted', '1');
    const away = (Date.now() - s.lastVisit) / 86_400_000;
    if (isAnniversary())
      ctx.whisper(`it has been ${Math.round(daysSinceFounding() / 365)} year. it is still on.`, 7000);
    else if (s.visits === 2) ctx.whisper('you came back.', 5000);
    else if (s.visits > 2 && away > 14) ctx.whisper('it has been a while. nothing moved. well, almost nothing.', 6000);
    else if (s.visits > 9) ctx.whisper('you know the way by now.', 5000);
  }

  // Stay still long enough and something passes the window.
  let idle = 0;
  const reset = () => (idle = 0);
  ['pointermove', 'keydown', 'pointerdown', 'scroll'].forEach((e) =>
    window.addEventListener(e, reset, { passive: true }),
  );
  ctx.onCleanup(() =>
    ['pointermove', 'keydown', 'pointerdown', 'scroll'].forEach((e) => window.removeEventListener(e, reset)),
  );
  ctx.setTimer(
    () => {
      idle += 1;
      if (idle === 45) {
        if (!ctx.reducedMotion()) st.frame.classList.add('passing');
        ctx.setTimer(() => st.frame.classList.remove('passing'), 9000);
        if (ctx.discover('idle')) ctx.whisper('something passed the window.');
      }
    },
    1000,
    true,
  );
}
