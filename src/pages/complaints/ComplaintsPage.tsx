import { useState } from 'react';
import { MessageSquareWarning } from 'lucide-react';
import { Badge, Button, DescriptionList, Modal, StatusBadge } from '@/components/common';
import { Select } from '@/components/forms';
import { PageHeader } from '@/components/layout/PageHeader';
import { DataTable, FilterBar, Pagination, type Column } from '@/components/tables';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useApiMutation } from '@/hooks/useApiMutation';
import { useApiQuery } from '@/hooks/useApiQuery';
import { useListParams } from '@/hooks/useListParams';
import { ROUTES } from '@/routes/paths';
import { complaintsService } from '@/services/operations.service';
import type { ApiError, Complaint, ComplaintPriority, ComplaintStatus } from '@/types';
import { formatDateTime, timeAgo } from '@/utils/format';
import { statusMeta } from '@/utils/status';

const STATUS_OPTIONS = [
  { value: 'OPEN', label: 'Open' },
  { value: 'IN_PROCESS', label: 'In process' },
  { value: 'RESOLVED', label: 'Resolved' },
];

export default function ComplaintsPage() {
  const toast = useToast();
  const { can } = useAuth();
  const list = useListParams({ status: '', priority: '' });
  const { filters } = list;
  const query = useApiQuery(
    () =>
      complaintsService.list({
        ...list.params,
        status: (filters.status || undefined) as ComplaintStatus | undefined,
        priority: (filters.priority || undefined) as ComplaintPriority | undefined,
      }),
    [JSON.stringify(list.params), filters.status, filters.priority],
  );
  const [open, setOpen] = useState<Complaint | null>(null);
  const [nextStatus, setNextStatus] = useState<ComplaintStatus>('OPEN');
  const setStatus = useApiMutation(complaintsService.setStatus);

  const view = (c: Complaint) => {
    setOpen(c);
    setNextStatus(c.status);
  };

  const save = async () => {
    if (!open) return;
    try {
      await setStatus.mutate(open.id, nextStatus);
      toast.success('Complaint updated', `#${open.id} is now ${statusMeta(nextStatus).label.toLowerCase()}.`);
      setOpen(null);
      query.refetch();
    } catch (e) {
      toast.error('Could not update complaint', (e as ApiError).message);
    }
  };

  const columns: Column<Complaint>[] = [
    {
      key: 'subject',
      header: 'Complaint',
      primary: true,
      render: c => (
        <div className="min-w-0">
          <p className="truncate font-medium text-slate-900">{c.subject}</p>
          <p className="truncate text-xs text-slate-500">#{c.id}</p>
        </div>
      ),
    },
    {
      key: 'by',
      header: 'Raised by',
      render: c => (
        <div className="min-w-0">
          <p className="truncate">{c.raisedBy}</p>
          <p className="text-xs text-slate-500">{statusMeta(c.raisedByType).label}</p>
        </div>
      ),
    },
    { key: 'userId', header: 'User ID', hideOnTablet: true, render: c => c.userId ?? '—' },
    { key: 'userEmail', header: 'Email', hideOnTablet: true, render: c => c.userEmail ?? '—' },
    { key: 'userMobile', header: 'Mobile', hideOnTablet: true, render: c => c.userMobile ?? '—' },
    { key: 'priority', header: 'Priority', render: c => <StatusBadge status={c.priority} /> },
    { key: 'created', header: 'Raised', render: c => <span className="whitespace-nowrap">{timeAgo(c.createdAt)}</span> },
    { key: 'status', header: 'Status', render: c => <StatusBadge status={c.status} /> },
  ];

  return (
    <>
      <PageHeader
        title="Complaints & Support"
        description="Issues and support requests raised by job seekers and recruiters."
        breadcrumbs={[{ label: 'Dashboard', to: ROUTES.dashboard }, { label: 'Complaints & Support' }]}
      />
      <div className="space-y-4">
        <FilterBar search={list.search} onSearch={list.setSearch} searchPlaceholder="Search subject, user or ID" activeCount={list.activeFilterCount} onReset={list.reset}>
          <Select label="Status" placeholder="All statuses" value={filters.status} onChange={e => list.setFilter('status', e.target.value)} options={STATUS_OPTIONS} />
          <Select
            label="Priority"
            placeholder="All priorities"
            value={filters.priority}
            onChange={e => list.setFilter('priority', e.target.value)}
            options={[
              { value: 'HIGH', label: 'High' },
              { value: 'MEDIUM', label: 'Medium' },
              { value: 'LOW', label: 'Low' },
            ]}
          />
        </FilterBar>
        <DataTable
          columns={columns}
          rows={query.data?.items}
          rowKey={c => c.id}
          loading={query.loading}
          error={query.error}
          onRetry={query.refetch}
          onRowClick={view}
          emptyIcon={MessageSquareWarning}
          emptyTitle="No complaints found"
          footer={query.data && <Pagination page={query.data.page} pageSize={query.data.pageSize} total={query.data.total} onPageChange={list.setPage} onPageSizeChange={list.setPageSize} />}
        />
      </div>

      <Modal
        open={Boolean(open)}
        onClose={() => setOpen(null)}
        title={open?.subject}
        description={open ? `#${open.id} · raised ${formatDateTime(open.createdAt)}` : undefined}
        dismissible={!setStatus.loading}
        footer={
          can('complaints.edit') ? (
            <>
              <Button variant="outline" onClick={() => setOpen(null)} disabled={setStatus.loading}>
                Cancel
              </Button>
              <Button onClick={() => void save()} loading={setStatus.loading} disabled={nextStatus === open?.status}>
                Update status
              </Button>
            </>
          ) : (
            <Button variant="outline" onClick={() => setOpen(null)}>
              Close
            </Button>
          )
        }
      >
        {open && (
          <div className="space-y-5">
            <p className="text-sm leading-relaxed text-slate-700">{open.description}</p>
            <DescriptionList
              items={[
                { label: 'Complaint ID', value: open.id },
                { label: 'Complaint', value: open.subject },
                { label: 'Status', value: <StatusBadge status={open.status} /> },
                { label: 'Created at', value: formatDateTime(open.createdAt) },
                { label: 'Raised by', value: `${open.raisedBy} (${statusMeta(open.raisedByType).label})` },
                { label: 'User ID', value: open.userId },
                { label: 'User email', value: open.userEmail ? <a href={`mailto:${open.userEmail}`} className="text-brand-600 hover:underline">{open.userEmail}</a> : undefined },
                { label: 'User mobile', value: open.userMobile ? <a href={`tel:${open.userMobile}`} className="text-brand-600 hover:underline">{open.userMobile}</a> : undefined },
                { label: 'User role', value: statusMeta(open.raisedByType).label },
                { label: 'Priority', value: <Badge tone={statusMeta(open.priority).tone}>{statusMeta(open.priority).label}</Badge> },
              ]}
            />
            {can('complaints.edit') && (
              <Select label="Status" value={nextStatus} onChange={e => setNextStatus(e.target.value as ComplaintStatus)} options={STATUS_OPTIONS} />
            )}
          </div>
        )}
      </Modal>
    </>
  );
}
