import { expect, test } from 'vitest';
// @ts-expect-error plain JS module
import { findPrivateData } from '../../scripts/cv-privacy.mjs';

test('finds phone numbers and stray emails, ignores dates', () => {
  expect(findPrivateData('call +20 100 000 0000', 'a@b.co')).toHaveLength(1);
  expect(findPrivateData('Oct 2020 to Jun 2025, GPA 3.5, 100,000 images', 'a@b.co')).toEqual([]);
  expect(findPrivateData('x@y.co and a@b.co', 'a@b.co')).toEqual(['x@y.co']);
});
