import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  BriefcaseBusiness,
  CalendarX2,
  CheckCircle2,
  ClipboardList,
  FileText,
  GraduationCap,
  UserSearch,
} from 'lucide-react';
import { Avatar, Button, Card, CardHeader, EmptyState, ErrorState, Skeleton, StatCard, StatusBadge } from '@/components/common';
import { CategoryBarChart, ChartCard, DonutChart, TrendChart } from '@/components/charts';
import { PageHeader } from '@/components/layout/PageHeader';
import { useAuth } from '@/context/AuthContext';
import { useApiQuery } from '@/hooks/useApiQuery';
import { ROUTES } from '@/routes/paths';
import { dashboardService } from '@/services/dashboard.service';
import { placementsService } from '@/services/operations.service';
import { formatNumber, timeAgo } from '@/utils/format';

/** Bar colours: users by type; jobs total / active (green) / expired (red). */
const BAR_COLORS = {
  jobSeekers: '#257de0',
  recruiters: '#f47230',
  total: '#257de0',
  active: '#16a34a',
  expired: '#dc2626',
};

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data, loading, error, refetch } = useApiQuery(() => dashboardService.getOverview(), []);
  const jobPostingQuery = useApiQuery(() => dashboardService.getJobPostingAnalytics(), []);
  const signupQuery = useApiQuery(() => dashboardService.getSignupAnalytics(), []);
  const recentJobsQuery = useApiQuery(() => dashboardService.getRecentJobs(30), []);
  const recentRegistrationsQuery = useApiQuery(() => dashboardService.getRecentRegistrations(30), []);
  const pipelineQuery = useApiQuery(() => placementsService.pipeline(), []);
  const registrationGraphData = aggregateRecentRegistrations(recentRegistrationsQuery.data ?? []);
  const stats = data?.stats;
  const trends = stats?.trends ?? {};

  return (
    <>
      <PageHeader
        title="Dashboard"
        documentTitle="Dashboard"
        description={`${greeting()}, ${user?.name?.split(' ')[0] ?? 'Admin'}. Here's what's happening on YYJCPL Jobs.`}
        actions={
          <>
            <Button leftIcon={BarChart3} onClick={() => navigate(ROUTES.reports)}>
              View reports
            </Button>
          </>
        }
      />

      {error && !data ? (
        <Card>
          <ErrorState message={error.message} onRetry={refetch} />
        </Card>
      ) : (
        <div className="space-y-5 lg:space-y-6">
          {/* Statistics */}
          <section aria-label="Key statistics" className="grid grid-cols-1 gap-4 min-[440px]:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            <StatCard label="Total Job Seekers" value={stats?.totalJobSeekers ?? 0} icon={GraduationCap} tone="info" trend={trends.totalJobSeekers} to={ROUTES.jobSeekers} loading={!stats} />
            <StatCard label="Total Recruiters" value={stats?.totalRecruiters ?? 0} icon={UserSearch} tone="violet" trend={trends.totalRecruiters} to={ROUTES.recruiters} loading={!stats} />
            <StatCard label="Total Jobs" value={stats?.totalJobs ?? 0} icon={BriefcaseBusiness} tone="brand" trend={trends.totalJobs} to={ROUTES.jobs} loading={!stats} />
            <StatCard label="Active Jobs" value={stats?.activeJobs ?? 0} icon={CheckCircle2} tone="success" trend={trends.activeJobs} to={`${ROUTES.jobs}?status=ACTIVE`} loading={!stats} />
            <StatCard
              label="Expired Jobs"
              value={stats?.expiredJobs ?? '—'}
              icon={CalendarX2}
              tone="danger"
              trend={trends.expiredJobs}
              hint={stats?.expiredJobs === undefined ? 'Not provided by the API yet' : 'Past their expiry date'}
              to={`${ROUTES.jobs}?status=EXPIRED`}
              loading={!stats}
            />
            <StatCard label="Total Applications" value={stats?.totalApplications ?? 0} icon={FileText} tone="neutral" trend={trends.totalApplications} to={`${ROUTES.reports}?type=applications`} loading={!stats} />
          </section>

          {/* Users and jobs at a glance – from GET /admin/dashboard */}
          <section aria-label="Users and jobs" className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-6">
            <CategoryBarChart
              title="All Users"
              meta={stats ? `${formatNumber(stats.totalJobSeekers + stats.totalRecruiters)} total` : undefined}
              loading={!stats}
              bars={
                stats
                  ? [
                      { label: 'Job Seekers', value: stats.totalJobSeekers, color: BAR_COLORS.jobSeekers },
                      { label: 'Recruiters', value: stats.totalRecruiters, color: BAR_COLORS.recruiters },
                    ]
                  : []
              }
            />
            <CategoryBarChart
              title="Total Jobs"
              meta={stats ? `${formatNumber(stats.totalJobs)} total` : undefined}
              loading={!stats}
              bars={
                stats
                  ? [
                      { label: 'Total Jobs', value: stats.totalJobs, color: BAR_COLORS.total },
                      { label: 'Active', value: stats.activeJobs, color: BAR_COLORS.active },
                      ...(stats.expiredJobs !== undefined ? [{ label: 'Expired', value: stats.expiredJobs, color: BAR_COLORS.expired }] : []),
                    ]
                  : []
              }
            />
          </section>

          {/* Charts */}
          <section className="grid grid-cols-1 gap-5 lg:grid-cols-3 lg:gap-6">
            <ChartCard
              className="lg:col-span-2"
              title="Job posting analytics"
              description="New job posts per month, last 6 months"
              loading={jobPostingQuery.loading && !jobPostingQuery.data}
              error={jobPostingQuery.error ?? undefined}
              onRetry={jobPostingQuery.refetch}
              empty={!jobPostingQuery.data?.length}
            >
              {jobPostingQuery.data && <TrendChart type="area" data={jobPostingQuery.data.map(p => ({ label: p.label, jobs: p.value }))} series={[{ key: 'jobs', name: 'Jobs posted' }]} />}
            </ChartCard>
            <ChartCard
              title="Application statistics"
              description="All-time application counts by stage"
              loading={pipelineQuery.loading && !pipelineQuery.data}
              error={pipelineQuery.error}
              onRetry={pipelineQuery.refetch}
              autoHeight
              empty={!pipelineQuery.data?.length}
            >
              {pipelineQuery.data && <DonutChart data={pipelineQuery.data.map(stage => ({ name: stage.label, value: stage.count }))} centerLabel="Applications" />}
            </ChartCard>
          </section>

          <section className="grid grid-cols-1 gap-5 lg:grid-cols-3 lg:gap-6">
            <ChartCard
              className="lg:col-span-2"
              title="User registration analytics"
              description="New sign-ups per month by account type"
              loading={signupQuery.loading && !signupQuery.data}
              error={signupQuery.error ?? undefined}
              onRetry={signupQuery.refetch}
              empty={!signupQuery.data?.length}
            >
              {signupQuery.data && (
                <TrendChart
                  data={signupQuery.data}
                  series={[
                    { key: 'jobSeekers', name: 'Job seekers' },
                    { key: 'recruiters', name: 'Recruiters' },
                  ]}
                  stacked
                />
              )}
            </ChartCard>

            <div className="min-w-0">
              <CategoryBarChart
                title="Pending approvals"
                meta={stats && stats.pendingJobReviews !== undefined && stats.pendingRecruiterReviews !== undefined
                  ? `${formatNumber(stats.pendingJobReviews + stats.pendingRecruiterReviews)} total`
                  : undefined}
                loading={!stats}
                bars={[
                  ...(stats?.pendingJobReviews !== undefined ? [{ label: 'Jobs', value: stats.pendingJobReviews, color: '#FF8A00' }] : []),
                  ...(stats?.pendingRecruiterReviews !== undefined ? [{ label: 'Recruiters', value: stats.pendingRecruiterReviews, color: '#FF5B24' }] : []),
                ]}
              />
              <Link to={`${ROUTES.jobs}?status=PENDING`} className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-brand-600 transition-colors hover:text-brand-700">
                Review pending jobs <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </section>

          {/* Recent activity */}
          <section className="grid grid-cols-1 gap-5 xl:grid-cols-2 xl:gap-6">
            <Card>
              <CardHeader title="Recent job postings" action={<ViewAll to={ROUTES.jobs} />} />
              {recentJobsQuery.loading && !recentJobsQuery.data ? (
                <ListSkeleton />
              ) : recentJobsQuery.error ? (
                <ErrorState message={recentJobsQuery.error.message} onRetry={recentJobsQuery.refetch} />
              ) : !recentJobsQuery.data?.length ? (
                <EmptyState icon={ClipboardList} title="No job posts yet" />
              ) : (
                <ul className="divide-y divide-slate-100">
                  {recentJobsQuery.data.map(job => (
                    <li key={job.id}>
                      <Link to={ROUTES.job(job.id)} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 sm:px-5">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                          <BriefcaseBusiness className="h-4 w-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-slate-900">{job.title}</span>
                          <span className="block truncate text-xs text-slate-500">
                            {job.companyName} · {job.location} · {timeAgo(job.postedAt)}
                          </span>
                        </span>
                        <StatusBadge status={job.status} className="shrink-0" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <ChartCard
              title="Recent registrations"
              description="Sign-ups over the last 30 days by account type"
              loading={recentRegistrationsQuery.loading && !recentRegistrationsQuery.data}
              error={recentRegistrationsQuery.error}
              onRetry={recentRegistrationsQuery.refetch}
              empty={!recentRegistrationsQuery.data?.length}
              height={280}
            >
              {recentRegistrationsQuery.data && (
                <TrendChart
                  data={registrationGraphData}
                  series={[
                    { key: 'jobSeekers', name: 'Job seekers' },
                    { key: 'recruiters', name: 'Recruiters' },
                  ]}
                  stacked
                />
              )}
            </ChartCard>
            {/* Latest individual sign-ups remain available in the adjacent list. */}
            <Card>
              <CardHeader title="Latest registrations" action={<ViewAll to={ROUTES.jobSeekers} />} />
              {recentRegistrationsQuery.loading && !recentRegistrationsQuery.data ? (
                <ListSkeleton />
              ) : recentRegistrationsQuery.error ? (
                <ErrorState message={recentRegistrationsQuery.error.message} onRetry={recentRegistrationsQuery.refetch} />
              ) : !recentRegistrationsQuery.data?.length ? (
                <EmptyState title="No registrations yet" />
              ) : (
                <ul className="divide-y divide-slate-100">
                  {recentRegistrationsQuery.data.map(u => (
                    <li key={u.id}>
                      <Link
                        to={u.type === 'JOB_SEEKER' ? ROUTES.jobSeeker(u.id) : ROUTES.recruiter(u.id)}
                        className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 sm:px-5"
                      >
                        <Avatar name={u.name} size="sm" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-slate-900">{u.name}</span>
                          <span className="block truncate text-xs text-slate-500">
                            {u.email} · {timeAgo(u.registeredAt)}
                          </span>
                        </span>
                        <StatusBadge status={u.type} className="shrink-0" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </section>
        </div>
      )}
    </>
  );
}

function aggregateRecentRegistrations(users: { registeredAt: string; type: 'JOB_SEEKER' | 'RECRUITER' }[]) {
  const buckets = new Map<string, { label: string; jobSeekers: number; recruiters: number }>();
  users.forEach(user => {
    const date = new Date(user.registeredAt);
    if (Number.isNaN(date.getTime())) return;
    const key = date.toISOString().slice(0, 10);
    const label = date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    const bucket = buckets.get(key) ?? { label, jobSeekers: 0, recruiters: 0 };
    if (user.type === 'RECRUITER') bucket.recruiters += 1;
    else bucket.jobSeekers += 1;
    buckets.set(key, bucket);
  });
  return [...buckets.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([, bucket]) => bucket);
}

function ViewAll({ to }: { to: string }) {
  return (
    <Link to={to} className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700">
      View all <ArrowRight className="h-4 w-4" />
    </Link>
  );
}

function ListSkeleton() {
  return (
    <div className="space-y-4 p-5">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3">
          <Skeleton className="h-9 w-9 rounded-lg" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-1/2" />
            <Skeleton className="h-3 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}
