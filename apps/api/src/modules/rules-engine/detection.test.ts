import { describe, expect, it } from 'vitest';
import { BUDGET_THRESHOLD, detectBudgetSignal, hasOverdueTasks } from './detection.js';
import { draftNextAction } from './next-action.js';

describe('detectBudgetSignal', () => {
  it.each([
    [79, 100, null],
    [80, 100, 'BUDGET_SEUIL'],
    [100, 100, 'BUDGET_SEUIL'],
    [101, 100, 'BUDGET_DEPASSE'],
    [0, 0, null],
    [1, 0, 'BUDGET_DEPASSE'],
  ])('%d dépensés sur un budget de %d : %s', (depenses, budget, expected) => {
    expect(detectBudgetSignal(depenses, budget)).toBe(expected);
  });

  it('expose le seuil du cahier des charges', () => {
    expect(BUDGET_THRESHOLD).toBe(0.8);
  });
});

describe('hasOverdueTasks', () => {
  const now = new Date('2026-09-25T00:00:00.000Z');

  it('détecte une tâche à faire en retard', () => {
    expect(
      hasOverdueTasks([{ status: 'A_FAIRE', dueDate: new Date('2026-09-24T00:00:00.000Z') }], now),
    ).toBe(true);
  });

  it('ignore les tâches faites ou sans échéance', () => {
    expect(
      hasOverdueTasks(
        [
          { status: 'FAIT', dueDate: new Date('2026-09-24T00:00:00.000Z') },
          { status: 'A_FAIRE', dueDate: null },
        ],
        now,
      ),
    ).toBe(false);
  });
});

describe('draftNextAction', () => {
  it('propose une action budget', () => {
    expect(draftNextAction({ type: 'BUDGET_DEPASSE' }).title).toBe('Revoir le budget du projet');
  });

  it('distingue un budget bientôt épuisé', () => {
    expect(draftNextAction({ type: 'BUDGET_SEUIL' }).title).toBe('Surveiller le budget du projet');
  });

  it('propose une action tâche en retard', () => {
    expect(draftNextAction({ type: 'TACHE_RETARD' }).title).toBe('Traiter les tâches en retard');
  });
});
