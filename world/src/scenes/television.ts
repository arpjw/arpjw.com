import type { SceneContext } from '../engine/types';
import { h } from '../ui/dom';
import { dialSequence, feed, findChannel, setSplitPart } from '../television/channels';
import { updateSession } from '../engine/session';
import type { Channel } from '../television/channel';
import { runProgram } from '../television/screen';
import { now } from '../engine/time';
import './television.css';

export function mount(ctx: SceneContext): void {
  const { store, sound } = ctx;
  const discovered = (id: string) => store.has(id);
  const requested = ctx.path === '/00' ? '00' : ctx.params.channel;
  let number = requested && /^\d{2}$/.test(requested) ? requested : store.get().lastChannel;
  const { tabs } = ctx;
  // Loop stage 2: the screen holds a photograph of the room you came from.
  const photograph = ctx.variant('tv.photograph')
    ? feed('A Photograph', 'room-960', 'a photograph of the room, held up to the screen from the inside', () => {
        updateSession((s) => (s.loop = 3));
        return '/corridor?from=photograph';
      })
    : null;
  // Channel 55 is split between two televisions in two tabs.
  setSplitPart(() => {
    const others = tabs.others().filter((p) => p.place === 'tv' && p.facts.channel === '55');
    if (number !== '55' || others.length === 0) return 'all';
    return tabs.isEldestIn('tv') ? 'even' : 'odd';
  });
  ctx.onCleanup(() => setSplitPart(() => 'all'));
  let channel: Channel = photograph ?? findChannel(number, now(), discovered);
  let power = true;
  let analyser: AnalyserNode | null = null;
  let stopBed = () => {};

  const canvasEl = h('canvas', { class: 'tv-screen', 'aria-hidden': 'true' });
  const osd = h('div', { class: 'tv-osd', 'aria-hidden': 'true' });
  const tuning = h('div', { class: 'tv-tuning', 'aria-hidden': 'true' });
  const reflection = h('div', { class: 'tv-reflection', 'aria-hidden': 'true' });
  const glass = h('div', { class: 'tv-glass', 'aria-hidden': 'true' });
  const screenBtn = h('button', { class: 'tv-touch', type: 'button' });
  const set = h(
    'div',
    { class: 'tv-set' },
    h('div', { class: 'tv-tube' }, canvasEl, tuning, reflection, glass, osd, screenBtn),
  );
  const live = h('p', { class: 'sr-only', 'aria-live': 'polite' });
  const info = h('p', { class: 'tv-info', hidden: true });

  const btn = (label: string, text: string, fn: () => void, extra: Record<string, string> = {}) =>
    h('button', { type: 'button', 'aria-label': label, text, onclick: fn, ...extra });
  const dial = h('input', {
    class: 'tv-dial',
    type: 'text',
    inputmode: 'numeric',
    maxlength: '2',
    pattern: '[0-9]*',
    'aria-label': 'channel number',
    placeholder: '00',
    autocomplete: 'off',
  }) as HTMLInputElement;
  const powerBtn = btn('power', 'power', () => setPower(!power), { 'aria-pressed': 'true' });
  const controls = h(
    'div',
    { class: 'tv-controls', role: 'group', 'aria-label': 'television controls' },
    powerBtn,
    btn('previous channel', 'ch −', () => stepChannel(-1)),
    btn('next channel', 'ch +', () => stepChannel(1)),
    h('label', { class: 'tv-dial-wrap' }, h('span', { 'aria-hidden': 'true', text: 'ch' }), dial),
    btn('programme information', 'info', () => {
      info.hidden = !info.hidden;
    }),
    btn('fullscreen', 'full', () => {
      if (document.fullscreenElement) void document.exitFullscreen();
      else void set.requestFullscreen?.().catch(() => undefined);
    }),
    h('a', { href: '/', text: 'step back' }),
  );
  ctx.root.append(h('div', { class: 'tv-scene' }, set, controls, info, live));

  const prog = runProgram(ctx, canvasEl, () => channel, { analyser: () => analyser });

  function describe() {
    screenBtn.setAttribute(
      'aria-label',
      `channel ${channel.number}${channel.name ? `, ${channel.name}` : ''}: ${channel.description}`,
    );
    info.textContent = `${channel.number}${channel.name ? ` — ${channel.name}` : ''}. ${channel.info}`;
  }

  function showOsd() {
    osd.textContent = `${channel.number}${channel.name ? '  ' + channel.name.toUpperCase() : ''}`;
    osd.classList.remove('on');
    void osd.offsetWidth;
    osd.classList.add('on');
  }

  function bed() {
    stopBed();
    stopBed = power && channel.bed ? sound.bed('tv', channel.bed) : () => {};
    if (channel.number === '01' && sound.on && !analyser) analyser = sound.analyser();
  }

  function tune(next: string, announce = true) {
    number = next;
    channel = photograph && !announce ? photograph : findChannel(number, now(), discovered);
    tabs.setFact('channel', number);
    if (!power) setPower(true);
    tuning.classList.remove('on');
    void tuning.offsetWidth;
    if (!ctx.reducedMotion()) tuning.classList.add('on');
    sound.play('tune', { freq: 900 + Number(number) * 20 });
    prog.restart();
    bed();
    describe();
    showOsd();
    const isReal =
      ['00', '01', '02', '03', '04', '05', '06', '07'].includes(number) ||
      (number === '99' && channel.name === 'After Hours');
    if (isReal) store.update((s) => (s.lastChannel = number));
    if (number === '99' && channel.name === 'After Hours') ctx.discover('after-hours');
    if (number === '55') ctx.discover('ch55');
    if (number === '55' && tabs.in('tv').some((p) => p.facts.channel === '55')) ctx.discover('split-55');
    if (channel === photograph) return describe();
    history.replaceState(null, '', `/tv/${number}`);
    document.title = `channel ${number} · arpjw`;
    if (announce) live.textContent = `channel ${number}. ${channel.name}. ${channel.description}`;
  }

  function stepChannel(dir: number) {
    const seq = dialSequence(now(), discovered);
    const i = seq.indexOf(number);
    const next = i === -1 ? seq[0] : seq[(i + dir + seq.length) % seq.length];
    tune(next);
  }

  function setPower(on: boolean) {
    power = on;
    powerBtn.setAttribute('aria-pressed', String(on));
    set.classList.toggle('off', !on);
    prog.paused(!on);
    sound.play('power');
    tabs.setFact('tvOff', !on);
    tabs.send('tv:power', { on });
    bed();
    if (!on) {
      const first = ctx.discover('tv-off');
      live.textContent = first ? 'the screen goes dark. your reflection is in the glass.' : 'off.';
      ctx.whisper(first ? 'the television is working as intended.' : 'off. the room is quieter.');
    } else {
      live.textContent = `on. channel ${channel.number}.`;
      showOsd();
    }
  }

  let dialTimer = 0;
  dial.addEventListener('input', () => {
    dial.value = dial.value.replace(/\D/g, '').slice(0, 2);
    clearTimeout(dialTimer);
    const commit = () => {
      if (dial.value) tune(dial.value.padStart(2, '0'));
      dial.value = '';
    };
    if (dial.value.length === 2) commit();
    else dialTimer = window.setTimeout(commit, 1400);
  });

  screenBtn.addEventListener('click', (e) => {
    if (!power) return setPower(true);
    const r = canvasEl.getBoundingClientRect();
    const me = e as MouseEvent;
    const x = me.clientX ? (me.clientX - r.left) / r.width : 0.6;
    const y = me.clientY ? (me.clientY - r.top) / r.height : 0.5;
    const to = prog.program().click?.(x, y);
    if (to) {
      ctx.discover(`through-${channel.number}`);
      ctx.go(to);
    } else showOsd();
  });

  const onKey = (e: KeyboardEvent) => {
    const tag = (e.target as HTMLElement).tagName;
    if (tag === 'INPUT' || tag === 'SELECT' || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      e.preventDefault();
      stepChannel(1);
    } else if (e.key === 'ArrowDown' || e.key === 'PageDown') {
      e.preventDefault();
      stepChannel(-1);
    } else if (/^\d$/.test(e.key)) {
      dial.focus();
      dial.value = e.key;
      dial.dispatchEvent(new Event('input'));
      e.preventDefault();
    } else if (e.key === 'i') info.hidden = !info.hidden;
    else if (e.key === 'p') setPower(!power);
    else if (e.key === 'Escape' && !document.fullscreenElement) ctx.go('/');
  };
  document.addEventListener('keydown', onKey);
  ctx.onCleanup(() => document.removeEventListener('keydown', onKey));

  // Read the screen aloud when something changes on it.
  let lastCaption: string | null = null;
  ctx.setTimer(
    () => {
      const c = power ? (prog.program().caption?.() ?? null) : null;
      if (c && c !== lastCaption) live.textContent = c;
      lastCaption = c;
    },
    1500,
    true,
  );

  const unsub = store.subscribe(() => bed());
  ctx.onCleanup(() => {
    unsub();
    stopBed();
  });
  tune(number, false);
  if (requested === '99' && channel.name !== 'After Hours') ctx.whisper('nothing on 99 yet.');
}
