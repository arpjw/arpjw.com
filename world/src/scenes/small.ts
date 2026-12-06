import type { SceneContext } from '../engine/types';
import { h } from '../ui/dom';
import { formatClock, now } from '../engine/time';
import { signText, siteFor } from '../world/perplex';
import { founding } from '../content/archive';
import './small.css';

/** The small places: hidden rooms, the outside, credits, and nowhere. */
export function mount(ctx: SceneContext): void {
  const id = ctx.root.dataset.place;
  const page = (cls: string, ...children: (Node | string | null)[]) => {
    const el = h('div', { class: `small ${cls}` }, ...children);
    ctx.root.append(el);
    return el;
  };
  const p = (text: string, cls = '') => h('p', { class: cls, text });
  const a = (href: string, text: string, attrs: Record<string, string> = {}) => h('a', { href, text, ...attrs });

  switch (id) {
    case 'outside':
      ctx.discover('left');
      ctx.sound.bed('outside', 'wind');
      ctx.onCleanup(() => ctx.sound.bed('outside', 'wind')());
      page(
        'outside',
        p('you left.'),
        p('it is approximately the same out here.', 'muted'),
        h(
          'p',
          { class: 'links' },
          a('/', 'come back'),
          a('https://kagi.com/smallweb/', 'go somewhere else', { rel: 'noopener noreferrer', 'data-external': '' }),
        ),
      );
      break;
    case 'nothing': {
      ctx.discover('nothing-page');
      const dot = h('a', { href: '/', class: 'the-thing', 'aria-label': 'a small thing' });
      page('nothing', dot);
      break;
    }
    case 'signal': {
      ctx.discover('signal');
      ctx.discover('after-hours');
      ctx.sound.bed('signal', 'hum');
      ctx.onCleanup(() => ctx.sound.bed('signal', 'hum')());
      const cv = h('canvas', { class: 'signal-wave', 'aria-hidden': 'true' });
      page(
        'signal',
        cv,
        p('55 Hz'),
        p('this is the hum under everything here. it was always on.', 'muted'),
        h('p', { class: 'links' }, a('/after', 'stay'), a('/', 'return')),
      );
      const g = cv.getContext('2d')!;
      ctx.loop((t) => {
        cv.width = cv.clientWidth;
        cv.height = cv.clientHeight;
        g.strokeStyle = 'rgba(177,200,165,0.8)';
        g.beginPath();
        for (let x = 0; x < cv.width; x++) {
          const y = cv.height / 2 + Math.sin(x * 0.03 + (ctx.reducedMotion() ? 0 : t * 3)) * cv.height * 0.3;
          if (x === 0) g.moveTo(x, y);
          else g.lineTo(x, y);
        }
        g.stroke();
      });
      break;
    }
    case 'after': {
      ctx.discover('after-hours');
      ctx.sound.bed('after', 'night');
      ctx.onCleanup(() => ctx.sound.bed('after', 'night')());
      const clock = p(formatClock(), 'clock');
      ctx.setTimer(() => (clock.textContent = formatClock()), 10_000, true);
      page(
        'after',
        h('img', {
          src: '/assets/scenes/room_night-960.webp',
          alt: 'The room at night, the television glowing on the chair.',
        }),
        clock,
        p('you can stay if you want.'),
        h('p', { class: 'links' }, a('/tv/99', 'channel 99'), a('/', 'morning')),
      );
      break;
    }
    case 'before':
      ctx.discover('before');
      page(
        'before',
        h(
          'div',
          { class: 'v01' },
          h('p', { class: 'muted', text: 'v0.1 — kept as it was left on 5 december 2026' }),
          h('h2', { text: 'arpjw' }),
          ...founding.map((l) => p(l)),
          h('p', {}, a('/', 'after')),
        ),
      );
      break;
    case 'credits':
      page(
        'credits',
        h('h2', { text: 'credits' }),
        p('Words, code, sound and arrangement: arpjw, 2026.'),
        p(
          'The photographs of rooms and places are synthetic images generated for this site with an image model, then edited. They depict no real people or locations.',
        ),
        p('All sound is synthesised in your browser with the Web Audio API. There are no recordings.'),
        p(
          'The mathematics belongs to everybody: Clifford Pickover, Peter de Jong, Edward Lorenz, John Conway, Benoît Mandelbrot, and the many people behind particle life.',
        ),
        h('h2', { text: 'what is kept' }),
        p(
          'This place remembers where you have been and what you have found, in your own browser’s local storage. Nothing is sent anywhere. There are no cookies, analytics, or trackers. “forget” in the room erases it.',
        ),
        h(
          'p',
          {},
          a('https://github.com/arpjw/arpjw.com', 'source', { rel: 'noopener noreferrer', 'data-external': '' }),
          ' · ',
          a('/', 'return'),
        ),
      );
      break;
    default: {
      ctx.discover('nowhere');
      const missing = ctx.params.missing ?? location.pathname;
      const site = siteFor(ctx.store, missing, now().getTime());
      const sign = h('p', { class: `sign mono${missing.length > 24 ? ' long' : ''}`, text: signText(missing) });
      if (site.phase === 'unbuilt')
        page(
          'nowhere unbuilt',
          h(
            'figure',
            { class: 'site' },
            h('img', {
              src: '/assets/scenes/unbuilt-960.webp',
              alt: `An unfinished room: bare plaster, a scaffold, a dust sheet, a stepladder. A plywood sign hangs from the scaffold. It says ${missing}.`,
            }),
            sign,
          ),
          p('this place does not exist yet.'),
          p('it is under construction. please come back later.', 'muted'),
          h('p', { class: 'links' }, a('/', 'go through the door')),
        );
      else {
        ctx.discover('built');
        const done = new Date(site.since + 3_600_000).toLocaleDateString('en-GB', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        });
        page(
          'nowhere built',
          h(
            'figure',
            { class: 'site' },
            h('img', {
              src: '/assets/scenes/room_empty-960.webp',
              alt: `A finished room, empty, freshly painted. A small brass plaque by the door says ${missing}.`,
            }),
            h('p', { class: 'plaque mono', text: signText(missing) }),
          ),
          p('this place exists now.'),
          p(`finished ${done}. nobody has moved in.`, 'muted'),
          h('p', { class: 'links' }, a('/', 'go through the door')),
        );
      }
      document.title = 'nowhere · arpjw';
    }
  }
}
