import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, MailCheck, Mail, Send } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Alert } from '@/components/common/States';
import { Input } from '@/components/forms';
import { ROUTES } from '@/routes/paths';
import { authService } from '@/services/auth.service';
import type { ApiError } from '@/types';
import { forgotPasswordSchema, type ForgotPasswordValues } from '@/utils/validation';

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [sentTo, setSentTo] = useState<string>();
  const [formError, setFormError] = useState<string>();
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({ resolver: zodResolver(forgotPasswordSchema), defaultValues: { email: '' } });

  const onSubmit = async ({ email }: ForgotPasswordValues) => {
    setFormError(undefined);
    try {
      await authService.forgotPassword({ email: email.trim() });
      setSentTo(email.trim());
    } catch (err) {
      setFormError((err as ApiError).message);
    }
  };

  if (sentTo) {
    return (
      <div className="text-center sm:text-left">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 sm:mx-0">
          <MailCheck className="h-6 w-6" />
        </span>
        <h1 className="mt-5 text-2xl font-semibold tracking-tight text-slate-900">Check your email</h1>
        <p className="mt-2 text-sm text-slate-500">
          If an admin account exists for <span className="font-medium text-slate-700">{sentTo}</span>, we've sent a 6-digit code to reset
          your password.
        </p>
        <div className="mt-6 space-y-3">
          <Button size="lg" fullWidth onClick={() => navigate(`${ROUTES.resetPassword}?email=${encodeURIComponent(sentTo)}`)}>
            Enter reset code
          </Button>
          <Button size="lg" variant="outline" fullWidth onClick={() => void onSubmit({ email: getValues('email') })} loading={isSubmitting}>
            Resend email
          </Button>
        </div>
        <BackToLogin />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-[1.75rem]">Forgot password?</h1>
      <p className="mt-1.5 text-sm text-slate-500">Enter your admin email and we'll send you a code to reset your password.</p>

      {formError && <Alert className="mt-6">{formError}</Alert>}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-5">
        <Input
          label="Email address"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="admin@yyjcpl.com"
          leftIcon={Mail}
          error={errors.email?.message}
          {...register('email')}
        />
        <Button type="submit" size="lg" fullWidth loading={isSubmitting} leftIcon={Send}>
          Send reset code
        </Button>
      </form>
      <BackToLogin />
    </div>
  );
}

function BackToLogin() {
  return (
    <Link to={ROUTES.login} className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900">
      <ArrowLeft className="h-4 w-4" />
      Back to sign in
    </Link>
  );
}
