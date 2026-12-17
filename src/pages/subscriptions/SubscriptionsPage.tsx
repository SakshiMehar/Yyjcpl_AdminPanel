import { useSearchParams } from 'react-router-dom';
import { CalendarClock, CheckCircle2, CreditCard, IndianRupee, Receipt, Wallet } from 'lucide-react';
import { Badge, Card, ErrorState, Skeleton, StatCard, StatusBadge, Tabs } from '@/components/common';
import { ChartCard, TrendChart } from '@/components/charts';
import { DateRangeFilter, Select } from '@/components/forms';
import { PageHeader } from '@/components/layout/PageHeader';
import { DataTable, FilterBar, Pagination, type Column } from '@/components/tables';
import { useApiQuery } from '@/hooks/useApiQuery';
import { useListParams } from '@/hooks/useListParams';
import { ROUTES } from '@/routes/paths';
import { billingService } from '@/services/operations.service';
import type { Payment, Subscription } from '@/types';
import { cn } from '@/utils/cn';
import { formatCurrency, formatDate, formatDateTime } from '@/utils/format';

type View = 'revenue' | 'plans' | 'subscriptions' | 'payments';
const VIEWS: View[] = ['revenue', 'plans', 'subscriptions', 'payments'];

export default function SubscriptionsPage() {
  const [sp, setSp] = useSearchParams();
  const view = (VIEWS.includes(sp.get('view') as View) ? sp.get('view') : 'revenue') as View;

  return (
    <>
      <PageHeader
        title="Revenue & Subscriptions"
        description="Revenue, recruiter plans, active subscriptions and payments."
        breadcrumbs={[{ label: 'Dashboard', to: ROUTES.dashboard }, { label: 'Revenue & Subscriptions' }]}
      />
      <Tabs
        className="mb-5"
        value={view}
        onChange={k => setSp(new URLSearchParams({ view: k }), { replace: true })}
        items={[
          { key: 'revenue', label: 'Revenue' },
          { key: 'plans', label: 'Plans' },
          { key: 'subscriptions', label: 'Subscriptions' },
          { key: 'payments', label: 'Payments' },
        ]}
      />
      {view === 'revenue' && <RevenueView />}
      {view === 'plans' && <PlansView />}
      {view === 'subscriptions' && <SubscriptionsView />}
      {view === 'payments' && <PaymentsView />}
    </>
  );
}

function RevenueView() {
  const { data, error, refetch } = useApiQuery(() => billingService.revenueSummary(), []);
  if (error && !data) return <ErrorState message={error.message} onRetry={refetch} className="card" />;
  return (
    <div className="space-y-5 lg:space-y-6">
      <div className="grid grid-cols-1 gap-4 min-[440px]:grid-cols-2 xl:grid-cols-4 lg:gap-5">
        <StatCard label="Revenue this month" value={data ? formatCurrency(data.revenueThisMonth) : 0} icon={IndianRupee} tone="success" trend={data?.revenueChange} loading={!data} />
        <StatCard label="Total revenue" value={data ? formatCurrency(data.totalRevenue) : 0} icon={Wallet} tone="brand" hint="All time" loading={!data} />
        <StatCard label="Active subscriptions" value={data?.activeSubscriptions ?? 0} icon={CreditCard} tone="info" loading={!data} />
        <StatCard
          label="Expiring soon"
          value={data?.expiringSubscriptions ?? 0}
          icon={CalendarClock}
          tone="warning"
          hint="Ending in the next 7 days"
          to={`${ROUTES.subscriptions}?view=subscriptions&status=EXPIRING`}
          loading={!data}
        />
      </div>
      <ChartCard title="Monthly revenue" description="Subscription revenue per month, last 6 months (₹)" loading={!data} empty={data?.monthlyRevenue.length === 0}>
        {data && <TrendChart type="bar" data={data.monthlyRevenue.map(m => ({ label: m.label, revenue: m.value }))} series={[{ key: 'revenue', name: 'Revenue (₹)' }]} />}
      </ChartCard>
    </div>
  );
}

function PlansView() {
  const { data, loading, error, refetch } = useApiQuery(() => billingService.plans(), []);
  if (error && !data) return <ErrorState message={error.message} onRetry={refetch} className="card" />;
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:gap-5">
      {loading && !data
        ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-72 rounded-xl" />)
        : data?.map(p => (
            <Card key={p.id} className={cn('flex flex-col p-5', p.popular && 'ring-2 ring-brand-500')}>
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-slate-900">{p.name}</h3>
                {p.popular && <Badge tone="brand">Most popular</Badge>}
              </div>
              <p className="mt-3">
                <span className="text-3xl font-semibold tracking-tight text-slate-900">{formatCurrency(p.price)}</span>
                <span className="text-sm text-slate-500"> / {p.durationDays} days</span>
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-slate-600">
                {p.features.map(f => (
                  <li key={f} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" /> {f}
                  </li>
                ))}
              </ul>
              <p className="mt-auto border-t border-slate-100 pt-4 text-sm text-slate-500">
                <span className="font-semibold text-slate-900">{p.subscribers}</span> active subscribers
              </p>
            </Card>
          ))}
    </div>
  );
}

