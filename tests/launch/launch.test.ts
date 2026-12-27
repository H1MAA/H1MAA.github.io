// Launch gate: fails until placeholder copy, owner markers and previews are gone and the CV is clean.
import { expect, test } from 'vitest';
import { existsSync, readFileSync, globSync } from 'node:fs';
import { extractText } from 'unpdf';
// @ts-expect-error plain JS module
import { findPrivateData } from '../../scripts/cv-privacy.mjs';
import { SHOW_THEME_PREVIEWS } from '../../src/site.config';

const content = globSync('src/{content,data}/**/*.{mdx,md,json}');

test('no draft copy remains', () => {
  for (const f of content) expect(readFileSync(f, 'utf8'), f).not.toMatch(/"?copy"?:\s*"?draft/);
});
test('no placeholder or OWNER markers remain', () => {
  for (const f of [...content, ...globSync('src/**/*.astro')]) expect(readFileSync(f, 'utf8'), f).not.toMatch(/Placeholder|OWNER:/);
});
test('theme previews are off', () => {
  expect(SHOW_THEME_PREVIEWS).toBe(false);
});
test('CV exists and has no private data', async () => {
  expect(existsSync('public/cv.pdf')).toBe(true);
  const { text } = await extractText(new Uint8Array(readFileSync('public/cv.pdf')), { mergePages: true });
  expect(findPrivateData(text, 'ibra.mohamed942@gmail.com')).toEqual([]);
});
test('the CV page shows every page of the PDF', async () => {
  const { totalPages } = await extractText(new Uint8Array(readFileSync('public/cv.pdf')));
  const pages: { src: string }[] = JSON.parse(readFileSync('src/data/cv-pages.json', 'utf8'));
  expect(pages).toHaveLength(totalPages);
  for (const p of pages) expect(existsSync(`public${p.src}`), p.src).toBe(true);
});
