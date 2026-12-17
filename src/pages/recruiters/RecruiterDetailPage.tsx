import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Ban, BriefcaseBusiness, Building2, Check, Globe, LockOpen, Mail, MapPin, Phone, Users, X } from 'lucide-react';
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  ConfirmDialog,
  DescriptionList,
  EmptyState,
  ErrorState,
  LoadingState,
  Skeleton,
  StatusBadge,
} from '@/components/common';
import { PageHeader } from '@/components/layout/PageHeader';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useApiMutation } from '@/hooks/useApiMutation';
import { useApiQuery } from '@/hooks/useApiQuery';
import { ROUTES } from '@/routes/paths';
import { recruitersService } from '@/services/recruiters.service';
import type { ApiError } from '@/types';
import { formatDate, formatDateTime, formatNumber } from '@/utils/format';

type Action = 'approve' | 'reject' | 'status';

export default function RecruiterDetailPage() {
  const { id = '' } = useParams();
  const { can } = useAuth();
  const toast = useToast();
  const { data: r, loading, error, refetch, setData } = useApiQuery(() => recruitersService.get(id), [id]);
  const jobsQuery = useApiQuery(() => recruitersService.recentJobs(id), [id]);
  const [action, setAction] = useState<Action | null>(null);
  const decide = useApiMutation(recruitersService.decide);
  const setStatus = useApiMutation(recruitersService.setStatus);

  if (loading && !r) return <LoadingState />;
  if (error || !r) {
    return (
      <Card>
        <ErrorState title="Couldn't load this recruiter" message={error?.message} onRetry={refetch} />
      </Card>
    );
  }

  const nextStatus = r.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
  const company = r.companyProfile;

  const run = async (reason: string) => {
    try {
      if (action === 'approve') {
        await decide.mutate(r.id, 'APPROVED');
        setData({ ...r, approval: 'APPROVED', rejectionReason: undefined, companyProfile: { ...company, verified: true } });
        toast.success('Recruiter approved');
      } else if (action === 'reject') {
        await decide.mutate(r.id, 'REJECTED', reason);
        setData({ ...r, approval: 'REJECTED', rejectionReason: reason });
        toast.success('Recruiter rejected');
      } else {
        await setStatus.mutate(r.userId ?? r.id, nextStatus);
        setData({ ...r, status: nextStatus });
        toast.success(nextStatus === 'ACTIVE' ? 'Recruiter unblocked' : 'Recruiter blocked');
      }
      setAction(null);
    } catch (e) {
      toast.error('Action failed', (e as ApiError).message);
    }
  };

  return (
    <>
      <PageHeader
        title={r.name}
        description={r.designation ? `${r.designation} at ${r.company.name}` : r.company.name}
        backTo={ROUTES.recruiters}
        breadcrumbs={[{ label: 'Recruiters', to: ROUTES.recruiters }, { label: r.name }]}
        actions={
          <>
            {r.approval && r.approval !== 'APPROVED' && can('recruiters.approve') && (
              <Button variant="success" leftIcon={Check} onClick={() => setAction('approve')}>
                Approve
              </Button>
            )}
            {r.approval === 'PENDING' && can('recruiters.approve') && (
              <Button variant="outline" leftIcon={X} className="text-red-600" onClick={() => setAction('reject')}>
                Reject
              </Button>
            )}
            {(r.approval === 'APPROVED' || r.approval === undefined) && can('recruiters.edit') && (
              <Button variant={r.status === 'ACTIVE' ? 'outline' : 'danger'} leftIcon={r.status === 'ACTIVE' ? Ban : LockOpen} onClick={() => setAction('status')}>
                {r.status === 'ACTIVE' ? 'Block' : 'Unblock'}
              </Button>
            )}
          </>
        }
      />

      {r.approval === 'PENDING' && (
        <Alert tone="warning" title="Waiting for approval" className="mb-5">
          Review the company details below before approving. Approved recruiters can post jobs immediately.
        </Alert>
      )}
      {r.approval === 'REJECTED' && r.rejectionReason && (
        <Alert tone="danger" title="Account rejected" className="mb-5">
          {r.rejectionReason}
        </Alert>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3 lg:gap-6">
        <div className="space-y-5 lg:space-y-6">
          <Card>
            <CardBody className="flex flex-col items-center text-center">
              <Avatar name={r.name} src={r.avatarUrl} size="xl" />
              <h2 className="mt-3 text-lg font-semibold text-slate-900">{r.name}</h2>
              <p className="text-sm text-slate-500">{r.designation ?? r.company.name}</p>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {r.approval && <StatusBadge status={r.approval} />}
                <StatusBadge status={r.status === 'INACTIVE' ? 'BLOCKED' : r.status} />
              </div>
              <ul className="mt-5 w-full space-y-3 border-t border-slate-100 pt-5 text-left text-sm text-slate-700">
                {r.email && (
                  <li className="flex items-center gap-3">
                    <Mail className="h-4 w-4 shrink-0 text-slate-400" />
                    <a href={`mailto:${r.email}`} className="min-w-0 break-all text-brand-600 hover:underline">{r.email}</a>
                  </li>
                )}
                {r.phone && (
                  <li className="flex items-center gap-3">
                    <Phone className="h-4 w-4 shrink-0 text-slate-400" />
                    <a href={`tel:+91${r.phone}`} className="hover:underline">+91 {r.phone}</a>
                  </li>
                )}
              </ul>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Recruiter details" />
            <CardBody>
              <DescriptionList
                columns={1}
                items={[
                  { label: 'Recruiter ID', value: <span className="font-mono text-xs">{r.id}</span> },
                  { label: 'Account status', value: r.status === 'INACTIVE' ? 'Blocked' : 'Active' },
                  ...(r.registeredAt ? [{ label: 'Registered on', value: formatDateTime(r.registeredAt) }] : []),
                  ...(r.lastLoginAt ? [{ label: 'Last sign-in', value: formatDateTime(r.lastLoginAt) }] : []),
                  ...(r.plan !== undefined || r.approval !== undefined ? [{ label: 'Subscription plan', value: r.plan ?? 'No active plan' }] : []),
                ]}
              />
            </CardBody>
          </Card>
        </div>

        <div className="space-y-5 lg:col-span-2 lg:space-y-6">
          {(r.jobsPosted !== undefined || r.activeJobs !== undefined || r.totalHires !== undefined) && (
            <div className="grid grid-cols-1 gap-4 min-[440px]:grid-cols-3">
              <MiniStat icon={BriefcaseBusiness} label="Jobs posted" value={r.jobsPosted} />
              <MiniStat icon={BriefcaseBusiness} label="Active jobs" value={r.activeJobs} />
              <MiniStat icon={Users} label="Total hires" value={r.totalHires} />
            </div>
          )}

          <Card>
            <CardHeader
              title="Company profile"
              action={
                company.verified === true ? (
                  <Badge tone="success">Verified company</Badge>
                ) : company.verified === false ? (
                  <Badge tone="warning">Not verified</Badge>
                ) : undefined
              }
            />
            <CardBody className="space-y-5">
              <div className="flex items-center gap-4">
                {company.logoUrl ? (
                  <img src={company.logoUrl} alt="" className="h-14 w-14 shrink-0 rounded-xl border border-slate-200 object-contain" />
                ) : (
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                    <Building2 className="h-7 w-7" />
                  </span>
                )}
                <div className="min-w-0">
                  <p className="text-base font-semibold text-slate-900">{company.name}</p>
                  {company.location && (
                    <p className="flex items-center gap-1 text-sm text-slate-500">
                      <MapPin className="h-3.5 w-3.5" /> {company.location}
                    </p>
                  )}
                </div>
              </div>
              {company.about && <p className="text-sm leading-relaxed text-slate-600">{company.about}</p>}
              <DescriptionList
                items={[
                  { label: 'Industry', value: company.industry ?? '—' },
                  { label: 'Location', value: company.location ?? '—' },
                  {
                    label: 'Website',
                    value: company.website ? (
                      <a
                        href={/^https?:\/\//.test(company.website) ? company.website : `https://${company.website}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 break-all text-brand-600 hover:underline"
                      >
                        <Globe className="h-3.5 w-3.5 shrink-0" /> {company.website}
                      </a>
                    ) : (
                      'Not provided'
                    ),
                  },
                  ...(company.size ? [{ label: 'Company size', value: `${company.size} employees` }] : []),
                  ...(company.foundedYear ? [{ label: 'Founded', value: company.foundedYear }] : []),
                  ...(company.gstin ? [{ label: 'GSTIN', value: <span className="font-mono text-xs">{company.gstin}</span> }] : []),
                ]}
              />
            </CardBody>
          </Card>

          {/* Recent jobs need the jobs API; hidden while it isn't available. */}
          {!jobsQuery.error && (
          <Card>
            <CardHeader title="Recent job posts" action={<Link to={`${ROUTES.jobs}?company=${encodeURIComponent(r.company.name)}`} className="text-sm font-medium text-brand-600 hover:text-brand-700">View all</Link>} />
            {jobsQuery.loading && !jobsQuery.data ? (
              <div className="space-y-3 p-5">
                <Skeleton className="h-10" />
                <Skeleton className="h-10" />
              </div>
            ) : !jobsQuery.data?.length ? (
              <EmptyState icon={BriefcaseBusiness} title="No job posts yet" className="py-8" />
            ) : (
              <ul className="divide-y divide-slate-100">
                {jobsQuery.data.map(j => (
                  <li key={j.id}>
                    <Link to={ROUTES.job(j.id)} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 sm:px-5">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-slate-900">{j.title}</p>
                        <p className="truncate text-xs text-slate-500">
                          {j.location} · Posted {formatDate(j.postedAt)} · {j.applicationsCount} applications
                        </p>
                      </div>
                      <StatusBadge status={j.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(action)}
        onClose={() => setAction(null)}
        onConfirm={run}
        loading={decide.loading || setStatus.loading}
        requireReason={action === 'reject'}
        reasonLabel="Reason for rejection"
        title={action === 'approve' ? 'Approve recruiter?' : action === 'reject' ? 'Reject recruiter?' : nextStatus === 'ACTIVE' ? 'Unblock this recruiter?' : 'Block this recruiter?'}
        message={
          action === 'approve'
            ? `${r.name} will be able to post jobs for ${r.company.name}.`
            : action === 'reject'
              ? `${r.name} will be notified that their account was not approved.`
              : nextStatus === 'ACTIVE'
                ? `${r.name} will be able to sign in again.`
                : `${r.name} will be signed out and their live jobs hidden until unblocked.`
        }
        confirmLabel={action === 'approve' ? 'Approve' : action === 'reject' ? 'Reject' : nextStatus === 'ACTIVE' ? 'Unblock' : 'Block recruiter'}
        variant={action === 'approve' || (action === 'status' && nextStatus === 'ACTIVE') ? 'success' : 'danger'}
      />
    </>
  );
}

function MiniStat({ icon: Icon, label, value }: { icon: typeof Users; label: string; value?: number }) {
  return (
    <Card className="flex items-center gap-3 p-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
        <Icon className="h-5 w-5" />
      </span>
      <div>
        <p className="text-xl font-semibold text-slate-900">{value === undefined ? '—' : formatNumber(value)}</p>
        <p className="text-xs text-slate-500">{label}</p>
      </div>
    </Card>
  );
}
