import { useCallback } from 'react';
import { Activity, BriefcaseBusiness, RefreshCw, Users } from 'lucide-react';
import { Button, Card, ErrorState, StatCard } from '@/components/common';
import { CategoryBarChart, ChartCard, DonutChart, TrendChart } from '@/components/charts';
import { PageHeader } from '@/components/layout/PageHeader';
import { useApiQuery } from '@/hooks/useApiQuery';
import { dashboardService } from '@/services/dashboard.service';
import { placementsService } from '@/services/operations.service';
import { formatNumber } from '@/utils/format';

export default function ReportsPage() {
  const overview = useApiQuery(() => dashboardService.getOverview(), []);
  const jobPostings = useApiQuery(() => dashboardService.getJobPostingAnalytics(), []);
  const signups = useApiQuery(() => dashboardService.getSignupAnalytics(), []);
  const pipeline = useApiQuery(() => placementsService.pipeline(), []);
  const refresh = useCallback(() => {
    void Promise.all([overview.refetch(), jobPostings.refetch(), signups.refetch(), pipeline.refetch()]);
  }, [overview.refetch, jobPostings.refetch, signups.refetch, pipeline.refetch]);
  const stats = overview.data?.stats;
  const totalSignups = signups.data?.reduce((sum, month) => sum + month.jobSeekers + month.recruiters, 0);
  const pendingApprovals = stats?.pendingJobReviews !== undefined || stats?.pendingRecruiterReviews !== undefined
    ? (stats.pendingJobReviews ?? 0) + (stats.pendingRecruiterReviews ?? 0)
    : undefined;

  return (
    <>
      <PageHeader
        title="Reports & Analytics"
        description="Live platform performance and activity, powered by the same data as your dashboard."
        actions={<Button variant="outline" leftIcon={RefreshCw} onClick={refresh} loading={overview.loading && Boolean(stats)}>Refresh data</Button>}
      />

      {overview.error && !overview.data ? (
        <Card><ErrorState message={overview.error.message} onRetry={overview.refetch} /></Card>
      ) : (
        <div className="space-y-5 lg:space-y-6">
          <section aria-label="Platform overview" className="grid grid-cols-1 gap-4 min-[440px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <StatCard label="Job seekers" value={stats?.totalJobSeekers ?? 0} icon={Users} tone="info" loading={!stats} />
            <StatCard label="Recruiters" value={stats?.totalRecruiters ?? 0} icon={Users} tone="violet" loading={!stats} />
            <StatCard label="Total jobs" value={stats?.totalJobs ?? 0} icon={BriefcaseBusiness} tone="brand" loading={!stats} />
            <StatCard label="Active jobs" value={stats?.activeJobs ?? 0} icon={BriefcaseBusiness} tone="success" loading={!stats} />
            <StatCard label="Applications" value={stats?.totalApplications ?? 0} icon={Activity} tone="neutral" loading={!stats} />
            <StatCard label="New sign-ups · 6 months" value={totalSignups ?? 0} icon={Users} tone="info" loading={signups.loading && !signups.data} hint="From monthly signup analytics" />
            <StatCard label="Pending approvals" value={pendingApprovals ?? '—'} icon={Activity} tone="brand" loading={!stats} hint={pendingApprovals === undefined ? 'Not provided by the dashboard API' : 'Jobs and recruiter reviews'} />
            <StatCard label="Expired jobs" value={stats?.expiredJobs ?? '—'} icon={BriefcaseBusiness} tone="danger" loading={!stats} hint={stats?.expiredJobs === undefined ? 'Not provided by the dashboard API' : 'Past their expiry date'} />
          </section>

          <section className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-6">
            <ChartCard
              title="Job postings"
              description="Monthly posts · current month and previous five calendar months"
              loading={jobPostings.loading && !jobPostings.data}
              error={jobPostings.error}
              onRetry={jobPostings.refetch}
              empty={!jobPostings.data?.length}
            >
              {jobPostings.data && <TrendChart type="area" data={jobPostings.data.map(point => ({ label: point.label, jobs: point.value }))} series={[{ key: 'jobs', name: 'Jobs posted' }]} />}
            </ChartCard>

            <ChartCard
              title="User registrations"
              description="Monthly sign-ups by account type · six calendar months"
              loading={signups.loading && !signups.data}
              error={signups.error}
              onRetry={signups.refetch}
              empty={!signups.data?.length}
            >
              {signups.data && <TrendChart data={signups.data} series={[{ key: 'jobSeekers', name: 'Job seekers' }, { key: 'recruiters', name: 'Recruiters' }]} stacked />}
            </ChartCard>
          </section>

          <section className="grid grid-cols-1 gap-5 lg:grid-cols-3 lg:gap-6">
            <ChartCard
              className="lg:col-span-2"
              title="Applications by status"
              description="All-time application counts by pipeline stage"
              loading={pipeline.loading && !pipeline.data}
              error={pipeline.error}
              onRetry={pipeline.refetch}
              empty={!pipeline.data?.length}
            >
              {pipeline.data && <TrendChart type="bar" data={pipeline.data.map(stage => ({ label: stage.label, count: stage.count }))} series={[{ key: 'count', name: 'Applications' }]} />}
            </ChartCard>
            <ChartCard
              title="Application mix"
              description="Share of applications across pipeline stages"
              loading={pipeline.loading && !pipeline.data}
              error={pipeline.error}
              onRetry={pipeline.refetch}
              empty={!pipeline.data?.length}
              autoHeight
            >
              {pipeline.data && <DonutChart data={pipeline.data.map(stage => ({ name: stage.label, value: stage.count }))} centerLabel="Applications" />}
            </ChartCard>
          </section>

          <section className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-6">
            <CategoryBarChart
              title="Pending approvals"
              meta={pendingApprovals === undefined ? 'Counts from dashboard API' : `${formatNumber(pendingApprovals)} awaiting review`}
              loading={!stats}
              bars={[
                ...(stats?.pendingJobReviews !== undefined ? [{ label: 'Jobs', value: stats.pendingJobReviews, color: '#FF8A00' }] : []),
                ...(stats?.pendingRecruiterReviews !== undefined ? [{ label: 'Recruiters', value: stats.pendingRecruiterReviews, color: '#FF5B24' }] : []),
              ]}
            />
          </section>
        </div>
      )}
    </>
  );
}
