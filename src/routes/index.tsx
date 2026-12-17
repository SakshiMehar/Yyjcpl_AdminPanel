import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { LoadingState } from '@/components/common/States';
import AdminLayout from '@/components/layout/AdminLayout';
import AuthLayout from '@/components/layout/AuthLayout';
import type { Permission } from '@/types';
import { GuestRoute, ProtectedRoute, RequirePermission } from './guards';
import { ROUTES } from './paths';

// Pages are code-split so the first load stays small on mobile networks.
const LoginPage = lazy(() => import('@/pages/auth/LoginPage'));
const ForgotPasswordPage = lazy(() => import('@/pages/auth/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('@/pages/auth/ResetPasswordPage'));
const DashboardPage = lazy(() => import('@/pages/dashboard/DashboardPage'));
const JobSeekersPage = lazy(() => import('@/pages/job-seekers/JobSeekersPage'));
const JobSeekerDetailPage = lazy(() => import('@/pages/job-seekers/JobSeekerDetailPage'));
const RecruitersPage = lazy(() => import('@/pages/recruiters/RecruitersPage'));
const RecruiterDetailPage = lazy(() => import('@/pages/recruiters/RecruiterDetailPage'));
const JobsPage = lazy(() => import('@/pages/jobs/JobsPage'));
const JobDetailPage = lazy(() => import('@/pages/jobs/JobDetailPage'));
const PlacementsPage = lazy(() => import('@/pages/placements/PlacementsPage'));
const ComplaintsPage = lazy(() => import('@/pages/complaints/ComplaintsPage'));
const NotificationsPage = lazy(() => import('@/pages/notifications/NotificationsPage'));
const ReportsPage = lazy(() => import('@/pages/reports/ReportsPage'));
const SubscriptionsPage = lazy(() => import('@/pages/subscriptions/SubscriptionsPage'));
const NotFoundPage = lazy(() => import('@/pages/errors/NotFoundPage'));

const page = (Component: React.ComponentType, permission?: Permission) => {
  const el = (
    <Suspense fallback={<LoadingState />}>
      <Component />
    </Suspense>
  );
  return permission ? <RequirePermission permission={permission}>{el}</RequirePermission> : el;
};

export const router = createBrowserRouter([
  {
    element: <GuestRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: ROUTES.login, element: page(LoginPage) },
          { path: ROUTES.forgotPassword, element: page(ForgotPasswordPage) },
          { path: ROUTES.resetPassword, element: page(ResetPasswordPage) },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { index: true, element: <Navigate to={ROUTES.dashboard} replace /> },
          { path: ROUTES.dashboard, element: page(DashboardPage, 'dashboard.view') },
          { path: ROUTES.jobSeekers, element: page(JobSeekersPage, 'jobSeekers.view') },
          { path: `${ROUTES.jobSeekers}/:id`, element: page(JobSeekerDetailPage, 'jobSeekers.view') },
          { path: ROUTES.recruiters, element: page(RecruitersPage, 'recruiters.view') },
          { path: `${ROUTES.recruiters}/:id`, element: page(RecruiterDetailPage, 'recruiters.view') },
          { path: ROUTES.jobs, element: page(JobsPage, 'jobs.view') },
          { path: `${ROUTES.jobs}/:id`, element: page(JobDetailPage, 'jobs.view') },
          { path: ROUTES.placements, element: page(PlacementsPage, 'placements.view') },
          { path: ROUTES.complaints, element: page(ComplaintsPage, 'complaints.view') },
          { path: ROUTES.notifications, element: page(NotificationsPage, 'notifications.view') },
          { path: ROUTES.reports, element: page(ReportsPage, 'reports.view') },
          { path: ROUTES.subscriptions, element: page(SubscriptionsPage, 'subscriptions.view') },
          { path: '*', element: page(NotFoundPage) },
        ],
      },
    ],
  },
]);
