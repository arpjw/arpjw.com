// Prints the SHA-256 digest of a private file, for content/appointment.ts.
// The file itself must never be committed. usage: node scripts/commit.mjs <file>
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const file = process.argv[2];
if (!file) {
  console.error('usage: node scripts/commit.mjs <private file>');
  process.exit(1);
}
console.log(createHash('sha256').update(readFileSync(file)).digest('hex'));