function SubscriptionsView() {
  const list = useListParams({ status: '' });
  const query = useApiQuery(() => billingService.subscriptions({ ...list.params, status: list.filters.status || undefined }), [JSON.stringify(list.params), list.filters.status]);
  const columns: Column<Subscription>[] = [
    {
      key: 'company',
      header: 'Company',
      primary: true,
      render: s => (
        <div className="min-w-0">
          <p className="truncate font-medium text-slate-900">{s.companyName}</p>
          <p className="text-xs text-slate-500">
            {s.planName} · {formatCurrency(s.amount)}
          </p>
        </div>
      ),
    },
    {
      key: 'usage',
      header: 'Jobs used',
      render: s => (
        <div className="w-28">
          <p className="text-xs text-slate-600">
            {s.jobsUsed} / {s.jobsLimit ?? '∞'}
          </p>
          {s.jobsLimit && (
            <div className="mt-1 h-1.5 rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-brand-500" style={{ width: `${Math.min(100, (s.jobsUsed / s.jobsLimit) * 100)}%` }} />
            </div>
          )}
        </div>
      ),
    },
    { key: 'start', header: 'Started', hideOnTablet: true, render: s => formatDate(s.startedAt) },
    { key: 'expires', header: 'Expires', render: s => <span className="whitespace-nowrap">{formatDate(s.expiresAt)}</span> },
    { key: 'status', header: 'Status', render: s => <StatusBadge status={s.status} /> },
  ];
  return (
    <div className="space-y-4">
      <FilterBar search={list.search} onSearch={list.setSearch} searchPlaceholder="Search company or plan" activeCount={list.activeFilterCount} onReset={list.reset}>
        <Select
          label="Status"
          placeholder="All statuses"
          value={list.filters.status}
          onChange={e => list.setFilter('status', e.target.value)}
          options={['ACTIVE', 'EXPIRING', 'EXPIRED', 'CANCELLED'].map(s => ({ value: s, label: s.charAt(0) + s.slice(1).toLowerCase() }))}
        />
      </FilterBar>
      <DataTable
        columns={columns}
        rows={query.data?.items}
        rowKey={s => s.id}
        loading={query.loading}
        error={query.error}
        onRetry={query.refetch}
        emptyIcon={CreditCard}
        emptyTitle="No subscriptions found"
        footer={query.data && <Pagination page={query.data.page} pageSize={query.data.pageSize} total={query.data.total} onPageChange={list.setPage} onPageSizeChange={list.setPageSize} />}
      />
    </div>
  );
}

function PaymentsView() {
  const list = useListParams({ status: '' });
  const query = useApiQuery(() => billingService.payments({ ...list.params, status: list.filters.status || undefined }), [JSON.stringify(list.params), list.filters.status]);
  const columns: Column<Payment>[] = [
    {
      key: 'id',
      header: 'Transaction',
      primary: true,
      render: p => (
        <div className="min-w-0">
          <p className="truncate font-medium text-slate-900">{p.companyName}</p>
          <p className="font-mono text-xs text-slate-500">{p.id}</p>
        </div>
      ),
    },
    { key: 'plan', header: 'Plan', render: p => p.planName },
    { key: 'amount', header: 'Amount', align: 'right', render: p => <span className="font-medium tabular-nums">{formatCurrency(p.amount)}</span> },
    { key: 'method', header: 'Method', hideOnTablet: true, render: p => p.method },
    { key: 'date', header: 'Date', render: p => <span className="whitespace-nowrap">{formatDateTime(p.paidAt)}</span> },
    { key: 'status', header: 'Status', render: p => <StatusBadge status={p.status} /> },
  ];
  return (
    <div className="space-y-4">
      <FilterBar search={list.search} onSearch={list.setSearch} searchPlaceholder="Search company or transaction ID" activeCount={list.activeFilterCount} onReset={list.reset}>
        <Select
          label="Status"
          placeholder="All statuses"
          value={list.filters.status}
          onChange={e => list.setFilter('status', e.target.value)}
          options={['SUCCESS', 'PENDING', 'FAILED', 'REFUNDED'].map(s => ({ value: s, label: s.charAt(0) + s.slice(1).toLowerCase() }))}
        />
        <DateRangeFilter label="Paid between" from={list.dateFrom} to={list.dateTo} onChange={list.setDateRange} className="sm:col-span-2" />
      </FilterBar>
      <DataTable
        columns={columns}
        rows={query.data?.items}
        rowKey={p => p.id}
        loading={query.loading}
        error={query.error}
        onRetry={query.refetch}
        emptyIcon={Receipt}
        emptyTitle="No payments found"
        footer={query.data && <Pagination page={query.data.page} pageSize={query.data.pageSize} total={query.data.total} onPageChange={list.setPage} onPageSizeChange={list.setPageSize} />}
      />
    </div>
  );
}
