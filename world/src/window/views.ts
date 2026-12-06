import type { BedKind } from '../engine/audio';
import { rng } from '../engine/time';

export interface View {
  id: string;
  caption: string;
  description: string;
  bed?: BedKind;
  draw(g: CanvasRenderingContext2D, w: number, h: number, t: number, dt: number): void;
}

const VIEW_SECONDS = 180;

export function viewAt(seconds: number): number {
  return Math.floor(seconds / VIEW_SECONDS) % VIEWS.length;
}

function sky(g: CanvasRenderingContext2D, w: number, h: number, stops: [number, string][]) {
  const gr = g.createLinearGradient(0, 0, 0, h);
  stops.forEach(([o, c]) => gr.addColorStop(o, c));
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);
}

const r = rng(55);
const stars = Array.from({ length: 160 }, () => [r(), r() * 0.7, r()]);
const windows = Array.from({ length: 220 }, () => [r(), r(), r(), r()]);
const peaks = Array.from({ length: 4 }, (_, k) => Array.from({ length: 24 }, () => r() * (0.25 - k * 0.04)));

function noise1(x: number, seed: number) {
  const i = Math.floor(x);
  const f = x - i;
  const a = Math.sin((i + seed) * 127.1) * 43758.5453;
  const b = Math.sin((i + 1 + seed) * 127.1) * 43758.5453;
  const u = f * f * (3 - 2 * f);
  return (a - Math.floor(a)) * (1 - u) + (b - Math.floor(b)) * u;
}

