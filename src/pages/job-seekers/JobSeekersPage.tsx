import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Ban, CheckCircle2, Eye, GraduationCap, LockOpen } from 'lucide-react';
import { Avatar, Button, ConfirmDialog, StatusBadge } from '@/components/common';
import { DateRangeFilter, Select } from '@/components/forms';
import { PageHeader } from '@/components/layout/PageHeader';
import { DataTable, FilterBar, Pagination, type Column } from '@/components/tables';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useApiMutation } from '@/hooks/useApiMutation';
import { useApiQuery } from '@/hooks/useApiQuery';
import { useListParams } from '@/hooks/useListParams';
import { ROUTES } from '@/routes/paths';
import { jobSeekersService } from '@/services/jobSeekers.service';
import type { AccountStatus, JobSeeker } from '@/types';
import { formatDate } from '@/utils/format';

export default function JobSeekersPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { can } = useAuth();
  const list = useListParams({ status: '', verified: '', location: '' });
  const { filters } = list;

  const query = useApiQuery(
    () =>
      jobSeekersService.list({
        ...list.params,
        status: (filters.status || undefined) as AccountStatus | undefined,
        verified: filters.verified ? filters.verified === 'true' : undefined,
        location: filters.location || undefined,
      }),
    [JSON.stringify(list.params), filters.status, filters.verified, filters.location],
  );

  const [target, setTarget] = useState<JobSeeker | null>(null);
  const setStatus = useApiMutation(jobSeekersService.setStatus);
  const nextStatus: AccountStatus = target?.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';

  const confirmStatus = async () => {
    if (!target) return;
    try {
      const result = await setStatus.mutate(target.userId ?? target.id, nextStatus);
      const isBlocked = typeof result?.blocked === 'boolean' ? result.blocked : nextStatus === 'INACTIVE';
      query.setData(current => current && ({
        ...current,
        items: current.items.map(user => user.id === target.id ? { ...user, status: isBlocked ? 'INACTIVE' : 'ACTIVE' } : user),
      }));
      toast.success(nextStatus === 'ACTIVE' ? 'User unblocked' : 'User blocked', target.name);
      setTarget(null);
    } catch (e) {
      toast.error('Could not update the account', (e as Error).message);
    }
  };

  // Show only the columns/filters the API actually returns (today: name, email, mobile, active).
  const facets = query.data?.facets;
  const dash = <span className="text-slate-400">—</span>;

  const columns: Column<JobSeeker>[] = [
    {
      key: 'name',
      header: 'Candidate',
      primary: true,
      render: r => (
        <div className="flex min-w-0 items-center gap-3">
          <Avatar name={r.name} size="sm" />
          <div className="min-w-0">
            <p className="flex items-center gap-1 truncate font-medium text-slate-900">
              {r.name}
              {r.verified && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-sky-500" aria-label="Verified" />}
            </p>
            <p className="truncate text-xs text-slate-500">{r.email || 'N/A'}</p>

          </div>
        </div>
      ),
    },
    { key: 'phone', header: 'Mobile', render: r => (r.phone ? <span className="tabular-nums">+91 {r.phone}</span> : dash) },
    { key: 'emailVerification', header: 'Verification', align: 'center', render: r => r.emailVerified === undefined ? dash : (
      <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${r.emailVerified ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
        {r.emailVerified ? 'Email verified' : 'Email not verified'}
      </span>
    ) },
    ...(facets?.hasProfile
      ? [
          {
            key: 'headline',
            header: 'Profile',
            render: (r: JobSeeker) => (
              <div className="min-w-0">
                <p className="truncate">{r.headline ?? '—'}</p>
                {r.experience && <p className="text-xs text-slate-500">{r.experience}</p>}
              </div>
            ),
          },
        ]
      : []),
    ...(facets?.locations.length ? [{ key: 'location', header: 'Location', render: (r: JobSeeker) => r.location ?? dash }] : []),
    ...(facets?.hasApplications
      ? [{ key: 'applications', header: 'Applications', align: 'right' as const, hideOnTablet: true, render: (r: JobSeeker) => <span className="tabular-nums">{r.applicationsCount ?? '—'}</span> }]
      : []),
    ...(facets?.hasRegisteredAt
      ? [{ key: 'registered', header: 'Registered', render: (r: JobSeeker) => <span className="whitespace-nowrap">{formatDate(r.registeredAt)}</span> }]
      : []),
    { key: 'status', header: 'Status', render: r => <StatusBadge status={r.status === 'INACTIVE' ? 'BLOCKED' : r.status} /> },
  ];

  return (
    <>
      <PageHeader
        title="Job Seekers"
        description="Every candidate registered on YYJCPL Jobs."
        breadcrumbs={[{ label: 'Dashboard', to: ROUTES.dashboard }, { label: 'Job Seekers' }]}
      />

      <div className="space-y-4">
        <FilterBar
          search={list.search}
          onSearch={list.setSearch}
          searchPlaceholder={facets?.hasProfile ? 'Search name, email, mobile or skill' : 'Search name, email or mobile'}
          activeCount={list.activeFilterCount}
          onReset={list.reset}
        >
          <Select
            label="Status"
            placeholder="All statuses"
            value={filters.status}
            onChange={e => list.setFilter('status', e.target.value)}
            options={[
              { value: 'ACTIVE', label: 'Active' },
              { value: 'INACTIVE', label: 'Blocked' },
            ]}
          />
          {facets?.hasVerified && (
            <Select
              label="Verification"
              placeholder="All candidates"
              value={filters.verified}
              onChange={e => list.setFilter('verified', e.target.value)}
              options={[
                { value: 'true', label: 'Verified' },
                { value: 'false', label: 'Not verified' },
              ]}
            />
          )}
          {Boolean(facets?.locations.length) && (
            <Select
              label="Location"
              placeholder="All locations"
              value={filters.location}
              onChange={e => list.setFilter('location', e.target.value)}
              options={(facets?.locations ?? []).map(l => ({ value: l, label: l }))}
            />
          )}
          {facets?.hasRegisteredAt && (
            <DateRangeFilter label="Registered between" from={list.dateFrom} to={list.dateTo} onChange={list.setDateRange} />
          )}
        </FilterBar>

        <DataTable
          columns={columns}
          rows={query.data?.items}
          rowKey={r => r.id}
          loading={query.loading}
          error={query.error}
          onRetry={query.refetch}
          onRowClick={r => navigate(ROUTES.jobSeeker(r.id))}
          emptyIcon={GraduationCap}
          emptyTitle="No job seekers found"
          actions={r => (
            <>
              <Button variant="ghost" size="sm" leftIcon={Eye} onClick={() => navigate(ROUTES.jobSeeker(r.id))}>
                View
              </Button>
              {can('jobSeekers.edit') && (
                <Button
                  variant={r.status === 'ACTIVE' ? 'ghost' : 'danger'}
                  size="sm"
                  leftIcon={r.status === 'ACTIVE' ? Ban : LockOpen}
                  className={r.status === 'ACTIVE' ? 'text-red-600 hover:bg-red-50 hover:text-red-700' : ''}
                  onClick={() => setTarget(r)}
                >
                  {r.status === 'ACTIVE' ? 'Block' : 'Unblock'}
                </Button>
              )}
            </>
          )}
          footer={
            query.data && (
              <Pagination
                page={query.data.page}
                pageSize={query.data.pageSize}
                total={query.data.total}
                onPageChange={list.setPage}
                onPageSizeChange={list.setPageSize}
              />
            )
          }
        />
      </div>

      <ConfirmDialog
        open={Boolean(target)}
        onClose={() => setTarget(null)}
        onConfirm={confirmStatus}
        loading={setStatus.loading}
        requireReason={false}
        title={nextStatus === 'ACTIVE' ? 'Unblock this user?' : 'Block this user?'}
        message={
          nextStatus === 'ACTIVE' ? (
            <>
              <strong className="text-slate-800">{target?.name}</strong> will be able to sign in and apply for jobs again.
            </>
          ) : (
            <>
              <strong className="text-slate-800">{target?.name}</strong> will be signed out and can't sign in or apply for jobs until unblocked.
            </>
          )
        }
        confirmLabel={nextStatus === 'ACTIVE' ? 'Unblock' : 'Block user'}
        variant={nextStatus === 'ACTIVE' ? 'success' : 'danger'}
      />
    </>
  );
}
