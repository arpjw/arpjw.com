import type { SceneContext } from '../engine/types';
import { caption, exits, stage } from '../ui/stage';
import './staircase.css';

/**
 * The staircase never quite agrees with itself. Each flight flips the
 * picture; after three it has a television on the landing. Going up far
 * enough brings you back to the room; going down, to the archive.
 */
export function mount(ctx: SceneContext): void {
  const { store } = ctx;
  ctx.sound.bed('stairs', 'wind');
  ctx.onCleanup(() => ctx.sound.bed('stairs', 'wind')());
  let flights = 0;
  let height = 0;
  const hasTv = () => store.get().staircase.up + store.get().staircase.down >= 3;
  const st = stage(ctx, {
    image: hasTv() ? 'staircase_tv' : 'staircase',
    alt: 'A concrete staircase folding back on itself in a tall pale hall. Flights go up to the right and down to the left. Something sits on the landing.',
    focus: 0.5,
  });
  const line = caption(ctx, 'there is something on the landing.');
  const object = st.addHotspot({
    id: 'object',
    label: '',
    box: [50, 40, 6, 10.5],
    onActivate: () => {
      if (hasTv()) ctx.go('/tv/07');
      else {
        ctx.discover('landing-chair');
        line.textContent = 'a red chair. it looks familiar.';
      }
    },
  });
  const label = () =>
    object.setAttribute('aria-label', hasTv() ? 'the television on the landing' : 'the chair on the landing');
  label();

  const climb = (dir: 'up' | 'down') => {
    flights += 1;
    height += dir === 'up' ? 1 : -1;
    store.update((s) => (s.staircase[dir] += 1));
    ctx.sound.play('step');
    setTimeout(() => ctx.sound.play('step'), 220);
    setTimeout(() => ctx.sound.play('step'), 440);
    st.frame.classList.toggle('flipped', flights % 2 === 1);
    st.frame.classList.toggle('rotated', flights % 4 >= 2);
    if (hasTv()) st.setImage('staircase_tv');
    label();
    if (height >= 3) {
      ctx.discover('stairs-up');
      ctx.whisper('you came out somewhere familiar.');
      ctx.go('/');
      return;
    }
    if (height <= -2) {
      ctx.discover('stairs-down');
      ctx.go('/archive');
      return;
    }
    const lines = [
      'the same landing.',
      'the same landing, from the other side.',
      'you are fairly sure this is a different floor.',
      'the stairs keep their own count.',
    ];
    line.textContent = flights === 3 && hasTv() ? 'somebody moved the television here.' : lines[flights % lines.length];
    ctx.announce(`${dir} one flight. ${line.textContent}`);
  };

  st.addHotspot({
    id: 'up',
    label: 'go up the stairs',
    box: [60, 28, 30, 26],
    hint: 'up',
    onActivate: () => climb('up'),
  });
  st.addHotspot({
    id: 'down',
    label: 'go down the stairs',
    box: [10, 50, 35, 35],
    hint: 'down',
    onActivate: () => climb('down'),
  });
  st.addHotspot({
    id: 'turn',
    label: 'turn around',
    box: [75, 82, 25, 18],
    to: '/corridor',
    hint: 'turn around',
    hidden: true,
  });
  exits(ctx, [
    { label: 'up', onClick: () => climb('up') },
    { label: 'down', onClick: () => climb('down') },
    { label: 'turn around', to: '/corridor' },
  ]);
}
