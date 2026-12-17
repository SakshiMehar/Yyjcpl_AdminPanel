import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Megaphone, Send, X } from 'lucide-react';
import { Button, Card, CardBody, CardHeader, EmptyState, ErrorState, Skeleton, StatusBadge } from '@/components/common';
import { Input, Select, Textarea } from '@/components/forms';
import { PageHeader } from '@/components/layout/PageHeader';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useApiQuery } from '@/hooks/useApiQuery';
import { ROUTES } from '@/routes/paths';
import { notificationsService } from '@/services/operations.service';
import type { ApiError } from '@/types';
import { formatDateTime } from '@/utils/format';

const schema = z.object({
  title: z.string().trim().min(1, 'Enter a title').max(160, 'Title must be 160 characters or fewer'),
  message: z.string().trim().min(1, 'Enter a message').max(1000, 'Message must be 1,000 characters or fewer'),
  audience: z.enum(['ALL', 'RECRUITERS', 'JOB_SEEKERS']),
});
type Values = z.infer<typeof schema>;

export default function NotificationsPage() {
  const toast = useToast();
  const { can } = useAuth();
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const { data, loading, error, refetch } = useApiQuery(() => notificationsService.list(), []);
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { title: '', message: '', audience: 'ALL' } });

  useEffect(() => {
    if (!image) {
      setImagePreview(null);
      return undefined;
    }
    const url = URL.createObjectURL(image);
    setImagePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  const handleImageChange = (file?: File) => {
    if (!file) {
      setImage(null);
      return;
    }
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Unsupported image', 'Choose a JPEG, PNG, or WebP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image is too large', 'Choose an image smaller than 5 MB.');
      return;
    }
    setImage(file);
  };

  const onSubmit = async (v: Values) => {
    try {
      await notificationsService.send({ ...v, image: image ?? undefined });
      toast.success('Notification sent', v.title);
      setImage(null);
      reset();
      refetch();
    } catch (e) {
      toast.error('Could not send notification', (e as ApiError).message);
    }
  };

  return (
    <>
      <PageHeader
        title="Notifications & Announcements"
        description="Send announcements to job seekers and recruiters."
        breadcrumbs={[{ label: 'Dashboard', to: ROUTES.dashboard }, { label: 'Notifications & Announcements' }]}
      />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-5 lg:gap-6">
        {can('notifications.create') && (
          <Card className="h-fit lg:col-span-2">
            <CardHeader title="New broadcast" description="Delivered as a push notification in the YYJCPL apps." />
            <CardBody>
              <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
                <Select
                  label="Send to"
                  options={[
                    { value: 'ALL', label: 'Everyone' },
                    { value: 'JOB_SEEKERS', label: 'Job seekers only' },
                    { value: 'RECRUITERS', label: 'Recruiters only' },
                  ]}
                  {...register('audience')}
                />
                <Input label="Title" required maxLength={160} hint={`${watch('title').length}/160`} error={errors.title?.message} {...register('title')} />
                <Textarea label="Message" required rows={4} maxLength={1000} hint={`${watch('message').length}/1,000`} error={errors.message?.message} {...register('message')} />
                <div className="space-y-2">
                  <Input
                    label="Image (optional)"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    hint="JPEG, PNG, or WebP · up to 5 MB"
                    onChange={event => handleImageChange(event.currentTarget.files?.[0])}
                  />
                  {image && imagePreview ? (
                    <div className="flex items-center gap-3 rounded-xl border border-slate-200 p-2">
                      <img src={imagePreview} alt="Broadcast preview" className="h-16 w-20 rounded-lg object-cover" />
                      <p className="min-w-0 flex-1 truncate text-sm text-slate-600">{image.name}</p>
                      <Button type="button" variant="ghost" size="sm" aria-label="Remove image" onClick={() => setImage(null)}>
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : null}
                </div>
                <Button type="submit" leftIcon={Send} loading={isSubmitting} fullWidth>
                  Send notification
                </Button>
              </form>
            </CardBody>
          </Card>
        )}

        <Card className={can('notifications.create') ? 'lg:col-span-3' : 'lg:col-span-5'}>
          <CardHeader title="Sent notifications" />
          {error && !data ? (
            <ErrorState message={error.message} onRetry={refetch} />
          ) : loading && !data ? (
            <div className="space-y-4 p-5">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-16" />
              ))}
            </div>
          ) : !data?.length ? (
            <EmptyState icon={Megaphone} title="No notifications sent yet" />
          ) : (
            <ul className="divide-y divide-slate-100">
              {data.map(b => (
                <li key={b.id} className="px-4 py-4 sm:px-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <p className="font-medium text-slate-900">{b.title}</p>
                    <StatusBadge status={b.audience} />
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{b.message}</p>
                  {b.imageUrl ? (
                    <img src={b.imageUrl} alt="Broadcast attachment" loading="lazy" className="mt-3 max-h-48 w-full rounded-xl object-cover sm:max-w-xs" />
                  ) : null}
                  {b.recipientCount !== undefined && <p className="mt-1 text-xs text-slate-400">Recipients: {b.recipientCount}</p>}
                  <p className="mt-2 text-xs text-slate-400">
                    {formatDateTime(b.sentAt)} · by {b.sentBy}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
