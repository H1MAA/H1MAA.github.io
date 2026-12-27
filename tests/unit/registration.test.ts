import { expect, test } from 'vitest';
import { applyTransform, fitBox, parseRegistration, viewPoint } from '../../src/lib/registration';

const I = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const base = { version: 1, source: { repo: 'r', commit: 'abc1234', scene: 's', object: 'o', exportedAt: 't' }, model: [[0, 0, 0]], scene: [[0, 0, 1]], matches: [], ransac: [], icp: [], final: I };

test('applyTransform translates and rotates', () => {
  expect(applyTransform([1, 0, 0, 0.1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], [0, 0, 0])).toEqual([0.1, 0, 0]);
  expect(applyTransform([0, -1, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], [1, 0, 0])).toEqual([0, 1, 0]);
});
test('viewPoint with no rotation keeps x and y around the centre', () => {
  expect(viewPoint([1, 2, 3], [0, 0, 3], 0, 0)).toEqual([1, 2]);
});
test('fitBox maps the extremes inside the padded box', () => {
  const m = fitBox([[0, 0], [10, 5]], 120, 60, 10);
  expect(m([0, 0])).toEqual([20, 10]); // aspect kept, so centred horizontally
  expect(m([10, 5])).toEqual([100, 50]);
});
test('parseRegistration accepts v1 and rejects bad shapes', () => {
  expect(parseRegistration(base).version).toBe(1);
  expect(() => parseRegistration({ ...base, version: 2 })).toThrow();
  expect(() => parseRegistration({ ...base, model: Array(401).fill([0, 0, 0]) })).toThrow();
  expect(() => parseRegistration({ ...base, final: [1] })).toThrow();
});

import { frameAt, startTransform } from '../../src/lib/registration';
const anim = { ...base, model: [[0, 0, 0], [0.1, 0, 0]], ransac: [{ T: I, inliers: 1 }, { T: I, inliers: 2 }], icp: [I, I], final: I };
test('frameAt walks the stages in order and ends at the final pose with full axes', () => {
  const stages = [0, 0.2, 0.45, 0.75, 0.95].map((f) => frameAt(anim as never, f * 3500).stage);
  expect(stages).toEqual(['points', 'matches', 'ransac', 'icp', 'final']);
  const end = frameAt(anim as never, 3500);
  expect(end.T).toEqual(I);
  expect(end.axes).toBe(1);
  expect(frameAt(anim as never, 0).modelAlpha).toBe(0);
});
test('ransac frames step through each hypothesis', () => {
  const seen = new Set([0.31, 0.4, 0.5, 0.59].map((f) => frameAt(anim as never, f * 3500).hypothesis));
  expect(seen).toEqual(new Set([0, 1]));
});
test('startTransform starts from the first RANSAC hypothesis, else moves the model aside', () => {
  const T1 = [1, 0, 0, 0.5, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  expect(startTransform({ ...anim, ransac: [{ T: T1, inliers: 3 }] } as never)).toEqual(T1);
  expect(startTransform({ ...anim, ransac: [] } as never)[3]).toBeCloseTo(-0.16);
});
