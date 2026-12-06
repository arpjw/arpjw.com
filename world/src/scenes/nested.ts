import type { SceneContext } from '../engine/types';
import { h } from '../ui/dom';
import { now } from '../engine/time';
import './nested.css';

/** Websites inside the website: a 1998 home page, an old computer, and the mirror. */
export function mount(ctx: SceneContext): void {
  const id = ctx.root.dataset.place;
  if (id === 'home') home(ctx);
  else if (id === 'c') computer(ctx);
  else mirror(ctx);
}

function home(ctx: SceneContext) {
  ctx.discover('home-page');
  const embedded = window.top !== window;
  const visits = String(ctx.store.get().visits).padStart(6, '0');
  const a = (href: string, text: string) => h('a', { href, text, target: embedded ? '_top' : undefined });
  ctx.root.append(
    h(
      'div',
      { class: 'old-home' },
      h('p', { class: 'old-marquee', 'aria-hidden': 'true' }, h('span', { text: '*** welcome *** you are visitor number ' + visits + ' *** please sign my guestbook *** this page is under construction ***' })),
      h('h1', { text: 'Welcome to My Home Page!!' }),
      h('p', { class: 'old-uc', text: 'UNDER CONSTRUCTION' }),
      h('img', { src: '/assets/scenes/room-960.webp', alt: 'a photograph of a room with a television on a red chair', width: '240', class: 'old-photo' }),
      h('p', { text: 'this is my room. the television is always on. i don’t know who turned it on.' }),
      h('h2', { text: 'About Me' }),
      h('p', { text: 'i like: channel 00, the sound of the hum, staircases, waiting. i do not like: being asked where i am.' }),
      h('h2', { text: 'My Links' }),
      h('ul', {}, h('li', {}, a('/', 'my room')), h('li', {}, a('/c', 'my computer')), h('li', {}, a('/institute', 'an institute that studies me (??)')), h('li', {}, a('/tv/07', 'cool tv channel'))),
      h('h2', { text: 'Guestbook' }),
      h('div', { class: 'old-guest' }, h('p', { text: '12/05/98 — nice page. i think i have been here before. — (no name)' }), h('p', { text: '12/05/98 — me again. — (no name)' })),
      h('p', { class: 'old-small', text: 'the guestbook is closed. it has always been closed. those two entries were already here.' }),
      h('p', { class: 'old-counter', 'aria-label': `visitor counter: ${Number(visits)} (counted only in your browser)` }, ...visits.split('').map((d) => h('span', { text: d }))),
      h('p', { class: 'old-ring' }, a('/mirror', '<< prev'), ' | somewhere webring | ', a('/c', 'next >>')),
      h('p', { class: 'old-small', text: 'last updated December 5, 1998 — twenty-eight years before it was made. best viewed at 800 x 600.' }),
    ),
  );
}

