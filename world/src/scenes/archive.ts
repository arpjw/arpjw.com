import type { SceneContext } from '../engine/types';
import { h } from '../ui/dom';
import { artifacts, type Artifact } from '../content/archive';
import { exits } from '../ui/stage';
import { isAnniversary } from '../engine/time';
import { TAPE_B, canPunch, tapeAt } from '../world/errands';
import './archive.css';

export function mount(ctx: SceneContext): void {
  const desk = h('div', { class: 'desk', role: 'list', 'aria-label': 'things on the desk' });
  const inspect = h('div', { class: 'inspect', role: 'dialog', 'aria-modal': 'true', hidden: true });
  ctx.root.append(h('div', { class: 'archive' }, desk), inspect);

  const { store } = ctx;
  // A cassette carried away comes back to the desk with you.
  if (tapeAt(store) === 'carried') {
    store.setFlag('tape:at', 'desk');
    ctx.whisper('you put the cassette back on the desk.');
  }
  const items = artifacts.filter(
    (a) => (!a.requires || store.has(a.requires)) && !(a.id === 'a-tape' && tapeAt(store) !== 'desk'),
  );
  // Object 041 is exclusive: it is either here or on the wall of the room.
  const onWall = String(ctx.store.flag('object:041', '')) === 'room';
  items.push(
    onWall
      ? {
          id: 'a-041',
          kind: 'card',
          label: 'an empty photograph sleeve labelled 041',
          x: 70,
          y: 64,
          rotate: 5,
          front: '041',
          back: [
            '041 — photograph of a white room.',
            'out on loan to the room.',
            'please return when finished looking.',
          ],
          leadsTo: '/',
        }
      : {
          id: 'a-041',
          kind: 'photo',
          label: 'photograph 041: a white room with a photograph on its wall',
          x: 70,
          y: 64,
          rotate: 5,
          front: '041',
          image: 'white_room-960',
          back: ['041.', 'the photograph in this photograph is also 041.', 'catalogued by the Institute.'],
          leadsTo: '/frame',
        },
  );
  if (isAnniversary()) {
    items.push({
      id: 'a-cake',
      kind: 'card',
      label: 'a card with a candle drawn on it',
      x: 40,
      y: 22,
      rotate: 0,
      front: '1',
      back: ['another year. nothing particular happened.', 'happy anniversary, place.'],
    });
  }

  for (const a of items) {
    const el = h('button', {
      type: 'button',
      class: `artifact ${a.kind}`,
      role: 'listitem',
      'aria-label': a.label,
      style: `left:${a.x}%;top:${a.y}%;--r:${a.rotate}deg`,
    });
    if (a.image) {
      const src = a.image.startsWith('/') ? a.image : `/assets/scenes/${a.image}.webp`;
      el.append(h('img', { src, alt: '', loading: 'lazy', draggable: 'false' }));
    } else el.append(h('span', { text: a.front }));
    el.addEventListener('click', () => open(a, el));
    desk.append(el);
  }

  let returnFocus: HTMLElement | null = null;
  function open(a: Artifact, from: HTMLElement) {
    returnFocus = from;
    ctx.sound.play('paper');
    ctx.discover(`artifact-${a.id}`);
    const card = h('div', { class: `inspect-card ${a.kind}` });
    const punched = () => a.id === 'a-ticket' && !!store.flag('ticket:punched', 0);
    const backLines = [...(a.back ?? []), ...(punched() ? ['punched.'] : [])];
    const front = a.image
      ? h('img', { src: a.image.startsWith('/') ? a.image : `/assets/scenes/${a.image}.webp`, alt: a.label })
      : h('p', { class: 'front', text: a.front });
    const back = h('div', { class: 'back' }, ...backLines.map((l) => h('p', { text: l })));
    card.append(front, back);
    const turn = h('button', { type: 'button', class: 'linkish', text: 'turn it over' });
    card.classList.toggle('punched', punched());
    turn.addEventListener('click', () => {
      card.classList.toggle('turned');
      ctx.sound.play('paper');
      if (a.id === 'a-ticket' && card.classList.contains('turned') && canPunch(store)) {
        store.setFlag('ticket:punched', Date.now());
        card.classList.add('punched');
        back.append(h('p', { text: 'punched.' }));
        ctx.sound.play('click');
        ctx.discover('ticket-punched');
      }
    });
    const actions = h('div', { class: 'inspect-actions' }, turn);
    if (a.id === 'a-tape') tapeActions(card, actions);
    if (a.leadsTo) actions.append(h('a', { href: a.leadsTo, text: a.kind === 'photo' ? 'go there' : 'follow it' }));
    const close = h('button', { type: 'button', class: 'linkish', text: 'put it back' });
    close.addEventListener('click', shut);
    actions.append(close);
    inspect.replaceChildren(h('h2', { class: 'sr-only', text: a.label }), card, actions);
    inspect.setAttribute('aria-label', a.label);
    inspect.hidden = false;
    if (a.id === 'a001') card.classList.add('turned');
    turn.focus();
  }
  let tapeRun = 0;
  let stopSound = () => {};
  const stopTape = () => {
    tapeRun++;
    stopSound();
  };
  ctx.onCleanup(() => stopTape());
  function tapeActions(card: HTMLElement, actions: HTMLElement) {
    const heard = h('div', { class: 'tape-heard', 'aria-live': 'polite' });
    (card.querySelector('.back') ?? card).append(heard);
    const take = h('button', { type: 'button', class: 'linkish', text: 'take it with you' });
    take.addEventListener('click', () => {
      store.setFlag('tape:at', 'carried');
      ctx.sound.play('paper');
      desk.querySelector('.artifact.cassette')?.remove();
      shut();
      ctx.whisper('you put the cassette in your pocket.');
    });
    actions.append(take);
    if (!store.flag('tape:recorded', false)) return;
    const play = h('button', { type: 'button', class: 'linkish', text: 'play side b' });
    play.addEventListener('click', () => {
      stopTape();
      heard.replaceChildren();
      card.classList.add('turned');
      const run = tapeRun;
      stopSound = ctx.sound.recording('side-b');
      TAPE_B.forEach((l, i) =>
        ctx.setTimer(() => {
          if (run !== tapeRun) return;
          heard.append(h('p', { text: l.text }));
          if (i === TAPE_B.length - 1) {
            store.setFlag('tape:heard', true);
            ctx.discover('tape-side-b');
          }
        }, l.at * 1000),
      );
    });
    actions.prepend(play);
  }
  function shut() {
    stopTape();
    inspect.hidden = true;
    returnFocus?.focus();
  }
  inspect.addEventListener('click', (e) => e.target === inspect && shut());
  const onKey = (e: KeyboardEvent) => {
    if (inspect.hidden) return;
    if (e.key === 'Escape') shut();
    if (e.key !== 'Tab') return;
    const items = [...inspect.querySelectorAll<HTMLElement>('a, button')];
    const i = items.indexOf(document.activeElement as HTMLElement);
    const next = e.shiftKey ? (i <= 0 ? items.length - 1 : i - 1) : i === items.length - 1 ? 0 : i + 1;
    e.preventDefault();
    items[next]?.focus();
  };
  document.addEventListener('keydown', onKey);
  ctx.onCleanup(() => document.removeEventListener('keydown', onKey));

  // Shuffle: nothing in the archive stays exactly where it was.
  exits(ctx, [
    {
      label: 'shuffle',
      onClick: () => {
        desk.querySelectorAll<HTMLElement>('.artifact').forEach((el) => {
          el.style.setProperty('--dx', `${(Math.random() - 0.5) * 6}%`);
          el.style.setProperty('--dy', `${(Math.random() - 0.5) * 6}%`);
          el.style.setProperty('--r', `${(Math.random() - 0.5) * 20}deg`);
        });
        ctx.sound.play('paper');
      },
    },
    { label: 'leave the desk', to: '/' },
  ]);
}
