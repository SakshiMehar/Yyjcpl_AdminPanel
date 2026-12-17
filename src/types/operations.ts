/** Types for the extra modules carried over from the mobile admin app. */
import type { ID, ISODate, ListParams } from './common';

/* Verification (company documents & candidate KYC) */
export type VerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';
export interface VerificationRequest {
  id: ID;
  kind: 'COMPANY' | 'CANDIDATE';
  subjectId: ID;
  name: string;
  submittedBy: string;
  documents: string[];
  submittedAt: ISODate;
  status: VerificationStatus;
}
export interface VerificationListParams extends ListParams {
  kind?: VerificationRequest['kind'];
  status?: VerificationStatus;
}

/* Placements */
export type PlacementStatus = 'OFFERED' | 'JOINED' | 'DROPPED';
export interface Placement {
  id: ID;
  candidateName: string;
  candidateEmail?: string;
  candidatePhone?: string;
  jobId?: ID;
  jobTitle: string;
  companyName: string;
  recruiterName?: string;
  ctc: string;
  offeredAt: ISODate;
  offerAcceptedAt?: ISODate | null;
  joiningDate?: ISODate | null;
  status: PlacementStatus;
  placementNotes?: string;
  createdAt?: ISODate;
  updatedAt?: ISODate;
}
export interface PlacementListParams extends ListParams {
  status?: PlacementStatus;
}

/* Complaints */
export type ComplaintStatus = 'OPEN' | 'IN_PROCESS' | 'RESOLVED';
export type ComplaintPriority = 'HIGH' | 'MEDIUM' | 'LOW';
export interface Complaint {
  id: ID;
  userId?: ID;
  userEmail?: string;
  userMobile?: string;
  subject: string;
  description: string;
  raisedBy: string;
  raisedByType: 'JOB_SEEKER' | 'RECRUITER';
  createdAt: ISODate;
  status: ComplaintStatus;
  priority: ComplaintPriority;
}
export interface ComplaintListParams extends ListParams {
  status?: ComplaintStatus;
  priority?: ComplaintPriority;
}

/* Broadcast notifications */
export type BroadcastAudience = 'ALL' | 'RECRUITERS' | 'JOB_SEEKERS';
export interface Broadcast {
  id: ID;
  title: string;
  message: string;
  imageUrl?: string | null;
  audience: BroadcastAudience;
  createdBy?: string;
  recipientCount?: number;
  createdAt: ISODate;
  /** Display aliases retained by the existing notifications screen. */
  sentAt?: ISODate;
  sentBy?: string;
}
export interface BroadcastInput {
  title: string;
  message: string;
  audience: BroadcastAudience;
  image?: File;
}

/* Revenue, subscriptions & payments */
export interface RevenueSummary {
  /** Amounts in ₹. */
  revenueThisMonth: number;
  /** % change vs last month. */
  revenueChange?: number;
  totalRevenue: number;
  activeSubscriptions: number;
  /** Subscriptions ending in the next 7 days. */
  expiringSubscriptions: number;
  /** Revenue per month, oldest first. */
  monthlyRevenue: { label: string; value: number }[];
}

export interface SubscriptionPlan {
  id: ID;
  name: string;
  price: number;
  durationDays: number;
  jobLimit: string;
  features: string[];
  subscribers: number;
  popular?: boolean;
}
export type SubscriptionStatus = 'ACTIVE' | 'EXPIRING' | 'EXPIRED' | 'CANCELLED';
export interface Subscription {
  id: ID;
  companyName: string;
  planName: string;
  amount: number;
  startedAt: ISODate;
  expiresAt: ISODate;
  jobsUsed: number;
  jobsLimit: number | null;
  status: SubscriptionStatus;
}
export type PaymentStatus = 'SUCCESS' | 'PENDING' | 'FAILED' | 'REFUNDED';
export interface Payment {
  id: ID;
  companyName: string;
  planName: string;
  amount: number;
  method: string;
  paidAt: ISODate;
  status: PaymentStatus;
}
export interface BillingListParams extends ListParams {
  status?: string;
}
