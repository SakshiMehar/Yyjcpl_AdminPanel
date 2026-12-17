import type { AccountStatus, ID, ISODate, ListParams, Paginated } from './common';

/**
 * GET /api/admin/job-seekers returns id, name, email, mobile, active, and emailVerified.
 * The other fields are optional; the list hides columns/filters the data doesn't have.
 */
export interface JobSeeker {
  id: ID;
  userId?: ID;
  name: string;
  email: string;
  phone: string;
  status: AccountStatus;
  headline?: string;
  location?: string;
  experience?: string;
  skills?: string[];
  verified?: boolean;
  emailVerified?: boolean;
  registeredAt?: ISODate;
  applicationsCount?: number;
  hasResume?: boolean;
}

/** Which optional fields the loaded data contains – drives visible columns and filters. */
export interface JobSeekerFacets {
  locations: string[];
  hasProfile: boolean;
  hasVerified: boolean;
  hasRegisteredAt: boolean;
  hasApplications: boolean;
}

export interface JobSeekerListResult extends Paginated<JobSeeker> {
  facets: JobSeekerFacets;
}

export interface Education {
  id: ID;
  degree: string;
  institution: string;
  startYear: number;
  endYear?: number;
}

export interface WorkExperience {
  id: ID;
  title: string;
  company: string;
  startDate: ISODate;
  endDate?: ISODate;
  description?: string;
}

export interface Resume {
  id: ID;
  fileName: string;
  url: string;
  uploadedAt: ISODate;
  sizeKb?: number;
}

export interface JobSeekerProfile extends JobSeeker {
  gender?: string;
  dateOfBirth?: ISODate;
  summary?: string;
  expectedSalary?: string;
  currentSalary?: string;
  noticePeriod?: string;
  education: Education[];
  workExperience: WorkExperience[];
  resume?: Resume;
  lastLoginAt?: ISODate;
  registrationSource?: string;
}

/** Fields an admin may edit on a job seeker. */
export interface JobSeekerUpdate {
  name: string;
  email: string;
  phone: string;
  headline: string;
  location: string;
}

export interface JobSeekerListParams extends ListParams {
  status?: AccountStatus;
  verified?: boolean;
  location?: string;
}
