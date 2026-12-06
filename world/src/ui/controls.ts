import { h } from './dom';
import type { Store } from '../engine/state';
import type { Sound } from '../engine/audio';
import { places } from '../world/graph';

interface Deps {
  store: Store;
  sound: Sound;
  go: (path: string) => void;
  current: () => string;
}

/** The one piece of interface: a small mark in the corner. */
export function mountControls({ store, sound, go, current }: Deps): void {
  const toggle = h('button', {
    class: 'corner',
    type: 'button',
    'aria-expanded': 'false',
    'aria-controls': 'controls',
    'aria-label': 'sound, motion and ways back',
  });
  toggle.append(h('span', { 'aria-hidden': 'true' }));

  const soundBtn = h('button', { type: 'button', class: 'linkish', 'data-control': 'sound' });
  const volume = h('input', {
    type: 'range',
    min: '0',
    max: '1',
    step: '0.05',
    'aria-label': 'volume',
  }) as HTMLInputElement;
  const motion = h(
    'select',
    { 'aria-label': 'motion', 'data-control': 'motion' },
    h('option', { value: 'system', text: 'motion: as your system prefers' }),
    h('option', { value: 'on', text: 'motion: still' }),
    h('option', { value: 'off', text: 'motion: moving' }),
  ) as HTMLSelectElement;
  const effectsBtn = h('button', { type: 'button', class: 'linkish', 'data-control': 'effects' });
  const list = h('ul', { class: 'places' });
  const forget = h('button', { type: 'button', class: 'linkish', text: 'forget me' });

  const panel = h(
    'div',
    { id: 'controls', class: 'controls', role: 'dialog', 'aria-label': 'controls', hidden: true },
    h('div', { class: 'row' }, soundBtn, volume),
    h('div', { class: 'row' }, motion),
    h('div', { class: 'row' }, effectsBtn),
    h('p', { class: 'label', text: 'places' }),
    list,
    h('div', { class: 'row small' }, h('a', { href: '/credits', text: 'credits' }), forget),
  );

  const render = () => {
    const s = store.get();
    soundBtn.textContent = s.prefs.sound ? 'sound: on' : 'sound: off';
    soundBtn.setAttribute('aria-pressed', String(s.prefs.sound));
    volume.value = String(s.prefs.volume);
    volume.disabled = !s.prefs.sound;
    motion.value = s.prefs.reducedMotion;
    effectsBtn.textContent = s.prefs.effects ? 'grain and flicker: on' : 'grain and flicker: off';
    effectsBtn.setAttribute('aria-pressed', String(s.prefs.effects));
    list.replaceChildren(
      ...places
        .filter((p) => !p.hidden || s.visited.includes(p.id))
        .filter((p) => p.id !== 'nowhere' && p.id !== 'credits')
        .map((p) =>
          h(
            'li',
            {},
            h('a', {
              href: p.path,
              text: p.title.toLowerCase(),
              'aria-current': current() === p.id ? 'page' : undefined,
              class: s.visited.includes(p.id) ? 'been' : '',
            }),
          ),
        ),
    );
  };

  const open = (v: boolean) => {
    panel.hidden = !v;
    toggle.setAttribute('aria-expanded', String(v));
    if (v) {
      render();
      soundBtn.focus();
    }
  };

  toggle.addEventListener('click', () => open(panel.hidden));
  soundBtn.addEventListener('click', () => {
    store.update((s) => (s.prefs.sound = !s.prefs.sound));
    sound.play('click');
  });
  volume.addEventListener('input', () => store.update((s) => (s.prefs.volume = Number(volume.value))));
  motion.addEventListener('change', () =>
    store.update((s) => (s.prefs.reducedMotion = motion.value as 'system' | 'on' | 'off')),
  );
  effectsBtn.addEventListener('click', () => store.update((s) => (s.prefs.effects = !s.prefs.effects)));
  forget.addEventListener('click', () => {
    if (window.confirm('Forget everything this place remembers about your visits?')) {
      store.forget();
      open(false);
      go('/');
    }
  });
  list.addEventListener('click', (e) => {
    if ((e.target as Element).closest('a')) open(false);
  });
  panel.addEventListener('click', (e) => {
    if ((e.target as Element).closest('a[href="/credits"]')) open(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) {
      open(false);
      toggle.focus();
    }
    const tag = (e.target as HTMLElement).tagName;
    if (e.key === 'm' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(tag) && !e.metaKey && !e.ctrlKey) {
      store.update((s) => (s.prefs.sound = !s.prefs.sound));
    }
  });
  document.addEventListener('pointerdown', (e) => {
    if (!panel.hidden && !panel.contains(e.target as Node) && !toggle.contains(e.target as Node)) open(false);
  });
  store.subscribe(() => !panel.hidden && render());
  document.body.append(toggle, panel);
}
