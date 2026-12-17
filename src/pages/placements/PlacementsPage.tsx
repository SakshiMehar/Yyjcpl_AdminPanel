import { Award } from 'lucide-react';
import { Avatar, StatusBadge } from '@/components/common';
import { DateRangeFilter, Select } from '@/components/forms';
import { PageHeader } from '@/components/layout/PageHeader';
import { ChartCard, TrendChart } from '@/components/charts';
import { DataTable, FilterBar, Pagination, type Column } from '@/components/tables';
import { useApiQuery } from '@/hooks/useApiQuery';
import { useListParams } from '@/hooks/useListParams';
import { ROUTES } from '@/routes/paths';
import { placementsService } from '@/services/operations.service';
import type { Placement, PlacementStatus } from '@/types';
import { formatDate } from '@/utils/format';

const PIPELINE_COLORS: Record<string, string> = {
  APPLIED: '#257DE0',
  REJECTED: '#E5484D',
  SHORTLISTED: '#7C3AED',
  INTERVIEW_SCHEDULED: '#F59E0B',
  SELECTED: '#16A36A',
};

export default function PlacementsPage() {
  const list = useListParams({ status: '' });
  const pipeline = useApiQuery(() => placementsService.pipeline(), []);
  const query = useApiQuery(
    () => placementsService.list({ ...list.params, status: (list.filters.status || undefined) as PlacementStatus | undefined }),
    [JSON.stringify(list.params), list.filters.status],
  );

  const columns: Column<Placement>[] = [
    {
      key: 'candidate',
      header: 'Candidate',
      primary: true,
      render: p => (
        <div className="flex min-w-0 items-center gap-3">
          <Avatar name={p.candidateName} size="sm" />
          <div className="min-w-0">
            <p className="truncate font-medium text-slate-900">{p.candidateName}</p>
            <p className="truncate text-xs text-slate-500">{p.candidateEmail ?? p.jobTitle}</p>
            {p.candidatePhone && <p className="truncate text-xs text-slate-500">{p.candidatePhone}</p>}
          </div>
        </div>
      ),
    },
    { key: 'company', header: 'Company', render: p => <div>{p.companyName}{p.recruiterName && <p className="text-xs text-slate-500">Recruiter: {p.recruiterName}</p>}</div> },
    { key: 'ctc', header: 'CTC', render: p => <span className="whitespace-nowrap">{p.ctc || 'Not provided'}</span> },
    { key: 'offered', header: 'Offered on', hideOnTablet: true, render: p => formatDate(p.offeredAt) },
    { key: 'accepted', header: 'Offer accepted', hideOnTablet: true, render: p => p.offerAcceptedAt ? formatDate(p.offerAcceptedAt) : '—' },
    { key: 'joining', header: 'Joining date', render: p => <span className="whitespace-nowrap">{p.joiningDate ? formatDate(p.joiningDate) : '—'}</span> },
    { key: 'notes', header: 'Notes', hideOnTablet: true, render: p => p.placementNotes ?? '—' },
    { key: 'status', header: 'Status', render: p => <StatusBadge status={p.status} /> },
  ];

  return (
    <>
      <PageHeader
        title="Placement Tracking"
        description="Offers made through YYJCPL and their joining status."
        breadcrumbs={[{ label: 'Dashboard', to: ROUTES.dashboard }, { label: 'Placement Tracking' }]}
      />
      <ChartCard
        className="mb-5"
        title="Application Pipeline"
        description="All-time applications by current stage"
        loading={pipeline.loading && !pipeline.data}
        error={pipeline.error}
        onRetry={pipeline.refetch}
        empty={!pipeline.data?.length}
        height={300}
      >
        {pipeline.data && (
          <TrendChart
            type="bar"
            data={pipeline.data.map(stage => ({
              label: stage.label,
              count: stage.count,
              color: PIPELINE_COLORS[stage.status.toUpperCase()] ?? '#64748B',
            }))}
            series={[{ key: 'count', name: 'Applications' }]}
          />
        )}
      </ChartCard>
      <div className="space-y-4">
        <FilterBar search={list.search} onSearch={list.setSearch} searchPlaceholder="Search candidate, company or job" activeCount={list.activeFilterCount} onReset={list.reset}>
          <Select
            label="Status"
            placeholder="All statuses"
            value={list.filters.status}
            onChange={e => list.setFilter('status', e.target.value)}
            options={[
              { value: 'OFFERED', label: 'Offered' },
              { value: 'JOINED', label: 'Joined' },
              { value: 'DROPPED', label: 'Dropped' },
            ]}
          />
          <DateRangeFilter label="Offered between" from={list.dateFrom} to={list.dateTo} onChange={list.setDateRange} className="sm:col-span-2" />
        </FilterBar>
        <DataTable
          columns={columns}
          rows={query.data?.items}
          rowKey={p => p.id}
          loading={query.loading}
          error={query.error}
          onRetry={query.refetch}
          emptyIcon={Award}
          emptyTitle="No placements found"
          footer={query.data && <Pagination page={query.data.page} pageSize={query.data.pageSize} total={query.data.total} onPageChange={list.setPage} onPageSizeChange={list.setPageSize} />}
        />
      </div>
    </>
  );
}
