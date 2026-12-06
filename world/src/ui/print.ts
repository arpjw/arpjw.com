import type { SceneContext } from '../engine/types';
import { h } from './dom';

/**
 * What a scene looks like from behind, for the browser's own Print command.
 * Plain images and text only, so it survives "background graphics" being off.
 */
export function printReverse(ctx: SceneContext, kind: string, ...content: Node[]): void {
  const back = h('div', { class: `print-back print-${kind}`, 'aria-hidden': 'true' }, ...content);
  document.body.dataset.print = kind;
  document.body.append(back);
  ctx.onCleanup(() => {
    back.remove();
    if (document.body.dataset.print === kind) delete document.body.dataset.print;
  });
}

/** For papers: the page prints as itself, plus whatever happened to it on the desk. */
export function printAsItself(ctx: SceneContext, ...marks: Node[]): void {
  printReverse(ctx, 'paper', ...marks);
}

/** Four small dents where somebody put a cup down. */
export function cupDents(): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 200 200');
  svg.setAttribute('class', 'cup-dents');
  const spots: [number, number, number][] = [
    [44, 52, 0.3],
    [150, 40, 2.1],
    [168, 150, 3.6],
    [58, 160, 5.0],
  ];
  for (const [x, y, r] of spots) {
    const g = document.createElementNS(ns, 'g');
    g.setAttribute('transform', `translate(${x} ${y}) rotate(${(r * 180) / Math.PI})`);
    const shade = document.createElementNS(ns, 'path');
    shade.setAttribute('d', 'M -9 0 A 9 9 0 0 1 9 0');
    shade.setAttribute('fill', 'none');
    shade.setAttribute('stroke', '#9a9890');
    shade.setAttribute('stroke-width', '1.6');
    const lit = document.createElementNS(ns, 'path');
    lit.setAttribute('d', 'M 8 1.5 A 8 8 0 0 1 -8 1.5');
    lit.setAttribute('fill', 'none');
    lit.setAttribute('stroke', '#d4d2ca');
    lit.setAttribute('stroke-width', '0.9');
    g.append(shade, lit);
    svg.append(g);
  }
  return svg;
}
