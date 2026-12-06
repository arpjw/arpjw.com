# Deployment and the domain

## How it is served
GitHub Pages, **Deploy from a branch → `main` / root**. Pages serves the committed files as they are, so the built site lives in the repository root:

- `index.html`, `404.html`, `assets/`, `favicon.svg`, `og.jpg`, `robots.txt`, `sitemap.xml`
- one folder per route containing a copy of `index.html` (`corridor/`, `tv/03/`, …) so direct links return 200
- `CNAME` (`arpjw.com`) and `.nojekyll` (so folders are served unprocessed)

`scripts/publish.mjs` creates these from Vite's `.build/` output and records them in `published.json` so the next publish can remove stale files. Unknown paths get `404.html`, which boots the world and shows the "nowhere" place.

## Releasing
```sh
npm ci
npm run build           # typecheck → vite build → publish to root
npm test && npm run test:e2e
git add -A && git commit
```
Open a PR; CI checks types, lint, unit tests, that the committed build is current, and runs the browser tests. Merging to `main` deploys within a minute or two.

## Security headers
Pages cannot set response headers, so `world/index.html` carries a Content-Security-Policy meta tag: scripts, images, media and connections only from the site itself, no inline scripts, `object-src 'none'`, `form-action 'none'`, and a `no-referrer` policy. The site makes no network requests after load beyond its own lazy chunks and images.

## The domain
In the repository: **Settings → Pages → Custom domain → `arpjw.com`**, then tick **Enforce HTTPS** once the certificate is issued. At the DNS provider for `arpjw.com`, add only these records (from GitHub's documentation, "Managing a custom domain for your GitHub Pages site"):

| type | name | value |
| --- | --- | --- |
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| AAAA | @ | 2606:50c0:8000::153 |
| AAAA | @ | 2606:50c0:8001::153 |
| AAAA | @ | 2606:50c0:8002::153 |
| AAAA | @ | 2606:50c0:8003::153 |
| CNAME | www | arpjw.github.io |

Leave every other record (mail, verification TXT records) alone. Optionally verify the domain under GitHub **Settings → Pages (account level)** to prevent takeover.

## Moving hosts
The output is plain static files. Any static host works; point it at the repository root, or run `npm run build:only` and upload `.build/` with an SPA fallback to `index.html` (or the route folders as-is).
