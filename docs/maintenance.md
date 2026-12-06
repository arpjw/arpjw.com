# Maintenance

## Principles
- Static files only. No server, no API keys, no AI inference in production, no third-party requests.
- Nothing is required: sound is off until asked for, motion follows `prefers-reduced-motion` (and a manual toggle), every image has a text description, every object is a real button or link.
- Nothing is sent. Discoveries, visits, preferences and read fragments live in `localStorage` under `arpjw:somewhere`. "forget" (room, or the corner menu) erases them. No cookies, analytics, fingerprinting, or identifiers.
- No dead ends. Every place connects back toward the room (tested), and the corner menu (bottom right) is always available. `m` mutes or unmutes.

## Checks before merging
`npm run lint`, `npm test`, `npm run build`, `npm run test:e2e`. The browser tests run desktop and mobile viewports and cover walking with back/forward, direct links, the 404, the TV keyboard controls, the telephone, the desert computer, persistence and forgetting, reduced motion, and missing images.

To test time-based behaviour, open any page with `?t=2026-12-06T01:30` (an ISO date/time). The override lasts until the page is reloaded without it.

## Phase II upkeep

- Regenerate Institute PDFs after editing papers: `node --experimental-strip-types scripts/make-papers.mjs`.
- New paper slugs must be added to `PAPER_SLUGS` in `world/src/world/graph.ts` (a unit test checks this).
- New variants go in `world/src/world/continuity.ts`; keep them deterministic and add a row to `world-continuity.md`.
- New cross-tab events: keep payloads to strings, numbers and booleans, and document them in `cross-tab-protocol.md`.
- `?debug=1` shows variants, flags, tabs and the session path.

## Performance notes
- Initial load is the HTML shell, ~9 kB gzipped of JS, CSS, and one 960 px or 1800 px WebP of the room (preloaded by viewport). Everything else loads when you walk to it.
- Canvases cap device-pixel-ratio and pause when the tab is hidden. Particle life (channel 06) uses 420 particles; lower the default `n` in `simulations/particle-life.ts` if it stutters on slow phones.

## Accessibility
- Every place has an `h1` (visually hidden) and a description; transitions move focus to the new place and announce it.
- Hotspots are positioned buttons/links with names; the visible "ways out" mirror the important ones in plain text.
- Television programs have text equivalents in an `aria-live` region; the fragments field has a list index.
- Focus outlines are visible on every control.

## Versions
Each meaningful state of the world is tagged `vYYYY.MM.DD` (for example `v2026.12.05`) and listed in `CHANGELOG.md`. Earlier versions stay browsable from the tag's tree on GitHub, and `/before` keeps the founding version's words. To tag a release after merging:

```sh
git tag -a v2026.12.05 -m "the first version" && git push origin v2026.12.05
```
