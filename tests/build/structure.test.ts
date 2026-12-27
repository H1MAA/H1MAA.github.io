import { describe, expect, test } from 'vitest';
import { existsSync, readFileSync, globSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { loadPages } from './dist';

describe.each(loadPages())('$route', (p) => {
  test('one h1, lang, skip link, main landmark', () => {
    expect(p.root.querySelectorAll('h1')).toHaveLength(1);
    expect(p.root.querySelector('html')?.getAttribute('lang')).toBe('en');
    expect(p.root.querySelector('a.skip')?.getAttribute('href')).toBe('#main');
    expect(p.root.querySelectorAll('main#main')).toHaveLength(1);
  });
  test('no JavaScript except the live figure and the Frames motion', () => {
    const scripts = p.root.querySelectorAll('script:not([type="application/ld+json"]):not([type="application/json"])');
    if (!p.root.querySelector('figure.live-reg, [data-frame]')) expect(scripts).toHaveLength(0);
    for (const sc of scripts) expect(sc.getAttribute('src') ?? '', 'only the bundled figure player').toMatch(/^\/_astro\/.*\.js$/);
    const js = scripts.map((sc) => sc.getAttribute('src')!).filter(Boolean).reduce((n, src) => n + gzipSync(readFileSync(`dist${src}`)).length, 0);
    expect(js).toBeLessThan(100_000);
  });
  test('internal links are well formed and land on a built file', () => {
    for (const a of p.root.querySelectorAll('a[href^="/"]')) {
      const href = a.getAttribute('href')!;
      expect(href, href).toMatch(/(\/|\.\w+|#[\w-]+)$/);
      const path = href.split('#')[0];
      const target = path.endsWith('/') ? `dist${path}index.html` : `dist${path}`;
      if (path !== '/cv.pdf') expect(existsSync(target), `${href} -> ${target}`).toBe(true);
    }
  });
  test('no leaked empty values', () => {
    expect(p.text).not.toMatch(/\b(undefined|null|NaN)\b|\[object Object\]/);
  });
  test('images have alt text', () => {
    for (const img of p.root.querySelectorAll('img')) expect(img.getAttribute('alt')?.trim().length ?? 0).toBeGreaterThan(3);
  });
  test('HTML plus CSS stays under 60 KB gzipped', () => {
    let size = gzipSync(p.html).length;
    for (const l of p.root.querySelectorAll('link[rel="stylesheet"]')) {
      const f = `dist${l.getAttribute('href')}`;
      if (existsSync(f)) size += gzipSync(readFileSync(f)).length;
    }
    expect(size).toBeLessThan(60_000);
  });
});

test('at most four font files', () => {
  expect(globSync('dist/_astro/fonts/*.woff2').length).toBeLessThanOrEqual(4);
});
