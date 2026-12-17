import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Check, Eye, Pencil, Users, X } from 'lucide-react';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  ConfirmDialog,
  DescriptionList,
  ErrorState,
  LoadingState,
  Modal,
  StatusBadge,
} from '@/components/common';
import { Input, Select, Textarea } from '@/components/forms';
import { PageHeader } from '@/components/layout/PageHeader';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useApiMutation } from '@/hooks/useApiMutation';
import { useApiQuery } from '@/hooks/useApiQuery';
import { ROUTES } from '@/routes/paths';
import { jobsService } from '@/services/jobs.service';
import type { ApiError, JobDetails, JobType, WorkMode } from '@/types';
import { formatDate, formatNumber, toDateInput } from '@/utils/format';
import { JOB_TYPE_LABEL, WORK_MODE_LABEL } from '@/utils/status';

export default function JobDetailPage() {
  const { id = '' } = useParams();
  const { can } = useAuth();
  const toast = useToast();
  const { data: job, loading, error, refetch, setData } = useApiQuery(() => jobsService.get(id), [id]);
  const [action, setAction] = useState<'approve' | 'reject' | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const decide = useApiMutation(jobsService.decide);

  if (loading && !job) return <LoadingState />;
  if (error || !job) {
    return (
      <Card>
        <ErrorState title="Couldn't load this job" message={error?.message} onRetry={refetch} />
      </Card>
    );
  }

  const run = async (reason: string) => {
    try {
      const approve = action === 'approve';
      await decide.mutate(job.id, approve ? 'APPROVED' : 'REJECTED', reason || undefined);
      setData({ ...job, status: approve ? 'ACTIVE' : 'REJECTED', rejectionReason: approve ? undefined : reason });
      toast.success(approve ? 'Job approved and published' : 'Job rejected');
      setAction(null);
    } catch (e) {
      toast.error('Action failed', (e as ApiError).message);
    }
  };

  return (
    <>
      <PageHeader
        title={job.title}
        description={`${job.companyName} · ${job.location}`}
        backTo={ROUTES.jobs}
        breadcrumbs={[{ label: 'Job Approval', to: ROUTES.jobs }, { label: job.title }]}
        actions={
          <>
            {job.status === 'PENDING' && can('jobs.approve') && (
              <>
                <Button variant="success" leftIcon={Check} onClick={() => setAction('approve')}>
                  Approve
                </Button>
                <Button variant="outline" leftIcon={X} className="text-red-600" onClick={() => setAction('reject')}>
                  Reject
                </Button>
              </>
            )}
            {can('jobs.edit') && job.status !== 'REJECTED' && (
              <Button variant="outline" leftIcon={Pencil} onClick={() => setEditOpen(true)}>
                Edit
              </Button>
            )}
          </>
        }
      />

      {job.status === 'PENDING' && (
        <Alert tone="warning" title="This job is waiting for approval" className="mb-5">
          It is not visible to job seekers until approved. Check the description for misleading or fee-based offers.
        </Alert>
      )}
      {job.status === 'REJECTED' && job.rejectionReason && (
        <Alert tone="danger" title="Rejected" className="mb-5">
          {job.rejectionReason}
        </Alert>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3 lg:gap-6">
        <div className="space-y-5 lg:col-span-2 lg:space-y-6">
          <Card>
            <CardHeader title="Job description" />
            <CardBody className="space-y-5">
              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">{job.description}</p>
              <div>
                <p className="text-sm font-semibold text-slate-900">Responsibilities</p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
                  {job.responsibilities.map(r => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">Skills required</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {job.skills.map(s => (
                    <Badge key={s}>{s}</Badge>
                  ))}
                </div>
              </div>
              {job.qualification && (
                <div>
                  <p className="text-sm font-semibold text-slate-900">Qualification</p>
                  <p className="mt-1 text-sm text-slate-600">{job.qualification}</p>
                </div>
              )}
            </CardBody>
          </Card>
        </div>

        <div className="space-y-5 lg:space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <Card className="p-4">
              <Users className="h-5 w-5 text-sky-600" />
              <p className="mt-2 text-xl font-semibold text-slate-900">{formatNumber(job.applicationsCount)}</p>
              <p className="text-xs text-slate-500">Applications</p>
            </Card>
            <Card className="p-4">
              <Eye className="h-5 w-5 text-violet-600" />
              <p className="mt-2 text-xl font-semibold text-slate-900">{formatNumber(job.views ?? 0)}</p>
              <p className="text-xs text-slate-500">Views</p>
            </Card>
          </div>

          <Card>
            <CardHeader title="Job details" action={<StatusBadge status={job.status} />} />
            <CardBody>
              <DescriptionList
                columns={1}
                items={[
                  { label: 'Company', value: job.companyName },
                  { label: 'Recruiter', value: <Link to={ROUTES.recruiter(job.recruiterId)} className="text-brand-600 hover:underline">{job.recruiterName}</Link> },
                  { label: 'Recruiter email', value: job.recruiterEmail ? <a href={`mailto:${job.recruiterEmail}`} className="text-brand-600 hover:underline">{job.recruiterEmail}</a> : undefined },
                  { label: 'Recruiter contact', value: job.recruiterMobile ?? job.recruiterPhone },
                  { label: 'Location', value: `${job.location} · ${WORK_MODE_LABEL[job.workMode]}` },
                  { label: 'Job type', value: JOB_TYPE_LABEL[job.jobType] },
                  { label: 'Review status', value: job.reviewStatus ? <StatusBadge status={job.reviewStatus} /> : undefined },
                  { label: 'Salary', value: job.salary },
                  { label: 'Experience', value: job.experience },
                  { label: 'Openings', value: job.openings },
                  { label: 'Industry', value: job.industry },
                  { label: 'Company type', value: job.companyType },
                  { label: 'Experience level', value: job.experienceLevel },
                  { label: 'Company profile website', value: job.companyProfile?.website ? <a href={job.companyProfile.website} target="_blank" rel="noreferrer" className="text-brand-600 hover:underline">{job.companyProfile.website}</a> : undefined },
                  { label: 'Company profile location', value: job.companyProfile?.location },
                  { label: 'Posted on', value: formatDate(job.postedAt) },
                  { label: 'Expires on', value: formatDate(job.expiresAt) },
                ]}
              />
            </CardBody>
          </Card>
        </div>
      </div>

      <EditJobModal open={editOpen} onClose={() => setEditOpen(false)} job={job} onSaved={setData} />

      <ConfirmDialog
        open={Boolean(action)}
        onClose={() => setAction(null)}
        onConfirm={run}
        loading={decide.loading}
        requireReason={action === 'reject'}
        reasonLabel="Reason for rejection"
        title={action === 'approve' ? 'Approve this job?' : 'Reject this job?'}
        message={action === 'approve' ? 'The job will go live for job seekers immediately.' : 'The job will not be published. The recruiter will see your reason.'}
        confirmLabel={action === 'approve' ? 'Approve & publish' : 'Reject job'}
        variant={action === 'approve' ? 'success' : 'danger'}
      />
    </>
  );
}

/* ───────── Edit modal ───────── */
const editSchema = z.object({
  title: z.string().trim().min(3, 'Enter the job title'),
  location: z.string().trim().min(2, 'Enter a location'),
  jobType: z.enum(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP']),
  workMode: z.enum(['ONSITE', 'REMOTE', 'HYBRID']),
  salary: z.string().trim().min(2, 'Enter the salary range'),
  experience: z.string().trim().min(2, 'Enter the experience required'),
  openings: z.coerce.number({ invalid_type_error: 'Enter a number' }).int().min(1, 'At least 1 opening').max(1000),
  expiresAt: z.string().min(1, 'Choose an expiry date'),
  description: z.string().trim().min(20, 'Description should be at least 20 characters'),
});
type EditValues = z.infer<typeof editSchema>;

function EditJobModal({ open, onClose, job, onSaved }: { open: boolean; onClose: () => void; job: JobDetails; onSaved: (j: JobDetails) => void }) {
  const toast = useToast();
  const update = useApiMutation(jobsService.update);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EditValues>({ resolver: zodResolver(editSchema) });

  useEffect(() => {
    if (open) {
      reset({
        title: job.title,
        location: job.location,
        jobType: job.jobType,
        workMode: job.workMode,
        salary: job.salary,
        experience: job.experience,
        openings: job.openings,
        expiresAt: toDateInput(new Date(job.expiresAt)),
        description: job.description,
      });
    }
  }, [open, job, reset]);

  const onSubmit = async (v: EditValues) => {
    try {
      const saved = await update.mutate(job.id, { ...v, jobType: v.jobType as JobType, workMode: v.workMode as WorkMode });
      onSaved(saved);
      toast.success('Job updated');
      onClose();
    } catch (e) {
      toast.error('Could not save changes', (e as ApiError).message);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title="Edit job"
      dismissible={!update.loading}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={update.loading}>
            Cancel
          </Button>
          <Button type="submit" form="edit-job" loading={update.loading}>
            Save changes
          </Button>
        </>
      }
    >
      <form id="edit-job" onSubmit={handleSubmit(onSubmit)} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="Job title" required className="sm:col-span-2" error={errors.title?.message} {...register('title')} />
        <Input label="Location" required error={errors.location?.message} {...register('location')} />
        <Select label="Work mode" options={Object.entries(WORK_MODE_LABEL).map(([value, label]) => ({ value, label }))} {...register('workMode')} />
        <Select label="Job type" options={Object.entries(JOB_TYPE_LABEL).map(([value, label]) => ({ value, label }))} {...register('jobType')} />
        <Input label="Salary" required placeholder="₹5L – ₹10L" error={errors.salary?.message} {...register('salary')} />
        <Input label="Experience" required placeholder="2–4 years" error={errors.experience?.message} {...register('experience')} />
        <Input label="Openings" type="number" min={1} required error={errors.openings?.message} {...register('openings')} />
        <Input label="Expires on" type="date" required min={toDateInput(new Date())} error={errors.expiresAt?.message} {...register('expiresAt')} className="sm:col-span-2" />
        <Textarea label="Description" required rows={6} className="sm:col-span-2" error={errors.description?.message} {...register('description')} />
      </form>
    </Modal>
  );
}
