type Attrs = Record<string, string | number | boolean | undefined | null | EventListener>;

/** Tiny hyperscript helper. Strings become text nodes; never parses HTML. */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Attrs = {},
  ...children: (Node | string | null | undefined | false)[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v as EventListener);
    else if (k === 'class') el.className = String(v);
    else if (k === 'text') el.textContent = String(v);
    else if (k === 'style') el.setAttribute('style', String(v));
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, String(v));
  }
  for (const c of children) if (c !== null && c !== undefined && c !== false) el.append(c);
  return el;
}

export function canvas(cls = ''): {
  el: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  fit: () => { w: number; h: number; dpr: number };
} {
  const el = h('canvas', { class: cls, 'aria-hidden': 'true' });
  const ctx = el.getContext('2d')!;
  const fit = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = el.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width * dpr));
    const hgt = Math.max(1, Math.round(r.height * dpr));
    if (el.width !== w || el.height !== hgt) {
      el.width = w;
      el.height = hgt;
    }
    return { w, h: hgt, dpr };
  };
  return { el, ctx, fit };
}
