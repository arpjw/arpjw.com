import type { Channel, ChannelEnv, Program } from './channel';
import { centeredText, loadImage, makeStatic, phosphor } from './channel';
import { deadAir, tomorrow } from '../content/transmissions';
import { fragments } from '../content/fragments';
import { DensityField, lorenz, paramsAt, type MapKind } from '../simulations/attractors';
import { ParticleLife } from '../simulations/particle-life';
import {
  broadcastSeconds,
  daysSinceFounding,
  formatClock,
  hash,
  isAfterHours,
  now,
  scheduleSlot,
} from '../engine/time';
import { src } from '../ui/stage';
import { drawBench, platformView } from '../world/bench';

/** Channel 00 — Dead Air. */
const ch00: Channel = {
  number: '00',
  name: 'Dead Air',
  description: 'Static. Every so often a short line of text surfaces in it.',
  info: 'Dead Air. Broadcasting continuously since 5 December 2026. Occasional messages, the same for every viewer at the same moment.',
  bed: 'static',
  create(): Program {
    const snow = makeStatic(3);
    let current: string | null = null;
    return {
      draw(ctx, env) {
        snow(ctx, env, 0.85);
        const s = broadcastSeconds();
        const slot = Math.floor(s / 47);
        const phase = s % 47;
        current =
          phase > 18 && phase < 26 ? deadAir[((slot % deadAir.length) + deadAir.length) % deadAir.length] : null;
        if (current) {
          const fade = Math.min(1, (phase - 18) / 1.5, (26 - phase) / 1.5);
          ctx.fillStyle = `rgba(16,17,15,${0.55 * fade})`;
          ctx.fillRect(0, env.h * 0.42, env.w, env.h * 0.16);
          centeredText(ctx, env, [current], { alpha: 0.95 * fade, size: 0.06 });
        }
      },
      caption: () => (current ? `a message in the static: ${current}` : null),
    };
  },
};

