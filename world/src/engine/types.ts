import type { Store } from './state';
import type { Sound } from './audio';
import type { Tabs } from './tabs';
import type { Session } from './session';

export interface SceneContext {
  root: HTMLElement;
  store: Store;
  sound: Sound;
  path: string;
  params: Record<string, string>;
  query: URLSearchParams;
  go: (path: string, opts?: { replace?: boolean }) => void;
  reducedMotion: () => boolean;
  effects: () => boolean;
  announce: (message: string) => void;
  whisper: (text: string, ms?: number) => void;
  discover: (id: string) => boolean;
  onCleanup: (fn: () => void) => void;
  /** requestAnimationFrame loop that stops on unmount and pauses when hidden. */
  loop: (fn: (t: number, dt: number) => void) => void;
  setTimer: (fn: () => void, ms: number, repeat?: boolean) => void;
  /** Other open ARPJW tabs on this origin. */
  tabs: Tabs;
  /** This tab's temporary session (route walked, loop stage). */
  session: () => Session;
  /** Whether an authored continuity variant is active for this scene right now. */
  variant: (id: string) => boolean;
}

export type SceneModule = { mount: (ctx: SceneContext) => void };

export interface Connection {
  to: string;
  via: string;
}

export interface PlaceNode {
  id: string;
  path: string;
  /** Additional exact paths or patterns (with :param segments) served by this place. */
  aliases?: string[];
  title: string;
  /** Plain description for assistive technology and the places list. */
  description: string;
  connections: Connection[];
  hidden?: boolean;
  load: () => Promise<SceneModule>;
}
