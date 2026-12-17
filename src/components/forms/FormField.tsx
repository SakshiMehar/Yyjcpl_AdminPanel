import { cn } from '@/utils/cn';

export interface FieldProps {
  label?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
}

/** Label + control + hint/error, shared by every form control. */
export function FormField({ id, label, error, hint, required, className, children }: FieldProps & { id: string; children: React.ReactNode }) {
  return (
    <div className={cn('min-w-0', className)}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700">
          {label}
          {required && <span className="ml-0.5 text-red-500">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs font-medium text-red-600">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-slate-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/** Shared control styling. 16px text on phones prevents iOS zoom-on-focus. */
export const controlClass = (hasError?: boolean, extra?: string) =>
  cn(
    'block w-full rounded-lg border bg-white text-base text-slate-900 placeholder:text-slate-400 shadow-sm transition-colors sm:text-sm',
    'focus:outline-none focus:ring-2 focus:ring-offset-0',
    'disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500',
    hasError
      ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
      : 'border-slate-300 hover:border-slate-400 focus:border-brand-500 focus:ring-brand-500/20',
    extra,
  );
