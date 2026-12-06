/** The platform bench: one red slat, a small brass plate. The same bench wherever it turns up. */
import type { Store } from '../engine/state';
import { departure } from './errands';

let img: HTMLImageElement | null = null;
const bench = () => {
  if (!img && typeof Image !== 'undefined') {
    img = new Image();
    img.src = '/assets/scenes/bench.webp';
  }
  return img;
};

export function drawBench(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, light = 1): void {
  const b = bench();
  if (!b || !b.complete || !b.naturalWidth) return;
  const h = (w * b.naturalHeight) / b.naturalWidth;
  ctx.save();
  ctx.filter = `brightness(${light}) sepia(${light < 0.7 ? 0.5 : 0})`;
  ctx.drawImage(b, x, y, w, h);
  ctx.restore();
}

let store: Store | null = null;
export const bindPlatform = (s: Store): void => {
  store = s;
};

export type PlatformView = { phase: 'here' | 'leaving' | 'gone'; away: number };

/** Where the platform is for a viewing of channel 04 that began `seconds` ago. */
export function platformView(seconds: number, still: boolean): PlatformView {
  if (!store) return { phase: 'here', away: 0 };
  if (store.flag('platform:gone', false)) return { phase: 'gone', away: 1 };
  if (!store.flag('ticket:punched', 0)) return { phase: 'here', away: 0 };
  const away = departure(seconds, still);
  if (away >= 1) {
    store.setFlag('platform:gone', true);
    store.discover('platform-departed');
    return { phase: 'gone', away: 1 };
  }
  return { phase: 'leaving', away };
}

export const benchStore = (): Store | null => store;
