export const BUDGET_THRESHOLD = 0.8;

export type BudgetSignalType = 'BUDGET_DEPASSE' | 'BUDGET_SEUIL';

/** Alerte budgétaire correspondant aux dépenses, ou `null` si tout va bien. */
export function detectBudgetSignal(
  totalDepenses: number,
  budgetTotal: number,
): BudgetSignalType | null {
  if (totalDepenses > budgetTotal) return 'BUDGET_DEPASSE';
  if (budgetTotal > 0 && totalDepenses >= budgetTotal * BUDGET_THRESHOLD) return 'BUDGET_SEUIL';
  return null;
}

export function hasOverdueTasks(
  tasks: Array<{ status: string; dueDate: Date | null }>,
  now: Date,
): boolean {
  return tasks.some(
    (task) => task.status === 'A_FAIRE' && task.dueDate !== null && task.dueDate < now,
  );
}
