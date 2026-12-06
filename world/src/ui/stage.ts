import { h } from './dom';
import type { SceneContext } from '../engine/types';

export interface Hotspot {
  id: string;
  label: string;
  /** Percent box within the 3:2 image: x, y, w, h. */
  box: [number, number, number, number];
  to?: string;
  onActivate?: (e: Event) => void;
  shape?: 'rect' | 'round';
  hint?: string;
  hidden?: boolean;
}

export interface StageOptions {
  image: string;
  alt: string;
  /** Horizontal focus (0..1) for narrow screens. */
  focus?: number;
  hotspots?: Hotspot[];
  className?: string;
  aspect?: number;
}

export interface Stage {
  el: HTMLElement;
  frame: HTMLElement;
  img: HTMLImageElement;
  layer: HTMLElement;
  setImage: (src: string, alt?: string) => void;
  addHotspot: (spot: Hotspot) => HTMLElement;
}

export const src = (name: string) => `/assets/scenes/${name}.webp`;
const srcset = (name: string) => `/assets/scenes/${name}-960.webp 960w, /assets/scenes/${name}.webp 1536w`;

/**
 * A photograph laid on the paper, with interactive regions placed in
 * percentage coordinates so they track the image at any size.
 */
export function stage(ctx: SceneContext, o: StageOptions): Stage {
  const aspect = o.aspect ?? 1.5;
  const img = h('img', {
    class: 'stage-img',
    src: src(o.image),
    srcset: srcset(o.image),
    sizes: '(max-width: 900px) 960px, 1536px',
    alt: o.alt,
    decoding: 'async',
    draggable: 'false',
  });
  img.addEventListener('error', () => frame.classList.add('missing'), { once: true });
  const layer = h('div', { class: 'stage-layer' });
  const frame = h('div', { class: 'stage-frame', style: `--aspect:${aspect}` }, img, layer);
  const el = h('div', { class: `stage ${o.className ?? ''}` }, frame);

  const addHotspot = (s: Hotspot) => {
    const [x, y, w, hh] = s.box;
    const style = `left:${x}%;top:${y}%;width:${w}%;height:${hh}%`;
    const cls = `hotspot ${s.shape === 'round' ? 'round' : ''} ${s.hidden ? 'quiet' : ''}`;
    const node: HTMLElement = s.to
      ? h('a', { class: cls, href: s.to, style, 'aria-label': s.label, 'data-spot': s.id })
      : h('button', { class: cls, type: 'button', style, 'aria-label': s.label, 'data-spot': s.id });
    if (s.hint) node.append(h('span', { class: 'hint', 'aria-hidden': 'true', text: s.hint }));
    node.addEventListener('click', (e) => {
      ctx.sound.play('click');
      s.onActivate?.(e);
    });
    layer.append(node);
    return node;
  };
  (o.hotspots ?? []).forEach(addHotspot);

  ctx.root.append(el);
  // Centre the focal point on narrow screens where the stage scrolls sideways.
  requestAnimationFrame(() => {
    if (el.scrollWidth > el.clientWidth) el.scrollLeft = (el.scrollWidth - el.clientWidth) * (o.focus ?? 0.5);
  });

  return {
    el,
    frame,
    img,
    layer,
    addHotspot,
    setImage: (name, alt) => {
      const next = new Image();
      next.onload = () => {
        img.src = src(name);
        img.srcset = srcset(name);
        if (alt) img.alt = alt;
      };
      next.src = src(name);
    },
  };
}

/** A sparse line of text placed on the paper. */
export function caption(ctx: SceneContext, text: string, cls = ''): HTMLElement {
  const p = h('p', { class: `caption ${cls}`, text });
  ctx.root.append(p);
  return p;
}

export function exits(
  ctx: SceneContext,
  links: { label: string; to?: string; onClick?: () => void }[],
  cls = '',
): HTMLElement {
  const nav = h('nav', { class: `exits ${cls}`, 'aria-label': 'ways out' });
  for (const l of links) {
    const node = l.to
      ? h('a', { href: l.to, text: l.label })
      : h('button', { type: 'button', class: 'linkish', text: l.label, onclick: () => l.onClick?.() });
    nav.append(node);
  }
  ctx.root.append(nav);
  return nav;
}
