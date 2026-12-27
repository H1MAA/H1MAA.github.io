import { describe, expect, test } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { loadPages } from './dist';

const pages = loadPages();
const indexed = pages.filter((p) => !p.root.querySelector('meta[name="robots"][content*="noindex"]'));

describe.each(pages)('$route', (p) => {
  test('title, description, canonical, og:image', () => {
    expect(p.root.querySelector('title')?.text.trim()).toBeTruthy();
    expect(p.root.querySelector('meta[name="description"]')?.getAttribute('content')?.length ?? 0).toBeGreaterThan(40);
    expect(p.root.querySelector('link[rel="canonical"]')?.getAttribute('href')).toMatch(/^https:\/\//);
    const og = p.root.querySelector('meta[property="og:image"]')?.getAttribute('content') ?? '';
    expect(existsSync(`dist${new URL(og).pathname}`), og).toBe(true);
  });
});

test('titles of indexed pages are unique', () => {
  const titles = indexed.map((p) => p.root.querySelector('title')!.text);
  expect(new Set(titles).size).toBe(titles.length);
});

test('sitemap lists real pages only', () => {
  const xml = readFileSync('dist/sitemap-0.xml', 'utf8');
  expect(xml).toContain('/work/freeze/');
  expect(xml).not.toContain('/preview/');
});

test('home has Person data with links', () => {
  const home = pages.find((p) => p.route === '/')!;
  const ld = JSON.parse(home.root.querySelector('script[type="application/ld+json"]')!.text);
  expect(ld['@type']).toBe('Person');
  expect(ld.sameAs).toContain('https://github.com/H1MAA');
});
