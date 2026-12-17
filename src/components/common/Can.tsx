import { useAuth } from '@/context/AuthContext';
import type { Permission } from '@/types';

/** Renders children only if the signed-in admin has the permission. */
export function Can({ permission, children, fallback = null }: { permission: Permission; children: React.ReactNode; fallback?: React.ReactNode }) {
  const { can } = useAuth();
  return <>{can(permission) ? children : fallback}</>;
}