export const VIEWS: View[] = [
  {
    id: 'sea',
    caption: 'the sea, the same as yesterday.',
    description: 'a grey-green sea under a pale sky, small waves moving toward the window.',
    bed: 'sea',
    draw(g, w, h, t) {
      sky(g, w, h, [
        [0, '#c9cdc8'],
        [0.48, '#e2ddd0'],
        [0.5, '#8d9a92'],
        [1, '#56625c'],
      ]);
      g.strokeStyle = 'rgba(230,227,217,0.25)';
      g.lineWidth = 1;
      for (let i = 0; i < 26; i++) {
        const y = h * (0.52 + (i / 26) ** 1.6 * 0.48);
        g.beginPath();
        for (let x = 0; x <= w; x += 6) g.lineTo(x, y + Math.sin(x * 0.02 + t * 0.6 + i) * (1 + i * 0.25));
        g.stroke();
      }
    },
  },
  {
    id: 'city',
    caption: 'a city at night. nobody is awake.',
    description: 'a dark city at night, a few windows lit, one turning off now and then.',
    bed: 'night',
    draw(g, w, h, t) {
      sky(g, w, h, [
        [0, '#0d1018'],
        [0.7, '#1b1f2a'],
        [1, '#2a2620'],
      ]);
      g.fillStyle = '#07080b';
      for (let i = 0; i < 18; i++) {
        const bx = (i / 18) * w;
        const bh = h * (0.3 + noise1(i, 3) * 0.45);
        g.fillRect(bx, h - bh, w / 18 + 1, bh);
      }
      for (const [x, y, s, p] of windows) {
        const on = Math.sin(t * 0.05 * s + p * 40) > 0.2;
        if (!on) continue;
        const bi = Math.floor(x * 18);
        const bh = h * (0.3 + noise1(bi, 3) * 0.45);
        const wy = h - bh * y;
        if (wy < h - bh + 4) continue;
        g.fillStyle = `rgba(255,${190 + s * 40},120,${0.5 + s * 0.4})`;
        g.fillRect(x * w, wy, 2, 3);
      }
    },
  },
  {
    id: 'storm',
    caption: 'a storm, a long way off.',
    description: 'heavy clouds over a dark field; lightning flickers silently far away.',
    bed: 'rain',
    draw(g, w, h, t) {
      const flash = Math.max(0, Math.sin(t * 0.7) * Math.sin(t * 2.3)) > 0.97 ? 0.35 : 0;
      sky(g, w, h, [
        [0, `rgb(${40 + flash * 200},${44 + flash * 200},${50 + flash * 200})`],
        [0.75, '#2d2f2c'],
        [0.76, '#1b1d18'],
        [1, '#121310'],
      ]);
      g.strokeStyle = 'rgba(200,205,200,0.18)';
      g.beginPath();
      for (let i = 0; i < 90; i++) {
        const x = ((i * 37.3 + t * 40) % (w + 40)) - 20;
        const y = (i * 53.7 + t * 300) % h;
        g.moveTo(x, y);
        g.lineTo(x - 3, y + 12);
      }
      g.stroke();
    },
  },
  {
    id: 'field',
    caption: 'a field at dusk. something red, far off.',
    description: 'a wide field at dusk under an orange sky; a single small red light far away.',
    bed: 'wind',
    draw(g, w, h, t) {
      sky(g, w, h, [
        [0, '#4a5466'],
        [0.45, '#d59a6a'],
        [0.62, '#e8c79a'],
        [0.63, '#5d5a3c'],
        [1, '#2f2e20'],
      ]);
      g.strokeStyle = 'rgba(30,30,20,0.4)';
      for (let i = 0; i < 120; i++) {
        const x = (i / 120) * w;
        const sway = Math.sin(t * 0.8 + i * 0.3) * 3;
        g.beginPath();
        g.moveTo(x, h);
        g.lineTo(x + sway, h - h * (0.08 + noise1(i, 9) * 0.1));
        g.stroke();
      }
      g.fillStyle = `rgba(200,40,30,${0.6 + 0.4 * Math.sin(t * 1.5)})`;
      g.beginPath();
      g.arc(w * 0.6, h * 0.62, Math.max(1.5, w / 260), 0, Math.PI * 2);
      g.fill();
    },
  },
  {
    id: 'mountains',
    caption: 'mountains. they have been there a while.',
    description: 'layered mountain ridges fading into haze, clouds moving slowly.',
    bed: 'wind',
    draw(g, w, h, t) {
      sky(g, w, h, [
        [0, '#9fb0bd'],
        [1, '#e6e3d9'],
      ]);
      peaks.forEach((row, k) => {
        g.fillStyle = ['#8e9aa2', '#6f7c82', '#525d60', '#363e3e'][k];
        g.beginPath();
        g.moveTo(0, h);
        row.forEach((v, i) => g.lineTo((i / (row.length - 1)) * w, h * (0.45 + k * 0.12) - v * h * 0.8));
        g.lineTo(w, h);
        g.fill();
      });
      g.fillStyle = 'rgba(255,255,255,0.25)';
      for (let i = 0; i < 4; i++) {
        const x = ((t * 3 + i * w * 0.4) % (w * 1.6)) - w * 0.3;
        g.beginPath();
        g.ellipse(x, h * (0.18 + i * 0.05), w * 0.18, h * 0.025, 0, 0, Math.PI * 2);
        g.fill();
      }
    },
  },
  {
    id: 'contours',
    caption: 'a landscape that is mostly mathematics.',
    description: 'a terrain drawn as moving contour lines, like a map breathing.',
    draw(g, w, h, t) {
      g.fillStyle = '#e6e3d9';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(36,36,33,0.55)';
      g.lineWidth = 1;
      const rows = 34;
      for (let j = 0; j < rows; j++) {
        g.beginPath();
        for (let i = 0; i <= 80; i++) {
          const x = (i / 80) * w;
          const z = Math.sin(i * 0.15 + t * 0.1) * Math.cos(j * 0.3 - t * 0.07) + Math.sin(i * 0.05 + j * 0.2);
          const y = (j / rows) * h + z * h * 0.03;
          if (i === 0) g.moveTo(x, y);
          else g.lineTo(x, y);
        }
        g.stroke();
      }
    },
  },
  {
    id: 'sky',
    caption: 'an unfamiliar sky. two moons, neither of them ours.',
    description: 'a deep blue night sky full of stars, with two pale moons.',
    bed: 'night',
    draw(g, w, h, t) {
      sky(g, w, h, [
        [0, '#060a16'],
        [1, '#1c2436'],
      ]);
      for (const [x, y, s] of stars) {
        g.fillStyle = `rgba(230,227,217,${0.3 + 0.7 * Math.abs(Math.sin(t * s + x * 30))})`;
        g.fillRect(x * w, y * h, 1.4, 1.4);
      }
      g.fillStyle = '#e8e4d4';
      g.beginPath();
      g.arc(w * 0.3, h * 0.3, w * 0.06, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#b1c8a5';
      g.beginPath();
      g.arc(w * 0.72 + Math.sin(t * 0.01) * w * 0.05, h * 0.18, w * 0.025, 0, Math.PI * 2);
      g.fill();
    },
  },
];
