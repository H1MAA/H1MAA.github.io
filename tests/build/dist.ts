// Reads the built site in dist/ for the build checks and the e2e route list.
import { readFileSync, globSync } from 'node:fs';
import { parse, type HTMLElement } from 'node-html-parser';

export interface Page { route: string; file: string; html: string; text: string; root: HTMLElement; }

export function listHtml(distDir = 'dist'): string[] {
  return globSync(`${distDir}/**/*.html`).map((f) => f.replaceAll('\\', '/')).sort();
}

export function toRoute(file: string, distDir = 'dist'): string {
  const rel = file.slice(distDir.length);
  if (rel.endsWith('/index.html')) return rel.slice(0, -'index.html'.length);
  return rel;
}

export function loadPages(distDir = 'dist'): Page[] {
  return listHtml(distDir).map((file) => {
    const html = readFileSync(file, 'utf8');
    const root = parse(html);
    const body = parse(html).querySelector('body');
    body?.querySelectorAll('script, style').forEach((n) => n.remove());
    const text = (body?.text ?? '').replace(/\s+/g, ' ');
    return { route: toRoute(file, distDir), file, html, text, root };
  });
}

export function listRoutes(distDir = 'dist'): string[] {
  return listHtml(distDir).map((f) => toRoute(f, distDir));
}
