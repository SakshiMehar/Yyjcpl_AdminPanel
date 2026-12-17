import type { ChartPoint, ID, ISODate, NamedValue } from './common';

export interface DashboardStats {
  totalJobSeekers: number;
  totalRecruiters: number;
  totalJobs: number;
  activeJobs: number;
  /** Jobs past their expiry date (GET /api/admin/dashboard → expiredJobs). */
  expiredJobs?: number;
  pendingJobReviews?: number;
  pendingRecruiterReviews?: number;
  totalApplications: number;
  /** % change vs previous period, optional. */
  trends?: Partial<Record<Exclude<keyof DashboardStats, 'trends'>, number>>;
}

export interface DashboardAnalytics {
  /** Jobs posted per period. */
  jobPostings: ChartPoint[];
  /** Registrations per period, split by user type. */
  registrations: { label: string; jobSeekers: number; recruiters: number }[];
  /** Applications grouped by status. */
  applicationsByStatus?: NamedValue[];
}

export interface RecentJob {
  id: ID;
  title: string;
  companyName: string;
  location: string;
  postedAt: ISODate;
  status: string;
  reviewStatus?: string;
  recruiterName?: string;
  jobType?: string;
  workMode?: string;
  salary?: string;
  experience?: string;
}

export interface RecentRegistration {
  id: ID;
  name: string;
  email: string;
  type: 'JOB_SEEKER' | 'RECRUITER';
  registeredAt: ISODate;
}

export interface PendingApprovalItem {
  id: ID;
  kind: 'JOB' | 'RECRUITER';
  title: string;
  subtitle: string;
  submittedAt: ISODate;
}

/**
 * Everything the dashboard can show. Only `stats` comes from GET /api/admin/dashboard
 * today; the other sections are optional and the UI shows "not available yet" until
 * the backend provides them.
 */
export interface DashboardOverview {
  stats: DashboardStats;
  analytics?: DashboardAnalytics;
  recentJobs?: RecentJob[];
  recentRegistrations?: RecentRegistration[];
  pendingApprovals?: PendingApprovalItem[];
}

/** Raw body of GET /api/admin/dashboard. */
export interface DashboardResponse {
  totalJobSeekers?: number | string;
  totalRecruiters?: number | string;
  totalJobs?: number | string;
  activeJobs?: number | string;
  totalApplications?: number | string;
  expiredJobs?: number | string;
  pendingJobReviews?: number | string;
  pendingRecruiterReviews?: number | string;
  analytics?: {
    applicationsByStatus?: NamedValue[];
  };
  // Alternate names accepted defensively, in case the backend renames fields.
  jobSeekers?: number | string;
  recruiters?: number | string;
  jobs?: number | string;
  applications?: number | string;
  expiredJobCount?: number | string;
  expiredJobsCount?: number | string;
  totalExpiredJobs?: number | string;
  jobSeekerCount?: number | string;
  recruiterCount?: number | string;
  jobCount?: number | string;
  activeJobCount?: number | string;
  applicationCount?: number | string;
}
