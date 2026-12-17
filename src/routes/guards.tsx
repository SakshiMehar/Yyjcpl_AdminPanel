import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { EmptyState, LoadingState } from '@/components/common/States';
import { useAuth } from '@/context/AuthContext';
import type { Permission } from '@/types';
import { ROUTES } from './paths';

/** Signed-in admins only; others go to /login (and come back after signing in). */
export function ProtectedRoute() {
  const { isAuthenticated, initializing } = useAuth();
  const location = useLocation();
  if (initializing && !isAuthenticated) return <LoadingState className="min-h-dvh" label="Restoring your session…" />;
  if (!isAuthenticated) return <Navigate to={ROUTES.login} replace state={{ from: location }} />;
  return <Outlet />;
}

/** Login / forgot-password pages – signed-in admins are sent to the dashboard. */
export function GuestRoute() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Navigate to={ROUTES.dashboard} replace /> : <Outlet />;
}

/** Shows a "no access" message when the admin's role lacks the permission. */
export function RequirePermission({ permission, children }: { permission: Permission; children: React.ReactNode }) {
  const { can } = useAuth();
  if (!can(permission)) {
    return (
      <EmptyState
        icon={ShieldAlert}
        title="You don't have access to this page"
        description="Ask a Super Admin to grant your role permission for this module."
        className="card py-20"
      />
    );
  }
  return <>{children}</>;
}
