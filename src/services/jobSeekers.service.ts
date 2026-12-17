import { ENV } from '@/config/env';
import type {
  AccountStatus,
  JobSeeker,
  JobSeekerFacets,
  JobSeekerListParams,
  JobSeekerListResult,
  JobSeekerProfile,
  JobSeekerUpdate,
} from '@/types';
import { toApiError } from '@/utils/errors';
import { apiClient } from './apiClient';
import { ENDPOINTS } from './endpoints';
import { apiRequest, cleanParams, toPaginated, unwrap } from './request';
import { jobSeekers } from './sample-data/db';
import { inDateRange, matchesSearch, notFound, paginate, sortRows } from './sample-data/helpers';

const findSample = (id: string) => jobSeekers.find(j => j.id === id) ?? notFound('Job seeker');
const BLOCKED_JOB_SEEKERS_KEY = 'yyjcpl_admin_blocked_job_seekers';

function getBlockedOverrides(): Record<string, boolean> {
  try {
    return JSON.parse(localStorage.getItem(BLOCKED_JOB_SEEKERS_KEY) ?? '{}') as Record<string, boolean>;
  } catch {
    return {};
  }
}

function saveBlockedOverride(id: string, blocked: boolean) {
  try {
    localStorage.setItem(BLOCKED_JOB_SEEKERS_KEY, JSON.stringify({ ...getBlockedOverrides(), [id]: blocked }));
  } catch {
    // Storage may be unavailable; the current view still updates from the response.
  }
}

/* ───────── API → UI mapping ───────── */

/**
 * One item of GET /api/admin/job-seekers:
 *   { id, name, email, mobile, active, emailVerified }
 * Common alternative names are accepted too, so small backend changes don't break the list.
 */
type RawJobSeeker = {
  id?: string | number;
  _id?: string;
  userId?: string | number;
  name?: string;
  fullName?: string;
  email?: string;
  mobile?: string;
  phone?: string;
  phoneNumber?: string;
  active?: boolean;
  isActive?: boolean;
  blocked?: boolean;
  status?: string;
  headline?: string;
  location?: string;
  city?: string;
  experience?: string;
  skills?: string[];
  verified?: boolean;
  isVerified?: boolean;
  emailVerified?: boolean;
  registeredAt?: string;
  createdAt?: string;
  applicationsCount?: number;
  hasResume?: boolean;
};

function toStatus(r: RawJobSeeker): AccountStatus {
  if (r.blocked === true) return 'INACTIVE';
  if (r.blocked === false) return 'ACTIVE';
  const id = String(r.userId ?? r.id ?? r._id ?? '');
  const override = getBlockedOverrides()[id];
  if (typeof override === 'boolean') return override ? 'INACTIVE' : 'ACTIVE';
  if (typeof r.active === 'boolean') return r.active ? 'ACTIVE' : 'INACTIVE';
  if (typeof r.isActive === 'boolean') return r.isActive ? 'ACTIVE' : 'INACTIVE';
  const s = (r.status ?? '').toUpperCase();
  return s === 'INACTIVE' || s === 'BLOCKED' || s === 'SUSPENDED' ? 'INACTIVE' : 'ACTIVE';
}

export function mapJobSeeker(r: RawJobSeeker): JobSeeker {
  return {
    id: String(r.id ?? r._id ?? r.userId ?? ''),
    userId: r.userId !== undefined ? String(r.userId) : undefined,
    name: r.name ?? r.fullName ?? '—',
    email: r.email ?? '',
    phone: (r.mobile ?? r.phone ?? r.phoneNumber ?? '').replace(/^\+91/, ''),
    status: toStatus(r),
    headline: r.headline || undefined,
    location: r.location ?? r.city ?? undefined,
    experience: r.experience || undefined,
    skills: r.skills,
    verified: r.verified ?? r.isVerified,
    emailVerified: r.emailVerified,
    registeredAt: r.registeredAt ?? r.createdAt,
    applicationsCount: r.applicationsCount,
    hasResume: r.hasResume,
  };
}

/** Detail view built from a list row (used until GET /admin/job-seekers/{id} exists). */
const toProfile = (j: JobSeeker): JobSeekerProfile => ({ ...j, education: [], workExperience: [] });

function facetsOf(rows: JobSeeker[]): JobSeekerFacets {
  return {
    locations: Array.from(new Set(rows.map(r => r.location).filter((l): l is string => Boolean(l)))).sort(),
    hasProfile: rows.some(r => r.headline || r.experience),
    hasVerified: rows.some(r => r.verified !== undefined),
    hasRegisteredAt: rows.some(r => Boolean(r.registeredAt)),
    hasApplications: rows.some(r => r.applicationsCount !== undefined),
  };
}

