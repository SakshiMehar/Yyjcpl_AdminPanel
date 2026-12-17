import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLocation, useNavigate } from 'react-router-dom';
import { LogIn, Mail } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Alert } from '@/components/common/States';
import { Checkbox, Input, PasswordInput } from '@/components/forms';
import { ENV } from '@/config/env';
import { useAuth } from '@/context/AuthContext';
import { ROUTES } from '@/routes/paths';
import { DEMO_LOGIN } from '@/services/sample-data/db';
import type { ApiError } from '@/types';
import { rememberedEmail } from '@/utils/storage';
import { loginSchema, type LoginFormValues } from '@/utils/validation';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: { pathname: string; search?: string } } | null)?.from;
  const [formError, setFormError] = useState<string>();
  const savedEmail = rememberedEmail.get();

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: savedEmail, password: '', remember: Boolean(savedEmail) },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setFormError(undefined);
    try {
      await login({ email: values.email.trim(), password: values.password }, values.remember);
      navigate(from ? `${from.pathname}${from.search ?? ''}` : ROUTES.dashboard, { replace: true });
    } catch (err) {
      const e = err as ApiError;
      if (e.fieldErrors?.email) setError('email', { message: e.fieldErrors.email });
      if (e.fieldErrors?.password) setError('password', { message: e.fieldErrors.password });
      setFormError(e.message);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-[1.75rem]">Welcome back</h1>
      <p className="mt-1.5 text-sm text-slate-500">Sign in to the YYJCPL admin panel to continue.</p>

      {formError && (
        <Alert className="mt-6" title="Sign in failed">
          {formError}
        </Alert>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-5">
        <Input
          label="Admin login"
          type="text"
          autoComplete="username"
          placeholder="admin"
          leftIcon={Mail}
          error={errors.email?.message}
          {...register('email')}
        />
        <div>
          <PasswordInput
            label="Password"
            autoComplete="current-password"
            placeholder="Enter your password"
            error={errors.password?.message}
            {...register('password')}
          />
        </div>

        <div>
          <Checkbox label="Remember me" {...register('remember')} />
        </div>

        <Button type="submit" size="lg" fullWidth loading={isSubmitting} leftIcon={LogIn}>
          {isSubmitting ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>

      {ENV.USE_SAMPLE_DATA && (
        <div className="mt-6 rounded-lg border border-dashed border-amber-300 bg-amber-50/60 p-3 text-xs text-amber-900">
          <p className="font-semibold">Preview mode – sample data</p>
          <p className="mt-0.5">
            Demo login: <code className="font-mono">{DEMO_LOGIN.email}</code> / <code className="font-mono">{DEMO_LOGIN.password}</code>
          </p>
          <button
            type="button"
            className="mt-1.5 font-semibold text-amber-800 underline underline-offset-2"
            onClick={() => {
              setValue('email', DEMO_LOGIN.email, { shouldValidate: true });
              setValue('password', DEMO_LOGIN.password, { shouldValidate: true });
            }}
          >
            Fill demo credentials
          </button>
        </div>
      )}

      <p className="mt-8 text-center text-xs text-slate-400">
        Use the administrator login configured on the backend. There is no public registration.
      </p>
    </div>
  );
}
