import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Building, Map, MapPin, Pencil, Plus, Power, PowerOff } from 'lucide-react';
import { Button, ConfirmDialog, Modal, StatusBadge, Tabs } from '@/components/common';
import { Input, Select, Textarea } from '@/components/forms';
import { PageHeader } from '@/components/layout/PageHeader';
import { DataTable, FilterBar, Pagination, type Column } from '@/components/tables';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useApiMutation } from '@/hooks/useApiMutation';
import { useApiQuery } from '@/hooks/useApiQuery';
import { useListParams } from '@/hooks/useListParams';
import { ROUTES } from '@/routes/paths';
import { locationsService } from '@/services/locations.service';
import type { AccountStatus, ApiError, Branch, CityItem, StateItem } from '@/types';
import { emailField, optionalPhone } from '@/utils/validation';

type Tab = 'branches' | 'states' | 'cities';
type Kind = 'branch' | 'state' | 'city';
const TABS: Tab[] = ['branches', 'states', 'cities'];
const STATUS_OPTIONS = [
  { value: 'ACTIVE', label: 'Active' },
  { value: 'INACTIVE', label: 'Inactive' },
];
const ADD_LABEL: Record<Tab, string> = { branches: 'Add branch', states: 'Add state', cities: 'Add city' };

export default function LocationsPage() {
  const [sp, setSp] = useSearchParams();
  const { can } = useAuth();
  const tab = (TABS.includes(sp.get('tab') as Tab) ? sp.get('tab') : 'branches') as Tab;
  const [adding, setAdding] = useState(false);

  return (
    <>
      <PageHeader
        title="Branch / State / City"
        description="Manage YYJCPL branches and the states and cities offered in the apps."
        breadcrumbs={[{ label: 'Dashboard', to: ROUTES.dashboard }, { label: 'Branch / State / City' }]}
        actions={
          can('locations.create') && (
            <Button leftIcon={Plus} onClick={() => setAdding(true)}>
              {ADD_LABEL[tab]}
            </Button>
          )
        }
      />
      <Tabs
        className="mb-4"
        ariaLabel="Location type"
        value={tab}
        onChange={k => setSp(new URLSearchParams({ tab: k }), { replace: true })}
        items={[
          { key: 'branches', label: 'Branches' },
          { key: 'states', label: 'States' },
          { key: 'cities', label: 'Cities' },
        ]}
      />
      {tab === 'branches' && <BranchesView adding={adding} onAddClose={() => setAdding(false)} />}
      {tab === 'states' && <StatesView adding={adding} onAddClose={() => setAdding(false)} />}
      {tab === 'cities' && <CitiesView adding={adding} onAddClose={() => setAdding(false)} />}
    </>
  );
}

/* ───────── shared activate / deactivate ───────── */
function useStatusToggle(onDone: () => void) {
  const toast = useToast();
  const mutation = useApiMutation(locationsService.setStatus);
  const [target, setTarget] = useState<{ kind: Kind; id: string; name: string; status: AccountStatus } | null>(null);
  const next: AccountStatus = target?.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
  const NOUN: Record<Kind, string> = { branch: 'branch', state: 'state', city: 'city' };

  const dialog = (
    <ConfirmDialog
      open={Boolean(target)}
      onClose={() => setTarget(null)}
      loading={mutation.loading}
      onConfirm={async () => {
        if (!target) return;
        try {
          await mutation.mutate(target.kind, target.id, next);
          toast.success(next === 'ACTIVE' ? 'Activated' : 'Deactivated', target.name);
          setTarget(null);
          onDone();
        } catch (e) {
          toast.error('Could not update', (e as ApiError).message);
        }
      }}
      title={`${next === 'ACTIVE' ? 'Activate' : 'Deactivate'} this ${target ? NOUN[target.kind] : ''}?`}
      message={
        next === 'ACTIVE'
          ? `${target?.name} will be available again in the apps.`
          : `${target?.name} will be hidden from the location lists in the apps. Existing records are kept.`
      }
      confirmLabel={next === 'ACTIVE' ? 'Activate' : 'Deactivate'}
      variant={next === 'ACTIVE' ? 'success' : 'danger'}
    />
  );
  return { open: setTarget, dialog };
}

