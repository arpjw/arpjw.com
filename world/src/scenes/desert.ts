import type { SceneContext } from '../engine/types';
import { h } from '../ui/dom';
import { caption, exits, stage } from '../ui/stage';
import { run } from '../desert/terminal';
import './desert.css';

export function mount(ctx: SceneContext): void {
  ctx.sound.bed('desert', 'wind');
  ctx.onCleanup(() => ctx.sound.bed('desert', 'wind')());
  const st = stage(ctx, {
    image: 'desert',
    alt: 'A vast white salt flat under a clear sky at dusk. In the middle, a small wooden table holds a beige computer with its screen on. A cord trails away across the ground.',
    focus: 0.5,
  });
  st.frame.append(h('div', { class: 'heat', 'aria-hidden': 'true' }));
  const glow = h('div', { class: 'desert-glow', 'aria-hidden': 'true' });
  st.layer.append(glow);
  caption(ctx, 'the screen is on.');

  const out = h('div', { class: 'term-out', role: 'log', 'aria-live': 'polite', 'aria-label': 'computer output' });
  const input = h('input', {
    class: 'term-in',
    type: 'text',
    autocomplete: 'off',
    autocapitalize: 'off',
    spellcheck: 'false',
    maxlength: '80',
    'aria-label': 'type a command',
  }) as HTMLInputElement;
  const form = h('form', { class: 'term-line' }, h('span', { 'aria-hidden': 'true', text: '>' }), input);
  const close = h('button', { type: 'button', class: 'term-close linkish', text: 'step away' });
  const term = h(
    'div',
    { class: 'terminal', role: 'dialog', 'aria-label': 'the desert computer', hidden: true },
    out,
    form,
    close,
  );
  ctx.root.append(term);

  const history: string[] = [];
  let hIdx = 0;
  let nothings = 0;
  const print = (lines: string[], cls = '') => {
    for (const l of lines) out.append(h('div', { class: cls, text: l || '\u00a0' }));
    out.scrollTop = out.scrollHeight;
  };

  const open = () => {
    term.hidden = false;
    if (!out.childElementCount) print(['DESERT COMPUTER', 'type help.', ''], 'dim');
    input.focus();
    ctx.discover('terminal');
    history.length || ctx.sound.play('key');
  };
  const shut = () => {
    term.hidden = true;
    if (ctx.path === '/desert/terminal') history.length = 0;
    computer.focus();
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const cmd = input.value;
    input.value = '';
    print([`> ${cmd}`], 'echo');
    if (cmd.trim()) history.push(cmd);
    hIdx = history.length;
    const res = run(cmd, { state: ctx.store.get(), nothings });
    if (cmd.trim().toLowerCase() === 'nothing') nothings++;
    if (res.discovery) ctx.discover(res.discovery);
    if (res.clear) out.replaceChildren();
    print(res.lines);
    if (res.exit) ctx.setTimer(shut, 600);
    if (res.go) ctx.setTimer(() => ctx.go(res.go!), 1400);
  });
  input.addEventListener('keydown', (e) => {
    ctx.sound.play('key');
    if (e.key === 'ArrowUp' && history.length) {
      hIdx = Math.max(0, hIdx - 1);
      input.value = history[hIdx];
      e.preventDefault();
    } else if (e.key === 'ArrowDown') {
      hIdx = Math.min(history.length, hIdx + 1);
      input.value = history[hIdx] ?? '';
    } else if (e.key === 'Escape') shut();
  });
  close.addEventListener('click', shut);

  const computer = st.addHotspot({
    id: 'computer',
    label: 'the computer: use it',
    box: [45, 47, 9.5, 14],
    hint: 'use it',
    onActivate: open,
  });
  st.addHotspot({
    id: 'cord',
    label: 'follow the cord',
    box: [58, 64, 17, 16],
    to: '/',
    hint: 'follow the cord',
    hidden: true,
  });
  exits(ctx, [
    { label: 'use the computer', onClick: open },
    { label: 'follow the cord', to: '/' },
  ]);
  if (ctx.path === '/desert/terminal') open();
}
