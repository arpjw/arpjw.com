import type { BedKind } from '../engine/audio';

export interface ChannelEnv {
  w: number;
  h: number;
  /** seconds since the page started */
  t: number;
  dt: number;
  /** reduced motion: draw slowly and avoid flashing */
  still: boolean;
  /** drawn small in the room, not watched: programmes must not advance one-time events */
  preview?: boolean;
  analyser?: AnalyserNode | null;
}

export interface Program {
  draw(ctx: CanvasRenderingContext2D, env: ChannelEnv): void;
  /** Text equivalent of what is on screen right now (for the live region). */
  caption?(): string | null;
  /** Click on the picture (normalised 0..1). May return a path to travel to. */
  click?(x: number, y: number): string | void;
  dispose?(): void;
}

export interface Channel {
  number: string;
  name: string;
  /** Accessible description of the programme. */
  description: string;
  /** Programme information shown with the info button. */
  info: string;
  bed?: BedKind;
  hidden?: boolean;
  /** Whether it is broadcasting at the given moment. */
  available?: (d: Date, discovered: (id: string) => boolean) => boolean;
  create(): Program;
}

const PHOS = [177, 200, 165];

/** Analogue snow drawn into a small buffer and scaled up. */
export function makeStatic(scale = 3) {
  let buf: ImageData | null = null;
  let off: HTMLCanvasElement | null = null;
  let lastDraw = -1;
  return (ctx: CanvasRenderingContext2D, env: ChannelEnv, amount = 1) => {
    const w = Math.max(1, Math.floor(env.w / scale));
    const h = Math.max(1, Math.floor(env.h / scale));
    if (!off || off.width !== w || off.height !== h) {
      off = document.createElement('canvas');
      off.width = w;
      off.height = h;
      buf = off.getContext('2d')!.createImageData(w, h);
    }
    const interval = env.still ? 0.5 : 0;
    if (env.t - lastDraw >= interval) {
      lastDraw = env.t;
      const d = buf!.data;
      const roll = (env.t * 40) % h;
      for (let y = 0; y < h; y++) {
        const band = Math.abs(y - roll) < 4 ? 40 : 0;
        for (let x = 0; x < w; x++) {
          const v = Math.random() * 200 * amount + band;
          const i = (y * w + x) * 4;
          d[i] = v * 0.92;
          d[i + 1] = v;
          d[i + 2] = v * 0.9;
          d[i + 3] = 255;
        }
      }
      off.getContext('2d')!.putImageData(buf!, 0, 0);
    }
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(off, 0, 0, env.w, env.h);
    ctx.imageSmoothingEnabled = true;
  };
}

export function phosphor(alpha = 1): string {
  return `rgba(${PHOS[0]},${PHOS[1]},${PHOS[2]},${alpha})`;
}

export function centeredText(
  ctx: CanvasRenderingContext2D,
  env: ChannelEnv,
  lines: string[],
  opts: { size?: number; alpha?: number; y?: number; font?: string } = {},
) {
  const size = Math.round((opts.size ?? 0.055) * env.h);
  ctx.font = `${size}px ${opts.font ?? 'ui-monospace, Menlo, Consolas, monospace'}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = phosphor(opts.alpha ?? 0.9);
  const y0 = (opts.y ?? 0.5) * env.h - ((lines.length - 1) * size * 1.4) / 2;
  lines.forEach((l, i) => ctx.fillText(l, env.w / 2, y0 + i * size * 1.4));
}

export function loadImage(src: string): HTMLImageElement {
  const img = new Image();
  img.decoding = 'async';
  img.src = src;
  return img;
}