function RowActions({ status, onEdit, onToggle }: { status: AccountStatus; onEdit: () => void; onToggle: () => void }) {
  const { can } = useAuth();
  if (!can('locations.edit')) return null;
  return (
    <>
      <Button variant="ghost" size="sm" leftIcon={Pencil} onClick={onEdit}>
        Edit
      </Button>
      <Button
        variant="ghost"
        size="sm"
        leftIcon={status === 'ACTIVE' ? PowerOff : Power}
        className={status === 'ACTIVE' ? 'text-red-600 hover:bg-red-50 hover:text-red-700' : 'text-emerald-700 hover:bg-emerald-50'}
        onClick={onToggle}
      >
        {status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
      </Button>
    </>
  );
}

type ViewProps = { adding: boolean; onAddClose: () => void };

/* ───────── Branches ───────── */
function BranchesView({ adding, onAddClose }: ViewProps) {
  const list = useListParams({ status: '', stateId: '', cityId: '' });
  const { filters } = list;
  const statesQ = useApiQuery(() => locationsService.allStates(), []);
  const citiesQ = useApiQuery(() => locationsService.allCities(filters.stateId || undefined), [filters.stateId]);
  const query = useApiQuery(
    () =>
      locationsService.branches({
        ...list.params,
        status: (filters.status || undefined) as AccountStatus | undefined,
        stateId: filters.stateId || undefined,
        cityId: filters.cityId || undefined,
      }),
    [JSON.stringify(list.params), filters.status, filters.stateId, filters.cityId],
  );
  const [editing, setEditing] = useState<Branch | null>(null);
  const toggle = useStatusToggle(query.refetch);

  const columns: Column<Branch>[] = [
    {
      key: 'name',
      header: 'Branch',
      primary: true,
      render: b => (
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
            <Building className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="truncate font-medium text-slate-900">{b.name}</p>
            <p className="truncate font-mono text-xs text-slate-500">{b.code}</p>
          </div>
        </div>
      ),
    },
    { key: 'city', header: 'City', render: b => b.cityName },
    { key: 'state', header: 'State', render: b => b.stateName },
    {
      key: 'manager',
      header: 'Manager',
      hideOnTablet: true,
      render: b => (
        <div className="min-w-0">
          <p className="truncate">{b.managerName ?? '—'}</p>
          {b.phone && <p className="text-xs text-slate-500">+91 {b.phone}</p>}
        </div>
      ),
    },
    { key: 'status', header: 'Status', render: b => <StatusBadge status={b.status} /> },
  ];

  return (
    <div className="space-y-4">
      <FilterBar search={list.search} onSearch={list.setSearch} searchPlaceholder="Search branch, code, manager or city" activeCount={list.activeFilterCount} onReset={list.reset}>
        <Select
          label="State"
          placeholder="All states"
          value={filters.stateId}
          onChange={e => {
            list.setFilter('stateId', e.target.value);
            list.setFilter('cityId', '');
          }}
          options={(statesQ.data ?? []).map(s => ({ value: s.id, label: s.name }))}
        />
        <Select
          label="City"
          placeholder="All cities"
          value={filters.cityId}
          onChange={e => list.setFilter('cityId', e.target.value)}
          options={(citiesQ.data ?? []).map(c => ({ value: c.id, label: c.name }))}
        />
        <Select label="Status" placeholder="All statuses" value={filters.status} onChange={e => list.setFilter('status', e.target.value)} options={STATUS_OPTIONS} />
      </FilterBar>
      <DataTable
        columns={columns}
        rows={query.data?.items}
        rowKey={b => b.id}
        loading={query.loading}
        error={query.error}
        onRetry={query.refetch}
        emptyIcon={Building}
        emptyTitle="No branches found"
        actions={b => (
          <RowActions status={b.status} onEdit={() => setEditing(b)} onToggle={() => toggle.open({ kind: 'branch', id: b.id, name: b.name, status: b.status })} />
        )}
        footer={query.data && <Pagination page={query.data.page} pageSize={query.data.pageSize} total={query.data.total} onPageChange={list.setPage} onPageSizeChange={list.setPageSize} />}
      />
      <BranchModal
        open={adding || Boolean(editing)}
        branch={editing}
        states={statesQ.data ?? []}
        onClose={() => {
          setEditing(null);
          onAddClose();
        }}
        onSaved={query.refetch}
      />
      {toggle.dialog}
    </div>
  );
}

const branchSchema = z.object({
  name: z.string().trim().min(3, 'Enter the branch name'),
  code: z.string().trim().min(2, 'Enter a branch code').max(20, 'Keep the code under 20 characters'),
  stateId: z.string().min(1, 'Choose a state'),
  cityId: z.string().min(1, 'Choose a city'),
  address: z.string().trim().min(5, 'Enter the branch address'),
  managerName: z.string().trim().optional(),
  phone: optionalPhone,
  email: z.union([z.literal(''), emailField]).optional(),
  status: z.enum(['ACTIVE', 'INACTIVE']),
});
type BranchValues = z.infer<typeof branchSchema>;

function BranchModal({ open, branch, states, onClose, onSaved }: { open: boolean; branch: Branch | null; states: StateItem[]; onClose: () => void; onSaved: () => void }) {
  const toast = useToast();
  const create = useApiMutation(locationsService.createBranch);
  const update = useApiMutation(locationsService.updateBranch);
  const saving = create.loading || update.loading;
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    setError,
    formState: { errors },
  } = useForm<BranchValues>({ resolver: zodResolver(branchSchema) });
  const stateId = watch('stateId');
  const cities = useApiQuery(() => locationsService.allCities(stateId), [stateId], { enabled: Boolean(stateId) });

  useEffect(() => {
    if (!open) return;
    reset(
      branch
        ? { name: branch.name, code: branch.code, stateId: branch.stateId, cityId: branch.cityId, address: branch.address, managerName: branch.managerName ?? '', phone: branch.phone ?? '', email: branch.email ?? '', status: branch.status }
        : { name: '', code: '', stateId: '', cityId: '', address: '', managerName: '', phone: '', email: '', status: 'ACTIVE' },
    );
  }, [open, branch, reset]);

  const onSubmit = async ({ stateId: _s, ...v }: BranchValues) => {
    const body = { ...v, managerName: v.managerName || undefined, phone: v.phone || undefined, email: v.email || undefined };
    try {
      if (branch) await update.mutate(branch.id, body);
      else await create.mutate(body);
      toast.success(branch ? 'Branch updated' : 'Branch added', v.name);
      onSaved();
      onClose();
    } catch (e) {
      const err = e as ApiError;
      Object.entries(err.fieldErrors ?? {}).forEach(([k, m]) => setError(k as keyof BranchValues, { message: m }));
      toast.error('Could not save branch', err.message);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={branch ? 'Edit branch' : 'Add branch'}
      dismissible={!saving}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form="branch-form" loading={saving}>
            {branch ? 'Save changes' : 'Add branch'}
          </Button>
        </>
      }
    >
      <form id="branch-form" onSubmit={handleSubmit(onSubmit)} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="Branch name" required placeholder="Bangalore – Koramangala" error={errors.name?.message} {...register('name')} />
        <Input label="Branch code" required placeholder="YY-BAN-01" error={errors.code?.message} {...register('code')} />
        <Select
          label="State"
          required
          placeholder="Select a state"
          error={errors.stateId?.message}
          options={states.filter(s => s.status === 'ACTIVE' || s.id === branch?.stateId).map(s => ({ value: s.id, label: s.name }))}
          {...register('stateId', { onChange: () => setValue('cityId', '') })}
        />
        <Select
          label="City"
          required
          placeholder={stateId ? 'Select a city' : 'Choose a state first'}
          disabled={!stateId}
          error={errors.cityId?.message}
          options={(cities.data ?? []).filter(c => c.status === 'ACTIVE' || c.id === branch?.cityId).map(c => ({ value: c.id, label: c.name }))}
          {...register('cityId')}
        />
        <Textarea label="Address" required rows={2} className="sm:col-span-2" error={errors.address?.message} {...register('address')} />
        <Input label="Branch manager" {...register('managerName')} />
        <Input label="Phone" inputMode="numeric" maxLength={10} error={errors.phone?.message} {...register('phone')} />
        <Input label="Email" type="email" error={errors.email?.message} {...register('email')} />
        <Select label="Status" options={STATUS_OPTIONS} {...register('status')} />
      </form>
    </Modal>
  );
}

