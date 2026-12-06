# The anomaly system

Phase II makes ARPJW's behaviour, not just its pictures, a little wrong. This document is the map of the machinery; the other Phase II documents go into each part.

| part | where | document |
|---|---|---|
| local state v2 (flags, layers, migration from v1) | `world/src/engine/state.ts` | this file |
| per-tab session (path walked, loop stage) | `world/src/engine/session.ts` | `world-continuity.md` |
| same-origin tab presence and events | `world/src/engine/tabs.ts` | `cross-tab-protocol.md` |
| authored variants and topology | `world/src/world/continuity.ts` | `world-continuity.md` |
| recursive photograph room | `world/src/scenes/frame.ts` | `world-continuity.md` |
| Institute, papers, PDFs, registry | `world/src/content/papers.ts`, `objects.ts`, `scenes/institute.ts`, `scripts/make-papers.mjs` | `object-registry.md` |
| telephone exchange | `world/src/content/transmissions.ts` | `telephone-exchange.md` |
| time and the Appointment | `world/src/engine/time.ts`, `content/appointment.ts`, `scenes/later.ts` | `temporal-system.md` |
| musical geography | `world/src/engine/music.ts`, `engine/audio.ts` | this file |
| nested websites (`/home`, `/c`, `/mirror`) | `world/src/scenes/nested.ts` | `hidden-interactions.md` |
| browser-native behaviour | `world/src/ui/browser.ts`, `index.html`, `styles/base.css` | `hidden-interactions.md` |
| Department of Unfinished Things | `world/src/content/unfinished.ts` | this file |
| debug panel | `world/src/ui/debug.ts` (`?debug=1`) | this file |
| The Wall | not built | `the-wall.md` |

## Rules

- Contradictions are authored and reproducible. Given the same state, time, query and tabs, a scene looks the same.
- Nothing leaves the browser. No analytics, cookies or servers.
- Everything is reachable by keyboard and has a text description; hidden things are hidden by design, not by inaccessible code.
- The Institute is fiction and says so on every page and in every PDF.

## State

`arpjw:somewhere` in `localStorage`, version 2. `sanitize()` accepts any earlier shape and drops anything unexpected; v1 states keep their visits, discoveries and preferences. `flags` holds small values (numbers, strings, booleans) used by objects and variants. If storage is unavailable, the site runs from memory for that page.

## Musical geography

Each place has a note (`NOTE_OF`). Entering a place plays its motif when sound is on. Walking room → window → telephone → desert → room in one session plays a phrase the guitar pick (object 067) can replay. Five places (room, corridor, telephone, window, staircase) each play one layer of the same piece, scheduled against the wall clock, so several tabs open on different places play together in time. A screen reader announcement describes each layer in words.

## Department of Unfinished Things

Ten projects at `/unfinished`, some with small live computations (a counter that waits for tomorrow, a moon nobody can see, a computation that runs only while the tab is hidden). To add one, append to `unfinished` in `world/src/content/unfinished.ts`.