/** Search, filter, sort and page an in-memory list (sample data, or an un-paged API array). */
function queryRows(all: JobSeeker[], params: JobSeekerListParams): JobSeekerListResult {
  const rows = all.filter(
    j =>
      matchesSearch(params.search, j.name, j.email, j.phone, j.headline, ...(j.skills ?? [])) &&
      (!params.status || j.status === params.status) &&
      (params.verified === undefined || j.verified === params.verified) &&
      (!params.location || j.location === params.location) &&
      (!(params.dateFrom || params.dateTo) || (j.registeredAt ? inDateRange(j.registeredAt, params.dateFrom, params.dateTo) : false)),
  );
  const sortBy = params.sortBy ?? (facetsOf(all).hasRegisteredAt ? 'registeredAt' : undefined);
  const sorted = sortBy ? sortRows(rows, sortBy, params.sortDir) : rows;
  return { ...paginate(sorted, params), facets: facetsOf(all) };
}

/** Maps either a plain array (filtered here) or a server-paginated response. */
function mapList(raw: unknown, params: JobSeekerListParams): JobSeekerListResult {
  if (Array.isArray(raw)) return queryRows((raw as RawJobSeeker[]).map(mapJobSeeker), params);
  const page = toPaginated<RawJobSeeker>(raw, params);
  const items = page.items.map(mapJobSeeker);
  return { ...page, items, facets: facetsOf(items) };
}

export const jobSeekersService = {
  /** GET /api/admin/job-seekers ✅ */
  list: (params: JobSeekerListParams) =>
    apiRequest<JobSeekerListResult>(
      { method: 'GET', url: ENDPOINTS.jobSeekers.list, params: cleanParams(params) },
      () => queryRows(jobSeekers, params),
      raw => mapList(raw, params),
    ),

  /**
   * GET /api/admin/job-seekers/{id}. Until the backend adds it, a 404/405 falls back to
   * the matching row of the list endpoint so the profile page still shows what is known.
   */
  get: async (id: string): Promise<JobSeekerProfile> => {
    if (ENV.USE_SAMPLE_DATA) {
      return apiRequest<JobSeekerProfile>({ method: 'GET', url: ENDPOINTS.jobSeekers.detail(id) }, () => ({ ...findSample(id) }));
    }
    try {
      const res = await apiClient.get(ENDPOINTS.jobSeekers.detail(id));
      const body = unwrap(res.data) as RawJobSeeker & Partial<JobSeekerProfile>;
      // Profile-only fields (summary, education, resume…) pass through; core fields are normalised.
      return { ...body, ...mapJobSeeker(body), education: body.education ?? [], workExperience: body.workExperience ?? [] };
    } catch (error) {
      const status = (error as { response?: { status?: number } }).response?.status;
      if (status !== 404 && status !== 405) throw toApiError(error);
      try {
        const res = await apiClient.get(ENDPOINTS.jobSeekers.list);
        const all = mapList(unwrap(res.data), { page: 1, pageSize: 100000 }).items;
        const found = all.find(j => j.id === id);
        if (!found) throw { status: 404, message: 'Job seeker not found.' };
        return toProfile(found);
      } catch (e) {
        throw toApiError(e);
      }
    }
  },

  update: (id: string, body: JobSeekerUpdate) =>
    apiRequest<JobSeekerProfile>({ method: 'PUT', url: ENDPOINTS.jobSeekers.update(id), data: body }, () => {
      const js = findSample(id);
      Object.assign(js, body);
      return { ...js };
    }),

  /** Admin block state is separate from self-deactivation; request has no body. */
  setStatus: (id: string, status: AccountStatus) =>
    apiRequest<{ userId: string | number; blocked: boolean; message?: string }>(
      { method: 'PUT', url: status === 'INACTIVE' ? ENDPOINTS.jobSeekers.block(id) : ENDPOINTS.jobSeekers.unblock(id) },
      () => {
        findSample(id).status = status;
        return { userId: id, blocked: status === 'INACTIVE' };
      },
    ).then(result => {
      saveBlockedOverride(String(result.userId ?? id), result.blocked);
      return result;
    }),

  /** Returns the resume file (PDF) for viewing/downloading. */
  getResume: (id: string) =>
    apiRequest<Blob>(
      { method: 'GET', url: ENDPOINTS.jobSeekers.resume(id), responseType: 'blob' },
      () => {
        throw { message: 'Resume files are available once the backend is connected.' };
      },
    ),
};
