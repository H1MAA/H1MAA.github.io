import { describe, expect, test } from 'vitest';
import { monthYear, projectHref, sortProjects } from '../../src/lib/format';

describe('format helpers', () => {
  test('monthYear', () => {
    expect(monthYear('2025-09')).toBe('Sep 2025');
    expect(monthYear('2020')).toBe('2020');
    expect(monthYear('now')).toBe('now');
  });
  test('sortProjects keeps set order and copies', () => {
    const xs = [{ data: { order: 3 } }, { data: { order: 1 } }, { data: { order: 2 } }];
    const out = sortProjects(xs);
    expect(out.map((x) => x.data.order)).toEqual([1, 2, 3]);
    expect(xs[0].data.order).toBe(3);
  });
  test('projectHref', () => {
    expect(projectHref('/', 'freeze', true)).toBe('/work/freeze/');
    expect(projectHref('/preview/terminal/', 'freeze', true)).toBe('/preview/terminal/work/freeze/');
    expect(projectHref('/', 'gps-denied', false)).toBeNull();
  });
});

import { groupBy } from '../../src/lib/format';
test('groupBy keeps group and item order', () => {
  const xs = [{ group: 'Work', n: 1 }, { group: 'Student teams', n: 2 }, { group: 'Student teams', n: 3 }];
  expect(groupBy(xs).map((g) => [g.group, g.items.map((i) => i.n)])).toEqual([['Work', [1]], ['Student teams', [2, 3]]]);
});

import { frameId } from '../../src/lib/format';
test('frameId writes names like frame ids', () => {
  expect(frameId('Student teams')).toBe('student_teams');
  expect(frameId('gps-denied')).toBe('gps_denied');
  expect(frameId('Work')).toBe('work');
});
