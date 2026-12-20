import type { Signal, SignalSeverity, SignalType } from '@prisma/client';
import { prisma } from '../../db/prisma.js';
import { startOfToday } from '../../shared/dates.js';
import { detectBudgetSignal } from './detection.js';

const SEVERITY: Record<SignalType, SignalSeverity> = {
  BUDGET_DEPASSE: 'HAUTE',
  BUDGET_SEUIL: 'MOYENNE',
  TACHE_RETARD: 'MOYENNE',
};

const ALL_TYPES = Object.keys(SEVERITY) as SignalType[];

async function detectActiveTypes(projectId: string, now: Date): Promise<SignalType[]> {
  const [project, depenses, overdueTasks] = await Promise.all([
    prisma.project.findUnique({ where: { id: projectId }, select: { budgetTotal: true } }),
    prisma.transaction.aggregate({
      where: { projectId, type: 'DEPENSE' },
      _sum: { amount: true },
    }),
    prisma.task.count({
      where: { projectId, status: 'A_FAIRE', dueDate: { lt: startOfToday(now) } },
    }),
  ]);

  if (!project) return [];

  const types: SignalType[] = [];
  const budgetSignal = detectBudgetSignal(
    Number(depenses._sum.amount ?? 0),
    Number(project.budgetTotal),
  );

  if (budgetSignal) types.push(budgetSignal);
  if (overdueTasks > 0) types.push('TACHE_RETARD');

  return types;
}

/** Met les signaux du projet en accord avec ses données et renvoie les signaux actifs. */
export async function runDetection(projectId: string, now = new Date()): Promise<Signal[]> {
  const activeTypes = await detectActiveTypes(projectId, now);

  await prisma.signal.updateMany({
    where: {
      projectId,
      resolved: false,
      type: { in: ALL_TYPES.filter((type) => !activeTypes.includes(type)) },
    },
    data: { resolved: true },
  });

  if (activeTypes.length > 0) {
    // L'index unique « signals_active_unique » écarte les signaux déjà actifs, même créés en parallèle.
    await prisma.signal.createMany({
      data: activeTypes.map((type) => ({ projectId, type, severity: SEVERITY[type] })),
      skipDuplicates: true,
    });
  }

  return prisma.signal.findMany({
    where: { projectId, resolved: false },
    orderBy: { detectedAt: 'desc' },
  });
}
