import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  prisma: {
    project: { updateMany: vi.fn() },
    proposal: { findMany: vi.fn(), create: vi.fn() },
  },
  chatComplete: vi.fn(),
}));

vi.mock('../../db/prisma.js', () => ({ prisma: mocks.prisma }));
vi.mock('../next-action/ai-client.js', () => ({ chatComplete: mocks.chatComplete }));
vi.mock('../chat/project-snapshot.js', () => ({ loadProjectSnapshot: async () => ({}) }));
vi.mock('../chat/snapshot-text.js', () => ({ snapshotToText: () => 'état du projet' }));

import { autoGenerateProposals } from './proposals.service.js';

const NOW = new Date('2026-12-20T12:00:00.000Z');
const TWELVE_HOURS_EARLIER = new Date('2026-12-20T00:00:00.000Z');

describe('autoGenerateProposals', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.prisma.proposal.findMany.mockResolvedValue([]);
    mocks.prisma.project.updateMany.mockResolvedValue({ count: 1 });
    mocks.chatComplete.mockResolvedValue('[]');
  });

  it("enregistre la tentative avant d'appeler l'IA, même si elle ne propose rien", async () => {
    await autoGenerateProposals('projet', NOW);

    expect(mocks.prisma.project.updateMany).toHaveBeenCalledExactlyOnceWith({
      where: {
        id: 'projet',
        OR: [{ lastAutoProposalsAt: null }, { lastAutoProposalsAt: { lte: TWELVE_HOURS_EARLIER } }],
      },
      data: { lastAutoProposalsAt: NOW },
    });
    expect(mocks.chatComplete).toHaveBeenCalledOnce();
  });

  it("n'appelle pas l'IA quand une tentative récente existe", async () => {
    mocks.prisma.project.updateMany.mockResolvedValue({ count: 0 });

    await autoGenerateProposals('projet', NOW);

    expect(mocks.chatComplete).not.toHaveBeenCalled();
  });

  it("n'appelle pas l'IA quand des propositions attendent une réponse", async () => {
    mocks.prisma.proposal.findMany.mockResolvedValue([{ id: 'proposition' }]);

    await autoGenerateProposals('projet', NOW);

    expect(mocks.prisma.project.updateMany).not.toHaveBeenCalled();
    expect(mocks.chatComplete).not.toHaveBeenCalled();
  });

  it("permet un nouvel essai après 15 minutes quand l'IA est indisponible", async () => {
    mocks.chatComplete.mockResolvedValue(null);

    await autoGenerateProposals('projet', NOW);

    expect(mocks.prisma.project.updateMany).toHaveBeenLastCalledWith({
      where: { id: 'projet' },
      data: { lastAutoProposalsAt: new Date('2026-12-20T00:15:00.000Z') },
    });
  });
});
