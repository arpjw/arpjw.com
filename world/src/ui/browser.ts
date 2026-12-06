import type { Store } from '../engine/state';
import type { Tabs } from '../engine/tabs';

/**
 * Small things the browser itself does: the tab's icon is a picture of the
 * room you are in, the tab's title changes when you look away, and one clock
 * only advances while nobody is looking at it.
 */
const GLYPH: Record<string, string> = {
  room: '<rect x="9" y="7" width="14" height="11" rx="1.5" fill="#242421"/><rect x="11" y="9" width="10" height="7" fill="#B1C8A5"/><path d="M10 19h12v2H10zM11 21v7M21 21v7" stroke="#8B302B" stroke-width="2"/>',
  tv: '<rect x="3" y="5" width="26" height="20" rx="3" fill="#242421"/><rect x="6" y="8" width="20" height="14" fill="#B1C8A5"/>',
  corridor: '<path d="M4 4h24v24H4z" fill="#A3A49C"/><path d="M13 10h6v18h-6z" fill="#8B302B"/>',
  telephone: '<rect x="11" y="4" width="10" height="24" fill="#8B302B"/><path d="M0 26h32v6H0z" fill="#77776E"/>',
  desert: '<path d="M0 20h32v12H0z" fill="#E6E3D9"/><rect x="11" y="10" width="10" height="8" fill="#A3A49C"/>',
  window: '<rect x="8" y="3" width="16" height="26" fill="#B1C8A5"/><path d="M16 3v26M8 16h16" stroke="#E6E3D9" stroke-width="2"/>',
  archive: '<rect x="5" y="9" width="12" height="9" fill="#E6E3D9" transform="rotate(-8 11 13)"/><rect x="14" y="13" width="13" height="10" fill="#A3A49C" transform="rotate(6 20 18)"/>',
  staircase: '<path d="M4 28h6v-6h6v-6h6v-6h6V4" stroke="#242421" stroke-width="3" fill="none"/>',
  fragments: '<circle cx="9" cy="10" r="2" fill="#E6E3D9"/><circle cx="22" cy="14" r="2" fill="#E6E3D9"/><circle cx="14" cy="23" r="2" fill="#E6E3D9"/>',
  frame: '<rect x="5" y="5" width="22" height="22" fill="none" stroke="#242421" stroke-width="2"/><rect x="10" y="10" width="12" height="12" fill="none" stroke="#242421" stroke-width="1.5"/><rect x="14" y="14" width="4" height="4" fill="#8B302B"/>',
  nowhere: '<rect x="12" y="6" width="8" height="20" fill="none" stroke="#77776E" stroke-width="1.5"/>',
  appointment: '<circle cx="16" cy="16" r="2" fill="#242421"/>',
};

const AWAY: Record<string, string> = {
  room: 'the television is still on',
  tv: 'it is still on',
  telephone: '(the receiver is off the hook)',
  corridor: 'all of the doors are unlocked',
  window: 'the view has changed',
  staircase: 'still going',
  desert: 'the computer is waiting',
  archive: 'nothing moved. probably.',
  fragments: '…',
  frame: 'you are still in the photograph',
  appointment: 'december 5, 2046',
  nowhere: 'nowhere',
};

export function iconFor(place: string, dark = false): string {
  const g = GLYPH[place] ?? GLYPH[place.split('-')[0]] ?? GLYPH.nowhere;
  const bg = place === 'tv' || place === 'fragments' ? '#10110F' : '#E6E3D9';
  const body = dark ? g.replace(/#B1C8A5/g, '#10110F') : g;
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="${bg}"/>${body}</svg>`)}`;
}

/** Words that answer when typed anywhere outside a text field. */
export const TYPED: Record<string, string> = {
  where: 'here.',
  hello: 'hello. (it is quieter than you think in here.)',
  arpjw: 'yes?',
  win: 'not here. try the desert computer.',
};

/** Returns the reply for the end of a typed buffer, if any. */
export function typedReply(buffer: string): string | null {
  for (const [word, reply] of Object.entries(TYPED)) if (buffer.endsWith(word)) return reply;
  return null;
}

export function mountBrowserLife({ store, tabs, whisper }: { store: Store; tabs: Tabs; whisper: (t: string) => void }) {
  let place = 'room';
  let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'icon';
    document.head.append(link);
  }
  const setIcon = () => (link!.href = iconFor(place, tabs.facts.tvOff === true));

  let title = document.title;
  let hiddenAt = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      title = document.title;
      hiddenAt = Date.now();
      document.title = AWAY[place] ?? title;
    } else {
      document.title = title;
      // Object 052 only advances while nobody is looking at it.
      if (hiddenAt) {
        const unseen = Math.min(Date.now() - hiddenAt, 86_400_000);
        store.setFlag('clock:unseen', store.flag('clock:unseen', 0) + unseen);
      }
    }
  });

  // Typing a word to the page, with nowhere to type it.
  let buffer = '';
  document.addEventListener('keydown', (e) => {
    const t = e.target as HTMLElement | null;
    if (e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1) return;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    buffer = (buffer + e.key.toLowerCase()).slice(-12);
    const reply = typedReply(buffer);
    if (reply) {
      buffer = '';
      whisper(reply);
      store.discover('typed');
    }
  });

  // Making the window very narrow: the room notices it has less space.
  let narrow = window.innerWidth < 420;
  window.addEventListener('resize', () => {
    const now = window.innerWidth < 420;
    if (now && !narrow && place === 'room') whisper('it is a smaller room now. the chair still fits.');
    narrow = now;
  });

  // Copying is allowed. The page only notices what you selected.
  document.addEventListener('selectionchange', () => {
    const sel = document.getSelection()?.toString().trim().toLowerCase() ?? '';
    if (sel === 'nothing here is particularly important.') store.discover('selected-nothing');
  });

  return {
    enter(p: string) {
      place = p;
      setIcon();
    },
    refresh: setIcon,
  };
}
