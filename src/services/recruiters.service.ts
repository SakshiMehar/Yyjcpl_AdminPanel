import { ENV } from '@/config/env';
import type {
  AccountStatus,
  RecruiterApproval,
  Recruiter,
  RecruiterDetails,
  RecruiterFacets,
  RecruiterListParams,
  RecruiterListResult,
} from '@/types';
import { toApiError } from '@/utils/errors';
import { apiClient } from './apiClient';
import { ENDPOINTS } from './endpoints';
import { apiRequest, cleanParams, toPaginated, unwrap } from './request';
import { jobs, recruiters } from './sample-data/db';
import { inDateRange, matchesSearch, notFound, paginate, sortRows } from './sample-data/helpers';

const findSample = (id: string) => recruiters.find(r => r.id === id) ?? notFound('Recruiter');
const BLOCKED_RECRUITERS_KEY = 'yyjcpl_admin_blocked_recruiters';

function getBlockedOverrides(): Record<string, boolean> {
  try {
    return JSON.parse(localStorage.getItem(BLOCKED_RECRUITERS_KEY) ?? '{}') as Record<string, boolean>;
  } catch {
    return {};
  }
}

function saveBlockedOverride(id: string, blocked: boolean) {
  try {
    localStorage.setItem(BLOCKED_RECRUITERS_KEY, JSON.stringify({ ...getBlockedOverrides(), [id]: blocked }));
  } catch {
    // Storage may be unavailable; the current view still updates from the response.
  }
}

/* ───────── API → UI mapping ───────── */

/**
 * One item of GET /api/admin/recruiters:
 *   { id, name, email, mobile, active, profilePictureUrl,
 *     companyName, companyIndustry, companyLocation, companyWebsite, companyDescription }
 * A nested `company` object and common alternative names are accepted too.
 */
type RawRecruiter = {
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
  profilePictureUrl?: string;
  avatarUrl?: string;
  designation?: string;
  companyId?: string | number;
  companyName?: string;
  companyIndustry?: string;
  companyLocation?: string;
  companyWebsite?: string;
  companyDescription?: string;
  companyLogoUrl?: string;
  companySize?: string;
  company?: {
    id?: string | number;
    name?: string;
    industry?: string;
    location?: string;
    website?: string;
    description?: string;
    about?: string;
    logoUrl?: string;
    size?: string;
    verified?: boolean;
  };
  approval?: string;
  approvalStatus?: string;
  verified?: boolean;
  registeredAt?: string;
  createdAt?: string;
  jobsPosted?: number;
  plan?: string;
  activeJobs?: number;
  totalHires?: number;
  lastLoginAt?: string;
  rejectionReason?: string;
};

