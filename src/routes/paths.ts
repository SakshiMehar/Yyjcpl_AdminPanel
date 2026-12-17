/** Every route path in one place – use these instead of string literals. */
export const ROUTES = {
  login: '/login',
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password',

  dashboard: '/dashboard',
  jobSeekers: '/job-seekers',
  jobSeeker: (id: string) => `/job-seekers/${id}`,
  recruiters: '/recruiters',
  recruiter: (id: string) => `/recruiters/${id}`,
  jobs: '/jobs',
  job: (id: string) => `/jobs/${id}`,
  placements: '/placements',
  complaints: '/complaints',
  notifications: '/notifications',
  reports: '/reports',
  subscriptions: '/subscriptions',
} as const;
