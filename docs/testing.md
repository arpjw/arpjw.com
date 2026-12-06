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

Clocks are mocked with `?t=`. Reduced motion is emulated in the Phase II suite.
