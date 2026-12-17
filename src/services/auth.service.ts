import type {
  AuthUser,
  ForgotPasswordRequest,
  LoginRequest,
  LoginResponse,
  Permission,
  ResetPasswordRequest,
} from '@/types';
import { ALL_PERMISSIONS } from '@/types';
import { ENDPOINTS } from './endpoints';
import { apiRequest } from './request';
import { DEMO_LOGIN } from './sample-data/db';

/** Login / me response shapes the backend may return (same tolerance as the mobile app). */
type RawUser = {
  id?: string | number;
  _id?: string;
  userId?: string | number;
  fullName?: string;
  name?: string;
  email?: string;
  mobile?: string;
  phone?: string;
  role?: string;
  roleId?: string | number;
  roleName?: string;
  permissions?: string[];
  avatarUrl?: string;
};
type RawAuth = RawUser & { token?: string; accessToken?: string; user?: RawUser };

const ADMIN_ROLES = ['ADMIN', 'SUPER_ADMIN'];

export function mapUser(raw: RawAuth): AuthUser {
  const u = raw.user ?? raw;
  // This panel has one backend-configured administrator. A token-only response
  // therefore represents that administrator, without needing a role directory.
  const role = (u.role ?? 'ADMIN').toUpperCase();
  return {
    id: String(u.id ?? u._id ?? u.userId ?? ''),
    name: u.fullName ?? u.name ?? 'Admin',
    email: u.email ?? '',
    phone: (u.mobile ?? u.phone ?? '').replace(/^\+91/, '') || undefined,
    avatarUrl: u.avatarUrl,
    roleId: u.roleId !== undefined ? String(u.roleId) : undefined,
    roleName: u.roleName ?? (role === 'SUPER_ADMIN' ? 'Super Admin' : 'Admin'),
    // If the backend does not send permissions yet, an ADMIN gets full access.
    permissions: (u.permissions as Permission[] | undefined) ?? (ADMIN_ROLES.includes(role) ? [...ALL_PERMISSIONS] : []),
  };
}

function mapLogin(raw: RawAuth, login: string): LoginResponse {
  const role = (raw.user?.role ?? raw.role ?? '').toUpperCase();
  if (role && !ADMIN_ROLES.includes(role)) {
    throw { status: 403, message: 'This account does not have admin access.' };
  }
  const token = raw.token ?? raw.accessToken;
  if (!token) throw { message: 'Login failed: the server did not return a session token.' };
  const user = raw.user
    ? { ...raw, user: { ...raw.user, email: raw.user.email ?? login, role: raw.user.role ?? raw.role ?? 'ADMIN' } }
    : { ...raw, email: raw.email ?? login, role: raw.role ?? 'ADMIN' };
  return { token, user: mapUser(user) };
}

const demoUser = (): AuthUser => ({
  id: 'ad1',
  name: 'Super Admin',
  email: DEMO_LOGIN.email,
  roleName: 'Super Admin',
  permissions: [...ALL_PERMISSIONS],
});

export const authService = {
  login: (body: LoginRequest) =>
    apiRequest<LoginResponse, RawAuth>(
      { method: 'POST', url: ENDPOINTS.auth.login, data: body },
      () => {
        if (body.email.toLowerCase() !== DEMO_LOGIN.email || body.password !== DEMO_LOGIN.password) {
          throw { status: 401, message: 'Incorrect email or password.' };
        }
        return { token: 'sample-token', user: demoUser() };
      },
      raw => mapLogin(raw, body.email),
    ),

  me: () =>
    apiRequest<AuthUser, RawAuth>({ method: 'GET', url: ENDPOINTS.auth.me }, demoUser, mapUser),

  forgotPassword: (body: ForgotPasswordRequest) =>
    apiRequest<void>({ method: 'POST', url: ENDPOINTS.auth.forgotPassword, data: body }, () => undefined),

  resetPassword: (body: ResetPasswordRequest) =>
    apiRequest<void>({ method: 'POST', url: ENDPOINTS.auth.resetPassword, data: body }, () => {
      if (body.otp !== '123456') throw { status: 400, message: 'Invalid or expired code. (Sample mode code: 123456)' };
    }),

  logout: () => apiRequest<void>({ method: 'POST', url: ENDPOINTS.auth.logout }, () => undefined),
};
