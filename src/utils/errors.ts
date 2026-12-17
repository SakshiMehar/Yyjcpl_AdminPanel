import axios from 'axios';
import type { ApiError } from '@/types';

type ErrorBody = {
  message?: string;
  error?: string;
  errors?: Record<string, string | string[]> | { field: string; message: string }[];
};

/**
 * Converts anything thrown by Axios / the service layer into an ApiError
 * the UI can show. Accepts the common backend shapes: { message }, { error },
 * { errors: { field: msg } } and { errors: [{ field, message }] }.
 */
export function toApiError(error: unknown): ApiError {
  if (isApiError(error)) return error;

  if (axios.isAxiosError(error)) {
    if (error.code === 'ECONNABORTED') {
      return { message: 'The server took too long to respond. Please try again.' };
    }
    if (!error.response) {
      return { message: "Can't reach the server. Check your internet connection and try again." };
    }
    const status = error.response.status;
    const body = (error.response.data ?? {}) as ErrorBody;
    let fieldErrors: Record<string, string> | undefined;
    if (Array.isArray(body.errors)) {
      fieldErrors = Object.fromEntries(body.errors.map(e => [e.field, e.message]));
    } else if (body.errors && typeof body.errors === 'object') {
      fieldErrors = Object.fromEntries(
        Object.entries(body.errors).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]),
      );
    }
    return {
      status,
      message: body.message ?? body.error ?? defaultMessage(status),
      fieldErrors,
    };
  }

  if (error instanceof Error) return { message: error.message };
  return { message: 'Something went wrong. Please try again.' };
}

function defaultMessage(status: number) {
  if (status === 400) return 'Please check the details and try again.';
  if (status === 401) return 'Your session has expired. Please sign in again.';
  if (status === 403) return "You don't have permission to do that.";
  if (status === 404) return 'The requested item was not found.';
  if (status >= 500) return 'The server ran into a problem. Please try again later.';
  return 'Something went wrong. Please try again.';
}

export function isApiError(value: unknown): value is ApiError {
  return typeof value === 'object' && value !== null && 'message' in value && !(value instanceof Error);
}

export const errorMessage = (error: unknown) => toApiError(error).message;
