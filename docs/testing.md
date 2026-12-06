# Testing

```
npm run typecheck   # tsc --noEmit
npm run lint        # eslint
npm run test        # vitest unit tests
npm run build       # typecheck + vite build + publish to repo root
npx playwright test # desktop and mobile end-to-end, against node scripts/serve.mjs on :4173
```

## Unit (`tests/unit`)

- world graph, routes, aliases, static paths, paper slugs
- cross-tab presence: malformed messages, eldest tab, hand-over on close, stale peers, targeted events, no-transport fallback
- continuity variants: uniqueness, determinism, window-faces-room condition, session path matching
- telephone exchange: ten or more distinct numbers, emergency numbers never pretend to connect, 2046
- state migration from v1, flag sanitising
- registry, papers, unfinished things, appointment date and commitment format, music
- browser surprises (typed words, favicons), desert computer

## End-to-end (`tests/e2e`)

Phase I coverage plus `anomaly.spec.ts`:

- all hidden Phase II routes load directly
- two room tabs: only one has the television; closing it hands the television over
- television power in one tab reaches the room in another
- dialling 001 rings another tab; answering connects
- 2046 leads to the Appointment with its three required sentences
- recursive room is clamped, back/forward work, and it can be left
- Institute paper and PDF are labelled as fiction
- desert computer starts the old computer, whose browser shows the home page
- the site works with `localStorage` and `sessionStorage` throwing

`errands.spec.ts` covers the five later additions from their normal entry points:

- cassette taken to the booth, left, recorded by leaving, retrieved, side B played (three knocks), knocks under the water on return; side A still leads to channel 01
- ticket punches only after channel 04, stays punched after reload; channel 04 then departs and the bench passes the window
- carbon copy uncovered by keyboard (persisting after reload) and by pointer rubbing
- sitting once, the number under the sill, recovery at the window, dialling 746, the chair still moving the television
- print media for the room, the booth and The Chair Problem (paper text, dents, PDF link), plus a Save-as-PDF render with background graphics off
- forget clears the new state

`tests/unit/errands.test.ts` covers the state transitions in `world/src/world/errands.ts`.

`perplex.spec.ts` covers the six oddities after that: the cup's three phases (by backdating `cup:placed`), the other visitor on the third session (once only, marked at `/fragments`), the second door appearing only after a real narrowing and leading to an unbuilt page, a missing path built an hour later (with a 404 status both times), the selection-only line and its discovery, and the calendar file's date, location and `text/calendar` type. `tests/unit/perplex.test.ts` covers the rules in `world/src/world/perplex.ts`.

Clocks are mocked with `?t=`. Reduced motion is emulated in the Phase II suite.
