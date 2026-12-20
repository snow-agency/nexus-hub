import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MobileNav } from './MobileNav.jsx';

const mocks = vi.hoisted(() => ({ logout: vi.fn(), openChat: vi.fn() }));

vi.mock('../../context/AuthContext.jsx', () => ({ useAuth: () => ({ logout: mocks.logout }) }));
vi.mock('../../context/ChatContext.jsx', () => ({ useChat: () => ({ openChat: mocks.openChat }) }));
vi.mock('../../context/ProjectContext.jsx', () => ({
  useProject: () => ({ currentProject: { name: 'MomoFood', phase: 'LANCEMENT' } }),
}));

describe('MobileNav', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    render(
      <MemoryRouter initialEntries={['/finance']}>
        <MobileNav />
        <Routes>
          <Route path="/finance" element={<p>Page finance</p>} />
          <Route path="/team" element={<p>Page équipe</p>} />
          <Route path="/auth" element={<p>Page connexion</p>} />
        </Routes>
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Ouvrir le menu' }));
  });

  it('donne accès aux huit espaces et signale la page courante', () => {
    const nav = screen.getByRole('navigation');
    expect(within(nav).getAllByRole('link')).toHaveLength(8);
    expect(screen.getByRole('link', { name: 'Finance' })).toHaveAttribute('aria-current', 'page');
  });

  it('se ferme après la navigation', () => {
    fireEvent.click(screen.getByRole('link', { name: 'Équipe' }));

    expect(screen.getByText('Page équipe')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it("se ferme à l'ouverture du copilote", () => {
    fireEvent.click(screen.getByRole('button', { name: 'Discuter' }));

    expect(mocks.openChat).toHaveBeenCalledOnce();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('permet de se déconnecter', () => {
    fireEvent.click(screen.getByRole('button', { name: 'Déconnexion' }));

    expect(mocks.logout).toHaveBeenCalledOnce();
    expect(screen.getByText('Page connexion')).toBeInTheDocument();
  });
});
