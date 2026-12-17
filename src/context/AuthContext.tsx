import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '@/services/auth.service';
import { setUnauthorizedHandler } from '@/services/apiClient';
import type { AuthUser, LoginRequest, Permission } from '@/types';
import { rememberedEmail, tokenStorage } from '@/utils/storage';

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  /** True while the saved session is being restored on first load. */
  initializing: boolean;
  login: (body: LoginRequest, remember: boolean) => Promise<void>;
  logout: () => void;
  updateUser: (patch: Partial<AuthUser>) => void;
  can: (permission: Permission) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => (tokenStorage.get() ? tokenStorage.getUser() : null));
  const [initializing] = useState(false);

  const logout = useCallback(() => {
    tokenStorage.clear();
    setUser(null);
  }, []);

  // A 401 from any API call ends the session.
  useEffect(() => {
    setUnauthorizedHandler(() => setUser(null));
    return () => setUnauthorizedHandler(null);
  }, []);

  const login = useCallback(async (body: LoginRequest, remember: boolean) => {
    const res = await authService.login(body);
    tokenStorage.set(res.token, res.user, remember);
    if (remember) rememberedEmail.set(body.email);
    else rememberedEmail.clear();
    setUser(res.user);
  }, []);

  const updateUser = useCallback((patch: Partial<AuthUser>) => {
    setUser(prev => {
      if (!prev) return prev;
      const next = { ...prev, ...patch };
      tokenStorage.setUser(next);
      return next;
    });
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      initializing,
      login,
      logout: () => {
        // Keep the JWT available for the logout request, then always clear the
        // client session even if the backend is unreachable.
        void authService.logout().catch(() => undefined).finally(logout);
      },
      updateUser,
      can: permission => Boolean(user?.permissions.includes(permission)),
    }),
    [user, initializing, login, logout, updateUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
