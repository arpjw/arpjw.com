import type { SceneContext } from '../engine/types';
import { h } from '../ui/dom';
import {
  FICTION_NOTICE,
  INSTITUTE,
  classifications,
  correspondence,
  papers,
  retractions,
  type Paper,
} from '../content/papers';
import { BETWEEN } from '../world/perplex';
import { objects, type CatalogObject } from '../content/objects';
import { NOTE_OF, PHRASE } from '../engine/music';
import { endsWith } from '../engine/session';
import { carbonPad } from './carbon';
import { cupDents, printAsItself } from '../ui/print';
import './institute.css';

const NOTE_NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
export const noteName = (midi: number) => NOTE_NAMES[midi % 12];

/** The Institute for the Study of Somewhere Else: a small, clearly fictional academic website. */
export function mount(ctx: SceneContext): void {
  ctx.discover('institute');
  const path = ctx.path.replace(/\/+$/, '');
  const main = h('main', { class: 'inst-main' });
  const nav = h(
    'nav',
    { class: 'inst-nav', 'aria-label': 'institute' },
    ...[
      ['/institute', 'about'],
      ['/institute/papers', 'papers'],
      ['/institute/objects', 'object registry'],
      ['/institute/correspondence', 'correspondence'],
      ['/unfinished', 'department of unfinished things'],
    ].map(([href, text]) => h('a', { href, text, 'aria-current': href === path ? 'page' : undefined })),
  );
  ctx.root.append(
    h(
      'div',
      { class: 'inst' },
      h(
        'header',
        { class: 'inst-head' },
        h('a', { href: '/institute', class: 'inst-seal', 'aria-hidden': 'true', tabindex: '-1' }, seal()),
        h(
          'div',
          {},
          h('p', { class: 'inst-name', text: INSTITUTE }),
          h('p', { class: 'inst-motto', text: 'est. somewhere, not long ago' }),
        ),
      ),
      nav,
      main,
      h(
        'footer',
        { class: 'inst-foot' },
        h('p', { text: FICTION_NOTICE }),
        h(
          'p',
          {},
          h('a', { href: '/', text: 'leave the institute' }),
          ' · no address · no submissions · no affiliation',
        ),
      ),
    ),
  );

  if (path === '/institute/papers') return listPapers(main);
  if (path.startsWith('/institute/papers/')) {
    const paper = papers.find((p) => p.slug === path.split('/').pop());
    return paper ? showPaper(ctx, main, paper) : listPapers(main);
  }
  if (path === '/institute/objects') return listObjects(ctx, main);
  if (path === '/institute/correspondence') return showLetters(ctx, main);
  about(main);
}

function seal(): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 40 40');
  svg.setAttribute('width', '40');
  svg.setAttribute('height', '40');
  for (const [tag, attrs] of [
    ['circle', { cx: 20, cy: 20, r: 18, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.2 }],
    ['circle', { cx: 20, cy: 20, r: 13, fill: 'none', stroke: 'currentColor', 'stroke-width': 0.6 }],
    ['rect', { x: 15, y: 14, width: 10, height: 8, fill: 'none', stroke: 'currentColor', 'stroke-width': 1 }],
    ['line', { x1: 16, y1: 22, x2: 16, y2: 27, stroke: 'currentColor', 'stroke-width': 1 }],
    ['line', { x1: 24, y1: 22, x2: 24, y2: 27, stroke: 'currentColor', 'stroke-width': 1 }],
  ] as const) {
    const el = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    svg.append(el);
  }
  return svg;
}

