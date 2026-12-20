import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AxiosError } from 'axios';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AuthProvider } from '../../context/AuthContext.jsx';
import { api } from '../../services/api.js';
import ProtectedRoute from './ProtectedRoute.jsx';

const USER = { id: 'user-1', email: 'aminata@exemple.bj', name: 'Aminata' };
const originalAdapter = api.defaults.adapter;

// On remplace le transport, pas `api.get` : les intercepteurs sont ainsi réellement exercés.
function respondWith(statusFor) {
  api.defaults.adapter = async (config) => {
    const status = statusFor(config.url);
    const response = { status, data: status === 200 ? USER : {}, headers: {}, config };
    if (status === 200) return response;
    throw new AxiosError('échec', undefined, config, null, response);
  };
}

function PrivatePage() {
  return <button onClick={() => api.get('/projects').catch(() => {})}>Charger</button>;
}

function renderApp() {
  render(
    <AuthProvider>
      <MemoryRouter initialEntries={['/prive']}>
        <Routes>
          <Route path="/auth" element={<p>Connexion</p>} />
          <Route element={<ProtectedRoute />}>
            <Route path="/prive" element={<PrivatePage />} />
          </Route>
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  );
}

const storedToken = () => window.localStorage.getItem('nexus_token');

describe('ProtectedRoute', () => {
  beforeEach(() => window.localStorage.setItem('nexus_token', 'jeton'));
  afterEach(() => {
    api.defaults.adapter = originalAdapter;
  });

  it('garde la session et propose de réessayer quand le serveur est en panne', async () => {
    respondWith(() => 500);
    renderApp();

    const retry = await screen.findByRole('button', { name: 'Réessayer' });
    expect(storedToken()).toBe('jeton');

    respondWith(() => 200);
    fireEvent.click(retry);
    expect(await screen.findByText('Charger')).toBeInTheDocument();
  });

  it('ferme la session quand le jeton est refusé au chargement', async () => {
    respondWith(() => 401);
    renderApp();

    expect(await screen.findByText('Connexion')).toBeInTheDocument();
    expect(storedToken()).toBeNull();
  });

  it("ferme la session quand le jeton expire en cours d'utilisation", async () => {
    respondWith((url) => (url === '/auth/me' ? 200 : 401));
    renderApp();

    fireEvent.click(await screen.findByText('Charger'));

    expect(await screen.findByText('Connexion')).toBeInTheDocument();
    expect(storedToken()).toBeNull();
  });

  it('demande la connexion sans jeton enregistré', async () => {
    window.localStorage.clear();
    renderApp();

    expect(await screen.findByText('Connexion')).toBeInTheDocument();
  });
});
