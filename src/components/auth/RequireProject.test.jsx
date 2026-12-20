import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider, useAuth } from '../../context/AuthContext.jsx';
import { ProjectProvider, useProject } from '../../context/ProjectContext.jsx';
import { api } from '../../services/api.js';
import ProtectedRoute from './ProtectedRoute.jsx';
import RequireProject from './RequireProject.jsx';

const USER = { id: 'user-1', email: 'aminata@exemple.bj', name: 'Aminata' };
const PROJECTS = [
  { id: 'recent', name: 'Projet récent' },
  { id: 'ancien', name: 'Projet ancien' },
];

function Finance() {
  const { currentProject } = useProject();
  return <p>Finance de {currentProject.name}</p>;
}

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleClick() {
    await login(USER.email, 'secret');
    navigate('/dashboard');
  }

  return <button onClick={handleClick}>Se connecter</button>;
}

function renderApp() {
  return render(
    <AuthProvider>
      <ProjectProvider>
        <MemoryRouter initialEntries={['/finance']}>
          <Routes>
            <Route path="/auth" element={<Login />} />
            <Route element={<ProtectedRoute />}>
              <Route path="/onboarding" element={<p>Premier projet</p>} />
              <Route element={<RequireProject />}>
                <Route path="/finance" element={<Finance />} />
                <Route path="/dashboard" element={<Finance />} />
              </Route>
            </Route>
          </Routes>
        </MemoryRouter>
      </ProjectProvider>
    </AuthProvider>,
  );
}

function mockApi({ projects }) {
  return vi.spyOn(api, 'get').mockImplementation(async (url) => {
    if (url === '/auth/me') return { data: USER };
    if (url === '/projects') return projects();
    throw new Error(`Appel inattendu : ${url}`);
  });
}

describe('RequireProject', () => {
  beforeEach(() => {
    window.localStorage.setItem('nexus_token', 'jeton');
  });

  it("garde la page demandée au rechargement quand l'utilisateur a des projets", async () => {
    mockApi({ projects: async () => ({ data: PROJECTS }) });
    renderApp();

    expect(await screen.findByText('Finance de Projet récent')).toBeInTheDocument();
  });

  it('conserve le projet sélectionné au rechargement', async () => {
    window.localStorage.setItem('nexus_current_project', 'ancien');
    mockApi({ projects: async () => ({ data: PROJECTS }) });
    renderApp();

    expect(await screen.findByText('Finance de Projet ancien')).toBeInTheDocument();
    expect(window.localStorage.getItem('nexus_current_project')).toBe('ancien');
  });

  it("ne passe pas par l'onboarding juste après la connexion", async () => {
    window.localStorage.clear();
    let resolveProjects;
    mockApi({ projects: () => new Promise((resolve) => (resolveProjects = resolve)) });
    vi.spyOn(api, 'post').mockResolvedValue({ data: { token: 'jeton', user: USER } });
    renderApp();

    fireEvent.click(await screen.findByText('Se connecter'));
    // L'utilisateur est authentifié, ses projets ne sont pas encore arrivés.
    await vi.waitFor(() => expect(resolveProjects).toBeDefined());
    expect(screen.queryByText('Premier projet')).not.toBeInTheDocument();

    await act(async () => resolveProjects({ data: PROJECTS }));
    expect(await screen.findByText('Finance de Projet récent')).toBeInTheDocument();
  });

  it("envoie vers l'onboarding un utilisateur sans projet", async () => {
    mockApi({ projects: async () => ({ data: [] }) });
    renderApp();

    expect(await screen.findByText('Premier projet')).toBeInTheDocument();
  });

  it("propose de réessayer, sans onboarding, quand les projets n'ont pas pu être chargés", async () => {
    const projects = vi
      .fn()
      .mockRejectedValueOnce(new Error('réseau'))
      .mockResolvedValue({ data: PROJECTS });
    mockApi({ projects });
    renderApp();

    fireEvent.click(await screen.findByRole('button', { name: 'Réessayer' }));

    expect(await screen.findByText('Finance de Projet récent')).toBeInTheDocument();
  });
});
