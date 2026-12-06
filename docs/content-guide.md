# Adding things

Everything is plain TypeScript data. No CMS, no build-time content pipeline.

## A fragment
Add an object to `world/src/content/fragments.ts`:

```ts
{ id: 'f033', kind: 'note', text: 'one line, or several\nseparated by newlines', motifs: ['water'], aside: 'optional', leadsTo: '/telephone' }
```
`kind` is one of `note | question | equation | list | quote | drawing | record`. Fragments sharing a motif are joined by threads in the field. Ids must be unique (tested).

## An archive object
Add to `artifacts` in `world/src/content/archive.ts`. `x`/`y` are percentages of the desk. `image` is a scene name (e.g. `room-960`) or an absolute path under `world/public`. `requires` hides it until a discovery id exists.

## A channel
Add a `Channel` to `world/src/television/channels.ts` with a two-digit `number`, `name`, `description` (the text equivalent, read aloud by screen readers), optional `bed` (a synthesised sound), and a `program(ctx)` that returns `{ frame(t, dt) }` drawing to a 2D canvas. Add its number to `ROUTES` in `scripts/publish.mjs` and to the channel list in `graph.ts` so it gets a direct URL.

## A place
1. Write `world/src/scenes/<name>.ts` exporting `mount(ctx: SceneContext)`. Use `stage()` for a photograph with hotspots, `caption()` and `exits()` for the quiet text and ways out. Use `ctx.loop`, `ctx.setTimer`, and `ctx.onCleanup` so nothing outlives the visit.
2. Add a node to `places` in `world/src/world/graph.ts` with its path, title, description, connections, and `load: () => import('../scenes/<name>')`.
3. Add the path to `ROUTES` in `scripts/publish.mjs`.
4. Make sure it connects back to something; the tests check.

## A picture
Put the original in `world/public/assets/scenes/`, then `npm run assets` to make `name.webp` and `name-960.webp`. Record where it came from in `docs/asset-manifest.md`. Hotspot boxes are `[left, top, width, height]` in percent of the image.

## A recording
Add a local file under `world/public/assets/audio/` and an entry in `world/src/content/recordings.ts` with its provenance and licence. Never autoplay it.

## Tone
Sparse. Lowercase is fine. No biography, no claims about real events that did not happen, no names of companies or projects. If something needs explaining, it probably needs cutting.
