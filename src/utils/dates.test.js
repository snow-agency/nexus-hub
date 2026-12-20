import { describe, expect, it } from 'vitest';
import { isPastDay, toDay } from './dates.js';

const NOW = new Date('2026-12-20T15:30:00.000Z');

describe('isPastDay', () => {
  it.each([
    ['2026-12-19T00:00:00.000Z', true],
    ['2026-12-20T00:00:00.000Z', false],
    ['2026-12-21T00:00:00.000Z', false],
    [null, false],
  ])('%s : %s', (value, expected) => {
    expect(isPastDay(value, NOW)).toBe(expected);
  });
});

describe('toDay', () => {
  it('renvoie une chaîne vide sans date', () => {
    expect(toDay(null)).toBe('');
  });
});
