import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BriefcaseBusiness, Check, Eye, X } from 'lucide-react';
import { Button, ConfirmDialog, StatusBadge, Tabs } from '@/components/common';
import { DateRangeFilter, Select } from '@/components/forms';
import { PageHeader } from '@/components/layout/PageHeader';
import { DataTable, FilterBar, Pagination, type Column } from '@/components/tables';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useApiMutation } from '@/hooks/useApiMutation';
import { useApiQuery } from '@/hooks/useApiQuery';
import { useListParams } from '@/hooks/useListParams';
import { ROUTES } from '@/routes/paths';
import { jobsService } from '@/services/jobs.service';
import type { ApiError, Job, JobStatus } from '@/types';
import { formatDate } from '@/utils/format';
import { JOB_TYPE_LABEL } from '@/utils/status';

const STATUS_TABS: { key: '' | JobStatus; label: string }[] = [
  { key: '', label: 'All jobs' },
  { key: 'PENDING', label: 'Pending approval' },
  { key: 'ACTIVE', label: 'Active' },
  { key: 'EXPIRED', label: 'Expired' },
  { key: 'REJECTED', label: 'Rejected' },
  { key: 'CLOSED', label: 'Closed' },
];

export default function JobsPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { can } = useAuth();
  const list = useListParams({ status: '', company: '', location: '' });
  const { filters } = list;

  const options = useApiQuery(() => jobsService.filterOptions(), []);
  const query = useApiQuery(
    () =>
      jobsService.list({
        ...list.params,
        status: (filters.status || undefined) as JobStatus | undefined,
        company: filters.company || undefined,
        location: filters.location || undefined,
      }),
    [JSON.stringify(list.params), filters.status, filters.company, filters.location],
  );

  const [action, setAction] = useState<{ kind: 'approve' | 'reject'; job: Job } | null>(null);
  const decide = useApiMutation(jobsService.decide);

  const run = async (reason: string) => {
    if (!action) return;
    try {
      await decide.mutate(action.job.id, action.kind === 'approve' ? 'APPROVED' : 'REJECTED', reason || undefined);
      toast.success(action.kind === 'approve' ? 'Job approved and published' : 'Job rejected', action.job.title);
      setAction(null);
      query.refetch();
    } catch (e) {
      toast.error('Action failed', (e as ApiError).message);
    }
  };

  const columns: Column<Job>[] = [
    {
      key: 'title',
      header: 'Job',
      primary: true,
      render: j => (
        <div className="min-w-0">
          <p className="truncate font-medium text-slate-900">{j.title}</p>
          <p className="truncate text-xs text-slate-500">
            {j.companyName} · {JOB_TYPE_LABEL[j.jobType]}
          </p>
        </div>
      ),
    },
    { key: 'recruiter', header: 'Recruiter', hideOnTablet: true, render: j => j.recruiterName },
    { key: 'location', header: 'Location', render: j => j.location },
    { key: 'salary', header: 'Salary', hideOnTablet: true, render: j => <span className="whitespace-nowrap">{j.salary}</span> },
    { key: 'apps', header: 'Applications', align: 'right', render: j => <span className="tabular-nums">{j.applicationsCount}</span> },
    { key: 'posted', header: 'Posted', render: j => <span className="whitespace-nowrap">{formatDate(j.postedAt)}</span> },
    { key: 'status', header: 'Status', render: j => <StatusBadge status={j.status} /> },
  ];

  return (
    <>
      <PageHeader
        title="Job Approval & Management"
        description="All job posts on the platform – review, approve and manage them."
        breadcrumbs={[{ label: 'Dashboard', to: ROUTES.dashboard }, { label: 'Job Approval & Management' }]}
      />

      <Tabs className="mb-4" ariaLabel="Job status" items={STATUS_TABS} value={filters.status as '' | JobStatus} onChange={k => list.setFilter('status', k)} />

      <div className="space-y-4">
        <FilterBar
          search={list.search}
          onSearch={list.setSearch}
          searchPlaceholder="Search job title, company or recruiter"
          activeCount={list.activeFilterCount - (filters.status ? 1 : 0)}
          onReset={() => list.reset()}
        >
          <Select
            label="Company"
            placeholder="All companies"
            value={filters.company}
            onChange={e => list.setFilter('company', e.target.value)}
            options={(options.data?.companies ?? []).map(c => ({ value: c, label: c }))}
          />
          <Select
            label="Location"
            placeholder="All locations"
            value={filters.location}
            onChange={e => list.setFilter('location', e.target.value)}
            options={(options.data?.locations ?? []).map(l => ({ value: l, label: l }))}
          />
          <DateRangeFilter label="Posted between" from={list.dateFrom} to={list.dateTo} onChange={list.setDateRange} className="sm:col-span-2" />
        </FilterBar>

        <DataTable
          columns={columns}
          rows={query.data?.items}
          rowKey={j => j.id}
          loading={query.loading}
          error={query.error}
          onRetry={query.refetch}
          onRowClick={j => navigate(ROUTES.job(j.id))}
          emptyIcon={BriefcaseBusiness}
          emptyTitle={filters.status === 'PENDING' ? 'No jobs waiting for approval' : 'No jobs found'}
          emptyDescription={filters.status === 'PENDING' ? 'New job posts from recruiters will appear here.' : 'Try changing the search or filters.'}
          actions={j =>
            j.status === 'PENDING' && can('jobs.approve') ? (
              <>
                <Button variant="success" size="sm" leftIcon={Check} onClick={() => setAction({ kind: 'approve', job: j })}>
                  Approve
                </Button>
                <Button variant="outline" size="sm" leftIcon={X} className="text-red-600" onClick={() => setAction({ kind: 'reject', job: j })}>
                  Reject
                </Button>
              </>
            ) : (
              <Button variant="ghost" size="sm" leftIcon={Eye} onClick={() => navigate(ROUTES.job(j.id))}>
                View
              </Button>
            )
          }
          footer={
            query.data && (
              <Pagination page={query.data.page} pageSize={query.data.pageSize} total={query.data.total} onPageChange={list.setPage} onPageSizeChange={list.setPageSize} />
            )
          }
        />
      </div>

      <ConfirmDialog
        open={Boolean(action)}
        onClose={() => setAction(null)}
        onConfirm={run}
        loading={decide.loading}
        requireReason={action?.kind === 'reject'}
        reasonLabel="Reason for rejection"
        title={action?.kind === 'approve' ? 'Approve this job?' : 'Reject this job?'}
        message={
          action?.kind === 'approve'
            ? `"${action.job.title}" by ${action.job.companyName} will go live for job seekers.`
            : `"${action?.job.title}" will not be published. The recruiter will see your reason.`
        }
        confirmLabel={action?.kind === 'approve' ? 'Approve & publish' : 'Reject job'}
        variant={action?.kind === 'approve' ? 'success' : 'danger'}
      />
    </>
  );
}