function toStatus(r: RawRecruiter): AccountStatus {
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

function toApproval(r: RawRecruiter): RecruiterApproval | undefined {
  const a = (r.approval ?? r.approvalStatus ?? '').toUpperCase();
  return a === 'PENDING' || a === 'APPROVED' || a === 'REJECTED' ? a : undefined;
}

/** "https://example.com/" → "example.com" for display. */
const displayHost = (url?: string) => url?.replace(/^https?:\/\//, '').replace(/\/$/, '') || undefined;

export function mapRecruiterDetails(r: RawRecruiter): RecruiterDetails {
  const c = r.company ?? {};
  const companyName = r.companyName ?? c.name ?? '—';
  const company = {
    id: r.companyId !== undefined ? String(r.companyId) : c.id !== undefined ? String(c.id) : undefined,
    name: companyName,
    industry: r.companyIndustry ?? c.industry,
    location: r.companyLocation ?? c.location,
  };
  return {
    id: String(r.id ?? r._id ?? r.userId ?? ''),
    userId: r.userId !== undefined ? String(r.userId) : undefined,
    name: r.name ?? r.fullName ?? '—',
    email: r.email ?? '',
    phone: (r.mobile ?? r.phone ?? r.phoneNumber ?? '').replace(/^\+91/, ''),
    status: toStatus(r),
    avatarUrl: r.profilePictureUrl ?? r.avatarUrl ?? undefined,
    designation: r.designation,
    company,
    approval: toApproval(r),
    registeredAt: r.registeredAt ?? r.createdAt,
    jobsPosted: r.jobsPosted,
    plan: r.plan,
    activeJobs: r.activeJobs,
    totalHires: r.totalHires,
    lastLoginAt: r.lastLoginAt,
    rejectionReason: r.rejectionReason,
    companyProfile: {
      ...company,
      website: displayHost(r.companyWebsite ?? c.website),
      about: r.companyDescription ?? c.description ?? c.about,
      logoUrl: r.companyLogoUrl ?? c.logoUrl,
      size: r.companySize ?? c.size,
      verified: c.verified ?? r.verified,
    },
  };
}

const uniq = (values: (string | undefined)[]) => Array.from(new Set(values.filter((v): v is string => Boolean(v)))).sort();

function facetsOf(rows: Recruiter[]): RecruiterFacets {
  return {
    locations: uniq(rows.map(r => r.company.location)),
    industries: uniq(rows.map(r => r.company.industry)),
    hasApproval: rows.some(r => r.approval !== undefined),
    hasRegisteredAt: rows.some(r => Boolean(r.registeredAt)),
    hasJobsPosted: rows.some(r => r.jobsPosted !== undefined),
    hasDesignation: rows.some(r => Boolean(r.designation)),
  };
}

/** Search, filter, sort and page an in-memory list (sample data, or an un-paged API array). */
function queryRows<T extends Recruiter>(all: T[], params: RecruiterListParams): RecruiterListResult {
  const rows = all.filter(
    r =>
      matchesSearch(params.search, r.name, r.email, r.phone, r.company.name, r.company.industry, r.company.location) &&
      (!params.status || r.status === params.status) &&
      (!params.approval || r.approval === params.approval) &&
      (!params.location || r.company.location === params.location) &&
      (!params.industry || r.company.industry === params.industry) &&
      (!(params.dateFrom || params.dateTo) || (r.registeredAt ? inDateRange(r.registeredAt, params.dateFrom, params.dateTo) : false)),
  );
  const facets = facetsOf(all);
  const sortBy = params.sortBy ?? (facets.hasRegisteredAt ? 'registeredAt' : undefined);
  const sorted = sortBy ? sortRows(rows, sortBy, params.sortDir) : rows;
  return { ...paginate<Recruiter>(sorted, params), facets };
}

/** Maps either a plain array (filtered here) or a server-paginated response. */
function mapList(raw: unknown, params: RecruiterListParams): RecruiterListResult {
  if (Array.isArray(raw)) return queryRows((raw as RawRecruiter[]).map(mapRecruiterDetails), params);
  const page = toPaginated<RawRecruiter>(raw, params);
  const items = page.items.map(mapRecruiterDetails);
  return { ...page, items, facets: facetsOf(items) };
}

export const recruitersService = {
  /** GET /api/admin/recruiters ✅ */
  list: (params: RecruiterListParams) =>
    apiRequest<RecruiterListResult>(
      { method: 'GET', url: ENDPOINTS.recruiters.list, params: cleanParams(params) },
      () => queryRows(recruiters, params),
      raw => mapList(raw, params),
    ),

  /**
   * GET /api/admin/recruiters/{id}. Until the backend adds it, a 404/405 falls back to
   * the matching row of the list endpoint (which already carries the company details).
   */
  get: async (id: string): Promise<RecruiterDetails> => {
    if (ENV.USE_SAMPLE_DATA) {
      return apiRequest<RecruiterDetails>({ method: 'GET', url: ENDPOINTS.recruiters.detail(id) }, () => ({ ...findSample(id) }));
    }
    try {
      const res = await apiClient.get(ENDPOINTS.recruiters.detail(id));
      return mapRecruiterDetails(unwrap(res.data) as RawRecruiter);
    } catch (error) {
      const status = (error as { response?: { status?: number } }).response?.status;
      if (status !== 404 && status !== 405) throw toApiError(error);
      try {
        const res = await apiClient.get(ENDPOINTS.recruiters.list);
        const body = unwrap(res.data);
        const rows = Array.isArray(body) ? (body as RawRecruiter[]) : toPaginated<RawRecruiter>(body, { page: 1, pageSize: 100000 }).items;
        const found = rows.map(mapRecruiterDetails).find(r => r.id === id);
        if (!found) throw { status: 404, message: 'Recruiter not found.' };
        return found;
      } catch (e) {
        throw toApiError(e);
      }
    }
  },

  /** Admin block state is separate from self-deactivation; request has no body. */
  setStatus: (id: string, status: AccountStatus) =>
    apiRequest<{ userId: string | number; blocked: boolean; message?: string }>(
      { method: 'PUT', url: status === 'INACTIVE' ? ENDPOINTS.recruiters.block(id) : ENDPOINTS.recruiters.unblock(id) },
      () => {
        findSample(id).status = status;
        return { userId: id, blocked: status === 'INACTIVE' };
      },
    ).then(result => {
      saveBlockedOverride(String(result.userId ?? id), result.blocked);
      return result;
    }),

  /** Approve or reject a recruiter account. `reason` is required when rejecting. */
  decide: (id: string, decision: 'APPROVED' | 'REJECTED', reason?: string) =>
    apiRequest<void>(
      { method: 'PATCH', url: ENDPOINTS.recruiters.approval(id), data: { decision, reason } },
      () => {
        const r = findSample(id);
        r.approval = decision;
        r.rejectionReason = decision === 'REJECTED' ? reason : undefined;
        r.companyProfile.verified = decision === 'APPROVED';
      },
    ),

  /** Recent jobs posted by this recruiter (sample: derived from jobs list). */
  recentJobs: (id: string) =>
    apiRequest(
      { method: 'GET', url: ENDPOINTS.jobs.list, params: { recruiterId: id, page: 1, pageSize: 5 } },
      () => jobs.filter(j => j.recruiterId === id).slice(0, 5),
      (raw: unknown) => toPaginated<(typeof jobs)[number]>(raw, { page: 1, pageSize: 5 }).items,
    ),
};
