import type { ID, ISODate, ListParams } from './common';

export type JobStatus = 'PENDING' | 'ACTIVE' | 'EXPIRED' | 'REJECTED' | 'CLOSED';
export type JobType = 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERNSHIP';
export type WorkMode = 'ONSITE' | 'REMOTE' | 'HYBRID';

export interface Job {
  id: ID;
  title: string;
  companyId: ID;
  companyName: string;
  recruiterId: ID;
  recruiterName: string;
  location: string;
  jobType: JobType;
  workMode: WorkMode;
  salary: string;
  experience: string;
  openings: number;
  applicationsCount: number;
  status: JobStatus;
  reviewStatus?: string;
  postedAt: ISODate;
  expiresAt: ISODate;
}

export interface JobDetails extends Job {
  description: string;
  responsibilities: string[];
  skills: string[];
  qualification?: string;
  rejectionReason?: string;
  views?: number;
  industry?: string;
  companyType?: string;
  experienceLevel?: string;
  recruiterEmail?: string;
  recruiterMobile?: string;
  recruiterPhone?: string;
  companyProfile?: {
    industry?: string;
    companyType?: string;
    website?: string;
    location?: string;
    description?: string;
    [key: string]: unknown;
  };
}

/** Fields an admin may edit on a job post. */
export interface JobUpdate {
  title: string;
  location: string;
  jobType: JobType;
  workMode: WorkMode;
  salary: string;
  experience: string;
  openings: number;
  expiresAt: string;
  description: string;
}

export interface JobListParams extends ListParams {
  status?: JobStatus;
  company?: string;
  location?: string;
}
