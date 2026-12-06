import type { SceneContext } from '../engine/types';
import { h } from '../ui/dom';
import { caption, exits, src, stage } from '../ui/stage';
import { calls, transcriptFor, wrongNumber } from '../content/transmissions';
import { now } from '../engine/time';
import { hash } from '../engine/time';
import { leaveBooth, tapeAt } from '../world/errands';
import { printReverse } from '../ui/print';
import './telephone.css';

export function mount(ctx: SceneContext): void {
  const { sound, store } = ctx;
  ctx.sound.bed('sea', 'sea');
  ctx.onCleanup(() => ctx.sound.bed('sea', 'sea')());
  const st = stage(ctx, {
    image: 'telephone',
    alt: 'A red telephone booth standing alone in calm, shallow water that stretches to the horizon under a pale overcast sky. Its reflection wavers below it.',
    focus: 0.65,
  });
  // Moving water under the photograph's reflection.
  st.frame.append(h('div', { class: 'water', 'aria-hidden': 'true' }));
  const line = caption(ctx, 'the receiver is waiting.');

  let offHook = false;
  let stopTone = () => {};
  let number = '';
  let dialTimer = 0;
  const display = h('p', { class: 'phone-number', 'aria-live': 'polite' });
  const transcript = h('div', { class: 'phone-transcript', 'aria-live': 'polite' });
  const pad = h('div', { class: 'keypad', role: 'group', 'aria-label': 'telephone keypad' });
  const hang = h('button', { type: 'button', class: 'linkish', text: 'hang up' });
  const dial = h('button', { type: 'button', class: 'linkish', text: 'call' });
  dial.addEventListener('click', () => connect());
  const panel = h(
    'div',
    { class: 'phone', hidden: true },
    display,
    pad,
    transcript,
    h('p', { class: 'phone-actions' }, dial, hang),
  );
  ctx.root.append(panel);

  for (const k of ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#']) {
    pad.append(
      h('button', {
        type: 'button',
        text: k,
        'aria-label': k === '*' ? 'star' : k === '#' ? 'pound' : k,
        onclick: () => press(k),
      }),
    );
  }

  function lift() {
    if (offHook) return;
    offHook = true;
    panel.hidden = false;
    line.textContent = 'a dial tone, faint, from very far away.';
    stopTone = sound.tone('dial');
    number = '';
    display.textContent = '';
    transcript.replaceChildren();
    (pad.querySelector('button') as HTMLButtonElement).focus();
  }

  function hangUp() {
    clearTimeout(dialTimer);
    number = '';
    offHook = false;
    stopTone();
    panel.hidden = true;
    line.textContent = 'the receiver is waiting.';
    booth.focus();
  }

  function press(k: string) {
    if (!offHook) lift();
    stopTone();
    sound.play('dtmf', { digit: k });
    if (k === '#') return connect();
    number = (number + k).slice(0, 12);
    display.textContent = number;
    clearTimeout(dialTimer);
    dialTimer = window.setTimeout(connect, 2200);
  }

  let lastDialled = '';
  function connect() {
    clearTimeout(dialTimer);
    if (!number) return;
    const dialled = number.replace(/\D/g, '');
    number = '';
    store.update((s) => (s.calls += 1));
    const call = calls.find((c) => c.match.test(dialled));
    const repeat = dialled === lastDialled;
    lastDialled = dialled;
    const env = {
      now: now(),
      others: ctx.tabs.others().length,
      stairs: Math.abs(store.get().staircase.up - store.get().staircase.down),
      unseenMinutes: Number(store.flag('clock:unseen', 0)) / 60000,
      repeat,
    };
    const lines = call ? transcriptFor(call, env) : wrongNumber[hash(dialled) % wrongNumber.length];
    if (call?.discovery) ctx.discover(call.discovery);
    if (call?.effect === 'ring-room' && env.others > 0) {
      ctx.tabs.send('phone:ring', { from: ctx.tabs.id, at: Date.now() });
    }
    stopTone = sound.tone('ring');
    transcript.replaceChildren();
    const delay = ctx.reducedMotion() ? 300 : 2400;
    ctx.setTimer(() => {
      stopTone();
      lines.forEach((l, i) =>
        ctx.setTimer(() => transcript.append(h('p', { text: l })), (ctx.reducedMotion() ? 0 : 1300) * i),
      );
      const after = (ctx.reducedMotion() ? 0 : 1300) * lines.length + 600;
      if (call?.leadsTo) {
        ctx.setTimer(() => transcript.append(h('p', {}, h('a', { href: call.leadsTo!, text: 'go' }))), after);
      }
      if (store.get().calls === 3) ctx.setTimer(() => ctx.whisper('somewhere, a window is open.'), after + 800);
    }, delay);
  }

  hang.addEventListener('click', hangUp);
  const onKey = (e: KeyboardEvent) => {
    if (!offHook || e.metaKey || e.ctrlKey || e.altKey) return;
    if (/^[0-9*#]$/.test(e.key)) press(e.key);
    else if (e.key === 'Enter') connect();
    else if (e.key === 'Escape') hangUp();
    else return;
    // The focused keypad button would otherwise press itself as well.
    e.preventDefault();
  };
  document.addEventListener('keydown', onKey);
  ctx.onCleanup(() => {
    document.removeEventListener('keydown', onKey);
    stopTone();
  });

  const booth = st.addHotspot({
    id: 'booth',
    label: 'the telephone booth: pick up the receiver',
    box: [61, 40, 9, 24],
    hint: 'pick up',
    onActivate: lift,
  });
  st.addHotspot({ id: 'horizon', label: 'the horizon', box: [75, 50, 25, 10], to: '/window', hidden: true });
  // Answering a call placed from another tab of this site.
  if (ctx.query.has('answer')) {
    history.replaceState(null, '', '/telephone');
    const at = Number(ctx.query.get('answer')) || 0;
    const fresh = Date.now() - at < 90_000 && store.flag('ring:answered', 0) !== at;
    if (fresh) {
      store.setFlag('ring:answered', at);
      lift();
      const lines = [
        'hello?',
        '…',
        'oh. it’s you.',
        'you called from the other room.',
        'there is nothing to say. it was good to hear it ring.',
      ];
      lines.forEach((l, i) =>
        ctx.setTimer(() => transcript.append(h('p', { text: l })), (ctx.reducedMotion() ? 0 : 1200) * i + 400),
      );
      ctx.discover('called-yourself');
    } else {
      ctx.setTimer(() => ctx.whisper('it has stopped ringing.'), 400);
    }
  }
  // The cassette. Side B records the booth while nobody is in it.
  const walkAway = () => leaveBooth(store);
  window.addEventListener('pagehide', walkAway);
  ctx.onCleanup(() => {
    window.removeEventListener('pagehide', walkAway);
    walkAway();
  });
  const tapeBtn = h('button', { type: 'button', class: 'linkish' });
  const tapeLine = () => {
    const at = tapeAt(store);
    tapeBtn.hidden = at === 'desk';
    tapeBtn.textContent = at === 'carried' ? 'leave the cassette' : 'take the cassette';
  };
  tapeBtn.addEventListener('click', () => {
    if (tapeAt(store) === 'carried') {
      store.setFlag('tape:at', 'booth');
      store.setFlag('tape:recorded', false);
      line.textContent = 'you leave the cassette on the little shelf under the receiver.';
    } else {
      store.setFlag('tape:at', 'carried');
      line.textContent = store.flag('tape:recorded', false)
        ? 'the cassette is where you left it. it has been rewound.'
        : 'you take the cassette back.';
    }
    sound.play('click');
    tapeLine();
  });
  if (tapeAt(store) === 'booth') line.textContent = 'there is a cassette on the shelf under the receiver.';
  // After the tape has been heard, the knocks are here too, from below.
  if (store.flag('tape:heard', false)) {
    ctx.setTimer(
      () => {
        const stop = sound.recording('under-water');
        ctx.onCleanup(stop);
        line.textContent = 'three knocks. from underneath the water.';
        ctx.announce('three knocks, from underneath the water.');
        ctx.discover('knocks-under-water');
      },
      ctx.reducedMotion() ? 1500 : 4000,
    );
  }
  printReverse(
    ctx,
    'telephone',
    h('img', {
      src: src('water_underside'),
      alt: 'The underside of the water, seen from below: the base of the telephone booth, held down by four bolts.',
    }),
    h('p', { text: 'the underside of the water. four bolts hold the booth down.' }),
  );
  const nav = exits(ctx, [
    { label: 'pick up', onClick: lift },
    { label: 'swim back', to: '/' },
  ]);
  nav.insertBefore(tapeBtn, nav.lastChild);
  tapeLine();
}
