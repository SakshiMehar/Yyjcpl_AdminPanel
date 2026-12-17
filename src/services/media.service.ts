import axios from 'axios';
import { ENV } from '@/config/env';
import { tokenStorage } from '@/utils/storage';
import { ENDPOINTS } from './endpoints';

/**
 * Profile pictures – GET /api/profile-pictures/{fileName}.
 *
 * Images are fetched as blobs (so the Bearer token and the ngrok header can be sent)
 * and shown through object URLs. A plain axios call is used on purpose: a 401 on an
 * image must not sign the admin out the way the shared apiClient does.
 */

/** "https://host/api/profile-pictures/a%20b.jpg?x=1" → "a b.jpg" ; "abc.jpg" → "abc.jpg" */
export function profilePictureFileName(value?: string): string | undefined {
  if (!value) return undefined;
  const path = value.split(/[?#]/)[0];
  const last = path.split('/').filter(Boolean).pop();
  if (!last) return undefined;
  try {
    return decodeURIComponent(last);
  } catch {
    return last;
  }
}

const isDirectUrl = (v: string) => /^(https?:|data:|blob:)/i.test(v);

/** One request per picture per session; resolves to a displayable URL or null. */
const cache = new Map<string, Promise<string | null>>();

async function fetchFromApi(fileName: string): Promise<string | null> {
  const headers: Record<string, string> = {};
  const token = tokenStorage.get();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (ENV.API_BASE_URL.includes('ngrok')) headers['ngrok-skip-browser-warning'] = 'true';
  const res = await axios.get<Blob>(`${ENV.API_BASE_URL}${ENDPOINTS.media.profilePicture(fileName)}`, {
    responseType: 'blob',
    timeout: ENV.REQUEST_TIMEOUT_MS,
    headers,
  });
  const blob = res.data;
  // Guard against HTML error / interstitial pages served with 200.
  if (!blob || blob.size === 0 || (blob.type && !blob.type.startsWith('image/'))) return null;
  return URL.createObjectURL(blob);
}

/**
 * Resolves a profile picture value (file name, API path or full URL) to something an
 * <img> can show: first through the profile-pictures API, then the original URL as is.
 */
export function resolveProfilePicture(value: string): Promise<string | null> {
  const cached = cache.get(value);
  if (cached) return cached;

  const task = (async () => {
    if (ENV.USE_SAMPLE_DATA || /^(data:|blob:)/i.test(value)) return value;
    const fileName = profilePictureFileName(value);
    if (fileName) {
      try {
        const url = await fetchFromApi(fileName);
        if (url) return url;
      } catch {
        /* fall through to the direct URL */
      }
    }
    return isDirectUrl(value) ? value : null;
  })();

  cache.set(value, task);
  return task;
}
