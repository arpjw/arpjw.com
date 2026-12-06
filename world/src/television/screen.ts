import type { Channel, Program } from './channel';
import type { SceneContext } from '../engine/types';

/** Runs a channel's programme on a canvas inside a scene. */
export function runProgram(
  ctx: SceneContext,
  canvasEl: HTMLCanvasElement,
  getChannel: () => Channel,
  opts: { scale?: number; analyser?: () => AnalyserNode | null; preview?: boolean } = {},
): { program: () => Program; restart: () => void; paused: (v: boolean) => void } {
  const c2d = canvasEl.getContext('2d')!;
  let program = getChannel().create();
  let isPaused = false;
  ctx.loop((t, dt) => {
    if (isPaused) return;
    const r = canvasEl.getBoundingClientRect();
    const s = opts.scale ?? Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(16, Math.round(r.width * s));
    const h = Math.max(12, Math.round(r.height * s));
    if (canvasEl.width !== w || canvasEl.height !== h) {
      canvasEl.width = w;
      canvasEl.height = h;
    }
    program.draw(c2d, {
      w,
      h,
      t,
      dt,
      still: ctx.reducedMotion(),
      preview: opts.preview,
      analyser: opts.analyser?.() ?? null,
    });
  });
  ctx.onCleanup(() => program.dispose?.());
  return {
    program: () => program,
    restart: () => {
      program.dispose?.();
      program = getChannel().create();
    },
    paused: (v) => (isPaused = v),
  };
}
