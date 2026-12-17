import axios, { type AxiosInstance } from 'axios';
import { ENV } from '@/config/env';
import { tokenStorage } from '@/utils/storage';

/**
 * The single Axios instance used by every service.
 * - Base URL and timeout come from environment variables (src/config/env.ts).
 * - Adds the Bearer token to each request.
 * - On 401, clears the session and notifies the AuthProvider (which redirects to /login).
 */
export const apiClient: AxiosInstance = axios.create({
  baseURL: ENV.API_BASE_URL,
  timeout: ENV.REQUEST_TIMEOUT_MS,
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
});

apiClient.interceptors.request.use(config => {
  const token = tokenStorage.get();
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`);
  }
  // ngrok's free plan shows a warning page instead of the API unless this header is sent
  if (ENV.API_BASE_URL.includes('ngrok')) {
    config.headers.set('ngrok-skip-browser-warning', 'true');
  }
  return config;
});

type UnauthorizedListener = () => void;
let onUnauthorized: UnauthorizedListener | null = null;

/** Called once by AuthProvider so an expired token logs the admin out everywhere. */
export const setUnauthorizedHandler = (listener: UnauthorizedListener | null) => {
  onUnauthorized = listener;
};

apiClient.interceptors.response.use(
  response => response,
  error => {
    const isLoginCall = String(error?.config?.url ?? '').includes('/auth/login');
    if (error?.response?.status === 401 && !isLoginCall) {
      tokenStorage.clear();
      onUnauthorized?.();
    }
    return Promise.reject(error);
  },
);