function about(main: HTMLElement) {
  main.append(
    h('h1', { text: 'About the Institute' }),
    h('p', {
      text: 'The Institute studies Somewhere Else: the room, the places near it, and the objects that turn up in more than one of them. It has three members, one of whom has asked not to be counted. It publishes working papers, keeps a registry of objects, and corresponds with itself.',
    }),
    h('p', {
      text: 'The Institute does not explain Somewhere Else. It describes it carefully, disagrees about it in writing, and occasionally retracts.',
    }),
    h('h2', { text: 'Recent working papers' }),
    h(
      'ul',
      { class: 'inst-list' },
      ...papers
        .filter((p) => p.sections)
        .map((p) =>
          h(
            'li',
            {},
            h('a', { href: `/institute/papers/${p.slug}`, text: p.title }),
            h('span', { class: 'meta', text: ` — ${p.status}` }),
          ),
        ),
    ),
    h('h2', { text: 'Classifications' }),
    h(
      'dl',
      { class: 'inst-dl' },
      ...classifications.flatMap((c) => [h('dt', { text: c.term }), h('dd', { text: c.meaning })]),
    ),
    h('h2', { text: 'Retractions' }),
    h(
      'ul',
      { class: 'inst-list' },
      ...retractions.map((r) => h('li', {}, h('strong', { text: r.paper }), ` — ${r.reason}`)),
    ),
    h(
      'figure',
      { class: 'inst-photo' },
      h('img', {
        src: '/assets/scenes/institute_desk-960.webp',
        alt: 'The Institute’s desk, from above: folders, typed pages with unreadable lines, numbered paper tags, a loupe, a grey stone, a white cup, a brass key, an index card, a coiled black cord.',
        loading: 'lazy',
      }),
      h('figcaption', { text: 'The desk of the Recorder, photographed by the Second Observer, who was asked not to.' }),
    ),
  );
}

function listPapers(main: HTMLElement) {
  main.append(
    h('h1', { text: 'Working papers' }),
    h('p', {
      class: 'meta',
      text: 'All papers are works of fiction. Status is given as the Institute understands it.',
    }),
    h(
      'ol',
      { class: 'inst-papers' },
      ...papers.map((p) =>
        h(
          'li',
          {},
          h('p', { class: 'meta', text: `${p.number} · ${p.received} · ${p.status}` }),
          h('a', {
            href: `/institute/papers/${p.slug}`,
            class: p.status === 'retracted' ? 'struck' : '',
            text: p.title,
          }),
          h('p', { class: 'by', text: p.authors }),
        ),
      ),
    ),
  );
}

/** Printed in the gap between two paragraphs, in ink the colour of the page. Select it to read it. */
function between(ctx: SceneContext, text: string): HTMLElement {
  const line = h('p', { class: 'between', text });
  const onSelect = () => {
    const sel = document.getSelection();
    if (sel && !sel.isCollapsed && sel.containsNode(line, true) && sel.toString().includes(text.slice(0, 12)))
      ctx.discover('between-the-lines');
  };
  document.addEventListener('selectionchange', onSelect);
  ctx.onCleanup(() => document.removeEventListener('selectionchange', onSelect));
  return line;
}

function showPaper(ctx: SceneContext, main: HTMLElement, p: Paper) {
  ctx.store.setFlag(`read:${p.slug === 'chair-problem' ? 'chair' : p.slug}`, true);
  const art = h(
    'article',
    { class: `inst-paper ${p.status.replace(/\s/g, '-')}` },
    h('p', { class: 'meta', text: `${p.number} · received ${p.received}` }),
    h('h1', { text: p.title }),
    h('p', { class: 'by', text: p.authors }),
    h('p', { class: 'status', text: `status: ${p.status}` }),
    h(
      'section',
      { class: 'abstract', 'aria-label': 'abstract' },
      h('h2', { text: 'Abstract' }),
      h('p', { text: p.abstract }),
    ),
    h('p', { class: 'meta', text: `keywords: ${p.keywords.join(', ')}` }),
  );
  (p.sections ?? []).forEach((s, i) => {
    art.append(h('h2', { text: s.heading }), ...s.paragraphs.map((t) => h('p', { text: t })));
    if (i === 0 && BETWEEN[p.slug]) art.append(between(ctx, BETWEEN[p.slug]));
  });
  if (!p.sections)
    art.append(
      h('p', {
        class: 'meta',
        text: 'Only the abstract is available. The rest has not been written, or has been written and not found.',
      }),
    );
  if (p.figure) art.append(h('figure', { class: 'inst-fig' }, roomPlan(), h('figcaption', { text: p.figure.caption })));
  if (p.notes?.length)
    art.append(h('h2', { text: 'Notes' }), h('ol', { class: 'notes' }, ...p.notes.map((n) => h('li', { text: n }))));
  if (p.pdf)
    art.append(
      h(
        'p',
        { class: 'pdf' },
        h('a', {
          href: `/institute/papers/${p.slug}.pdf`,
          'data-external': '',
          text: 'typeset version (PDF, fiction)',
        }),
      ),
    );
  art.append(h('p', { class: 'fiction', text: FICTION_NOTICE }));
  main.append(art);
  if (p.slug === 'chair-problem') printAsItself(ctx, cupDents());
}