/* ───────── States ───────── */
function StatesView({ adding, onAddClose }: ViewProps) {
  const list = useListParams({ status: '' });
  const query = useApiQuery(
    () => locationsService.states({ ...list.params, status: (list.filters.status || undefined) as AccountStatus | undefined }),
    [JSON.stringify(list.params), list.filters.status],
  );
  const [editing, setEditing] = useState<StateItem | null>(null);
  const toggle = useStatusToggle(query.refetch);

  const columns: Column<StateItem>[] = [
    {
      key: 'name',
      header: 'State',
      primary: true,
      render: s => (
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
            <Map className="h-4 w-4" />
          </span>
          <p className="truncate font-medium text-slate-900">{s.name}</p>
        </div>
      ),
    },
    { key: 'code', header: 'Code', render: s => <span className="font-mono text-xs">{s.code}</span> },
    { key: 'cities', header: 'Cities', align: 'right', render: s => <span className="tabular-nums">{s.citiesCount}</span> },
    { key: 'branches', header: 'Branches', align: 'right', render: s => <span className="tabular-nums">{s.branchesCount}</span> },
    { key: 'status', header: 'Status', render: s => <StatusBadge status={s.status} /> },
  ];

  return (
    <div className="space-y-4">
      <FilterBar search={list.search} onSearch={list.setSearch} searchPlaceholder="Search state or code" activeCount={list.activeFilterCount} onReset={list.reset}>
        <Select label="Status" placeholder="All statuses" value={list.filters.status} onChange={e => list.setFilter('status', e.target.value)} options={STATUS_OPTIONS} />
      </FilterBar>
      <DataTable
        columns={columns}
        rows={query.data?.items}
        rowKey={s => s.id}
        loading={query.loading}
        error={query.error}
        onRetry={query.refetch}
        emptyIcon={Map}
        emptyTitle="No states found"
        actions={s => <RowActions status={s.status} onEdit={() => setEditing(s)} onToggle={() => toggle.open({ kind: 'state', id: s.id, name: s.name, status: s.status })} />}
        footer={query.data && <Pagination page={query.data.page} pageSize={query.data.pageSize} total={query.data.total} onPageChange={list.setPage} onPageSizeChange={list.setPageSize} />}
      />
      <StateModal
        open={adding || Boolean(editing)}
        item={editing}
        onClose={() => {
          setEditing(null);
          onAddClose();
        }}
        onSaved={query.refetch}
      />
      {toggle.dialog}
    </div>
  );
}

