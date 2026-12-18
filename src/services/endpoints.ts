/**
 * Every backend path the admin panel calls, in one place. Paths are relative to
 * VITE_API_BASE_URL. The full contract for the backend developer is in
 * /backendendpoints.md at the repository root.
 *
 * ✅ CONFIRMED – live on the backend.
 * ⚠️ TO CONFIRM – placeholders that only describe what each screen needs. They are
 *    NOT real endpoints yet. Replace each one with the path the backend developer
 *    provides. While VITE_USE_SAMPLE_DATA=true none of them is called.
 */
type IdPath = (id: string) => string;

export const ENDPOINTS = {
  auth: {
    login: '/admin/auth/login', // ✅ POST /api/admin/auth/login (admin ID + password)
    me: '/admin/auth/me', // ✅ GET /api/admin/auth/me
    forgotPassword: '/auth/forgot-password', // ⚠️ confirm it works for admin accounts
    resetPassword: '/auth/reset-password', // ⚠️ confirm it works for admin accounts
    logout: '/admin/auth/logout', // POST /api/admin/auth/logout
  },

  dashboard: {
    overview: '/admin/dashboard', // ✅ GET /api/admin/dashboard – the 6 stat totals (incl. expiredJobs)
  },
  analytics: {
    jobPostings: '/admin/analytics/job-postings', // ✅ GET /api/admin/analytics/job-postings
    signups: '/admin/analytics/signups', // ✅ GET /api/admin/analytics/signups
  },

  /** Images. Note: under /api, not /api/admin. */
  media: {
    profilePicture: (fileName: string) => `/profile-pictures/${encodeURIComponent(fileName)}`, // ✅ GET /api/profile-pictures/{fileName}
  },

  // ⚠️ TO CONFIRM – everything below

  /* All Candidates & Recruiters + User Blocking / Suspension */
  jobSeekers: {
    block: ((id: string) => `/admin/users/${id}/block`) as IdPath,
    unblock: ((id: string) => `/admin/users/${id}/unblock`) as IdPath,
    list: '/admin/job-seekers', // GET /api/admin/job-seekers includes emailVerified.
    detail: ((id: string) => `/admin/job-seekers/${id}`) as IdPath,
    update: ((id: string) => `/admin/job-seekers/${id}`) as IdPath,
    /** Block / unblock: { status: "ACTIVE" | "INACTIVE", reason? } */
    setStatus: ((id: string) => `/admin/job-seekers/${id}/status`) as IdPath,
    resume: ((id: string) => `/admin/job-seekers/${id}/resume`) as IdPath,
  },
  recruiters: {
    block: ((id: string) => `/admin/users/${id}/block`) as IdPath,
    unblock: ((id: string) => `/admin/users/${id}/unblock`) as IdPath,
    list: '/admin/recruiters', // ✅ GET /api/admin/recruiters – [{ id, name, email, mobile, active, company…, profilePictureUrl }] (filtered/paged in the browser)
    detail: ((id: string) => `/admin/recruiters/${id}`) as IdPath,
    /** Block / unblock: { status: "ACTIVE" | "INACTIVE", reason? } */
    setStatus: ((id: string) => `/admin/recruiters/${id}/status`) as IdPath,
    approval: ((id: string) => `/admin/recruiters/${id}/approval`) as IdPath,
  },
  users: {
    recent: '/admin/users/recent', // GET /api/admin/users/recent?days=30
  },

  /* Job Approval & Management */
  jobs: {
    recent: '/admin/jobs/recent', // ✅ GET /api/admin/jobs/recent?days=30
    list: '/admin/jobs',
    detail: ((id: string) => `/admin/jobs/${id}`) as IdPath,
    update: ((id: string) => `/admin/jobs/${id}`) as IdPath,
    approval: ((id: string) => `/admin/jobs/${id}/approval`) as IdPath,
    filterOptions: '/admin/jobs/filter-options',
  },

  /* Candidate Verification */
  verification: {
    list: '/admin/verifications',
    decide: ((id: string) => `/admin/verifications/${id}`) as IdPath,
  },

  /* Placement Tracking */
  placements: {
    list: '/admin/placements',
    pipeline: '/admin/placements/analytics/pipeline',
  },

  /* Branch / State / City Management */
  locations: {
    states: '/admin/states',
    state: ((id: string) => `/admin/states/${id}`) as IdPath,
    cities: '/admin/cities',
    city: ((id: string) => `/admin/cities/${id}`) as IdPath,
    branches: '/admin/branches',
    branch: ((id: string) => `/admin/branches/${id}`) as IdPath,
  },

  /* Complaints & Support */
  complaints: {
    list: '/admin/complaints',
    setStatus: ((id: string) => `/admin/complaints/${id}/status`) as IdPath,
  },

  /* Notifications & Announcements */
  notifications: {
    broadcasts: '/admin/notifications',
    history: '/admin/notifications/history',
  },

  /* Reports & Analytics */
  reports: {
    get: (type: string) => `/admin/reports/${type}`,
    export: (type: string) => `/admin/reports/${type}/export`,
  },

  /* Revenue & Subscription Management */
  billing: {
    revenueSummary: '/admin/revenue/summary',
    plans: '/admin/plans',
    subscriptions: '/admin/subscriptions',
    payments: '/admin/payments',
  },
} as const;
