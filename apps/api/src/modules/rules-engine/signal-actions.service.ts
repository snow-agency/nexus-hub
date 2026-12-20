import type { NextAction, Signal } from '@prisma/client';
import { prisma } from '../../db/prisma.js';
import { rankSignals } from './arbitration.js';

export interface SignalToAddress {
  signal: Signal;
  /** Action déjà proposée pour ce signal, s'il y en a une. */
  proposed: NextAction | null;
}

/**
 * Signal le plus prioritaire que l'utilisateur n'a pas encore traité. Un signal dont l'action est
 * faite ou ignorée laisse la place au suivant : il ne doit pas masquer les autres.
 */
export async function findSignalToAddress(signaux: Signal[]): Promise<SignalToAddress | null> {
  if (signaux.length === 0) return null;

  const actions = await prisma.nextAction.findMany({
    where: { signalId: { in: signaux.map((signal) => signal.id) } },
  });

  for (const signal of rankSignals(signaux)) {
    const signalActions = actions.filter((action) => action.signalId === signal.id);
    const proposed = signalActions.find((action) => action.status === 'PROPOSEE') ?? null;

    if (proposed || signalActions.length === 0) {
      return { signal, proposed };
    }
  }

  return null;
}
