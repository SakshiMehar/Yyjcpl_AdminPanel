import type { DashboardOverview, DashboardResponse, PendingApprovalItem } from '@/types';
import { ENDPOINTS } from './endpoints';
import { apiRequest } from './request';
import { complaints, jobs, jobSeekers, PLATFORM_TOTALS, recruiters, verifications } from './sample-data/db';
import { seeded } from './sample-data/helpers';

function sampleOverview(): DashboardOverview {
  const rand = seeded(7);
  const months = lastMonths(6);
  const pendingJobs = jobs.filter(j => j.status === 'PENDING');
  const pendingRecruiters = recruiters.filter(r => r.approval === 'PENDING');

  // Realistic funnel share for the preview donut.
  const STATUS_SHARE: [string, number][] = [['APPLIED', 0.41], ['SHORTLISTED', 0.22], ['INTERVIEW', 0.15], ['SELECTED', 0.08], ['REJECTED', 0.14]];

  const pending: PendingApprovalItem[] = [
    ...pendingJobs.map(j => ({ id: j.id, kind: 'JOB' as const, title: j.title, subtitle: `${j.companyName} · ${j.location}`, submittedAt: j.postedAt })),
    ...pendingRecruiters.map(r => ({ id: r.id, kind: 'RECRUITER' as const, title: r.name, subtitle: `${r.designation} · ${r.company.name}`, submittedAt: r.registeredAt ?? '' })),
  ].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));

  return {
    stats: {
      totalJobSeekers: PLATFORM_TOTALS.jobSeekers,
      totalRecruiters: PLATFORM_TOTALS.recruiters,
      totalJobs: PLATFORM_TOTALS.jobs,
      activeJobs: PLATFORM_TOTALS.activeJobs,
      expiredJobs: PLATFORM_TOTALS.expiredJobs,
      totalApplications: PLATFORM_TOTALS.applications,
      trends: { totalJobSeekers: 12.4, totalRecruiters: 6.8, totalJobs: 9.1, activeJobs: 4.2, totalApplications: 18.6 },
    },
    analytics: {
      jobPostings: months.map((label, i) => ({ label, value: 420 + i * 38 + Math.round(rand() * 90) })),
      registrations: months.map((label, i) => ({
        label,
        jobSeekers: 1500 + i * 140 + Math.round(rand() * 260),
        recruiters: 180 + i * 12 + Math.round(rand() * 40),
      })),
      applicationsByStatus: STATUS_SHARE.map(([name, share]) => ({ name, value: Math.round(PLATFORM_TOTALS.applications * share) })),
    },
    recentJobs: [...jobs]
      .sort((a, b) => b.postedAt.localeCompare(a.postedAt))
      .slice(0, 6)
      .map(j => ({ id: j.id, title: j.title, companyName: j.companyName, location: j.location, postedAt: j.postedAt, status: j.status })),
    recentRegistrations: [
      ...jobSeekers.map(u => ({ id: u.id, name: u.name, email: u.email, type: 'JOB_SEEKER' as const, registeredAt: u.registeredAt ?? '' })),
      ...recruiters.map(u => ({ id: u.id, name: u.name, email: u.email, type: 'RECRUITER' as const, registeredAt: u.registeredAt ?? '' })),
    ]
      .sort((a, b) => b.registeredAt.localeCompare(a.registeredAt))
      .slice(0, 6),
    pendingApprovals: pending.slice(0, 6),
  };
}

export function lastMonths(n: number) {
  const now = new Date();
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (n - 1 - i), 1);
    return d.toLocaleDateString('en-IN', { month: 'short' });
  });
}

/** First key holding a usable number ("120" or 120); undefined if none. */
function pickCount(raw: DashboardResponse, ...keys: (keyof DashboardResponse)[]): number | undefined {
  for (const key of keys) {
    const v = raw[key];
    if (v === undefined || v === null || v === '') continue;
    const n = Number(v);
    if (Number.isFinite(n)) return n;
  }
  return undefined;
}

/**
 * GET /api/admin/dashboard
 *   { totalJobSeekers, totalRecruiters, totalJobs, activeJobs, expiredJobs,
 *     pendingJobReviews, pendingRecruiterReviews, totalApplications }
 *
 * Only the headline counters come from this endpoint. Pending approvals, charts and
 * recent lists are left undefined so the UI says "not available yet" instead of
 * showing a misleading 0 / "nothing to review".
 */
export function mapDashboardResponse(raw: DashboardResponse | null | undefined): DashboardOverview {
  const r = raw ?? {};
  return {
    stats: {
      totalJobSeekers: pickCount(r, 'totalJobSeekers', 'jobSeekers', 'jobSeekerCount') ?? 0,
      totalRecruiters: pickCount(r, 'totalRecruiters', 'recruiters', 'recruiterCount') ?? 0,
      totalJobs: pickCount(r, 'totalJobs', 'jobs', 'jobCount') ?? 0,
      activeJobs: pickCount(r, 'activeJobs', 'activeJobCount') ?? 0,
      totalApplications: pickCount(r, 'totalApplications', 'applications', 'applicationCount') ?? 0,
      expiredJobs: pickCount(r, 'expiredJobs', 'totalExpiredJobs', 'expiredJobsCount', 'expiredJobCount'),
      pendingJobReviews: pickCount(r, 'pendingJobReviews'),
      pendingRecruiterReviews: pickCount(r, 'pendingRecruiterReviews'),
    },
  };
}

export interface NavCounts {
  pendingJobs: number;
  pendingRecruiters: number;
  pendingVerifications: number;
  openComplaints: number;
}

