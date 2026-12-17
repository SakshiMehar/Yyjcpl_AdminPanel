import type { AccountStatus, ID, ISODate, ListParams, Paginated } from './common';

export type RecruiterApproval = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface Company {
  id?: ID;
  name: string;
  industry?: string;
  size?: string;
  location?: string;
  website?: string;
  gstin?: string;
  about?: string;
  foundedYear?: number;
  logoUrl?: string;
  verified?: boolean;
}

/**
 * GET /api/admin/recruiters currently returns id, name, email, mobile, active,
 * profilePictureUrl and the company fields (name, industry, location, website,
 * description). Everything else is optional; the UI hides what isn't sent.
 */
export interface Recruiter {
  id: ID;
  userId?: ID;
  name: string;
  email: string;
  phone: string;
  status: AccountStatus;
  avatarUrl?: string;
  designation?: string;
  company: Pick<Company, 'id' | 'name' | 'industry' | 'location'>;
  approval?: RecruiterApproval;
  registeredAt?: ISODate;
  jobsPosted?: number;
  plan?: string;
}

export interface RecruiterDetails extends Recruiter {
  companyProfile: Company;
  activeJobs?: number;
  totalHires?: number;
  lastLoginAt?: ISODate;
  rejectionReason?: string;
}

/** Which optional fields the loaded data contains – drives visible tabs, columns and filters. */
export interface RecruiterFacets {
  locations: string[];
  industries: string[];
  hasApproval: boolean;
  hasRegisteredAt: boolean;
  hasJobsPosted: boolean;
  hasDesignation: boolean;
}

export interface RecruiterListResult extends Paginated<Recruiter> {
  facets: RecruiterFacets;
}

export interface RecruiterListParams extends ListParams {
  status?: AccountStatus;
  approval?: RecruiterApproval;
  location?: string;
  industry?: string;
}
