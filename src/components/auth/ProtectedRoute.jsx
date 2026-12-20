import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { FullPageError, FullPageLoader } from '../ui/FullPageStatus.jsx';

export default function ProtectedRoute() {
  const { isAuthenticated, isLoading, sessionError, retrySession } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <FullPageLoader />;
  }

  if (sessionError) {
    return <FullPageError message={sessionError} onRetry={retrySession} />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
