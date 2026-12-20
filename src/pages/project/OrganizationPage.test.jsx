import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '../../services/api.js';
import { OrganizationPage } from './OrganizationPage.jsx';

vi.mock('../../context/ProjectContext.jsx', () => ({
  useProject: () => ({ currentProjectId: 'projet' }),
}));
vi.mock('../../components/layout/AppSidebar.jsx', () => ({ AppSidebar: () => null }));
vi.mock('../../components/layout/AppHeader.jsx', () => ({ AppHeader: () => null }));

const TASK = {
  id: 'tache',
  title: 'Appeler le fournisseur',
  status: 'A_FAIRE',
  dueDate: '2030-01-15T00:00:00.000Z',
  assignee: null,
  assigneeId: null,
};

describe('OrganizationPage', () => {
  beforeEach(async () => {
    vi.spyOn(api, 'get').mockImplementation(async (url) =>
      url.startsWith('/tasks') ? { data: [TASK] } : { data: { members: [] } },
    );
    vi.spyOn(api, 'patch').mockResolvedValue({});
    vi.spyOn(api, 'delete').mockResolvedValue({});
    render(
      <MemoryRouter>
        <OrganizationPage />
      </MemoryRouter>,
    );
    await screen.findByText(TASK.title);
  });

  it("modifie l'intitulé et retire l'échéance d'une tâche", async () => {
    fireEvent.click(screen.getByRole('button', { name: /^Modifier/ }));
    expect(screen.getByLabelText(/Échéance/)).toHaveValue('2030-01-15');

    fireEvent.change(screen.getByLabelText('Intitulé'), { target: { value: ' Relancer ' } });
    fireEvent.change(screen.getByLabelText(/Échéance/), { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(api.patch).toHaveBeenCalledExactlyOnceWith('/tasks/tache', {
      title: 'Relancer',
      dueDate: null,
    });
  });

  it('ne supprime une tâche qu’après confirmation', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    const remove = screen.getByRole('button', { name: /^Supprimer/ });

    fireEvent.click(remove);
    expect(api.delete).not.toHaveBeenCalled();

    confirm.mockReturnValue(true);
    fireEvent.click(remove);
    await waitFor(() => expect(api.delete).toHaveBeenCalledWith('/tasks/tache'));
  });
});
