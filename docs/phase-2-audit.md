# Phase II audit

Audit of arpjw.com as deployed from `main` on 5 December 2026, before Phase II work.

## Method

- Every route opened in a browser at desktop (1280 × 800) and mobile (Pixel 7) sizes, 30 baseline screenshots kept outside the repository.
- Every interaction exercised: television power/channels/fullscreen, telephone keypad and transcripts, desert terminal commands, archive inspection and focus, fragments, staircase counting, window views and hotspots, custom 404.
- Source, scenes, routes, assets, state, docs and tests read in full. 16 unit tests, 20 Playwright tests and typecheck passed.

## What existed

- 7 main places, 9 television channels, 32 fragments, hidden places (`/00`, `/behind`, `/outside`, `/nothing`, `/signal`, `/before`, `/after`, `/credits`), a desert computer with real small programs, and a custom 404.
- Local state `arpjw:somewhere` (version 1), deterministic time with `?t=` override, synthesised Web Audio with global mute.
- Static build published to the root of `main`; GitHub Pages with HTTPS on `arpjw.com`.

## Limitations found

| area | limitation |
|---|---|
| behaviour | the site behaved the same in every tab; nothing knew about anything else |
| continuity | places changed only with time of day and a few discoveries; no authored variants |
| topology | connections were ordinary links; no impossible spaces |
| depth | no nested sites, no documents, no catalogue of recurring objects |
| telephone | five numbers, fixed transcripts |
| time | no use of the future; no long-range date |
| sound | each place had a bed; no relationship between places |
| browser | the browser itself (tab, title, favicon, selection, print) was unused |
| robustness | `sessionStorage` was used without a guard in the room and router, so a browser with storage disabled could throw (fixed in Phase II) |
| tests | no cross-tab, storage-off or hidden-route coverage |

## Phase II response

See `anomaly-system.md` for what was added, and `testing.md` for coverage.
