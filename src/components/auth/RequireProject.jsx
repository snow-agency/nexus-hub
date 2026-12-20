import { Navigate, Outlet } from 'react-router-dom';
import { useProject } from '../../context/ProjectContext.jsx';
import { FullPageError, FullPageLoader } from '../ui/FullPageStatus.jsx';

export default function RequireProject() {
  const { isLoading, loadError, hasProjects, retryLoading } = useProject();

  if (isLoading) {
    return <FullPageLoader />;
  }

  // Une liste qui n'a pas pu être chargée n'est pas une liste vide : pas d'onboarding ici.
  if (loadError) {
    return <FullPageError message={loadError} onRetry={retryLoading} />;
  }

  if (!hasProjects) {
    return <Navigate to="/onboarding" replace />;
  }

  return <Outlet />;
}