type RawJobPostingPoint = { month: string; jobsPosted: number };
type RawSignupPoint = { month: string; jobSeekers: number; recruiters: number };
type RawRecentJob = {
  jobId: string | number;
  companyName?: string;
  role?: string;
  location?: string;
  postedAt?: string;
  status?: string;
  reviewStatus?: string;
  recruiterName?: string;
  jobType?: string;
  workMode?: string;
  salary?: string;
  experience?: string;
};
type RawRecentRegistration = {
  userId?: string | number;
  id?: string | number;
  name?: string;
  userName?: string;
  email?: string;
  userEmail?: string;
  role?: string;
  registeredAt?: string;
  createdAt?: string;
};

function mapRecentJobs(raw: RawRecentJob[]) {
  return (Array.isArray(raw) ? raw : []).map(job => ({
    id: String(job.jobId),
    title: job.role ?? 'Untitled job',
    companyName: job.companyName ?? 'Company not provided',
    location: job.location ?? 'Location not provided',
    postedAt: job.postedAt ?? '',
    status: job.reviewStatus ?? job.status ?? 'UNKNOWN',
    reviewStatus: job.reviewStatus,
    recruiterName: job.recruiterName,
    jobType: job.jobType,
    workMode: job.workMode,
    salary: job.salary,
    experience: job.experience,
  }));
}

function mapJobPostings(raw: RawJobPostingPoint[]) {
  return (Array.isArray(raw) ? raw : []).map(point => {
    const [year, month] = point.month.split('-').map(Number);
    const label = Number.isFinite(year) && Number.isFinite(month)
      ? new Date(year, month - 1, 1).toLocaleDateString('en-IN', { month: 'short', year: '2-digit' })
      : point.month;
    return { label, value: Number(point.jobsPosted) || 0 };
  });
}

function mapSignups(raw: RawSignupPoint[]) {
  return (Array.isArray(raw) ? raw : []).map(point => {
    const [year, month] = point.month.split('-').map(Number);
    const label = Number.isFinite(year) && Number.isFinite(month)
      ? new Date(year, month - 1, 1).toLocaleDateString('en-IN', { month: 'short', year: '2-digit' })
      : point.month;
    return {
      label,
      jobSeekers: Number(point.jobSeekers) || 0,
      recruiters: Number(point.recruiters) || 0,
    };
  });
}

const NO_COUNTS: NavCounts = { pendingJobs: 0, pendingRecruiters: 0, pendingVerifications: 0, openComplaints: 0 };

export const dashboardService = {
  /** Headline counts from GET /api/admin/dashboard. */
  getOverview: () =>
    apiRequest<DashboardOverview, DashboardResponse>(
      { method: 'GET', url: ENDPOINTS.dashboard.overview },
      sampleOverview,
      mapDashboardResponse,
    ),

  /** Monthly job posting counts from GET /api/admin/analytics/job-postings. */
  getJobPostingAnalytics: () =>
    apiRequest<{ label: string; value: number }[], RawJobPostingPoint[]>(
      { method: 'GET', url: ENDPOINTS.analytics.jobPostings },
      () => sampleOverview().analytics?.jobPostings ?? [],
      mapJobPostings,
    ),

  /** Monthly signup counts by account type from GET /api/admin/analytics/signups. */
  getSignupAnalytics: () =>
    apiRequest<{ label: string; jobSeekers: number; recruiters: number }[], RawSignupPoint[]>(
      { method: 'GET', url: ENDPOINTS.analytics.signups },
      () => sampleOverview().analytics?.registrations ?? [],
      mapSignups,
    ),

  /** Recent job posts from GET /api/admin/jobs/recent. */
  getRecentJobs: (days = 30) =>
    apiRequest<DashboardOverview['recentJobs'] extends (infer T)[] | undefined ? T[] : never, RawRecentJob[]>(
      { method: 'GET', url: ENDPOINTS.jobs.recent, params: { days } },
      () => sampleOverview().recentJobs ?? [],
      mapRecentJobs,
    ),

  /** Recent registrations from GET /api/admin/users/recent. */
  getRecentRegistrations: (days = 30) =>
    apiRequest<NonNullable<DashboardOverview['recentRegistrations']>, RawRecentRegistration[]>(
      { method: 'GET', url: ENDPOINTS.users.recent, params: { days } },
      () => sampleOverview().recentRegistrations ?? [],
      raw => (Array.isArray(raw) ? raw : []).map(user => ({
        id: String(user.userId ?? user.id ?? ''),
        name: user.name ?? user.userName ?? 'Unknown user',
        email: user.email ?? user.userEmail ?? '',
        type: user.role?.toUpperCase() === 'RECRUITER' ? 'RECRUITER' : 'JOB_SEEKER',
        registeredAt: user.registeredAt ?? user.createdAt ?? '',
      })),
    ),

  /**
   * Sidebar badges / notification bell. The backend has no pending-items endpoint yet,
   * so in live mode no request is made and badges stay hidden.
   */
  getNavCounts: () =>
    apiRequest<NavCounts, DashboardResponse>(
      { method: 'GET', url: ENDPOINTS.dashboard.overview },
      () => ({
        pendingJobs: jobs.filter(j => j.status === 'PENDING').length,
        pendingRecruiters: recruiters.filter(r => r.approval === 'PENDING').length,
        pendingVerifications: verifications.filter(v => v.status === 'PENDING').length,
        openComplaints: complaints.filter(c => c.status !== 'RESOLVED').length,
      }),
      raw => ({
        ...NO_COUNTS,
        pendingJobs: pickCount(raw, 'pendingJobReviews') ?? 0,
        pendingRecruiters: pickCount(raw, 'pendingRecruiterReviews') ?? 0,
      }),
    ),
};