function computer(ctx: SceneContext) {
  ctx.discover('old-computer');
  const desk = h('div', { class: 'c-desk', role: 'application', 'aria-label': 'Somewhere 98 desktop' });
  const windows = h('div', { class: 'c-windows' });
  let z = 10;
  const open = (title: string, body: Node, wide = false) => {
    const close = h('button', { type: 'button', class: 'c-x', 'aria-label': `close ${title}`, text: '×' });
    const win = h('section', { class: `c-win${wide ? ' wide' : ''}`, role: 'dialog', 'aria-label': title, style: `z-index:${++z}` }, h('header', { class: 'c-bar' }, h('span', { text: title }), close), h('div', { class: 'c-body' }, body));
    close.addEventListener('click', () => win.remove());
    win.addEventListener('pointerdown', () => (win.style.zIndex = String(++z)));
    win.addEventListener('keydown', (e) => e.key === 'Escape' && win.remove());
    windows.append(win);
    close.focus();
  };
  const icon = (label: string, glyph: string, fn: () => void) =>
    h('button', { type: 'button', class: 'c-icon', onclick: fn as EventListener }, h('span', { class: `g ${glyph}`, 'aria-hidden': 'true' }), h('span', { text: label }));
  const bin = h('div', {});
  const fillBin = () => {
    const moved = ctx.store.get().tvMoved;
    bin.replaceChildren(
      h('p', { text: moved ? '1 item: television.bmp (deleted from the chair)' : 'the recycle bin is empty.' }),
      moved
        ? h('button', {
            type: 'button',
            class: 'linkish',
            text: 'restore',
            onclick: (() => {
              ctx.store.update((s) => (s.tvMoved = false));
              ctx.whisper('restored. it is back on the chair.');
              fillBin();
            }) as EventListener,
          })
        : '',
    );
  };
  desk.append(
    icon('My Room', 'room', () => open('My Room', h('div', {}, h('img', { src: '/assets/scenes/room-960.webp', alt: 'the room with the television on the red chair', class: 'c-img' }), h('p', {}, h('a', { href: '/', text: 'go there' }))))),
    icon('readme.txt', 'txt', () =>
      open('readme.txt - Notepad', h('pre', { class: 'c-pre', text: 'this computer is older than the desert computer\nand younger than the room.\n\nit has one program: the internet.\nthe internet has one website.\n\nplease do not turn it off.\nif you do, it will be safe to.' })),
    ),
    icon('Recycle Bin', 'bin', () => {
      fillBin();
      open('Recycle Bin', bin);
    }),
    icon('Internet', 'net', () =>
      open(
        'Internet',
        h('div', { class: 'c-browser' }, h('p', { class: 'c-addr', text: 'address: http://arpjw.com/home' }), h('iframe', { src: '/home', title: 'a home page, inside this page', loading: 'lazy' })),
        true,
      ),
    ),
  );
  const clock = h('span', { class: 'c-clock' });
  const tick = () => {
    const d = now();
    clock.textContent = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} · 1998`;
  };
  tick();
  ctx.setTimer(tick, 15000, true);
  const menu = h('div', { class: 'c-menu', hidden: true }, h('a', { href: '/desert', text: 'go outside' }), h('button', { type: 'button', class: 'linkish', text: 'shut down…', onclick: (() => shutdown()) as EventListener }));
  const start = h('button', { type: 'button', class: 'c-start', 'aria-expanded': 'false', text: 'start' });
  start.addEventListener('click', () => {
    menu.hidden = !menu.hidden;
    start.setAttribute('aria-expanded', String(!menu.hidden));
  });
  const screen = h('div', { class: 'c-screen' }, desk, windows, menu, h('div', { class: 'c-task' }, start, clock));
  ctx.root.append(h('div', { class: 'c-room' }, h('h1', { class: 'sr-only', text: 'Somewhere 98' }), screen, h('p', { class: 'c-leave' }, h('a', { href: '/desert', text: 'walk away from the computer' }))));
  function shutdown() {
    ctx.discover('safe-to-turn-off');
    screen.replaceChildren(h('div', { class: 'c-off' }, h('p', { text: 'It is now safe to turn off your computer.' }), h('p', {}, h('a', { href: '/', text: 'turn it off' }))));
  }
}

function mirror(ctx: SceneContext) {
  ctx.discover('mirror');
  ctx.root.append(
    h(
      'div',
      { class: 'mirror' },
      h(
        'div',
        { class: 'glass' },
        h('p', { class: 'mirror-mark', text: 'arpjw' }),
        h('img', { src: '/assets/scenes/room_night-960.webp', alt: 'the room at night, reversed. the television is off.', class: 'mirror-img' }),
        h('p', { class: 'mirror-caption', text: 'I left it off for you.' }),
        h('p', { class: 'mirror-links' }, h('a', { href: '/', text: 'step through' }), h('a', { href: '/home', text: 'my home page' })),
      ),
      h('p', { class: 'mirror-note', text: 'this side of the glass is quieter. everything here is the other way round, including you.' }),
    ),
  );
}
