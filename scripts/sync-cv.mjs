// Copies a CV PDF into public/cv.pdf, refusing one that contains a phone number or a stray email,
// and renders its pages to public/img/cv-page-N.webp for the CV page (needs pdftoppm on the PATH).
// Usage: npm run sync:cv -- <path-to-pdf> [public-email]
import { readFileSync, copyFileSync, writeFileSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { extractText } from 'unpdf';
import { findPrivateData } from './cv-privacy.mjs';

const [src, publicEmail = ''] = process.argv.slice(2);
if (!src) { console.error('Usage: npm run sync:cv -- <path-to-pdf> [public-email]'); process.exit(2); }
const { text } = await extractText(new Uint8Array(readFileSync(src)), { mergePages: true });
const found = findPrivateData(text, publicEmail);
if (found.length) {
  console.error('Refusing to publish: the PDF contains private data:\n  ' + found.join('\n  '));
  process.exit(1);
}

const tmp = mkdtempSync(join(tmpdir(), 'cv-'));
try {
  execFileSync('pdftoppm', ['-png', '-r', '220', src, join(tmp, 'page')]);
  const pngs = readdirSync(tmp).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
  for (const old of readdirSync('public/img').filter((f) => /^cv-page-\d+\.webp$/.test(f))) rmSync(join('public/img', old));
  const pages = [];
  for (const [i, png] of pngs.entries()) {
    const file = `cv-page-${i + 1}.webp`;
    const { width, height } = await sharp(join(tmp, png)).webp({ quality: 88 }).toFile(join('public/img', file));
    pages.push({ src: `/img/${file}`, width, height });
  }
  writeFileSync('src/data/cv-pages.json', JSON.stringify(pages, null, 2) + '\n');
  copyFileSync(src, 'public/cv.pdf');
  console.log(`Copied to public/cv.pdf, ${pages.length} page images written`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
