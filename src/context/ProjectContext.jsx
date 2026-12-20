import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, getApiErrorMessage } from '../services/api.js';
import { useAuth } from './AuthContext.jsx';

const ProjectContext = createContext(null);

const CURRENT_PROJECT_KEY = 'nexus_current_project';
const NO_PROJECTS = [];
const NOT_LOADED = { userId: null, projects: NO_PROJECTS, error: '' };

async function fetchProjects() {
  const response = await api.get('/projects');
  return response.data;
}

export function ProjectProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;

  // Le résultat est rattaché à l'utilisateur pour lequel il a été chargé : tant qu'il ne
  // correspond pas à l'utilisateur connecté, la liste est « en chargement », jamais « vide ».
  const [loaded, setLoaded] = useState(NOT_LOADED);
  const [selectedProjectId, setSelectedProjectId] = useState(() =>
    window.localStorage.getItem(CURRENT_PROJECT_KEY),
  );

  const isLoaded = loaded.userId === userId;
  const projects = isLoaded ? loaded.projects : NO_PROJECTS;

  // Un échec est signalé à l'appelant et laisse intacte la liste déjà affichée.
  const refreshProjects = useCallback(async () => {
    const list = await fetchProjects();
    setLoaded({ userId, projects: list, error: '' });
    return list;
  }, [userId]);

  const retryLoading = useCallback(() => setLoaded(NOT_LOADED), []);

  useEffect(() => {
    if (!userId || isLoaded) return undefined;

    let cancelled = false;

    fetchProjects()
      .then((list) => {
        if (!cancelled) setLoaded({ userId, projects: list, error: '' });
      })
      .catch((error) => {
        if (!cancelled) {
          setLoaded({ userId, projects: NO_PROJECTS, error: getApiErrorMessage(error) });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [userId, isLoaded]);

  const setCurrentProjectId = useCallback((projectId) => {
    window.localStorage.setItem(CURRENT_PROJECT_KEY, projectId);
    setSelectedProjectId(projectId);
  }, []);

  const value = useMemo(() => {
    const currentProject =
      projects.find((project) => project.id === selectedProjectId) ?? projects[0] ?? null;

    return {
      projects,
      currentProject,
      currentProjectId: currentProject?.id ?? null,
      setCurrentProjectId,
      isLoading: Boolean(userId) && !isLoaded,
      loadError: isLoaded ? loaded.error : '',
      hasProjects: projects.length > 0,
      refreshProjects,
      retryLoading,
    };
  }, [
    projects,
    selectedProjectId,
    setCurrentProjectId,
    userId,
    isLoaded,
    loaded.error,
    refreshProjects,
    retryLoading,
  ]);

  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useProject() {
  const context = useContext(ProjectContext);

  if (!context) {
    throw new Error('useProject doit être utilisé à l’intérieur de ProjectProvider.');
  }

  return context;
}