const stateSchema = z.object({
  name: z.string().trim().min(2, 'Enter the state name'),
  code: z
    .string()
    .trim()
    .min(2, 'Enter a 2–3 letter code')
    .max(3, 'Enter a 2–3 letter code')
    .transform(v => v.toUpperCase()),
  status: z.enum(['ACTIVE', 'INACTIVE']),
});
type StateValues = z.infer<typeof stateSchema>;

function StateModal({ open, item, onClose, onSaved }: { open: boolean; item: StateItem | null; onClose: () => void; onSaved: () => void }) {
  const toast = useToast();
  const create = useApiMutation(locationsService.createState);
  const update = useApiMutation(locationsService.updateState);
  const saving = create.loading || update.loading;
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<StateValues>({ resolver: zodResolver(stateSchema) });

  useEffect(() => {
    if (open) reset(item ? { name: item.name, code: item.code, status: item.status } : { name: '', code: '', status: 'ACTIVE' });
  }, [open, item, reset]);

  const onSubmit = async (v: StateValues) => {
    try {
      if (item) await update.mutate(item.id, v);
      else await create.mutate(v);
      toast.success(item ? 'State updated' : 'State added', v.name);
      onSaved();
      onClose();
    } catch (e) {
      const err = e as ApiError;
      Object.entries(err.fieldErrors ?? {}).forEach(([k, m]) => setError(k as keyof StateValues, { message: m }));
      toast.error('Could not save state', err.message);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="sm"
      title={item ? 'Edit state' : 'Add state'}
      dismissible={!saving}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form="state-form" loading={saving}>
            {item ? 'Save changes' : 'Add state'}
          </Button>
        </>
      }
    >
      <form id="state-form" onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <Input label="State name" required placeholder="Karnataka" error={errors.name?.message} {...register('name')} />
        <Input label="State code" required placeholder="KA" maxLength={3} error={errors.code?.message} {...register('code')} />
        <Select label="Status" options={STATUS_OPTIONS} {...register('status')} />
      </form>
    </Modal>
  );
}

