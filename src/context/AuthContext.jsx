import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, getApiErrorMessage, onSessionExpired, setAuthToken } from '../services/api.js';
import { clearSession, readToken, saveSession } from '../services/session.js';

const AuthContext = createContext(null);

// Seules ces réponses prouvent que la session n'est plus valable (jeton refusé, compte supprimé).
// Une panne réseau ou serveur ne doit jamais déconnecter l'utilisateur.
const INVALID_SESSION_STATUSES = [401, 404];

async function register(name, email, password) {
  await api.post('/auth/register', { name, email, password });
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionError, setSessionError] = useState('');

  const logout = useCallback(() => {
    clearSession();
    setAuthToken(null);
    setUser(null);
    setSessionError('');
  }, []);

  const restoreSession = useCallback(async () => {
    const token = readToken();

    if (!token) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setSessionError('');
    setAuthToken(token);

    try {
      const response = await api.get('/auth/me');
      setUser(response.data);
    } catch (error) {
      if (INVALID_SESSION_STATUSES.includes(error?.response?.status)) {
        logout();
      } else {
        setSessionError(getApiErrorMessage(error));
      }
    } finally {
      setIsLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  useEffect(() => onSessionExpired(logout), [logout]);

  const login = useCallback(async (email, password, rememberMe = false) => {
    const response = await api.post('/auth/login', { email, password });
    const { token, user: loggedInUser } = response.data;

    saveSession(token, { persistent: rememberMe });
    setAuthToken(token);
    setSessionError('');
    setUser(loggedInUser);

    return loggedInUser;
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      sessionError,
      retrySession: restoreSession,
      login,
      register,
      logout,
    }),
    [user, isLoading, sessionError, restoreSession, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth doit être utilisé à l’intérieur de AuthProvider.');
  }

  return context;
}
