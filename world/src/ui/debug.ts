import { h } from './dom';
import type { Store } from '../engine/state';
import type { Tabs } from '../engine/tabs';
import { readSession } from '../engine/session';
import { variants } from '../world/continuity';

/**
 * Continuity debugging, for the author. Off unless the URL contains ?debug
 * (remembered for the tab). Shows active variants, flags, tabs and session.
 */
export function mountDebug(d: { store: Store; tabs: Tabs; router: { current: string } }) {
  const q = new URLSearchParams(location.search);
  let on = q.get('debug') === '1';
  try {
    if (q.has('debug')) sessionStorage.setItem('arpjw:debug', on ? '1' : '0');
    on = sessionStorage.getItem('arpjw:debug') === '1';
  } catch {
    /* storage unavailable: only the query decides */
  }
  if (!on) return null;
  const body = h('pre', {});
  const panel = h(
    'details',
    { class: 'debug', open: true },
    h('summary', { text: 'continuity' }),
    body,
  );
  document.body.append(panel);
  let place = '';
  let active: string[] = [];
  const render = () => {
    const s = d.store.get();
    const lines = [
      `place     ${place}`,
      `tab       ${d.tabs.id}  (${d.tabs.count()} open)`,
      ...d.tabs.others().map((p) => `  other   ${p.id} @ ${p.place} ${JSON.stringify(p.facts)}`),
      `session   ${JSON.stringify(readSession())}`,
      `visits    ${s.visits}  stairs ↑${s.staircase.up} ↓${s.staircase.down}`,
      '',
      'variants here:',
      ...variants.filter((v) => v.scene === place).map((v) => `  ${active.includes(v.id) ? '●' : '○'} ${v.id}`),
      '',
      `flags     ${JSON.stringify(s.flags)}`,
      `found     ${s.discoveries.join(' ')}`,
    ];
    body.textContent = lines.join('\n');
  };
  d.tabs.onChange(render);
  d.store.subscribe(render);
  return {
    update(p: string, v: string[]) {
      place = p;
      active = v;
      render();
    },
  };
}
