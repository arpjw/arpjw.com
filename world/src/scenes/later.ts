import type { SceneContext } from '../engine/types';
import { h } from '../ui/dom';
import { hash, now, rng } from '../engine/time';
import { APPOINTMENT, COMMITMENT } from '../content/appointment';
import { unfinished, type Unfinished } from '../content/unfinished';
import { calls } from '../content/transmissions';
import './later.css';

/** The Appointment and the Department of Unfinished Things. */
export function mount(ctx: SceneContext): void {
  if (ctx.root.dataset.place === 'appointment') appointment(ctx);
  else department(ctx);
}

export function daysUntil(target: Date, from: Date): number {
  const a = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
  const b = Date.UTC(target.getFullYear(), target.getMonth(), target.getDate());
  return Math.round((b - a) / 86_400_000);
}

function appointment(ctx: SceneContext) {
  ctx.discover('appointment');
  const days = daysUntil(APPOINTMENT, now());
  const when =
    days > 1 ? `in ${days.toLocaleString('en')} days, by your clock.` : days === 1 ? 'tomorrow.' : days === 0 ? 'today.' : `${(-days).toLocaleString('en')} days ago.`;
  const page = h(
    'div',
    { class: 'appointment' },
    h('h1', { text: 'December 5, 2046.' }),
    h('p', { class: 'meet', text: 'I’ll meet you here.' }),
    h('p', { class: 'muted', text: when }),
    h('p', { class: 'cancel', text: 'the appointment has not been cancelled.' }),
  );
  if (COMMITMENT) {
    const out = h('p', { class: 'mono', 'aria-live': 'polite' });
    const field = h('textarea', { rows: '4', 'aria-label': 'text to check against the seal' });
    const check = h('button', {
      type: 'button',
      class: 'linkish',
      text: 'check',
      onclick: (async () => {
        const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(field.value));
        const hex = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
        out.textContent = hex === COMMITMENT ? 'it matches. it was written before, and has not changed.' : 'it does not match.';
      }) as EventListener,
    });
    page.append(
      h('p', { class: 'mono seal', text: `sealed: sha-256 ${COMMITMENT}` }),
      h('p', { class: 'muted small-note', text: 'This is a fingerprint of something written in advance. The thing itself is not here, and is not hidden here.' }),
      ...(days <= 0 ? [field, check, out] : []),
    );
  }
  const ics = h('a', { href: '/appointment.ics', download: 'appointment.ics', 'data-external': '', text: 'put it in your calendar' });
  ics.addEventListener('click', () => ctx.discover('appointment-invite'));
  page.append(h('p', { class: 'links' }, h('a', { href: '/', text: 'until then' }), ics));
  ctx.root.append(page);
}

const PHASES = ['new', 'waxing crescent', 'first quarter', 'waxing gibbous', 'full', 'waning gibbous', 'last quarter', 'waning crescent'];
export function moonPhase(d: Date): number {
  const synodic = 29.530588853;
  const ref = Date.UTC(2000, 0, 6, 18, 14);
  return ((((d.getTime() - ref) / 86_400_000) % synodic) + synodic) % synodic / synodic;
}
export const phaseName = (p: number) => PHASES[Math.round(p * 8) % 8];

export function addressFor(d: Date): string {
  const n = (d.getFullYear() * 37 + (d.getMonth() + 1) * 52 + d.getDate() * 18) % 2100;
  return String(n);
}

const WEATHER = ['overcast', 'clear', 'light rain', 'fog, lifting by noon', 'bright intervals', 'drizzle', 'still and grey', 'wind from the west'];
export function forecastFor(d: Date): string {
  const past = new Date(d.getFullYear() - 100, d.getMonth(), d.getDate());
  const r = rng(hash(past.toDateString()));
  const w = WEATHER[Math.floor(r() * WEATHER.length)];
  const t = Math.round(r() * 22 - 2);
  return `${past.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}: ${w}, ${t}°C. confidence: total.`;
}

function isPrime(n: number): boolean {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
}

