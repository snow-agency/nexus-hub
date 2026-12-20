const TOKEN_KEY = 'nexus_token';
const LEGACY_USER_KEY = 'nexus_user';

export function readToken() {
  return window.localStorage.getItem(TOKEN_KEY) ?? window.sessionStorage.getItem(TOKEN_KEY);
}

export function clearSession() {
  for (const storage of [window.localStorage, window.sessionStorage]) {
    storage.removeItem(TOKEN_KEY);
    // Copie du profil écrite par les anciennes versions, jamais relue.
    storage.removeItem(LEGACY_USER_KEY);
  }
}

/** `persistent` : la session survit à la fermeture du navigateur (« Se souvenir de moi »). */
export function saveSession(token, { persistent }) {
  clearSession();
  const storage = persistent ? window.localStorage : window.sessionStorage;
  storage.setItem(TOKEN_KEY, token);
}
