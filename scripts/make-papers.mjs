// Typesets the Institute's working papers as small, dependency-free PDFs.
// Every PDF says it is fiction on its first page and in its metadata.
// Run: node --experimental-strip-types scripts/make-papers.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FICTION_NOTICE, INSTITUTE, papers } from '../world/src/content/papers.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'world/public/institute/papers');
mkdirSync(out, { recursive: true });

const W = 595, H = 842, M = 72;
const WIN = { '’': 0o222, '‘': 0o221, '“': 0o223, '”': 0o224, '–': 0o226, '—': 0o227, '…': 0o205, '·': 0o267, 'é': 0o351, '×': 0o327, '°': 0o260, '−': 0x2d };

/** Encodes text as a PDF literal string in WinAnsi. */
function lit(s) {
  let r = '';
  for (const ch of s) {
    if (ch === '(' || ch === ')' || ch === '\\') r += '\\' + ch;
    else if (WIN[ch] !== undefined) r += WIN[ch] < 128 ? String.fromCharCode(WIN[ch]) : '\\' + WIN[ch].toString(8);
    else if (ch.charCodeAt(0) < 128) r += ch;
    else r += '?';
  }
  return `(${r})`;
}

/** Rough Times width: good enough for ragged-right setting. */
const width = (s, size) => [...s].reduce((a, c) => a + (/[il.,;:'!|ftrj ]/.test(c) ? 0.3 : /[mwMW]/.test(c) ? 0.8 : /[A-Z]/.test(c) ? 0.66 : 0.5), 0) * size;

function wrap(text, size, max) {
  const lines = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (width(next, size) > max && line) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

function typeset(p) {
  const pages = [[]];
  let y = H - M;
  const put = (text, { size = 11, font = 'F1', gap = 4, indent = 0 } = {}) => {
    for (const l of wrap(text, size, W - 2 * M - indent)) {
      if (y - size < M + 30) {
        pages.push([]);
        y = H - M;
      }
      pages.at(-1).push(`BT /${font} ${size} Tf ${M + indent} ${y - size} Td ${lit(l)} Tj ET`);
      y -= size + gap;
    }
  };
  const space = (n) => (y -= n);
  put(FICTION_NOTICE, { size: 8, font: 'F2' });
  space(18);
  put(`${INSTITUTE} · ${p.number}`, { size: 9, font: 'F2' });
  space(10);
  put(p.title, { size: 18, gap: 6 });
  space(4);
  put(p.authors, { size: 11, font: 'F2' });
  put(`Received ${p.received}. Status: ${p.status}.`, { size: 9, font: 'F2' });
  space(16);
  put('Abstract', { size: 10, font: 'F3' });
  put(p.abstract, { size: 10, indent: 18 });
  put(`Keywords: ${p.keywords.join(', ')}`, { size: 9, font: 'F2', indent: 18 });
  space(12);
  for (const s of p.sections ?? []) {
    space(6);
    put(s.heading, { size: 12, font: 'F3' });
    for (const para of s.paragraphs) {
      put(para);
      space(5);
    }
  }
  if (p.figure) {
    space(8);
    put(`Figure ${p.figure.id}. ${p.figure.caption}`, { size: 9, font: 'F2', indent: 18 });
  }
  if (p.notes?.length) {
    space(10);
    put('Notes', { size: 10, font: 'F3' });
    p.notes.forEach((n, i) => put(`${i + 1}. ${n}`, { size: 9 }));
  }
  return pages.map((ops, i) =>
    [...ops, `BT /F2 8 Tf ${M} ${M - 20} Td ${lit(`arpjw.com/institute · fiction · ${i + 1} of ${pages.length}`)} Tj ET`].join('\n'),
  );
}

function pdf(p) {
  const streams = typeset(p);
  const objs = [];
  const add = (s) => objs.push(s) && objs.length;
  const catalog = add(null);
  const pagesId = add(null);
  const fonts = ['Times-Roman', 'Times-Italic', 'Times-Bold'].map((f) => add(`<< /Type /Font /Subtype /Type1 /BaseFont /${f} /Encoding /WinAnsiEncoding >>`));
  const kids = streams.map((s) => {
    const c = add(`<< /Length ${Buffer.byteLength(s, 'latin1')} >>\nstream\n${s}\nendstream`);
    return add(
      `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${W} ${H}] /Contents ${c} 0 R /Resources << /Font << /F1 ${fonts[0]} 0 R /F2 ${fonts[1]} 0 R /F3 ${fonts[2]} 0 R >> >> >>`,
    );
  });
  objs[catalog - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
  objs[pagesId - 1] = `<< /Type /Pages /Kids [${kids.map((k) => `${k} 0 R`).join(' ')}] /Count ${kids.length} >>`;
  const info = add(
    `<< /Title ${lit(`${p.title} (fiction)`)} /Author ${lit(`${p.authors} (fictional)`)} /Subject ${lit(FICTION_NOTICE)} /Keywords ${lit('fiction, arpjw.com, not a real institute')} /Creator (arpjw.com) /Producer (scripts/make-papers.mjs) /CreationDate (D:20261205000000Z) >>`,
  );
  let body = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n';
  const offsets = [];
  objs.forEach((o, i) => {
    offsets.push(Buffer.byteLength(body, 'latin1'));
    body += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  const xref = Buffer.byteLength(body, 'latin1');
  body += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}`;
  body += `trailer\n<< /Size ${objs.length + 1} /Root ${catalog} 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(body, 'latin1');
}

let n = 0;
for (const p of papers.filter((p) => p.pdf)) {
  writeFileSync(join(out, `${p.slug}.pdf`), pdf(p));
  n++;
}
console.log(`typeset ${n} papers`);