function department(ctx: SceneContext) {
  ctx.discover('unfinished');
  const { store } = ctx;
  const page = h(
    'div',
    { class: 'unfinished' },
    h('p', { class: 'dept', text: 'Institute for the Study of Somewhere Else (fictional)' }),
    h('h1', { text: 'Department of Unfinished Things' }),
    h('p', { class: 'muted', text: 'Projects that are under way, will remain under way, and are documented here so that they can be continued by anyone, including nobody.' }),
  );
  for (const u of unfinished) page.append(entry(ctx, u));
  page.append(h('p', { class: 'links' }, h('a', { href: '/institute', text: 'the institute' }), h('a', { href: '/', text: 'the room' })));
  ctx.root.append(page);

  function entry(ctx: SceneContext, u: Unfinished): HTMLElement {
    const live = h('p', { class: 'mono', 'aria-live': 'off' });
    const el = h(
      'section',
      { class: 'u-entry', id: u.id },
      h('h2', { text: u.title }),
      h('p', { class: 'status', text: `status: ${u.status}` }),
      ...u.text.map((t) => h('p', { text: t })),
      live,
    );
    const d = now();
    switch (u.demo) {
      case 'tomorrow': {
        const checks = Number(store.flag('tomorrow:checks', 0)) + 1;
        store.setFlag('tomorrow:checks', checks);
        const t = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
        live.textContent = `tomorrow: ${t.toDateString().toLowerCase()}. checked ${checks} time${checks === 1 ? '' : 's'}. not yet.`;
        break;
      }
      case 'moon': {
        const p = (moonPhase(d) + 0.5) % 1;
        live.textContent = `the second moon is ${phaseName(p)}, ${Math.round((1 - Math.cos(p * 2 * Math.PI)) * 50)}% lit. not visible.`;
        break;
      }
      case 'silence': {
        let last = Date.now();
        const touch = () => (last = Date.now());
        for (const ev of ['pointerdown', 'keydown', 'wheel', 'touchstart']) window.addEventListener(ev, touch, { passive: true });
        ctx.onCleanup(() => {
          for (const ev of ['pointerdown', 'keydown', 'wheel', 'touchstart']) window.removeEventListener(ev, touch);
        });
        const read = () => {
          const s = Math.floor((Date.now() - last) / 1000);
          live.textContent = `silence: ${s} s. weight: ${(s * 0.003).toFixed(3)} g (provisional).`;
        };
        read();
        ctx.setTimer(read, 1000, true);
        break;
      }
      case 'unwatched': {
        let n = Number(store.flag('unwatched:n', 1));
        let found = Number(store.flag('unwatched:found', 0));
        let largest = Number(store.flag('unwatched:largest', 0));
        const show = () =>
          (live.textContent = found
            ? `while nobody was looking it checked every number up to ${n.toLocaleString('en')}, and found ${found.toLocaleString('en')} primes. the largest was ${largest.toLocaleString('en')}.`
            : 'it has not been left alone yet.');
        show();
        // Background tabs still run timers (about once a second), so it really does work while hidden.
        const tick = () => {
          if (!document.hidden) return;
          const end = n + 4000;
          for (; n < end; n++) if (isPrime(n)) (found++, (largest = n));
          store.setFlag('unwatched:n', n);
          store.setFlag('unwatched:found', found);
          store.setFlag('unwatched:largest', largest);
        };
        ctx.setTimer(tick, 1000, true);
        const vis = () => !document.hidden && show();
        document.addEventListener('visibilitychange', vis);
        ctx.onCleanup(() => document.removeEventListener('visibilitychange', vis));
        break;
      }
      case 'address': {
        const n = addressFor(d);
        const connects = calls.some((c) => c.match.test(n));
        live.replaceChildren(
          `today the equation gives ${n}. `,
          connects ? h('a', { href: '/telephone', text: 'it connects.' }) : 'it does not connect today.',
        );
        break;
      }
      case 'forecast':
        live.textContent = forecastFor(d);
        break;
      case 'distance': {
        const s = store.get();
        const days = Math.max(0, Math.floor((Date.now() - s.firstVisit) / 86_400_000));
        live.textContent = `${Math.max(0, s.visits - 1)} visit${s.visits === 2 ? '' : 's'} apart, or ${days} day${days === 1 ? '' : 's'}. the institute prefers visits.`;
        break;
      }
    }
    if (u.id === 'u-09') live.textContent = `your line: ${ctx.session().path.join(', ') || '(blank so far)'}.`;
    return el;
  }
}
