// Turns source images into the two WebP sizes the world uses.
// usage: npm run assets -- path/to/source.jpg [name]   (writes world/public/assets/scenes/name{,-960}.webp)
import sharp from 'sharp';
import { basename, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const [src, name = basename(src ?? '', extname(src ?? ''))] = process.argv.slice(2);
if (!src) {
  console.error('usage: npm run assets -- <source image> [name]');
  process.exit(1);
}
const out = join(fileURLToPath(new URL('..', import.meta.url)), 'world/public/assets/scenes');
await sharp(src)
  .resize({ width: 1800, withoutEnlargement: true })
  .webp({ quality: 74 })
  .toFile(join(out, `${name}.webp`));
await sharp(src)
  .resize({ width: 960 })
  .webp({ quality: 70 })
  .toFile(join(out, `${name}-960.webp`));
console.log(`wrote ${name}.webp and ${name}-960.webp`);
