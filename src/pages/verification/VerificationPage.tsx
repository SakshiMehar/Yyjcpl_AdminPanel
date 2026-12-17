import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, Check, FileText, X } from 'lucide-react';
import { Avatar, Badge, Button, ConfirmDialog, StatusBadge, Tabs } from '@/components/common';
import { PageHeader } from '@/components/layout/PageHeader';
import { DataTable, FilterBar, Pagination, type Column } from '@/components/tables';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useApiMutation } from '@/hooks/useApiMutation';
import { useApiQuery } from '@/hooks/useApiQuery';
import { useListParams } from '@/hooks/useListParams';
import { ROUTES } from '@/routes/paths';
import { verificationService } from '@/services/operations.service';
import type { ApiError, VerificationRequest, VerificationStatus } from '@/types';
import { timeAgo } from '@/utils/format';

export default function VerificationPage() {
  const toast = useToast();
  const { can } = useAuth();
  const list = useListParams({ status: '' });
  const { filters } = list;
  const query = useApiQuery(
    () =>
      verificationService.list({
        ...list.params,
        kind: 'CANDIDATE',
        status: (filters.status || undefined) as VerificationStatus | undefined,
      }),
    [JSON.stringify(list.params), filters.status],
  );
  const [action, setAction] = useState<{ kind: 'approve' | 'reject'; item: VerificationRequest } | null>(null);
  const decide = useApiMutation(verificationService.decide);

  const run = async (reason: string) => {
    if (!action) return;
    try {
      await decide.mutate(action.item.id, action.kind === 'approve' ? 'VERIFIED' : 'REJECTED', reason || undefined);
      toast.success(action.kind === 'approve' ? 'Marked as verified' : 'Verification rejected', action.item.name);
      setAction(null);
      query.refetch();
    } catch (e) {
      toast.error('Action failed', (e as ApiError).message);
    }
  };

  const columns: Column<VerificationRequest>[] = [
    {
      key: 'name',
      header: 'Candidate',
      primary: true,
      render: v => (
        <div className="flex min-w-0 items-center gap-3">
          <Avatar name={v.name} size="sm" />
          <div className="min-w-0">
            <Link
              to={ROUTES.jobSeeker(v.subjectId)}
              className="block truncate font-medium text-slate-900 hover:text-brand-600"
              onClick={e => e.stopPropagation()}
            >
              {v.name}
            </Link>
            <p className="truncate text-xs text-slate-500">Candidate KYC</p>
          </div>
        </div>
      ),
    },
    {
      key: 'docs',
      header: 'Documents',
      render: v => (
        <div className="flex flex-wrap gap-1.5">
          {v.documents.map(d => (
            <Badge key={d}>
              <FileText className="h-3 w-3" /> {d}
            </Badge>
          ))}
        </div>
      ),
    },
    { key: 'submitted', header: 'Submitted', render: v => <span className="whitespace-nowrap">{timeAgo(v.submittedAt)}</span> },
    { key: 'status', header: 'Status', render: v => <StatusBadge status={v.status} /> },
  ];

  return (
    <>
      <PageHeader
        title="Candidate Verification"
        description="ID and document (KYC) checks submitted by job seekers."
        breadcrumbs={[{ label: 'Dashboard', to: ROUTES.dashboard }, { label: 'Candidate Verification' }]}
      />
      <Tabs
        className="mb-4"
        ariaLabel="Verification status"
        value={filters.status as '' | VerificationStatus}
        onChange={k => list.setFilter('status', k)}
        items={[
          { key: '', label: 'All requests' },
          { key: 'PENDING', label: 'Pending' },
          { key: 'VERIFIED', label: 'Verified' },
          { key: 'REJECTED', label: 'Rejected' },
        ]}
      />
      <div className="space-y-4">
        <FilterBar search={list.search} onSearch={list.setSearch} searchPlaceholder="Search candidate name" />
        <DataTable
          columns={columns}
          rows={query.data?.items}
          rowKey={v => v.id}
          loading={query.loading}
          error={query.error}
          onRetry={query.refetch}
          emptyIcon={BadgeCheck}
          emptyTitle="No verification requests"
          actions={v =>
            v.status === 'PENDING' && can('verification.approve') ? (
              <>
                <Button variant="success" size="sm" leftIcon={Check} onClick={() => setAction({ kind: 'approve', item: v })}>
                  Verify
                </Button>
                <Button variant="outline" size="sm" leftIcon={X} className="text-red-600" onClick={() => setAction({ kind: 'reject', item: v })}>
                  Reject
                </Button>
              </>
            ) : null
          }
          footer={query.data && <Pagination page={query.data.page} pageSize={query.data.pageSize} total={query.data.total} onPageChange={list.setPage} onPageSizeChange={list.setPageSize} />}
        />
      </div>
      <ConfirmDialog
        open={Boolean(action)}
        onClose={() => setAction(null)}
        onConfirm={run}
        loading={decide.loading}
        requireReason={action?.kind === 'reject'}
        title={action?.kind === 'approve' ? 'Mark as verified?' : 'Reject verification?'}
        message={action?.kind === 'approve' ? `${action.item.name} will show a verified badge.` : `${action?.item.name} will be asked to submit valid documents.`}
        confirmLabel={action?.kind === 'approve' ? 'Verify' : 'Reject'}
        variant={action?.kind === 'approve' ? 'success' : 'danger'}
      />
    </>
  );
}
