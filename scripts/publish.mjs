// Copies the Vite build (.build/) into the repository root so GitHub Pages
// (deploying from the root of `main`) serves it. Every route gets its own
// index.html so direct links work; 404.html serves everything else.
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const build = join(root, '.build');
const manifestPath = join(root, 'published.json');
const ROUTES = [
  '/corridor',
  '/telephone',
  '/desert',
  '/desert/terminal',
  '/window',
  '/archive',
  '/staircase',
  '/fragments',
  '/tv',
  '/00',
  '/behind',
  '/outside',
  '/nothing',
  '/signal',
  '/before',
  '/after',
  '/credits',
  ...['00', '01', '02', '03', '04', '05', '06', '07', '55', '99'].map((c) => `/tv/${c}`),
  '/frame',
  '/home',
  '/c',
  '/mirror',
  '/institute',
  '/institute/papers',
  '/institute/objects',
  '/institute/correspondence',
  ...readFileSync(join(root, 'world/src/world/graph.ts'), 'utf8')
    .match(/PAPER_SLUGS = \[([^\]]*)\]/)[1]
    .match(/'[^']+'/g)
    .map((s) => `/institute/papers/${s.slice(1, -1)}`),
  '/unfinished',
  '/appointment',
];

if (!existsSync(join(build, 'index.html'))) throw new Error('run vite build first');

// Remove whatever the previous publish created.
if (existsSync(manifestPath)) {
  for (const p of JSON.parse(readFileSync(manifestPath, 'utf8')))
    rmSync(join(root, p), { recursive: true, force: true });
}

const created = ['index.html', '404.html', 'assets', 'favicon.svg', 'robots.txt', 'og.jpg', 'sitemap.xml'];
cpSync(build, root, { recursive: true });
const html = readFileSync(join(build, 'index.html'), 'utf8');
writeFileSync(join(root, '404.html'), html);
for (const route of ROUTES) {
  const dir = join(root, route.slice(1));
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), html);
  const top = route.split('/')[1];
  if (!created.includes(top)) created.push(top);
}
const visible = [
  '/',
  '/corridor',
  '/telephone',
  '/desert',
  '/window',
  '/archive',
  '/staircase',
  '/fragments',
  '/tv',
  '/credits',
];
writeFileSync(
  join(root, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${visible
    .map((p) => `  <url><loc>https://arpjw.com${p}</loc></url>`)
    .join('\n')}\n</urlset>\n`,
);
writeFileSync(
  manifestPath,
  JSON.stringify(
    created.filter((p) => existsSync(join(root, p))),
    null,
    2,
  ) + '\n',
);
console.log(`published ${ROUTES.length + 1} routes to the repository root`);