function roomPlan(): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 300 200');
  svg.setAttribute('role', 'img');
  svg.setAttribute(
    'aria-label',
    'Plan of Room 001: a rectangle with a doorway on the left, a window on the left wall, the chair and television in the middle of the back wall, an outlet to the right, and a second window drawn faintly on the right wall.',
  );
  const add = (tag: string, a: Record<string, string | number>) => {
    const el = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(a)) el.setAttribute(k, String(v));
    svg.append(el);
    return el;
  };
  add('rect', { x: 20, y: 20, width: 260, height: 160, fill: 'none', stroke: 'currentColor', 'stroke-width': 2 });
  add('line', { x1: 20, y1: 120, x2: 20, y2: 160, stroke: 'var(--paper)', 'stroke-width': 4 });
  add('line', { x1: 20, y1: 50, x2: 20, y2: 90, stroke: 'currentColor', 'stroke-width': 5, 'stroke-dasharray': '2 3' });
  add('rect', { x: 140, y: 26, width: 22, height: 18, fill: 'none', stroke: 'currentColor' });
  add('rect', { x: 143, y: 22, width: 16, height: 10, fill: 'currentColor' });
  add('circle', { cx: 215, cy: 24, r: 2.5, fill: 'currentColor' });
  add('path', { d: 'M215 26 C 200 60, 170 40, 158 34', fill: 'none', stroke: 'currentColor', 'stroke-width': 0.8 });
  add('line', { x1: 280, y1: 60, x2: 280, y2: 100, stroke: 'currentColor', 'stroke-width': 5, opacity: 0.18 });
  const t = add('text', { x: 150, y: 196, 'text-anchor': 'middle', 'font-size': 9, fill: 'currentColor' });
  t.textContent = 'room 001 · not to scale · scale not established';
  return svg;
}

function showLetters(ctx: SceneContext, main: HTMLElement) {
  main.append(
    h('h1', { text: 'Correspondence' }),
    ...correspondence.map((l) =>
      h(
        'section',
        { class: 'letter' },
        h('p', { class: 'meta', text: `${l.date} · from ${l.from} to ${l.to}` }),
        ...l.body.map((b) => h('p', { text: b })),
      ),
    ),
  );
  main.append(carbonPad(ctx));
}

function listObjects(ctx: SceneContext, main: HTMLElement) {
  main.append(
    h('h1', { text: 'Object registry' }),
    h('p', {
      class: 'meta',
      text: `${objects.length} objects. Numbers are permanent. Gaps in the numbering are objects that have not been found, or have been found and declined to be numbered.`,
    }),
  );
  for (const o of objects) main.append(objectCard(ctx, o));
  if (location.hash) {
    const el = document.getElementById(`object-${location.hash.slice(1)}`);
    if (el) ctx.setTimer(() => el.scrollIntoView({ block: 'start' }), 50);
  }
}