/** Channel 01 — Frequency. Generative music and its oscilloscope. */
const ch01: Channel = {
  number: '01',
  name: 'Frequency',
  description: 'A slowly drifting chord over a 55 hertz hum, drawn as a green trace.',
  info: 'Frequency. A generative piece synthesised live in your browser: five tones in just intonation over 55 Hz. No recordings. Turn sound on in the corner to hear it.',
  bed: 'frequency',
  create(): Program {
    let data: Uint8Array<ArrayBuffer> | null = null;
    return {
      draw(ctx, env) {
        ctx.fillStyle = 'rgba(16,17,15,0.35)';
        ctx.fillRect(0, 0, env.w, env.h);
        ctx.strokeStyle = phosphor(0.85);
        ctx.lineWidth = Math.max(1, env.h / 220);
        ctx.beginPath();
        const a = env.analyser;
        if (a) {
          if (!data || data.length !== a.fftSize) data = new Uint8Array(a.fftSize);
          a.getByteTimeDomainData(data);
          for (let i = 0; i < data.length; i += 2) {
            const x = (i / data.length) * env.w;
            const y = env.h / 2 + ((data[i] - 128) / 128) * env.h * 0.6;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
        } else {
          // Sound off: draw the same chord mathematically as a Lissajous figure.
          const t = env.t * (env.still ? 0.05 : 0.25);
          for (let i = 0; i <= 600; i++) {
            const u = (i / 600) * Math.PI * 2;
            const x = Math.sin(3 * u + t) * 0.6 + Math.sin(5 * u) * 0.15;
            const y = Math.sin(2 * u) * 0.55 + Math.cos(7 * u + t * 0.7) * 0.12;
            const px = env.w / 2 + x * env.h * 0.45;
            const py = env.h / 2 + y * env.h * 0.45;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
        }
        ctx.stroke();
        centeredText(ctx, env, ['55 Hz'], { y: 0.9, size: 0.04, alpha: 0.5 });
      },
      caption: () => null,
    };
  },
};

/** Channel 02 — Infinity. Strange attractors that never repeat. */
const ch02: Channel = {
  number: '02',
  name: 'Infinity',
  description: 'A mathematical shape forming out of millions of points: a strange attractor, slowly changing.',
  info: 'Infinity. Three systems in rotation, ninety seconds each: the Clifford map, the Peter de Jong map, and the Lorenz system (integrated with RK4). Parameters drift with the clock.',
  create(): Program {
    let field: DensityField | null = null;
    let img: ImageData | null = null;
    let off: HTMLCanvasElement | null = null;
    let lastSlot = -1;
    let trail: [number, number, number][] = [];
    let state: [number, number, number] = [0.1, 0, 20];
    const names = ['the clifford map', 'the de jong map', 'the lorenz system'];
    let slot = 0;
    return {
      draw(ctx, env) {
        slot = scheduleSlot(90, 3);
        if (slot !== lastSlot) {
          lastSlot = slot;
          field = null;
          trail = [];
        }
        if (slot < 2) {
          const kind: MapKind = slot === 0 ? 'clifford' : 'dejong';
          const w = Math.max(80, Math.floor(env.w / 2));
          const h = Math.max(60, Math.floor(env.h / 2));
          if (!field || field.w !== w || field.h !== h) {
            field = new DensityField(w, h);
            off = document.createElement('canvas');
            off.width = w;
            off.height = h;
            img = off.getContext('2d')!.createImageData(w, h);
          }
          const p = paramsAt(kind, broadcastSeconds() / 600);
          field.decay(0.985);
          field.iterate(kind, p, env.still ? 6000 : 24000, kind === 'clifford' ? 2.8 : 2.3);
          field.paint(img!, [177, 200, 165]);
          off!.getContext('2d')!.putImageData(img!, 0, 0);
          ctx.drawImage(off!, 0, 0, env.w, env.h);
        } else {
          ctx.fillStyle = 'rgba(16,17,15,0.08)';
          ctx.fillRect(0, 0, env.w, env.h);
          const steps = env.still ? 2 : 8;
          for (let i = 0; i < steps; i++) {
            state = lorenz(state, 0.006);
            trail.push(state);
          }
          if (trail.length > 1600) trail.splice(0, trail.length - 1600);
          const rot = env.t * (env.still ? 0.02 : 0.12);
          const sc = env.h / 60;
          ctx.strokeStyle = phosphor(0.8);
          ctx.lineWidth = Math.max(1, env.h / 300);
          ctx.beginPath();
          trail.forEach(([x, y, z], i) => {
            const px = env.w / 2 + (x * Math.cos(rot) - y * Math.sin(rot)) * sc;
            const py = env.h * 0.9 - z * sc * 1.25;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          });
          ctx.stroke();
        }
        centeredText(ctx, env, [names[slot]], { y: 0.93, size: 0.035, alpha: 0.45 });
      },
      caption: () => `now showing ${names[slot]}`,
    };
  },
};

/** Channel 03 — Tomorrow. Fiction, in teletext. */
const ch03: Channel = {
  number: '03',
  name: 'Tomorrow',
  description: 'Teletext pages from tomorrow: invented weather, notices and markets. All of it is fiction.',
  info: 'Tomorrow. Fictional pages. None of this is news, a forecast, or anyone’s opinion.',
  create(): Program {
    let page = 0;
    return {
      draw(ctx, env) {
        page = scheduleSlot(12, tomorrow.length);
        const p = tomorrow[page];
        ctx.fillStyle = '#0c0d0b';
        ctx.fillRect(0, 0, env.w, env.h);
        const size = Math.round(env.h * 0.055);
        ctx.font = `${size}px ui-monospace, Menlo, Consolas, monospace`;
        ctx.textBaseline = 'top';
        ctx.textAlign = 'left';
        const pad = env.w * 0.07;
        const d = now();
        const tmr = new Date(d.getTime() + 86_400_000);
        ctx.fillStyle = '#8B302B';
        ctx.fillRect(0, env.h * 0.06, env.w, size * 1.6);
        ctx.fillStyle = '#E6E3D9';
        ctx.fillText(`P3${String(page + 1).padStart(2, '0')}  TOMORROW`, pad, env.h * 0.06 + size * 0.3);
        ctx.textAlign = 'right';
        ctx.fillText(tmr.toDateString().slice(0, 10).toUpperCase(), env.w - pad, env.h * 0.06 + size * 0.3);
        ctx.textAlign = 'left';
        ctx.fillStyle = '#E2C35E';
        ctx.fillText(p.head, pad, env.h * 0.24);
        ctx.fillStyle = phosphor(0.95);
        p.lines.forEach((l, i) => ctx.fillText(l, pad, env.h * 0.36 + i * size * 1.45));
        ctx.fillStyle = phosphor(0.4);
        ctx.fillText('this programme is fiction', pad, env.h * 0.88);
      },
      caption: () => `${tomorrow[page].head}: ${tomorrow[page].lines.filter(Boolean).join('. ')}`,
    };
  },
};

/** Channel 04 — Elsewhere. A platform at night, in the rain. */
const ch04: Channel = {
  number: '04',
  name: 'Elsewhere',
  description: 'A railway platform at night in the rain, lamps glowing, no train coming.',
  info: 'Elsewhere. A platform, somewhere. The next train is not scheduled.',
  bed: 'rain',
  create(): Program {
    const img = loadImage(src('platform-960'));
    const gone = loadImage(src('platform_gone-960'));
    const drops = Array.from({ length: 140 }, () => ({ x: Math.random(), y: Math.random(), s: 0.6 + Math.random() }));
    // The paved platform, canopy and lamps, in image coordinates; the rails are left out.
    const PLATFORM = [
      [0, 0],
      [0.45, 0],
      [0.47, 0.55],
      [0.52, 0.56],
      [0.76, 1],
      [0, 1],
    ];
    let began = -1;
    let view = platformView(0, false);
    return {
      draw(ctx, env) {
        if (began < 0) began = env.t;
        view = platformView(env.preview ? 0 : env.t - began, env.still);
        const z = env.still ? 1.08 : 1.08 + 0.04 * Math.sin(env.t * 0.03);
        ctx.fillStyle = '#0b0b09';
        ctx.fillRect(0, 0, env.w, env.h);
        if (img.complete && img.naturalWidth) {
          const w = env.w * z;
          const h = (w * img.naturalHeight) / img.naturalWidth;
          const x = (env.w - w) / 2 - (env.still ? 0 : env.w * 0.02 * Math.sin(env.t * 0.02));
          const y = (env.h - h) / 2;
          if (view.phase !== 'here' && gone.complete && gone.naturalWidth) ctx.drawImage(gone, x, y, w, h);
          if (view.phase !== 'gone') {
            const dx = -view.away * w * 0.95;
            ctx.save();
            if (view.phase === 'leaving') {
              ctx.beginPath();
              PLATFORM.forEach(([px, py], i) => (i ? ctx.lineTo : ctx.moveTo).call(ctx, x + dx + px * w, y + py * h));
              ctx.closePath();
              ctx.clip();
            }
            ctx.drawImage(img, x + dx, y, w, h);
            drawBench(ctx, x + dx + w * 0.17, y + h * 0.5, w * 0.13, 0.62);
            ctx.restore();
          }
        }
        const flick = env.still ? 1 : 0.92 + 0.08 * Math.sin(env.t * 31) * Math.sin(env.t * 7);
        ctx.fillStyle = `rgba(255,170,90,${0.06 * flick * (1 - view.away * 0.7)})`;
        ctx.fillRect(0, 0, env.w, env.h);
        if (!env.still) {
          ctx.strokeStyle = 'rgba(220,220,210,0.25)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          for (const d of drops) {
            d.y += env.dt * 1.4 * d.s;
            d.x -= env.dt * 0.1;
            if (d.y > 1) {
              d.y = 0;
              d.x = Math.random() * 1.1;
            }
            ctx.moveTo(d.x * env.w, d.y * env.h);
            ctx.lineTo(d.x * env.w - 2, d.y * env.h + env.h * 0.03 * d.s);
          }
          ctx.stroke();
        }
      },
      caption: () =>
        view.phase === 'leaving'
          ? 'the platform is leaving. it is taking the bench and the lamps.'
          : view.phase === 'gone'
            ? 'the platform has gone. the rain has stayed.'
            : null,
    };
  },
};

/** Channel 05 — Fragments. */
const ch05: Channel = {
  number: '05',
  name: 'Fragments',
  description: 'Short notes and questions, typed out one at a time.',
  info: 'Fragments. Notes from the inside of somebody’s head, broadcast one at a time. Touch the screen to go inside.',
  create(): Program {
    let text = '';
    return {
      draw(ctx, env) {
        const s = broadcastSeconds();
        const f = fragments[Math.floor(s / 14) % fragments.length];
        const shown = Math.min(f.text.length, Math.floor((s % 14) * (env.still ? 999 : 22)));
        text = f.text;
        ctx.fillStyle = '#10110f';
        ctx.fillRect(0, 0, env.w, env.h);
        const lines = wrap(f.text.slice(0, shown), 30);
        centeredText(ctx, env, lines, { size: 0.058, font: 'Georgia, serif', alpha: 0.9 });
        if (f.aside && shown === f.text.length)
          centeredText(ctx, env, [f.aside], { y: 0.86, size: 0.035, alpha: 0.45, font: 'Georgia, serif' });
      },
      caption: () => text,
      click: () => '/fragments',
    };
  },
};

/** Channel 06 — The Machine. Artificial life. */
const ch06: Channel = {
  number: '06',
  name: 'The Machine',
  description:
    'Hundreds of small coloured particles forming cells, chains and drifting colonies: an artificial ecology.',
  info: 'The Machine. Particle life: four kinds of particle with attraction rules drawn from today’s date. A new ecology every day.',
  create(): Program {
    const day = daysSinceFounding();
    const sim = new ParticleLife(hash(`machine-${day}`));
    const colours = ['#B1C8A5', '#8B302B', '#E6E3D9', '#A3A49C'];
    return {
      draw(ctx, env) {
        if (!env.still || Math.floor(env.t * 4) % 2 === 0) sim.step(0.016);
        ctx.fillStyle = 'rgba(16,17,15,0.4)';
        ctx.fillRect(0, 0, env.w, env.h);
        const r = Math.max(1.2, env.h / 180);
        for (let k = 0; k < sim.kinds; k++) {
          ctx.fillStyle = colours[k];
          ctx.beginPath();
          for (let i = 0; i < sim.n; i++) {
            if (sim.k[i] !== k) continue;
            const x = sim.x[i] * env.w;
            const y = sim.y[i] * env.h;
            ctx.moveTo(x + r, y);
            ctx.arc(x, y, r, 0, Math.PI * 2);
          }
          ctx.fill();
        }
        centeredText(ctx, env, [`day ${day} · step ${sim.steps}`], { y: 0.94, size: 0.03, alpha: 0.4 });
      },
      caption: () => null,
    };
  },
};

/** Channel 07 — The Room. You, from the outside. */
const ch07: Channel = {
  number: '07',
  name: 'The Room',
  description: 'The room on television. The chair is empty; the television is on the floor, showing the room.',
  info: 'The Room. A live picture of the room. The chair is empty. Touch the chair.',
  bed: 'room',
  create(): Program {
    const img = loadImage(src('room_moved-960'));
    // Screen of the television in room_moved, as a fraction of the image.
    const sx = 0.255,
      sy = 0.62,
      sw = 0.13,
      sh = 0.14;
    let feedback: HTMLCanvasElement | null = null;
    return {
      draw(ctx, env) {
        ctx.fillStyle = '#10110f';
        ctx.fillRect(0, 0, env.w, env.h);
        if (img.complete && img.naturalWidth) ctx.drawImage(img, 0, 0, env.w, env.h);
        if (!feedback) feedback = document.createElement('canvas');
        feedback.width = Math.max(1, Math.floor(env.w / 3));
        feedback.height = Math.max(1, Math.floor(env.h / 3));
        feedback.getContext('2d')!.drawImage(ctx.canvas, 0, 0, feedback.width, feedback.height);
        ctx.globalAlpha = 0.85;
        ctx.drawImage(feedback, sx * env.w, sy * env.h, sw * env.w, sh * env.h);
        ctx.globalAlpha = 1;
        ctx.fillStyle = 'rgba(177,200,165,0.06)';
        ctx.fillRect(0, 0, env.w, env.h);
        const band = ((env.t * 0.08) % 1.2) - 0.1;
        ctx.fillStyle = 'rgba(230,227,217,0.05)';
        ctx.fillRect(0, band * env.h, env.w, env.h * 0.06);
      },
      caption: () => null,
      click: (x, y) => (x > 0.48 && x < 0.74 && y > 0.28 && y < 0.88 ? '/?from=07' : undefined),
    };
  },
};

/** Channel 99 — After Hours. */
const ch99: Channel = {
  number: '99',
  name: 'After Hours',
  description: 'The room, very late. A clock. You can stay if you want.',
  info: 'After Hours. On air from midnight to four in the morning, local time.',
  bed: 'night',
  hidden: true,
  available: (d, discovered) => isAfterHours(d) || discovered('after-hours'),
  create(): Program {
    const img = loadImage(src('room_night-960'));
    return {
      draw(ctx, env) {
        ctx.fillStyle = '#060706';
        ctx.fillRect(0, 0, env.w, env.h);
        if (img.complete && img.naturalWidth) {
          ctx.globalAlpha = 0.55;
          ctx.drawImage(img, 0, 0, env.w, env.h);
          ctx.globalAlpha = 1;
        }
        centeredText(ctx, env, [formatClock()], { y: 0.16, size: 0.07, alpha: 0.6 });
        centeredText(ctx, env, ['you can stay if you want.'], {
          y: 0.88,
          size: 0.045,
          alpha: 0.55,
          font: 'Georgia, serif',
        });
      },
      caption: () => `after hours. ${formatClock()}. you can stay if you want.`,
    };
  },
};

/** Which half of a split transmission this tab receives (set by the television scene). */
let splitPart: () => 'all' | 'even' | 'odd' = () => 'all';
export const setSplitPart = (fn: typeof splitPart) => (splitPart = fn);

export const SPLIT_MESSAGE = [
  'if you can read this',
  'in both rooms',
  'then they are',
  'the same room',
  '',
  'dial 2046',
];

/** Keeps every other word (by global word index) and leaves gaps for the rest. */
export function splitLines(lines: string[], part: 'all' | 'even' | 'odd'): string[] {
  if (part === 'all') return lines;
  let n = 0;
  return lines.map((l) =>
    l
      .split(' ')
      .map((w) => (w && (n++ % 2 === 0) === (part === 'even') ? w : w.replace(/./g, ' ')))
      .join(' '),
  );
}

/** A picture fed into the television from elsewhere in the world. */
export function feed(name: string, image: string, description: string, onClick?: () => string): Channel {
  return {
    number: '--',
    name,
    description,
    info: description,
    bed: 'room',
    hidden: true,
    create(): Program {
      const img = loadImage(src(image));
      const snow = makeStatic(4);
      return {
        draw(ctx, env) {
          ctx.fillStyle = '#10110f';
          ctx.fillRect(0, 0, env.w, env.h);
          if (img.complete && img.naturalWidth) {
            ctx.filter = 'grayscale(1) contrast(1.2) brightness(0.9)';
            ctx.drawImage(img, 0, 0, env.w, env.h);
            ctx.filter = 'none';
          }
          ctx.globalCompositeOperation = 'multiply';
          ctx.fillStyle = 'rgba(177,200,165,1)';
          ctx.fillRect(0, 0, env.w, env.h);
          ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = 0.18;
          snow(ctx, env, 1);
          ctx.globalAlpha = 1;
        },
        caption: () => description,
        click: onClick,
      };
    },
  };
}

/** Channel 55 and every empty frequency. */
export function emptyChannel(number: string): Channel {
  const signal = number === '55';
  return {
    number,
    name: signal ? 'Signal' : '',
    description: signal ? 'A steady hum and a single word.' : 'Nothing on this channel.',
    info: signal ? 'Signal. 55 Hz.' : `Nothing is broadcasting on ${number}.`,
    bed: signal ? 'hum' : 'static',
    hidden: true,
    create(): Program {
      const snow = makeStatic(4);
      return {
        draw(ctx, env: ChannelEnv) {
          snow(ctx, env, signal ? 0.25 : 0.6);
          if (!signal) return;
          const part = splitPart();
          if (part === 'all') centeredText(ctx, env, ['signal', '', 'touch to follow'], { size: 0.05, alpha: 0.7 });
          else centeredText(ctx, env, splitLines(SPLIT_MESSAGE, part), { size: 0.05, alpha: 0.75 });
        },
        caption: () => {
          if (!signal) return null;
          const part = splitPart();
          if (part === 'all') return 'the word signal, in the static';
          return `half of a message: ${splitLines(SPLIT_MESSAGE, part).join(' ').replace(/\s+/g, ' ').trim()}`;
        },
        click: () => (signal ? '/signal' : undefined),
      };
    },
  };
}

export function offAir(number: string): Channel {
  return {
    ...emptyChannel(number),
    info: 'After Hours begins at midnight.',
    create(): Program {
      const snow = makeStatic(4);
      return {
        draw(ctx, env) {
          snow(ctx, env, 0.4);
          centeredText(ctx, env, ['99', 'come back after midnight.'], { size: 0.05, alpha: 0.8 });
        },
        caption: () => 'channel 99. come back after midnight.',
      };
    },
  };
}

export const channels: Channel[] = [ch00, ch01, ch02, ch03, ch04, ch05, ch06, ch07, ch99];

export function wrap(text: string, width: number): string[] {
  const out: string[] = [];
  for (const para of text.split('\n')) {
    let line = '';
    for (const word of para.split(' ')) {
      if ((line + ' ' + word).trim().length > width) {
        out.push(line.trim());
        line = word;
      } else line += ' ' + word;
    }
    out.push(line.trim());
  }
  return out;
}

export function findChannel(number: string, d: Date, discovered: (id: string) => boolean): Channel {
  const c = channels.find((x) => x.number === number);
  if (!c) return emptyChannel(number);
  if (c.available && !c.available(d, discovered)) return offAir(number);
  return c;
}

/** The ordinary sequence when pressing up/down. Hidden channels join when available. */
export function dialSequence(d: Date, discovered: (id: string) => boolean): string[] {
  return channels.filter((c) => !c.hidden || (c.available?.(d, discovered) ?? false)).map((c) => c.number);
}
