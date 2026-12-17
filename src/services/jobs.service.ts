import type { Job, JobDetails, JobListParams, JobStatus, JobUpdate, Paginated } from '@/types';
import { ENDPOINTS } from './endpoints';
import { apiRequest, cleanParams } from './request';
import { jobs } from './sample-data/db';
import { inDateRange, matchesSearch, notFound, paginate, sortRows } from './sample-data/helpers';

type RawAdminJob = {
  jobId: string | number;
  recruiterId?: string | number;
  recruiterName?: string;
  recruiterEmail?: string;
  companyName?: string;
  role?: string;
  location?: string;
  jobType?: string;
  workMode?: string;
  salary?: string;
  experience?: string;
  salaryMinLpa?: number;
  salaryMaxLpa?: number;
  status?: string;
  reviewStatus?: string;
  postedAt?: string;
  title?: string;
  vacancies?: number;
  openings?: number;
  industry?: string;
  companyType?: string;
  experienceLevel?: string;
  recruiterMobile?: string;
  recruiterPhone?: string;
  description?: string;
  responsibilities?: string[];
  skills?: string[];
  qualification?: string;
  rejectionReason?: string;
  views?: number;
  applicationsCount?: number;
  companyProfile?: JobDetails['companyProfile'];
};

const toApiDate = (value?: string) => {
  if (!value) return undefined;
  const [year, month, day] = value.split('-');
  return `${day}-${month}-${year}`;
};

function mapAdminJob(raw: RawAdminJob): Job {
  return {
    id: String(raw.jobId),
    title: raw.role ?? raw.title ?? 'Untitled job',
    companyId: '',
    companyName: raw.companyName ?? '',
    recruiterId: String(raw.recruiterId ?? ''),
    recruiterName: raw.recruiterName ?? raw.recruiterEmail ?? '',
    location: raw.location ?? '',
    jobType: (raw.jobType?.toUpperCase().replace(/ /g, '_') ?? 'FULL_TIME') as Job['jobType'],
    workMode: (raw.workMode?.toUpperCase() ?? 'ONSITE') as Job['workMode'],
    salary: raw.salary ?? (raw.salaryMinLpa != null || raw.salaryMaxLpa != null ? `${raw.salaryMinLpa ?? ''}-${raw.salaryMaxLpa ?? ''} LPA` : ''),
    experience: raw.experience ?? '',
    openings: raw.vacancies ?? raw.openings ?? 0,
    applicationsCount: raw.applicationsCount ?? 0,
    status: (raw.status?.toUpperCase() ?? 'PENDING') as JobStatus,
    reviewStatus: raw.reviewStatus?.toUpperCase(),
    postedAt: raw.postedAt ?? '',
    expiresAt: '',
  };
}

const findSample = (id: string) => jobs.find(j => j.id === id) ?? notFound('Job');

export interface JobFilterOptions {
  companies: string[];
  locations: string[];
}

export interface JobStatusCounts extends Record<JobStatus | 'ALL', number> {}

export const jobsService = {
  list: (params: JobListParams) =>
    apiRequest<Paginated<Job>, RawAdminJob[]>(
      {
        method: 'GET',
        url: ENDPOINTS.jobs.list,
        params: cleanParams({
          keyword: params.search,
          location: params.location,
          postedFrom: toApiDate(params.dateFrom),
          postedTo: toApiDate(params.dateTo),
        }),
      },
      () => {
        const rows = jobs.filter(
          j =>
            matchesSearch(params.search, j.title, j.companyName, j.recruiterName, j.location) &&
            (!params.status || j.status === params.status) &&
            (!params.company || j.companyName === params.company) &&
            (!params.location || j.location === params.location) &&
            inDateRange(j.postedAt, params.dateFrom, params.dateTo),
        );
        return paginate(sortRows(rows, params.sortBy ?? 'postedAt', params.sortDir), params);
      },
      raw => {
        const mapped = (Array.isArray(raw) ? raw : []).map(mapAdminJob);
        const rows = mapped.filter(j => !params.status || j.status === params.status || j.reviewStatus === params.status);
        return paginate(sortRows(rows, params.sortBy ?? 'postedAt', params.sortDir), params);
      },
    ),

  get: (id: string) =>
    apiRequest<JobDetails, RawAdminJob>(
      { method: 'GET', url: ENDPOINTS.jobs.detail(id) },
      () => ({ ...findSample(id) }),
      raw => ({
        ...mapAdminJob(raw),
        description: raw.description ?? '',
        responsibilities: raw.responsibilities ?? [],
        skills: raw.skills ?? [],
        qualification: raw.qualification,
        rejectionReason: raw.rejectionReason,
        views: raw.views,
        industry: raw.industry ?? raw.companyProfile?.industry,
        companyType: raw.companyType ?? raw.companyProfile?.companyType,
        experienceLevel: raw.experienceLevel,
        recruiterEmail: raw.recruiterEmail,
        recruiterMobile: raw.recruiterMobile,
        recruiterPhone: raw.recruiterPhone,
        companyProfile: raw.companyProfile,
      }),
    ),

  update: (id: string, body: JobUpdate) =>
    apiRequest<JobDetails>({ method: 'PUT', url: ENDPOINTS.jobs.update(id), data: body }, () => {
      const j = findSample(id);
      Object.assign(j, body, { expiresAt: new Date(`${body.expiresAt}T23:59:59`).toISOString() });
      return { ...j };
    }),

  /** Approve or reject a job post. `reason` is required when rejecting. */
  decide: (id: string, decision: 'APPROVED' | 'REJECTED', reason?: string) =>
    apiRequest<void>({ method: 'PATCH', url: ENDPOINTS.jobs.approval(id), data: { decision, reason } }, () => {
      const j = findSample(id);
      j.status = decision === 'APPROVED' ? 'ACTIVE' : 'REJECTED';
      j.rejectionReason = decision === 'REJECTED' ? reason : undefined;
    }),

  filterOptions: () =>
    apiRequest<JobFilterOptions>({ method: 'GET', url: ENDPOINTS.jobs.filterOptions }, () => ({
      companies: Array.from(new Set(jobs.map(j => j.companyName))).sort(),
      locations: Array.from(new Set(jobs.map(j => j.location))).sort(),
    })),

  /** Sample-mode helper for the status tab counters. */
  sampleCounts: (): JobStatusCounts => {
    const counts = { ALL: jobs.length, PENDING: 0, ACTIVE: 0, EXPIRED: 0, REJECTED: 0, CLOSED: 0 };
    jobs.forEach(j => counts[j.status]++);
    return counts;
  },
};
