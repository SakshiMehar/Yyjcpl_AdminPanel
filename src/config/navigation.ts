import type { LucideIcon } from 'lucide-react';
import {
  Award,
  BarChart3,
  BriefcaseBusiness,
  GraduationCap,
  LayoutDashboard,
  Megaphone,
  MessageSquareWarning,
  UserSearch,
} from 'lucide-react';
import { ROUTES } from '@/routes/paths';
import type { Permission } from '@/types';

export type NavBadgeKey = 'pendingJobs' | 'pendingRecruiters' | 'pendingVerifications' | 'openComplaints';

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  /** Omit for pages every admin can open. */
  permission?: Permission;
  badge?: NavBadgeKey;
  /** Match only the exact path (not children). */
  end?: boolean;
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

/**
 * Sidebar / drawer menu – exactly the YYJCPL Admin Panel feature list:
 * candidates & recruiters, job approval, placement tracking,
 * complaints & support, notifications, reports, user blocking
 * (inside Job Seekers / Recruiters) and revenue & subscriptions.
 */
export const NAVIGATION: NavGroup[] = [
  {
    title: 'Overview',
    items: [{ label: 'Dashboard', to: ROUTES.dashboard, icon: LayoutDashboard, permission: 'dashboard.view' }],
  },
  {
    title: 'Candidates & Recruiters',
    items: [
      { label: 'Job Seekers', to: ROUTES.jobSeekers, icon: GraduationCap, permission: 'jobSeekers.view' },
      { label: 'Recruiters', to: ROUTES.recruiters, icon: UserSearch, permission: 'recruiters.view', badge: 'pendingRecruiters' },
    ],
  },
  {
    title: 'Hiring',
    items: [
      { label: 'Job Approval', to: ROUTES.jobs, icon: BriefcaseBusiness, permission: 'jobs.view', badge: 'pendingJobs' },
      { label: 'Placement Tracking', to: ROUTES.placements, icon: Award, permission: 'placements.view' },
    ],
  },
  {
    title: 'Operations',
    items: [
      { label: 'Complaints & Support', to: ROUTES.complaints, icon: MessageSquareWarning, permission: 'complaints.view', badge: 'openComplaints' },
      { label: 'Notifications', to: ROUTES.notifications, icon: Megaphone, permission: 'notifications.view' },
    ],
  },
  {
    title: 'Insights',
    items: [
      { label: 'Reports & Analytics', to: ROUTES.reports, icon: BarChart3, permission: 'reports.view' },
    ],
  },
];
