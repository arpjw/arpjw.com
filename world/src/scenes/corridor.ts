import type { SceneContext } from '../engine/types';
import { caption, exits, stage } from '../ui/stage';
import { updateSession } from '../engine/session';
import './scenes.css';

export function mount(ctx: SceneContext): void {
  ctx.sound.bed('corridor', 'hum');
  ctx.onCleanup(() => ctx.sound.bed('corridor', 'hum')());
  const six = ctx.variant('corridor.sixth-door');
  const st = stage(ctx, {
    image: six ? 'corridor_six' : 'corridor',
    alt: 'A long institutional corridor with mismatched doors. A white door on the left stands ajar, warm light behind it. Further on, a wooden door with a frosted blue window. At the far end, a red door. On the right, a very small door and a tall green one.',
    focus: 0.45,
    hotspots: [
      ctx.variant('corridor.white-door')
        ? {
            id: 'white',
            label: 'the white door, left ajar. warm light, and the sound of a television',
            box: [13, 5, 13, 85],
            to: '/',
            hint: 'warm light',
            onActivate: () => updateSession((s) => (s.loop = 1)),
          }
        : { id: 'white', label: 'the white door, left ajar', box: [13, 5, 13, 85], to: '/behind', hint: 'warm light' },
      {
        id: 'frosted',
        label: 'the wooden door with the frosted blue window',
        box: [34.5, 21, 5.5, 44],
        to: '/window',
        hint: 'blue',
      },
      { id: 'red', label: 'the red door at the end', box: [47, 30, 8, 25], to: '/staircase', hint: 'the end' },
      { id: 'small', label: 'the very small door', box: [66.5, 39, 5, 30], to: '/fragments', hint: 'too small?' },
      { id: 'green', label: 'the green door', box: [80, 8, 10, 87], to: '/desert', hint: 'it smells like heat' },
    ],
  });
  st.frame.classList.add('corridor');
  const reversed = ctx.variant('corridor.reversed');
  if (reversed) {
    st.frame.classList.add('mirrored');
    updateSession((s) => (s.loop = 0));
    if (ctx.discover('loop-closed')) ctx.whisper('you are at the other end of the corridor. you came in through the room.', 6500);
    if (ctx.query.has('from')) history.replaceState(null, '', '/corridor');
  }
  if (six) {
    ctx.discover('sixth-door');
    st.addHotspot({
      id: 'sixth',
      label: 'a sixth door, which was not here before. it is white and has a small frame on it',
      box: [61.5, 23, 4.2, 41],
      to: '/frame',
      hint: 'a sixth door',
    });
  }
  // The light above flickers now and then.
  ctx.setTimer(
    () => {
      if (ctx.reducedMotion() || !ctx.effects() || Math.random() > 0.25) return;
      st.frame.classList.add('flicker');
      ctx.setTimer(() => st.frame.classList.remove('flicker'), 380);
    },
    3000,
    true,
  );
  const visits = ctx.store.get().visited.filter((v) => v === 'corridor').length;
  caption(
    ctx,
    visits && ctx.store.has('behind-seen') ? 'the white door is still open.' : 'all of the doors are unlocked.',
  );
  exits(ctx, [{ label: 'turn around', to: '/' }]);
}
