import type { SceneContext } from '../engine/types';
import { src, stage, type Stage } from '../ui/stage';
import { h } from '../ui/dom';
import { feed, findChannel } from '../television/channels';
import { updateSession } from '../engine/session';
import { runProgram } from '../television/screen';
import { daysSinceFounding, isAnniversary, isNight, now } from '../engine/time';
import { printReverse } from '../ui/print';
import { fragments } from '../content/fragments';
import { dialSequence } from '../television/channels';
import { cupFor, narrowed, otherVisit } from '../world/perplex';
import './room.css';

const SCREEN = { normal: [52.1, 39.4, 14.6, 15.2], moved: [25.5, 62, 13, 14] } as const;
const TV = { normal: [50.5, 37, 20.5, 20], moved: [24, 60, 19.7, 18.5] } as const;
const CHAIR = { normal: [50, 57, 22, 29], moved: [50, 30, 22, 56] } as const;
const CUP = { full: [45.2, 79, 2.8, 4.2], half: [45.2, 79.7, 2.8, 3.5], ring: [45.4, 82.3, 2.4, 1.4] } as const;
const DOOR = [24, 9.5, 14.5, 63.5] as const;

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
  const { tabs } = ctx;
  // Cross-tab: the television can only be in one room at a time.
  tabs.setFact('away', false);
  const elsewhere = () => tabs.in('room').length > 0 && !tabs.isEldestIn('room');
  const blue = ctx.variant('room.blue-chair');
  const second = ctx.variant('room.second-window');
  const imageFor = () =>
    elsewhere()
      ? 'room_empty'
      : moved()
        ? 'room_moved'
        : blue
          ? 'room_blue'
          : second
            ? 'room_window2'
            : night
              ? 'room_night'
              : 'room';
  const alt = () =>
    elsewhere()
      ? 'The same room. The red chair is empty and there is no television anywhere; its cord lies on the floor, plugged into the wall, leading to nothing.'
      : moved()
        ? 'An empty room. The red chair stands empty; the television has been set down on the floor beside it, still on.'
        : `An empty room${night ? ' at night' : ' in late light'}. A small television sits on ${blue ? 'a pale blue stool, where the red chair used to be' : 'a worn red chair'}, switched on, its cord running to the wall.${second ? ' On the right wall there is a second, narrower window.' : ''}`;

  ctx.sound.bed('room', 'room');
  ctx.onCleanup(() => ctx.sound.bed('room', 'room')());

  const st: Stage = stage(ctx, {
    image: imageFor(),
    alt: alt(),
    focus: 0.55,
    className: night ? `night${imageFor() !== 'room_night' ? ' dusked' : ''}` : '',
  });
  ctx.root.classList.toggle('night', night);

  // The picture on the television is whatever was last watched.
  const screen = h('canvas', { class: 'room-screen', 'aria-hidden': 'true' });
  st.layer.append(screen);
  const corridorFeed = feed(
    'The Corridor',
    'corridor-960',
    'the corridor, on television, from where you were just standing',
  );
  const channel = () =>
    ctx.variant('room.corridor-on-tv')
      ? corridorFeed
      : findChannel(store.get().lastChannel, now(), (id) => store.has(id));
  const prog = runProgram(ctx, screen, channel, { scale: 0.5, preview: true });

  const tv = st.addHotspot({
    id: 'tv',
    label: '',
    box: [...TV.normal],
    to: '/tv',
    hint: 'the television',
    onActivate: () => {
      if (ctx.variant('room.corridor-on-tv')) updateSession((s) => (s.loop = 2));
    },
  });
  const chair = st.addHotspot({
    id: 'chair',
    label: '',
    box: [...CHAIR.normal],
    hint: 'the chair',
    onActivate: () => {
      if (elsewhere()) {
        // Ask the room that has it to give it back.
        tabs.send('tv:take', { to: tabs.id });
        tabs.setFact('away', false);
        ctx.sound.play('thunk');
        if (ctx.discover('tv-fetched')) ctx.whisper('you called it back from the other room.');
        return;
      }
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
  let lastImage = '';
  function layout() {
    const m = moved();
    const gone = elsewhere();
    place(screen, m ? SCREEN.moved : SCREEN.normal);
    place(tv, m ? TV.moved : TV.normal);
    place(chair, m || gone ? CHAIR.moved : CHAIR.normal);
    screen.hidden = gone;
    tv.hidden = gone;
    tv.setAttribute('aria-label', `the television, showing channel ${store.get().lastChannel}`);
    chair.setAttribute(
      'aria-label',
      gone
        ? 'the empty chair. the television is in the other room'
        : m
          ? 'the empty chair'
          : 'the chair under the television',
    );
    const next = imageFor();
    if (next !== lastImage) st.setImage(next, alt());
    lastImage = next;
    line.textContent = gone ? 'it is in the other room.' : sentence;
    sit.hidden = !seatable();
    if (typeof door !== 'undefined') {
      door.hidden = !(doorFound && doorable());
      showCup();
    }
  }

  // Another tab gives the television away when asked; a television switched
  // off in one room is off in all of them.
  const offElsewhere = () => tabs.others().some((p) => p.facts.tvOff === true);
  const applyPower = () => {
    if (unplugged) return;
    const off = offElsewhere();
    screen.classList.toggle('dark', off);
    prog.paused(off);
  };
  ctx.onCleanup(
    tabs.on('tv:take', (d) => {
      if (d.to === tabs.id || !tabs.isEldestIn('room')) return;
      tabs.setFact('away', true);
      ctx.whisper('someone took the television into the other room.');
      setTimeout(layout, 50);
    }),
  );
  ctx.onCleanup(
    tabs.on('tv:power', (d) =>
      ctx.whisper(d.on ? 'somewhere, it came back on.' : 'it went dark. someone turned it off in the other room.'),
    ),
  );
  ctx.onCleanup(tabs.on('window:look', () => ctx.whisper('someone is looking in through the window.')));
  ctx.onCleanup(
    tabs.on('object:041', () => {
      if (String(store.flag('object:041', '')) === 'room' && !portrait.isConnected) {
        st.layer.append(portrait);
        ctx.whisper('a photograph has appeared on the wall.');
      }
    }),
  );
  let wasElsewhere = elsewhere();
  ctx.onCleanup(
    tabs.onChange(() => {
      applyPower();
      if (elsewhere() !== wasElsewhere) {
        wasElsewhere = elsewhere();
        if (wasElsewhere) ctx.discover('tv-elsewhere');
        layout();
      }
    }),
  );
  ctx.setTimer(() => {
    // Presence takes a heartbeat to settle on arrival.
    if (elsewhere() !== wasElsewhere) {
      wasElsewhere = elsewhere();
      if (wasElsewhere) ctx.discover('tv-elsewhere');
      layout();
    }
    applyPower();
  }, 450);

  // Authored continuity: things the room has acquired.
  if (ctx.variant('room.mirrored')) {
    st.frame.classList.add('mirrored');
    ctx.discover('mirrored-room');
  }
  const portrait = h(
    'a',
    {
      class: 'portrait',
      href: '/frame',
      'aria-label': 'a small framed photograph of this room, on the wall of this room',
    },
    h('img', { src: '/assets/scenes/room-960.webp', alt: '', draggable: 'false' }),
  );
  if (ctx.variant('room.self-portrait')) st.layer.append(portrait);
  if (ctx.variant('room.label'))
    st.layer.append(
      h('span', {
        class: 'object-label',
        role: 'note',
        'aria-label': 'a catalogue label on the chair: 001',
        text: '001',
      }),
    );
  if (ctx.variant('room.clock')) {
    const spots = [
      [33, 10],
      [80, 7],
      [20, 46],
    ];
    const [x, y] = spots[store.get().visits % spots.length];
    const minutes = store.flag('clock:unseen', 0) / 60000;
    st.layer.append(
      h(
        'a',
        {
          class: 'wall-clock',
          href: '/institute/objects#052',
          style: `left:${x}%;top:${y}%;--m:${(minutes * 6) % 360}deg;--h:${(minutes / 2) % 360}deg`,
          'aria-label': 'a clock on the wall. it reads approximately elsewhere',
        },
        h('i', { class: 'hh' }),
        h('i', { class: 'mm' }),
      ),
    );
  }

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
  const sentence = ctx.variant('room.caption-again')
    ? 'It was already on when I got here.'
    : ctx.variant('room.caption-returned')
      ? 'I left it on for you again.'
      : 'I left it on for you.';
  const line = h('p', { class: 'caption', text: sentence });
  const foot = h(
    'p',
    { class: 'room-foot' },
    'nothing here is particularly important.',
    h('span', { class: 'selection-only', text: ' except the chair. ask the institute (dial 411).' }),
  );
  ctx.root.append(mark, exits, line, foot);
  printReverse(
    ctx,
    'room',
    h('img', {
      src: src('wallpaper_back'),
      alt: 'The back of the wallpaper: dried paste, a seam, a lighter rectangle where something was.',
    }),
    h('p', { text: 'room 001, from behind the wallpaper.' }),
  );
  // A cup on the floor. Nobody here made it; it keeps time while you are away.
  let phase = cupFor(store, now().getTime());
  const cup = h('button', { type: 'button', class: 'cup' });
  const cupLabels = {
    full: 'a cup of tea on the floor, full, still warm',
    half: 'a cup on the floor, half drunk, cold',
    ring: 'a dry ring on the floorboards, where a cup stood',
  };
  const showCup = () => {
    phase = cupFor(store, now().getTime());
    cup.className = `cup ${phase}`;
    cup.setAttribute('aria-label', cupLabels[phase]);
    cup.replaceChildren(
      ...(phase === 'ring' ? [] : [h('img', { src: `/assets/scenes/cup_${phase}.webp`, alt: '', draggable: 'false' })]),
    );
    place(cup, CUP[phase]);
  };
  showCup();
  cup.addEventListener('click', () => {
    ctx.discover(`cup-${phase}`);
    ctx.whisper(
      phase === 'full'
        ? 'it is still warm. you did not make it.'
        : phase === 'half'
          ? 'someone has been drinking it while you were away.'
          : 'only the ring where it stood. it was there for a week.',
    );
  });
  st.layer.append(cup);

  // Narrow the window and the room gets deeper, not smaller. There is a door in the extra depth.
  let widest = window.innerWidth;
  const door = h(
    'a',
    { href: '/second-door', class: 'second-door', 'aria-label': 'a narrow door that was not there before', hidden: '' },
    h('img', { src: '/assets/scenes/room_door.webp', alt: '', draggable: 'false' }),
  );
  place(door, DOOR);
  st.layer.append(door);
  let doorFound = false;
  const doorable = () => ['room', 'room_night'].includes(imageFor());
  const onResize = () => {
    const w = window.innerWidth;
    widest = Math.max(widest, w);
    if (doorFound || !doorable() || !narrowed(widest, w, window.innerHeight)) return;
    doorFound = true;
    door.hidden = false;
    if (ctx.discover('second-door')) ctx.whisper('the room is deeper than it was.', 6000);
  };
  window.addEventListener('resize', onResize);
  ctx.onCleanup(() => window.removeEventListener('resize', onResize));

  // Object 001, sat in. Only once the television is off it, and only once per save.
  const sit = h('button', { type: 'button', class: 'linkish', text: 'sit down' });
  exits.insertBefore(sit, exits.lastChild);
  const seatable = () => moved() && !elsewhere() && !store.flag('chair:sat', false);
  sit.addEventListener('click', () => {
    if (!seatable()) return;
    store.setFlag('chair:sat', true);
    ctx.discover('sat-in-the-chair');
    ctx.sound.play('thunk');
    const stand = h('button', { type: 'button', class: 'linkish', text: 'stand up' });
    const view = h(
      'div',
      { class: 'seated', role: 'group', 'aria-label': 'sitting in the chair' },
      h(
        'div',
        { class: 'seated-frame' },
        h('img', {
          src: src('room_seated-960'),
          srcset: `${src('room_seated-960')} 960w, ${src('room_seated')} 1800w`,
          alt: 'The room from the chair, at sitting height, facing the window. From down here you can see the underside of the windowsill, and the plaster beneath it.',
        }),
        h('span', {
          class: 'pencil',
          role: 'note',
          'aria-label': 'pencilled on the wall under the windowsill: 7 4 6',
          text: '746',
        }),
      ),
      h('p', { class: 'seated-caption', text: 'from down here you can see under the windowsill.' }),
      h('nav', { class: 'seated-exits', 'aria-label': 'ways out' }, stand),
    );
    stand.addEventListener('click', () => {
      view.remove();
      ctx.sound.play('step');
      layout();
      exits.querySelector<HTMLElement>('a')?.focus();
    });
    ctx.root.append(view);
    requestAnimationFrame(() => view.classList.add('down'));
    stand.focus();
    layout();
  });
  layout();

  // The room notices who comes back.
  const s = store.get();
  let greeted = false;
  try {
    greeted = sessionStorage.getItem('arpjw:greeted') === '1';
    sessionStorage.setItem('arpjw:greeted', '1');
  } catch {
    greeted = true;
  }
  if (!greeted) {
    const away = (Date.now() - s.lastVisit) / 86_400_000;
    const other = otherVisit(
      store,
      fragments.map((f) => f.id),
      dialSequence(now(), (id) => store.has(id)),
    );
    if (other) {
      prog.restart();
      layout();
      ctx.discover('someone-else');
      ctx.whisper('someone else has been here. the television is on a channel you did not leave it on.', 8000);
    } else if (isAnniversary())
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