function objectCard(ctx: SceneContext, o: CatalogObject): HTMLElement {
  const card = h(
    'section',
    { class: 'object', id: `object-${o.id}`, 'aria-labelledby': `obj-h-${o.id}` },
    h('h2', { id: `obj-h-${o.id}` }, h('span', { class: 'num', text: o.id }), ` ${o.name}`),
    h('p', { class: 'meta', text: `class: ${o.class} · found: ${o.found}` }),
    h('p', { text: o.description }),
    h('ul', { class: 'props' }, ...o.properties.map((p) => h('li', { text: p }))),
  );
  const live = h('p', { class: 'reading', 'aria-live': 'polite' });
  const btn = (text: string, fn: () => void) =>
    h('button', { type: 'button', class: 'linkish', text, onclick: fn as EventListener });
  const { store } = ctx;
  const unseen = () => Number(store.flag('clock:unseen', 0)) / 60000;
  switch (o.kind) {
    case 'scale': {
      let on = false;
      const read = () => {
        if (!on) return (live.textContent = 'scale: 0.00 g');
        const v = -0.18 + Math.min(0.17, unseen() * 0.01) + Math.sin(Date.now() / 900) * 0.01;
        live.textContent = `scale: ${v.toFixed(2)} g`;
      };
      const b = btn('place the cup on the scale', () => {
        on = !on;
        b.textContent = on ? 'take the cup off the scale' : 'place the cup on the scale';
        if (on && ctx.discover('cup-weighed')) ctx.whisper('it weighs less than nothing.');
        read();
      });
      read();
      ctx.setTimer(read, 1000, true);
      card.append(b, live);
      break;
    }
    case 'stone': {
      const read = () =>
        (live.textContent = `mass: ${212 + Number(store.flag('stone:lifts', 0))} g. please do not lift it.`);
      read();
      card.append(
        btn('lift it', () => {
          store.setFlag('stone:lifts', Number(store.flag('stone:lifts', 0)) + 1);
          ctx.sound.play('thunk');
          read();
        }),
        live,
      );
      break;
    }
    case 'move': {
      const where = () => String(store.flag('object:041', 'archive'));
      const b = btn('', () => {
        const next = where() === 'room' ? 'archive' : 'room';
        store.setFlag('object:041', next);
        ctx.tabs.send('object:041', { at: next });
        if (next === 'room' && ctx.tabs.in('room').length)
          ctx.whisper('it is hanging in the room now. the other room.');
        read();
      });
      const read = () => {
        b.textContent =
          where() === 'room' ? 'take it down and return it to the archive' : 'hang it in the room it shows';
        live.textContent = `currently: ${where() === 'room' ? 'on the wall of room 001' : 'in the archive, face down'}`;
      };
      read();
      card.append(b, live, h('p', {}, h('a', { href: '/frame', text: 'look closely' })));
      break;
    }
    case 'clock': {
      const read = () => {
        const m = unseen();
        live.textContent = `the clock has advanced ${m < 1 ? 'less than a minute' : `${Math.floor(m)} minute${Math.floor(m) === 1 ? '' : 's'}`} in total. it only moves while nobody is looking.`;
      };
      read();
      ctx.setTimer(read, 5000, true);
      card.append(live);
      break;
    }
    case 'pick': {
      card.append(
        btn('pluck', () => {
          const walk = ctx
            .session()
            .path.slice(-8)
            .filter((p) => NOTE_OF[p] !== undefined);
          if (!walk.length) return (live.textContent = 'no notes yet. walk somewhere first.');
          ctx.sound.phrase(walk);
          live.textContent = `notes: ${walk.map((p) => `${noteName(NOTE_OF[p])} (${p})`).join(', ')}`;
          if (endsWith(ctx.session().path, PHRASE) && ctx.discover('phrase')) ctx.whisper('that was a tune.', 5000);
        }),
        live,
      );
      break;
    }
    case 'card': {
      let side = 0;
      const sides = ['see other side.', 'see other side. (this is the other side.)'];
      live.textContent = `side a: ${sides[0]}`;
      card.append(
        btn('turn it over', () => {
          side += 1;
          live.textContent =
            side >= 4 ? 'both sides are the back.' : `side ${side % 2 ? 'b' : 'a'}: ${sides[side % 2]}`;
          if (side >= 4) ctx.discover('card-both-backs');
        }),
        live,
      );
      break;
    }
    case 'key': {
      card.append(
        btn('try the key', () => {
          live.textContent = store.has('sixth-door')
            ? 'it fits the sixth door. the sixth door is not always there.'
            : 'it does not fit anything yet.';
        }),
        live,
      );
      break;
    }
    case 'measure': {
      const s = ctx.session();
      live.textContent = `measured length: ${s.path.length} places — the walk you took to get here.`;
      card.append(live);
      break;
    }
  }
  card.append(h('p', {}, h('a', { href: o.href, class: 'where', text: 'where it is' })));
  return card;
}
