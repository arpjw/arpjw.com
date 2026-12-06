import type { SceneContext } from '../engine/types';
import { h } from '../ui/dom';
import { fragments, type Fragment } from '../content/fragments';
import { hash, rng } from '../engine/time';
import './fragments.css';

/**
 * The inside of a head: a field you can drag around and zoom. Fragments
 * that share a motif are joined by faint threads. An index view lists them
 * all for keyboard and screen-reader visitors.
 */
export function layout(list: Fragment[], seed = 5): Map<string, { x: number; y: number }> {
  const r = rng(seed);
  const out = new Map<string, { x: number; y: number }>();
  const golden = Math.PI * (3 - Math.sqrt(5));
  list.forEach((f, i) => {
    const rad = 260 + Math.sqrt(i) * 260 + r() * 120;
    const a = i * golden + (hash(f.id) % 100) / 100;
    out.set(f.id, { x: Math.cos(a) * rad, y: Math.sin(a) * rad * 0.7 });
  });
  return out;
}

export function mount(ctx: SceneContext): void {
  const { store } = ctx;
  ctx.sound.bed('head', 'frequency');
  ctx.onCleanup(() => ctx.sound.bed('head', 'frequency')());
  const pos = layout(fragments);
  const threads = h('canvas', { class: 'threads', 'aria-hidden': 'true' });
  const plane = h('div', { class: 'plane' });
  const field = h(
    'div',
    {
      class: 'field',
      tabindex: '0',
      'aria-label': 'the field of fragments. drag or use the arrow keys to move, plus and minus to zoom.',
    },
    threads,
    plane,
  );
  const list = h('ol', { class: 'frag-index', hidden: true });
  const reading = h('div', { class: 'reading', 'aria-live': 'polite' });
  ctx.root.append(field, list, reading);

  let cx = 0,
    cy = 0,
    zoom = window.innerWidth < 700 ? 0.55 : 0.8;
  const els = new Map<string, HTMLElement>();

  for (const f of fragments) {
    const p = pos.get(f.id)!;
    const read = store.get().fragmentsRead.includes(f.id);
    const notYou = store.flag('other:fragment', '') === f.id;
    const el = h(
      'button',
      {
        type: 'button',
        class: `frag ${f.kind} ${read ? 'read' : ''} ${notYou ? 'not-you' : ''}`,
        ...(notYou ? { title: 'read. not by you.' } : {}),
        style: `left:${p.x}px;top:${p.y}px`,
        'data-id': f.id,
      },
      h('span', { class: 'text', text: f.text }),
      f.aside ? h('span', { class: 'aside', text: f.aside }) : null,
    );
    el.addEventListener('click', () => select(f));
    el.addEventListener('focus', () => {
      cx = -p.x;
      cy = -p.y;
      apply();
    });
    plane.append(el);
    els.set(f.id, el);
    list.append(
      h(
        'li',
        {},
        h('button', { type: 'button', class: 'linkish', text: f.text.split('\n')[0], onclick: () => select(f) }),
      ),
    );
  }

  function select(f: Fragment) {
    store.update((s) => {
      if (!s.fragmentsRead.includes(f.id)) s.fragmentsRead.push(f.id);
    });
    els.get(f.id)?.classList.add('read', 'lit');
    setTimeout(() => els.get(f.id)?.classList.remove('lit'), 1600);
    ctx.sound.play('paper');
    const related = fragments.filter((o) => o.id !== f.id && o.motifs.some((m) => f.motifs.includes(m)));
    const next = related[Math.floor(Math.random() * related.length)];
    reading.replaceChildren(
      h('p', { class: 'r-text', text: f.text }),
      f.aside ? h('p', { class: 'r-aside', text: f.aside }) : '',
      h(
        'p',
        { class: 'r-links' },
        f.leadsTo ? h('a', { href: f.leadsTo, text: 'go there' }) : null,
        next
          ? h('button', {
              type: 'button',
              class: 'linkish',
              text: 'something related',
              onclick: () => {
                const p = pos.get(next.id)!;
                cx = -p.x;
                cy = -p.y;
                apply(true);
                select(next);
              },
            })
          : null,
      ),
    );
    const n = store.get().fragmentsRead.length;
    if (n === fragments.length && ctx.discover('all-fragments'))
      ctx.whisper('you have read everything. it did not add up to anything. that was the point.', 7000);
  }

  function apply(smooth = false) {
    plane.classList.toggle('smooth', smooth && !ctx.reducedMotion());
    plane.style.transform = `translate(50vw, 50vh) scale(${zoom}) translate(${cx}px, ${cy}px)`;
    drawThreads();
  }

  const g = threads.getContext('2d')!;
  function drawThreads() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    threads.width = innerWidth * dpr;
    threads.height = innerHeight * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, innerWidth, innerHeight);
    g.strokeStyle = 'rgba(177,200,165,0.12)';
    g.lineWidth = 1;
    const sx = (x: number) => innerWidth / 2 + (x + cx) * zoom;
    const sy = (y: number) => innerHeight / 2 + (y + cy) * zoom;
    for (let i = 0; i < fragments.length; i++)
      for (let j = i + 1; j < fragments.length; j++) {
        const a = fragments[i],
          b = fragments[j];
        if (!a.motifs.some((m) => b.motifs.includes(m))) continue;
        const pa = pos.get(a.id)!,
          pb = pos.get(b.id)!;
        if (Math.hypot(pa.x - pb.x, pa.y - pb.y) > 700) continue;
        g.beginPath();
        g.moveTo(sx(pa.x), sy(pa.y));
        g.lineTo(sx(pb.x), sy(pb.y));
        g.stroke();
      }
  }

  // Drag to move.
  let drag: { x: number; y: number; cx: number; cy: number; moved: boolean } | null = null;
  field.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, y: e.clientY, cx, cy, moved: false };
  });
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  function onMove(e: PointerEvent) {
    if (!drag) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
    cx = drag.cx + dx / zoom;
    cy = drag.cy + dy / zoom;
    apply();
  }
  function onUp() {
    if (drag?.moved) field.addEventListener('click', (e) => e.stopPropagation(), { capture: true, once: true });
    drag = null;
  }
  field.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      zoom = Math.min(2, Math.max(0.25, zoom * (e.deltaY > 0 ? 0.92 : 1.08)));
      apply();
    },
    { passive: false },
  );
  field.addEventListener('keydown', (e) => {
    const step = 80 / zoom;
    const keys: Record<string, () => void> = {
      ArrowLeft: () => (cx += step),
      ArrowRight: () => (cx -= step),
      ArrowUp: () => (cy += step),
      ArrowDown: () => (cy -= step),
      '+': () => (zoom = Math.min(2, zoom * 1.15)),
      '=': () => (zoom = Math.min(2, zoom * 1.15)),
      '-': () => (zoom = Math.max(0.25, zoom / 1.15)),
    };
    if (keys[e.key] && e.target === field) {
      e.preventDefault();
      keys[e.key]();
      apply();
    }
  });
  window.addEventListener('resize', drawThreads);
  ctx.onCleanup(() => {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('resize', drawThreads);
  });

  // Fragments drift very slightly, as thoughts do.
  if (!ctx.reducedMotion()) {
    ctx.loop((t) => {
      let i = 0;
      for (const el of els.values()) {
        i++;
        el.style.translate = `${Math.sin(t * 0.2 + i) * 6}px ${Math.cos(t * 0.17 + i * 1.3) * 6}px`;
      }
    });
  }

  const indexBtn = h('button', { type: 'button', class: 'linkish', text: 'index' });
  indexBtn.addEventListener('click', () => {
    list.hidden = !list.hidden;
    indexBtn.textContent = list.hidden ? 'index' : 'close the index';
  });
  ctx.root.append(
    h(
      'nav',
      { class: 'exits frag-exits', 'aria-label': 'ways out' },
      indexBtn,
      h('a', { href: '/archive', text: 'file it' }),
      h('a', { href: '/', text: 'surface' }),
    ),
    h('p', {
      class: 'frag-count',
      'aria-live': 'off',
      text: `${store.get().fragmentsRead.length} of ${fragments.length} read`,
    }),
  );
  store.subscribe(() => {
    const c = ctx.root.querySelector('.frag-count');
    if (c) c.textContent = `${store.get().fragmentsRead.length} of ${fragments.length} read`;
  });
  apply();
}
