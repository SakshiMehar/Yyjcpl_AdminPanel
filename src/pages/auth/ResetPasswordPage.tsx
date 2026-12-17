import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Hash, Mail } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Alert } from '@/components/common/States';
import { Input, PasswordInput } from '@/components/forms';
import { ENV } from '@/config/env';
import { useToast } from '@/context/ToastContext';
import { ROUTES } from '@/routes/paths';
import { authService } from '@/services/auth.service';
import type { ApiError } from '@/types';
import { resetPasswordSchema, type ResetPasswordValues } from '@/utils/validation';

export default function ResetPasswordPage() {
  const [sp] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [formError, setFormError] = useState<string>();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { email: sp.get('email') ?? '', otp: '', newPassword: '', confirmPassword: '' },
  });

  const onSubmit = async (v: ResetPasswordValues) => {
    setFormError(undefined);
    try {
      await authService.resetPassword({ email: v.email.trim(), otp: v.otp, newPassword: v.newPassword });
      toast.success('Password updated', 'Sign in with your new password.');
      navigate(ROUTES.login, { replace: true });
    } catch (err) {
      setFormError((err as ApiError).message);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-[1.75rem]">Reset password</h1>
      <p className="mt-1.5 text-sm text-slate-500">Enter the 6-digit code from your email and choose a new password.</p>

      {formError && <Alert className="mt-6">{formError}</Alert>}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-5">
        <Input label="Email address" type="email" autoComplete="email" leftIcon={Mail} error={errors.email?.message} {...register('email')} />
        <Input
          label="Reset code"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          placeholder="6-digit code"
          leftIcon={Hash}
          error={errors.otp?.message}
          hint={ENV.USE_SAMPLE_DATA ? 'Sample mode code: 123456' : undefined}
          {...register('otp')}
        />
        <PasswordInput
          label="New password"
          autoComplete="new-password"
          showStrength
          error={errors.newPassword?.message}
          hint="At least 8 characters with upper & lower case letters, a number and a symbol."
          {...register('newPassword')}
        />
        <PasswordInput
          label="Confirm new password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
        <Button type="submit" size="lg" fullWidth loading={isSubmitting}>
          Update password
        </Button>
      </form>

      <Link to={ROUTES.login} className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900">
        <ArrowLeft className="h-4 w-4" />
        Back to sign in
      </Link>
    </div>
  );
}
