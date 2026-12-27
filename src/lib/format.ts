// Pure helpers shared by both themes (no Astro imports, so unit tests can load them).
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2025-09" -> "Sep 2025"; "2025" and "now" pass through. */
export function monthYear(d: string): string {
  const m = /^(\d{4})-(\d{2})$/.exec(d);
  return m ? `${MONTHS[Number(m[2]) - 1]} ${m[1]}` : d;
}

/** Projects in their set order. Returns a new array. */
export function sortProjects<T extends { data: { order: number } }>(items: T[]): T[] {
  return [...items].sort((a, b) => a.data.order - b.data.order);
}

/** A project's page under a base ("/" or "/preview/terminal/"), or null when it has none. */
export function projectHref(base: string, id: string, hasPage: boolean): string | null {
  return hasPage ? `${base}work/${id}/` : null;
}

/** True when a file exists under public/, so templates can show a placeholder instead. */
export function hasImage(src: string): boolean {
  return existsSync(join(process.cwd(), 'public', src));
}

/** Groups items by their `group` field, keeping first-seen group order and item order. */
export function groupBy<T extends { group: string }>(items: T[]): { group: string; items: T[] }[] {
  const out: { group: string; items: T[] }[] = [];
  for (const it of items) {
    const g = out.find((o) => o.group === it.group);
    if (g) g.items.push(it); else out.push({ group: it.group, items: [it] });
  }
  return out;
}

/** "Student teams" -> "student_teams": section and project names written like robotics frame ids. */
export function frameId(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
}
