import type { SceneContext } from '../engine/types';
import { caption, exits, stage } from '../ui/stage';
import './scenes.css';

export function mount(ctx: SceneContext): void {
  ctx.discover('behind-seen');
  ctx.sound.bed('behind', 'room');
  ctx.onCleanup(() => ctx.sound.bed('behind', 'room')());
  const st = stage(ctx, {
    image: 'room_behind',
    alt: 'The same room, seen from behind the television: the back of the set and the red chair in the foreground, a tall window with trees outside, and an open doorway on the left.',
    focus: 0.6,
    hotspots: [
      { id: 'doorway', label: 'the open doorway', box: [13, 6, 13.4, 54], to: '/corridor', hint: 'the corridor' },
      { id: 'window', label: 'the window', box: [42, 2, 22.4, 41], to: '/window', hint: 'outside' },
      {
        id: 'tv-back',
        label: 'the back of the television',
        box: [59, 33, 35.4, 39],
        to: '/tv/07',
        hint: 'it is still on',
      },
      { id: 'chair', label: 'walk around the chair', box: [57, 72, 40, 28], to: '/', hint: 'walk around' },
    ],
  });
  st.frame.classList.add('glow-behind');
  caption(ctx, 'it looks smaller from back here.');
  exits(ctx, [{ label: 'walk around', to: '/' }]);
}
