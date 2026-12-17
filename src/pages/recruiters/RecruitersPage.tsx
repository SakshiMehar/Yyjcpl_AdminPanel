import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Ban, Check, Eye, LockOpen, UserSearch, X } from 'lucide-react';
import { Avatar, Button, ConfirmDialog, StatusBadge, Tabs } from '@/components/common';
import { DateRangeFilter, Select } from '@/components/forms';
import { PageHeader } from '@/components/layout/PageHeader';
import { DataTable, FilterBar, Pagination, type Column } from '@/components/tables';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useApiMutation } from '@/hooks/useApiMutation';
import { useApiQuery } from '@/hooks/useApiQuery';
import { useListParams } from '@/hooks/useListParams';
import { ROUTES } from '@/routes/paths';
import { recruitersService } from '@/services/recruiters.service';
import type { AccountStatus, ApiError, Recruiter, RecruiterApproval } from '@/types';
import { formatDate } from '@/utils/format';

type Action = { kind: 'approve' | 'reject' | 'status'; recruiter: Recruiter };

export default function RecruitersPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { can } = useAuth();
  const list = useListParams({ approval: '', status: '', location: '', industry: '' });
  const { filters } = list;

  const query = useApiQuery(
    () =>
      recruitersService.list({
        ...list.params,
        approval: (filters.approval || undefined) as RecruiterApproval | undefined,
        status: (filters.status || undefined) as AccountStatus | undefined,
        location: filters.location || undefined,
        industry: filters.industry || undefined,
      }),
    [JSON.stringify(list.params), filters.approval, filters.status, filters.location, filters.industry],
  );
  // Show only the tabs/columns/filters the API actually returns.
  const facets = query.data?.facets;

  const [action, setAction] = useState<Action | null>(null);
  const decide = useApiMutation(recruitersService.decide);
  const setStatus = useApiMutation(recruitersService.setStatus);
  const busy = decide.loading || setStatus.loading;

  const run = async (reason: string) => {
    if (!action) return;
    const r = action.recruiter;
    let refreshList = true;
    try {
      if (action.kind === 'approve') {
        await decide.mutate(r.id, 'APPROVED');
        toast.success('Recruiter approved', `${r.name} can now post jobs.`);
      } else if (action.kind === 'reject') {
        await decide.mutate(r.id, 'REJECTED', reason);
        toast.success('Recruiter rejected', r.name);
      } else {
        const next = r.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
        const result = await setStatus.mutate(r.userId ?? r.id, next);
        const isBlocked = typeof result?.blocked === 'boolean' ? result.blocked : next === 'INACTIVE';
        query.setData(current => current && ({
          ...current,
          items: current.items.map(user => user.id === r.id ? { ...user, status: isBlocked ? 'INACTIVE' : 'ACTIVE' } : user),
        }));
        // Keep the confirmed response visible; a fast list refetch may still return
        // a stale `active` field while the independent block flag propagates.
        refreshList = false;
        toast.success(next === 'ACTIVE' ? 'Recruiter unblocked' : 'Recruiter blocked', r.name);
      }
      setAction(null);
      if (refreshList) query.refetch();
    } catch (e) {
      toast.error('Action failed', (e as ApiError).message);
    }
  };

  const columns: Column<Recruiter>[] = [
    {
      key: 'name',
      header: 'Recruiter',
      primary: true,
      render: r => (
        <div className="flex min-w-0 items-center gap-3">
          <Avatar name={r.name} src={r.avatarUrl} size="sm" />
          <div className="min-w-0">
            <p className="truncate font-medium text-slate-900">{r.name}</p>
            <p className="truncate text-xs text-slate-500">{r.email || '—'}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'company',
      header: 'Company',
      render: r => (
        <div className="min-w-0">
          <p className="truncate">{r.company.name}</p>
          {(r.designation || r.company.industry) && <p className="truncate text-xs text-slate-500">{r.designation ?? r.company.industry}</p>}
        </div>
      ),
    },
    { key: 'phone', header: 'Mobile', hideOnTablet: true, render: r => (r.phone ? <span className="tabular-nums">+91 {r.phone}</span> : '—') },
    ...(facets?.locations.length ? [{ key: 'location', header: 'Location', render: (r: Recruiter) => r.company.location ?? '—' }] : []),
    ...(facets?.hasJobsPosted
      ? [{ key: 'jobs', header: 'Jobs posted', align: 'right' as const, hideOnTablet: true, render: (r: Recruiter) => <span className="tabular-nums">{r.jobsPosted ?? '—'}</span> }]
      : []),
    ...(facets?.hasRegisteredAt
      ? [{ key: 'registered', header: 'Registered', render: (r: Recruiter) => <span className="whitespace-nowrap">{formatDate(r.registeredAt)}</span> }]
      : []),
    ...(facets?.hasApproval
      ? [{ key: 'approval', header: 'Approval', render: (r: Recruiter) => (r.approval ? <StatusBadge status={r.approval} /> : '—') }]
      : []),
    { key: 'status', header: 'Account', render: r => <StatusBadge status={r.status === 'INACTIVE' ? 'BLOCKED' : r.status} /> },
  ];

  const isApprove = action?.kind === 'approve';
  const isReject = action?.kind === 'reject';
  const statusNext = action?.recruiter.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';

  return (
    <>
      <PageHeader
        title="Recruiters"
        description="Employer accounts, their companies and approval status."
        breadcrumbs={[{ label: 'Dashboard', to: ROUTES.dashboard }, { label: 'Recruiters' }]}
      />

      {facets?.hasApproval && (
        <Tabs
          className="mb-4"
          ariaLabel="Approval status"
          value={filters.approval as '' | RecruiterApproval}
          onChange={k => list.setFilter('approval', k)}
          items={[
            { key: '', label: 'All' },
            { key: 'PENDING', label: 'Pending approval' },
            { key: 'APPROVED', label: 'Approved' },
            { key: 'REJECTED', label: 'Rejected' },
          ]}
        />
      )}

      <div className="space-y-4">
        <FilterBar
          search={list.search}
          onSearch={list.setSearch}
          searchPlaceholder="Search name, email, mobile, company or industry"
          activeCount={list.activeFilterCount - (filters.approval ? 1 : 0)}
          onReset={() => {
            list.reset();
          }}
        >
          <Select
            label="Account status"
            placeholder="All accounts"
            value={filters.status}
            onChange={e => list.setFilter('status', e.target.value)}
            options={[
              { value: 'ACTIVE', label: 'Active' },
              { value: 'INACTIVE', label: 'Blocked' },
            ]}
          />
          {Boolean(facets?.locations.length) && (
            <Select
              label="Location"
              placeholder="All locations"
              value={filters.location}
              onChange={e => list.setFilter('location', e.target.value)}
              options={(facets?.locations ?? []).map(l => ({ value: l, label: l }))}
            />
          )}
          {Boolean(facets?.industries.length) && (
            <Select
              label="Industry"
              placeholder="All industries"
              value={filters.industry}
              onChange={e => list.setFilter('industry', e.target.value)}
              options={(facets?.industries ?? []).map(i => ({ value: i, label: i }))}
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
          onRowClick={r => navigate(ROUTES.recruiter(r.id))}
          emptyIcon={UserSearch}
          emptyTitle="No recruiters found"
          actions={r => (
            <>
              {r.approval === 'PENDING' && can('recruiters.approve') ? (
                <>
                  <Button variant="success" size="sm" leftIcon={Check} onClick={() => setAction({ kind: 'approve', recruiter: r })}>
                    Approve
                  </Button>
                  <Button variant="outline" size="sm" leftIcon={X} className="text-red-600" onClick={() => setAction({ kind: 'reject', recruiter: r })}>
                    Reject
                  </Button>
                </>
              ) : (
                <Button variant="ghost" size="sm" leftIcon={Eye} onClick={() => navigate(ROUTES.recruiter(r.id))}>
                  View
                </Button>
              )}
              {r.approval !== 'PENDING' && can('recruiters.edit') && (
                <Button
                  variant={r.status === 'ACTIVE' ? 'ghost' : 'danger'}
                  size="sm"
                  leftIcon={r.status === 'ACTIVE' ? Ban : LockOpen}
                  className={r.status === 'ACTIVE' ? 'text-red-600 hover:bg-red-50 hover:text-red-700' : ''}
                  onClick={() => setAction({ kind: 'status', recruiter: r })}
                >
                  {r.status === 'ACTIVE' ? 'Block' : 'Unblock'}
                </Button>
              )}
            </>
          )}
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
        loading={busy}
        requireReason={isReject}
        reasonLabel="Reason for rejection"
        title={isApprove ? 'Approve recruiter?' : isReject ? 'Reject recruiter?' : statusNext === 'ACTIVE' ? 'Unblock this recruiter?' : 'Block this recruiter?'}
        message={
          isApprove
            ? `${action?.recruiter.name} (${action?.recruiter.company.name}) will be able to post jobs.`
            : isReject
              ? `${action?.recruiter.name} will be notified that their account was not approved.`
              : statusNext === 'ACTIVE'
                ? `${action?.recruiter.name} will be able to sign in again.`
                : `${action?.recruiter.name} will be signed out and their live jobs hidden until unblocked.`
        }
        confirmLabel={isApprove ? 'Approve' : isReject ? 'Reject' : statusNext === 'ACTIVE' ? 'Unblock' : 'Block recruiter'}
        variant={isApprove || (!isReject && statusNext === 'ACTIVE') ? 'success' : 'danger'}
      />
    </>
  );
}
