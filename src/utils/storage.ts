import type { AuthUser } from '@/types';

/**
 * Session storage for the auth token.
 * "Remember me" → localStorage (survives browser restarts); otherwise sessionStorage.
 * Every access is wrapped so private browsing / blocked storage never crashes the app.
 */
const TOKEN_KEY = 'yyjcpl_admin_token';
const USER_KEY = 'yyjcpl_admin_user';
const REMEMBERED_EMAIL_KEY = 'yyjcpl_admin_email';

const safe = <T,>(fn: () => T, fallback: T): T => {
  try {
    return fn();
  } catch {
    return fallback;
  }
};

export const tokenStorage = {
  get(): string | null {
    return safe(() => localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY), null);
  },
  getUser(): AuthUser | null {
    return safe(() => {
      const raw = localStorage.getItem(USER_KEY) ?? sessionStorage.getItem(USER_KEY);
      return raw ? (JSON.parse(raw) as AuthUser) : null;
    }, null);
  },
  set(token: string, user: AuthUser, remember: boolean) {
    safe(() => {
      this.clear();
      const store = remember ? localStorage : sessionStorage;
      store.setItem(TOKEN_KEY, token);
      store.setItem(USER_KEY, JSON.stringify(user));
    }, undefined);
  },
  setUser(user: AuthUser) {
    safe(() => {
      const store = localStorage.getItem(TOKEN_KEY) ? localStorage : sessionStorage;
      store.setItem(USER_KEY, JSON.stringify(user));
    }, undefined);
  },
  clear() {
    safe(() => {
      [localStorage, sessionStorage].forEach(s => {
        s.removeItem(TOKEN_KEY);
        s.removeItem(USER_KEY);
      });
    }, undefined);
  },
};

export const rememberedEmail = {
  get: () => safe(() => localStorage.getItem(REMEMBERED_EMAIL_KEY) ?? '', ''),
  set: (email: string) => safe(() => localStorage.setItem(REMEMBERED_EMAIL_KEY, email), undefined),
  clear: () => safe(() => localStorage.removeItem(REMEMBERED_EMAIL_KEY), undefined),
};

export const prefStorage = {
  get: (key: string) => safe(() => localStorage.getItem(`yyjcpl_admin_pref_${key}`), null),
  set: (key: string, value: string) =>
    safe(() => localStorage.setItem(`yyjcpl_admin_pref_${key}`, value), undefined),
};
