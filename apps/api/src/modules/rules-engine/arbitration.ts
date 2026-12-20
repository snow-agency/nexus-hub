import { Signal, SignalSeverity } from '@prisma/client';

const severityScore: Record<SignalSeverity, number> = {
  HAUTE: 3,
  MOYENNE: 2,
  BASSE: 1,
};

/** Signaux du plus au moins prioritaire : sévérité, puis ancienneté. */
export function rankSignals<T extends Signal>(signaux: T[]): T[] {
  return [...signaux].sort(
    (a, b) =>
      severityScore[b.severity] - severityScore[a.severity] ||
      a.detectedAt.getTime() - b.detectedAt.getTime(),
  );
}

export function pickPrioritySignal(signaux: Signal[]): Signal | null {
  return rankSignals(signaux)[0] ?? null;
}
