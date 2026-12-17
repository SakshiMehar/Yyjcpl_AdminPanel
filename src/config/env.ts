/**
 * Runtime configuration, read from Vite environment variables (see .env.example).
 * Never hard-code API URLs anywhere else in the app.
 */
const bool = (value: string | undefined, fallback: boolean) =>
  value === undefined || value === '' ? fallback : value.toLowerCase() === 'true';

export const ENV = {
  /** Backend base URL, e.g. https://job.yyjcpl.com/api */
  API_BASE_URL: (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, ''),
  REQUEST_TIMEOUT_MS: Number(import.meta.env.VITE_API_TIMEOUT_MS ?? 20000),
  /**
   * When true, services return the static sample data in src/services/sample-data
   * instead of calling the backend. Turn off once the admin APIs are available.
   */
  USE_SAMPLE_DATA: bool(import.meta.env.VITE_USE_SAMPLE_DATA, false),
} as const;
