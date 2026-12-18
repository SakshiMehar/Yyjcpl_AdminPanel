import type { ID } from './common';
import type { Permission } from './permissions';

/** The signed-in admin. */
export interface AuthUser {
  id: ID;
  name: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
  roleId?: ID;
  roleName: string;
  /** Permissions granted to the admin role. Super admins can receive ALL_PERMISSIONS. */
  permissions: Permission[];
}

/** Body of POST /api/admin/auth/login. `email` may contain the configured admin ID. */
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: AuthUser;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  email: string;
  otp: string;
  newPassword: string;
}
