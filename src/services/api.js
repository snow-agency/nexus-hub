import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function setAuthToken(token) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
}

/**
 * Prévient quand l'API refuse le jeton d'une session ouverte. Renvoie la fonction de désabonnement.
 * Un 401 sur une requête envoyée sans jeton, ou sur la connexion, n'est pas une fin de session.
 */
export function onSessionExpired(callback) {
  const interceptorId = api.interceptors.response.use(undefined, (error) => {
    const { config, response } = error ?? {};
    const hadToken = Boolean(config?.headers?.Authorization);

    if (response?.status === 401 && hadToken && config.url !== '/auth/login') {
      callback();
    }

    return Promise.reject(error);
  });

  return () => api.interceptors.response.eject(interceptorId);
}

export function getApiErrorMessage(
  error,
  fallback = 'Une erreur est survenue. Veuillez réessayer.',
) {
  if (!error?.response) {
    return 'Impossible de joindre le serveur. Veuillez réessayer plus tard.';
  }

  const message = error.response.data?.error;

  return typeof message === 'string' && message ? message : fallback;
}
