import { match, normalise } from '../world/graph';
import type { SceneContext } from './types';
import type { Store } from './state';
import type { Sound } from './audio';
import type { Tabs } from './tabs';
import { readSession, updateSession, type Session } from './session';
import { activeVariants, type WorldView } from '../world/continuity';
import { now } from './time';

interface RouterDeps {
  root: HTMLElement;
  store: Store;
  sound: Sound;
  reducedMotion: () => boolean;
  effects: () => boolean;
  announce: (m: string) => void;
  whisper: (t: string, ms?: number) => void;
  tabs: Tabs;
  onEnter?: (placeId: string, variants: string[]) => void;
}

export class Router {
  private cleanups: (() => void)[] = [];
  private token = 0;
  current = '';

  constructor(private d: RouterDeps) {
    window.addEventListener('popstate', () => void this.render(location.pathname + location.search));
    document.addEventListener('click', (e) => this.intercept(e));
  }

  start(): void {
    void this.render(location.pathname + location.search, true);
  }

  go(path: string, opts: { replace?: boolean } = {}): void {
    if (path === location.pathname + location.search && !opts.replace) return;
    if (opts.replace) history.replaceState(null, '', path);
    else history.pushState(null, '', path);
    void this.render(path);
  }

  private intercept(e: MouseEvent): void {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element | null)?.closest?.('a');
    if (!a || a.target === '_blank' || a.hasAttribute('download') || a.dataset.external !== undefined) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    if (url.hash && url.pathname === location.pathname) {
      e.preventDefault();
      document.querySelector<HTMLElement>(url.hash)?.focus();
      return;
    }
    if (/\.(md|txt|xml|json|webp|jpg|png|svg)$/.test(url.pathname)) return;
    e.preventDefault();
    this.go(url.pathname + url.search);
  }

  private async render(fullPath: string, first = false): Promise<void> {
    const token = ++this.token;
    const url = new URL(fullPath, location.origin);
    const { place, params } = match(url.pathname);
    const root = this.d.root;

    if (!first && !this.d.reducedMotion()) {
      root.classList.add('leaving');
      await wait(380);
    }
    let mod;
    try {
      mod = await place.load();
    } catch {
      // A missing chunk (e.g. after a deploy) — reload once to fetch fresh files.
      if (!sessionGet('arpjw:reloaded')) {
        sessionSet('arpjw:reloaded', '1');
        location.reload();
        return;
      }
      root.textContent = 'Something did not arrive. Try again later.';
      return;
    }
    if (token !== this.token) return;

    this.cleanups.forEach((c) => {
      try {
        c();
      } catch {
        /* ignore */
      }
    });
    this.cleanups = [];
    root.replaceChildren();
    root.dataset.place = place.id;
    document.body.dataset.place = place.id;
    this.current = place.id;

    this.d.tabs.setPlace(place.id);
    const session = updateSession((s) => {
      if (s.path[s.path.length - 1] !== place.id) s.path.push(place.id);
      if (!['room', 'tv', 'corridor'].includes(place.id)) s.loop = 0;
    });
    const view = this.view(url, session);
    const active = activeVariants(place.id, view);
    root.dataset.variants = active.join(' ');
    const ctx = this.context(root, url, params, active);
    const h1 = document.createElement('h1');
    h1.className = 'sr-only';
    h1.tabIndex = -1;
    h1.textContent = place.title;
    root.append(h1);
    const desc = document.createElement('p');
    desc.className = 'sr-only';
    desc.textContent = place.description;
    root.append(desc);

    mod.mount(ctx);
    document.title = place.id === 'room' ? 'arpjw' : `${place.title.toLowerCase()} · arpjw`;
    this.d.store.visit(place.id);
    this.d.onEnter?.(place.id, active);
    root.classList.remove('leaving');
    root.classList.add('arriving');
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('arriving')));
    if (!first) {
      h1.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
    sessionSet('arpjw:reloaded', null);
  }

  view(url: URL, session: Session = readSession()): WorldView {
    const tabs = this.d.tabs;
    return {
      state: this.d.store.get(),
      now: now(),
      session,
      query: url.searchParams,
      tabs: {
        count: tabs.count(),
        elsewhere: (p) => tabs.in(p).length,
        eldestIn: (p) => tabs.isEldestIn(p),
      },
    };
  }

  private context(root: HTMLElement, url: URL, params: Record<string, string>, active: string[]): SceneContext {
    const cleanups = this.cleanups;
    let hidden = document.hidden;
    const vis = () => (hidden = document.hidden);
    document.addEventListener('visibilitychange', vis);
    cleanups.push(() => document.removeEventListener('visibilitychange', vis));
    return {
      root,
      store: this.d.store,
      sound: this.d.sound,
      path: normalise(url.pathname),
      params,
      query: url.searchParams,
      go: (p, o) => this.go(p, o),
      reducedMotion: this.d.reducedMotion,
      effects: this.d.effects,
      announce: this.d.announce,
      whisper: this.d.whisper,
      discover: (id) => this.d.store.discover(id),
      onCleanup: (fn) => cleanups.push(fn),
      loop: (fn) => {
        let raf = 0;
        let last = performance.now();
        const tick = (t: number) => {
          raf = requestAnimationFrame(tick);
          const dt = Math.min(0.1, (t - last) / 1000);
          last = t;
          if (!hidden) fn(t / 1000, dt);
        };
        raf = requestAnimationFrame(tick);
        cleanups.push(() => cancelAnimationFrame(raf));
      },
      tabs: this.d.tabs,
      session: readSession,
      variant: (id) => active.includes(id),
      setTimer: (fn, ms, repeat = false) => {
        const id = repeat ? window.setInterval(fn, ms) : window.setTimeout(fn, ms);
        cleanups.push(() => (repeat ? clearInterval(id) : clearTimeout(id)));
      },
    };
  }
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function sessionGet(k: string): string | null {
  try {
    return sessionStorage.getItem(k);
  } catch {
    return null;
  }
}

function sessionSet(k: string, v: string | null): void {
  try {
    if (v === null) sessionStorage.removeItem(k);
    else sessionStorage.setItem(k, v);
  } catch {
    /* storage unavailable */
  }
}
