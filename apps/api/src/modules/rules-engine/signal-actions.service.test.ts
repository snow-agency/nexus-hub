import type { Signal } from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ findMany: vi.fn() }));

vi.mock('../../db/prisma.js', () => ({ prisma: { nextAction: { findMany: mocks.findMany } } }));

import { findSignalToAddress } from './signal-actions.service.js';

const detectedAt = new Date('2026-12-01T10:00:00.000Z');
const budget = { id: 'budget', severity: 'HAUTE', detectedAt } as Signal;
const retard = { id: 'retard', severity: 'MOYENNE', detectedAt } as Signal;

describe('findSignalToAddress', () => {
  beforeEach(() => {
    mocks.findMany.mockReset().mockResolvedValue([]);
  });

  it('choisit le signal le plus prioritaire', async () => {
    expect(await findSignalToAddress([retard, budget])).toEqual({ signal: budget, proposed: null });
  });

  it("renvoie l'action déjà proposée", async () => {
    const proposed = { id: 'a', signalId: 'budget', status: 'PROPOSEE' };
    mocks.findMany.mockResolvedValue([proposed]);

    expect(await findSignalToAddress([budget])).toEqual({ signal: budget, proposed });
  });

  it.each(['FAITE', 'IGNOREE'])('passe au signal suivant quand l’action est %s', async (status) => {
    mocks.findMany.mockResolvedValue([{ id: 'a', signalId: 'budget', status }]);

    expect((await findSignalToAddress([budget, retard]))?.signal).toBe(retard);
  });

  it('ne renvoie rien quand tout est traité ou sans signal', async () => {
    mocks.findMany.mockResolvedValue([{ id: 'a', signalId: 'budget', status: 'FAITE' }]);

    expect(await findSignalToAddress([budget])).toBeNull();
    expect(await findSignalToAddress([])).toBeNull();
  });
});
