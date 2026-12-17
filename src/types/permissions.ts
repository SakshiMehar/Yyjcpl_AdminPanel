/** Areas of the admin panel that access can be granted to. */
export const PERMISSION_MODULES = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'jobSeekers', label: 'Job Seekers' },
  { key: 'recruiters', label: 'Recruiters' },
  { key: 'jobs', label: 'Jobs' },
  { key: 'verification', label: 'Candidate Verification' },
  { key: 'placements', label: 'Placements' },
  { key: 'locations', label: 'Branches, States & Cities' },
  { key: 'complaints', label: 'Complaints & Support' },
  { key: 'notifications', label: 'Notifications & Announcements' },
  { key: 'reports', label: 'Reports & Analytics' },
  { key: 'subscriptions', label: 'Revenue & Subscriptions' },
] as const;

export const PERMISSION_ACTIONS = [
  { key: 'view', label: 'View' },
  { key: 'create', label: 'Create' },
  { key: 'edit', label: 'Edit' },
  { key: 'delete', label: 'Delete' },
  { key: 'approve', label: 'Approve' },
  { key: 'export', label: 'Export' },
] as const;

export type PermissionModule = (typeof PERMISSION_MODULES)[number]['key'];
export type PermissionAction = (typeof PERMISSION_ACTIONS)[number]['key'];
/** e.g. "jobs.approve" */
export type Permission = `${PermissionModule}.${PermissionAction}`;

export const ALL_PERMISSIONS: Permission[] = PERMISSION_MODULES.flatMap(m =>
  PERMISSION_ACTIONS.map(a => `${m.key}.${a.key}` as Permission),
);
