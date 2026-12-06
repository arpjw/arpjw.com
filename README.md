# arpjw.com

somewhere else.

A small static world of connected rooms: a room with a television left on, a corridor of doors, a telephone in the sea, a computer in the desert, a window, an archive, a staircase, and the inside of a head. It is served from the root of `main` by GitHub Pages.

## Running it

```sh
nvm use            # Node 22
npm ci
npm run dev        # http://localhost:5173, live reload
npm run build      # typecheck, build, and publish the site into the repository root
npm run preview    # serve the published root like GitHub Pages does (http://localhost:4173)
npm test           # unit tests
npm run test:e2e   # browser tests against the published root
npm run lint
```

`npm run build` must be run, and its output committed, before merging to `main`: GitHub Pages serves the committed files directly. CI fails if the published output is stale.

## Layout

| path                                               | what                                                         |
| -------------------------------------------------- | ------------------------------------------------------------ |
| `world/src/world/graph.ts`                         | every place, its route, and how it connects to others        |
| `world/src/scenes/`                                | one module per place, loaded on demand                       |
| `world/src/television/`                            | the TV, its channel registry, and procedural programs        |
| `world/src/content/`                               | words: fragments, archive objects, transmissions, recordings |
| `world/src/engine/`                                | router, local state, time, synthesised audio                 |
| `world/src/simulations/`                           | strange attractors, Lorenz system, particle life             |
| `world/public/`                                    | images and static files copied as-is                         |
| `scripts/`                                         | publish, preview server, asset optimisation                  |
| `index.html`, `assets/`, route folders, `404.html` | **generated** by `npm run build`; do not edit                |

## Documentation

- [World map](docs/world-map.md)
- [Adding things](docs/content-guide.md)
- [Assets and licences](docs/asset-manifest.md)
- [Deployment and the domain](docs/deployment.md)
- [Maintenance, privacy, accessibility, versions](docs/maintenance.md)
- [Creative research](docs/creative-research.md)