/* ───────── Cities ───────── */
function CitiesView({ adding, onAddClose }: ViewProps) {
  const list = useListParams({ status: '', stateId: '' });
  const { filters } = list;
  const statesQ = useApiQuery(() => locationsService.allStates(), []);
  const query = useApiQuery(
    () =>
      locationsService.cities({
        ...list.params,
        status: (filters.status || undefined) as AccountStatus | undefined,
        stateId: filters.stateId || undefined,
      }),
    [JSON.stringify(list.params), filters.status, filters.stateId],
  );
  const [editing, setEditing] = useState<CityItem | null>(null);
  const toggle = useStatusToggle(query.refetch);

  const columns: Column<CityItem>[] = [
    {
      key: 'name',
      header: 'City',
      primary: true,
      render: c => (
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
            <MapPin className="h-4 w-4" />
          </span>
          <p className="truncate font-medium text-slate-900">{c.name}</p>
        </div>
      ),
    },
    { key: 'state', header: 'State', render: c => c.stateName },
    { key: 'branches', header: 'Branches', align: 'right', render: c => <span className="tabular-nums">{c.branchesCount}</span> },
    { key: 'status', header: 'Status', render: c => <StatusBadge status={c.status} /> },
  ];

  return (
    <div className="space-y-4">
      <FilterBar search={list.search} onSearch={list.setSearch} searchPlaceholder="Search city or state" activeCount={list.activeFilterCount} onReset={list.reset}>
        <Select
          label="State"
          placeholder="All states"
          value={filters.stateId}
          onChange={e => list.setFilter('stateId', e.target.value)}
          options={(statesQ.data ?? []).map(s => ({ value: s.id, label: s.name }))}
        />
        <Select label="Status" placeholder="All statuses" value={filters.status} onChange={e => list.setFilter('status', e.target.value)} options={STATUS_OPTIONS} />
      </FilterBar>
      <DataTable
        columns={columns}
        rows={query.data?.items}
        rowKey={c => c.id}
        loading={query.loading}
        error={query.error}
        onRetry={query.refetch}
        emptyIcon={MapPin}
        emptyTitle="No cities found"
        actions={c => <RowActions status={c.status} onEdit={() => setEditing(c)} onToggle={() => toggle.open({ kind: 'city', id: c.id, name: c.name, status: c.status })} />}
        footer={query.data && <Pagination page={query.data.page} pageSize={query.data.pageSize} total={query.data.total} onPageChange={list.setPage} onPageSizeChange={list.setPageSize} />}
      />
      <CityModal
        open={adding || Boolean(editing)}
        item={editing}
        states={statesQ.data ?? []}
        onClose={() => {
          setEditing(null);
          onAddClose();
        }}
        onSaved={query.refetch}
      />
      {toggle.dialog}
    </div>
  );
}

const citySchema = z.object({
  name: z.string().trim().min(2, 'Enter the city name'),
  stateId: z.string().min(1, 'Choose a state'),
  status: z.enum(['ACTIVE', 'INACTIVE']),
});
type CityValues = z.infer<typeof citySchema>;

function CityModal({ open, item, states, onClose, onSaved }: { open: boolean; item: CityItem | null; states: StateItem[]; onClose: () => void; onSaved: () => void }) {
  const toast = useToast();
  const create = useApiMutation(locationsService.createCity);
  const update = useApiMutation(locationsService.updateCity);
  const saving = create.loading || update.loading;
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<CityValues>({ resolver: zodResolver(citySchema) });

  useEffect(() => {
    if (open) reset(item ? { name: item.name, stateId: item.stateId, status: item.status } : { name: '', stateId: '', status: 'ACTIVE' });
  }, [open, item, reset]);

  const onSubmit = async (v: CityValues) => {
    try {
      if (item) await update.mutate(item.id, v);
      else await create.mutate(v);
      toast.success(item ? 'City updated' : 'City added', v.name);
      onSaved();
      onClose();
    } catch (e) {
      const err = e as ApiError;
      Object.entries(err.fieldErrors ?? {}).forEach(([k, m]) => setError(k as keyof CityValues, { message: m }));
      toast.error('Could not save city', err.message);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="sm"
      title={item ? 'Edit city' : 'Add city'}
      dismissible={!saving}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form="city-form" loading={saving}>
            {item ? 'Save changes' : 'Add city'}
          </Button>
        </>
      }
    >
      <form id="city-form" onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <Input label="City name" required placeholder="Bangalore" error={errors.name?.message} {...register('name')} />
        <Select
          label="State"
          required
          placeholder="Select a state"
          error={errors.stateId?.message}
          options={states.filter(s => s.status === 'ACTIVE' || s.id === item?.stateId).map(s => ({ value: s.id, label: s.name }))}
          {...register('stateId')}
        />
        <Select label="Status" options={STATUS_OPTIONS} {...register('status')} />
      </form>
    </Modal>
  );
}
