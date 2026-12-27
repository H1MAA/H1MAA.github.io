// The owner's writing rules, checked on every built page.
import { describe, expect, test } from 'vitest';
import { loadPages } from './dist';

export const BANNED: { name: string; pattern: RegExp; in: 'text' | 'html' }[] = [
  { name: 'en or em dash', pattern: /[\u2013\u2014]/, in: 'text' },
  { name: 'curly quotes', pattern: /[\u2018\u2019\u201C\u201D]/, in: 'text' },
  { name: 'banned words', pattern: /\b(passionate|leverag\w*|elevat\w*)\b/i, in: 'text' },
  { name: '10x claim', pattern: /\b10\s?[x\u00D7]\b/i, in: 'text' },
  { name: 'excluded names', pattern: /Connect[- ]?Four/i, in: 'text' }, // ML4SCI may be named since 2026-12-25
  { name: 'arrow', pattern: /\u2192/, in: 'html' },
  { name: 'middle-dot meta', pattern: / \u00B7 /, in: 'text' },
  { name: 'phone number', pattern: /\+\d[\d\s().-]{8,}\d/, in: 'text' },
];

describe.each(loadPages())('$route', (page) => {
  test.each(BANNED)('no $name', ({ pattern, in: where }) => {
    expect(where === 'html' ? page.html : page.text).not.toMatch(pattern);
  });
});
