import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  BadgeCheck,
  Briefcase,
  Download,
  Eye,
  FileText,
  GraduationCap,
  Mail,
  MapPin,
  Pencil,
  Ban,
  LockOpen,
  Phone,
} from 'lucide-react';
import {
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
  Modal,
  StatusBadge,
} from '@/components/common';
import { Input } from '@/components/forms';
import { PageHeader } from '@/components/layout/PageHeader';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useApiMutation } from '@/hooks/useApiMutation';
import { useApiQuery } from '@/hooks/useApiQuery';
import { ROUTES } from '@/routes/paths';
import { jobSeekersService } from '@/services/jobSeekers.service';
import type { ApiError, JobSeekerProfile } from '@/types';
import { formatDate, formatDateTime } from '@/utils/format';
import { emailField, phoneField } from '@/utils/validation';

export default function JobSeekerDetailPage() {
  const { id = '' } = useParams();
  const { can } = useAuth();
  const toast = useToast();
  const { data: js, loading, error, refetch, setData } = useApiQuery(() => jobSeekersService.get(id), [id]);
  const [editOpen, setEditOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const setStatus = useApiMutation(jobSeekersService.setStatus);
  const resume = useApiMutation(jobSeekersService.getResume);

  if (loading && !js) return <LoadingState />;
  if (error || !js) {
    return (
      <Card>
        <ErrorState title="Couldn't load this job seeker" message={error?.message} onRetry={refetch} />
      </Card>
    );
  }

  const next = js.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
  // The list endpoint only gives name/email/mobile/status; show profile sections only when the API sends them.
  const hasFullProfile = Boolean(
    js.headline || js.summary || js.resume || js.gender || js.skills?.length || js.education.length || js.workExperience.length,
  );

  const toggleStatus = async (_reason: string) => {
    try {
      await setStatus.mutate(js.userId ?? js.id, next);
      setData({ ...js, status: next });
      toast.success(next === 'ACTIVE' ? 'User unblocked' : 'User blocked');
      setStatusOpen(false);
    } catch (e) {
      toast.error('Could not update the account', (e as ApiError).message);
    }
  };

  /** Opens the resume: direct URL if the API provides one, otherwise fetches the file. */
  const openResume = async (download: boolean) => {
    if (js.resume?.url) {
      window.open(js.resume.url, '_blank', 'noopener');
      return;
    }
    try {
      const blob = await resume.mutate(js.id);
      const url = URL.createObjectURL(blob);
      if (download) {
        const a = document.createElement('a');
        a.href = url;
        a.download = js.resume?.fileName ?? 'resume.pdf';
        a.click();
      } else {
        window.open(url, '_blank', 'noopener');
      }
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (e) {
      toast.info('Resume preview unavailable', (e as ApiError).message);
    }
  };

  return (
    <>
      <PageHeader
        title={js.name}
        description={js.headline}
        backTo={ROUTES.jobSeekers}
        breadcrumbs={[{ label: 'Job Seekers', to: ROUTES.jobSeekers }, { label: js.name }]}
        actions={
          can('jobSeekers.edit') && (
            <>
              <Button variant="outline" leftIcon={Pencil} onClick={() => setEditOpen(true)}>
                Edit
              </Button>
              <Button variant={js.status === 'ACTIVE' ? 'outline' : 'danger'} leftIcon={js.status === 'ACTIVE' ? Ban : LockOpen} onClick={() => setStatusOpen(true)}>
                {js.status === 'ACTIVE' ? 'Block' : 'Unblock'}
              </Button>
            </>
          )
        }
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3 lg:gap-6">
        {/* Left: identity & registration */}
        <div className="space-y-5 lg:space-y-6">
          <Card>
            <CardBody className="flex flex-col items-center text-center">
              <Avatar name={js.name} size="xl" />
              <h2 className="mt-3 text-lg font-semibold text-slate-900">{js.name}</h2>
              {js.headline && <p className="text-sm text-slate-500">{js.headline}</p>}
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                <StatusBadge status={js.status === 'INACTIVE' ? 'BLOCKED' : js.status} />
                {js.verified === true && (
                  <Badge tone="info">
                    <BadgeCheck className="h-3.5 w-3.5" /> Verified
                  </Badge>
                )}
                {js.verified === false && <Badge tone="neutral">Not verified</Badge>}
              </div>
              <ul className="mt-5 w-full space-y-3 border-t border-slate-100 pt-5 text-left text-sm">
                {js.email && <ContactRow icon={Mail} value={<a href={`mailto:${js.email}`} className="text-brand-600 hover:underline">{js.email}</a>} />}
                {js.phone && <ContactRow icon={Phone} value={<a href={`tel:+91${js.phone}`} className="hover:underline">+91 {js.phone}</a>} />}
                {js.location && <ContactRow icon={MapPin} value={js.location} />}
                {js.experience && <ContactRow icon={Briefcase} value={js.experience} />}
              </ul>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Registration details" />
            <CardBody>
              <DescriptionList
                columns={1}
                items={[
                  { label: 'Candidate ID', value: <span className="font-mono text-xs">{js.id}</span> },
                  { label: 'Account status', value: js.status === 'INACTIVE' ? 'Blocked' : 'Active' },
                  ...(js.registeredAt ? [{ label: 'Registered on', value: formatDateTime(js.registeredAt) }] : []),
                  ...(js.registrationSource ? [{ label: 'Registered via', value: js.registrationSource }] : []),
                  ...(js.lastLoginAt ? [{ label: 'Last sign-in', value: formatDateTime(js.lastLoginAt) }] : []),
                  ...(js.applicationsCount !== undefined ? [{ label: 'Applications sent', value: js.applicationsCount }] : []),
                ]}
              />
            </CardBody>
          </Card>
        </div>

        {/* Right: profile */}
        <div className="space-y-5 lg:col-span-2 lg:space-y-6">
          {!hasFullProfile ? (
            <Card>
              <EmptyState
                icon={FileText}
                title="Full profile not available yet"
                description="Resume, skills, experience and education will appear here once the backend provides the job seeker profile."
              />
            </Card>
          ) : (
          <>
          <Card>
            <CardHeader title="Resume" />
            <CardBody>
              {js.resume ? (
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
                    <FileText className="h-6 w-6" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900">{js.resume.fileName}</p>
                    <p className="text-xs text-slate-500">
                      Uploaded {formatDate(js.resume.uploadedAt)}
                      {js.resume.sizeKb ? ` · ${js.resume.sizeKb} KB` : ''}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" leftIcon={Eye} onClick={() => void openResume(false)} loading={resume.loading}>
                      View
                    </Button>
                    <Button variant="outline" size="sm" leftIcon={Download} onClick={() => void openResume(true)}>
                      Download
                    </Button>
                  </div>
                </div>
              ) : (
                <EmptyState icon={FileText} title="No resume uploaded" description="This candidate hasn't uploaded a resume yet." className="py-6" />
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Profile" />
            <CardBody className="space-y-5">
              {js.summary && <p className="text-sm leading-relaxed text-slate-600">{js.summary}</p>}
              <DescriptionList
                items={[
                  { label: 'Gender', value: js.gender },
                  { label: 'Date of birth', value: formatDate(js.dateOfBirth) },
                  { label: 'Current salary', value: js.currentSalary ?? '—' },
                  { label: 'Expected salary', value: js.expectedSalary },
                  { label: 'Notice period', value: js.noticePeriod },
                  { label: 'Preferred location', value: js.location },
                ]}
              />
              {js.skills && js.skills.length > 0 && (
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Skills</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {js.skills.map(s => (
                      <Badge key={s} tone="neutral">
                        {s}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Work experience" />
            <CardBody>
              {js.workExperience.length === 0 ? (
                <p className="text-sm text-slate-500">Fresher – no work experience added.</p>
              ) : (
                <ol className="space-y-5">
                  {js.workExperience.map(w => (
                    <TimelineItem key={w.id} icon={Briefcase} title={w.title} subtitle={w.company} period={`${formatDate(w.startDate)} – ${w.endDate ? formatDate(w.endDate) : 'Present'}`} body={w.description} />
                  ))}
                </ol>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Education" />
            <CardBody>
              <ol className="space-y-5">
                {js.education.map(e => (
                  <TimelineItem key={e.id} icon={GraduationCap} title={e.degree} subtitle={e.institution} period={`${e.startYear} – ${e.endYear ?? 'Present'}`} />
                ))}
              </ol>
            </CardBody>
          </Card>
          </>
          )}
        </div>
      </div>

      <EditJobSeekerModal open={editOpen} onClose={() => setEditOpen(false)} jobSeeker={js} onSaved={updated => setData(updated)} />

      <ConfirmDialog
        open={statusOpen}
        onClose={() => setStatusOpen(false)}
        onConfirm={toggleStatus}
        loading={setStatus.loading}
        requireReason={false}
        title={next === 'ACTIVE' ? 'Unblock this user?' : 'Block this user?'}
        message={
          next === 'ACTIVE'
            ? `${js.name} will be able to sign in and apply for jobs again.`
            : `${js.name} will be signed out and can't sign in or apply for jobs until unblocked.`
        }
        confirmLabel={next === 'ACTIVE' ? 'Unblock' : 'Block user'}
        variant={next === 'ACTIVE' ? 'success' : 'danger'}
      />
    </>
  );
}

function ContactRow({ icon: Icon, value }: { icon: typeof Mail; value: React.ReactNode }) {
  return (
    <li className="flex items-center gap-3 text-slate-700">
      <Icon className="h-4 w-4 shrink-0 text-slate-400" />
      <span className="min-w-0 break-all">{value}</span>
    </li>
  );
}

function TimelineItem({ icon: Icon, title, subtitle, period, body }: { icon: typeof Mail; title: string; subtitle: string; period: string; body?: string }) {
  return (
    <li className="flex gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-medium text-slate-900">{title}</p>
        <p className="text-sm text-slate-600">{subtitle}</p>
        <p className="text-xs text-slate-400">{period}</p>
        {body && <p className="mt-1 text-sm text-slate-600">{body}</p>}
      </div>
    </li>
  );
}

/* ───────── Edit modal ───────── */
const editSchema = z.object({
  name: z.string().trim().min(2, 'Enter the full name'),
  email: emailField,
  phone: phoneField,
  headline: z.string().trim(),
  location: z.string().trim(),
});
type EditValues = z.infer<typeof editSchema>;

function EditJobSeekerModal({ open, onClose, jobSeeker, onSaved }: { open: boolean; onClose: () => void; jobSeeker: JobSeekerProfile; onSaved: (j: JobSeekerProfile) => void }) {
  const toast = useToast();
  const update = useApiMutation(jobSeekersService.update);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<EditValues>({ resolver: zodResolver(editSchema) });

  useEffect(() => {
    if (open) reset({ name: jobSeeker.name, email: jobSeeker.email, phone: jobSeeker.phone, headline: jobSeeker.headline ?? '', location: jobSeeker.location ?? '' });
  }, [open, jobSeeker, reset]);

  const onSubmit = async (values: EditValues) => {
    try {
      const saved = await update.mutate(jobSeeker.id, values);
      onSaved(saved);
      toast.success('Job seeker updated');
      onClose();
    } catch (e) {
      const err = e as ApiError;
      Object.entries(err.fieldErrors ?? {}).forEach(([k, m]) => setError(k as keyof EditValues, { message: m }));
      toast.error('Could not save changes', err.message);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Edit job seeker"
      description="Only the fields an admin is allowed to change are shown."
      dismissible={!update.loading}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={update.loading}>
            Cancel
          </Button>
          <Button type="submit" form="edit-js" loading={update.loading}>
            Save changes
          </Button>
        </>
      }
    >
      <form id="edit-js" onSubmit={handleSubmit(onSubmit)} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="Full name" required error={errors.name?.message} {...register('name')} className="sm:col-span-2" />
        <Input label="Email" type="email" required error={errors.email?.message} {...register('email')} />
        <Input label="Mobile number" inputMode="numeric" maxLength={10} required error={errors.phone?.message} {...register('phone')} />
        <Input label="Headline / current role" error={errors.headline?.message} {...register('headline')} />
        <Input label="Location" error={errors.location?.message} {...register('location')} />
      </form>
    </Modal>
  );
}
