/**
 * One place that maps every backend status value to a badge tone + label,
 * so all screens show statuses consistently.
 */
export type Tone = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'brand' | 'violet';

type Meta = { label: string; tone: Tone };

const STATUS_META: Record<string, Meta> = {
  // accounts
  ACTIVE: { label: 'Active', tone: 'success' },
  INACTIVE: { label: 'Inactive', tone: 'neutral' },
  /** Job seeker / recruiter account that an admin blocked (API value INACTIVE). */
  BLOCKED: { label: 'Blocked', tone: 'danger' },
  // approvals
  PENDING: { label: 'Pending', tone: 'warning' },
  APPROVED: { label: 'Approved', tone: 'success' },
  REJECTED: { label: 'Rejected', tone: 'danger' },
  VERIFIED: { label: 'Verified', tone: 'success' },
  // jobs
  EXPIRED: { label: 'Expired', tone: 'neutral' },
  CLOSED: { label: 'Closed', tone: 'neutral' },
  // applications
  APPLIED: { label: 'Applied', tone: 'info' },
  SHORTLISTED: { label: 'Shortlisted', tone: 'brand' },
  INTERVIEW: { label: 'Interview', tone: 'violet' },
  SELECTED: { label: 'Selected', tone: 'success' },
  WITHDRAWN: { label: 'Withdrawn', tone: 'neutral' },
  // placements
  OFFERED: { label: 'Offered', tone: 'info' },
  JOINED: { label: 'Joined', tone: 'success' },
  DROPPED: { label: 'Dropped', tone: 'danger' },
  // complaints
  OPEN: { label: 'Open', tone: 'danger' },
  IN_PROGRESS: { label: 'In progress', tone: 'warning' },
  IN_PROCESS: { label: 'In process', tone: 'warning' },
  RESOLVED: { label: 'Resolved', tone: 'success' },
  HIGH: { label: 'High', tone: 'danger' },
  MEDIUM: { label: 'Medium', tone: 'warning' },
  LOW: { label: 'Low', tone: 'neutral' },
  // billing
  EXPIRING: { label: 'Expiring', tone: 'warning' },
  CANCELLED: { label: 'Cancelled', tone: 'neutral' },
  SUCCESS: { label: 'Success', tone: 'success' },
  FAILED: { label: 'Failed', tone: 'danger' },
  REFUNDED: { label: 'Refunded', tone: 'info' },
  // user types
  JOB_SEEKER: { label: 'Job Seeker', tone: 'info' },
  RECRUITER: { label: 'Recruiter', tone: 'violet' },
  JOB_SEEKERS: { label: 'Job Seekers', tone: 'info' },
  RECRUITERS: { label: 'Recruiters', tone: 'violet' },
  ALL: { label: 'Everyone', tone: 'neutral' },
};

export function statusMeta(status?: string | null): Meta {
  if (!status) return { label: 'Unknown', tone: 'neutral' };
  return (
    STATUS_META[status] ?? {
      label: status.charAt(0) + status.slice(1).toLowerCase().replace(/_/g, ' '),
      tone: 'neutral',
    }
  );
}

export const JOB_TYPE_LABEL: Record<string, string> = {
  FULL_TIME: 'Full Time',
  PART_TIME: 'Part Time',
  CONTRACT: 'Contract',
  INTERNSHIP: 'Internship',
};

export const WORK_MODE_LABEL: Record<string, string> = {
  ONSITE: 'On-site',
  REMOTE: 'Remote',
  HYBRID: 'Hybrid',
};
