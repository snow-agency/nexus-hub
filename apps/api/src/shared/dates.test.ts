import { describe, expect, it } from 'vitest';
import { startOfToday } from './dates.js';

describe('startOfToday', () => {
  const today = startOfToday(new Date('2026-12-20T15:30:00.000Z'));

  it('ne considère pas une échéance du jour comme dépassée', () => {
    expect(new Date('2026-12-20T00:00:00.000Z') < today).toBe(false);
  });

  it("considère l'échéance de la veille comme dépassée", () => {
    expect(new Date('2026-12-19T00:00:00.000Z') < today).toBe(true);
  });
});
