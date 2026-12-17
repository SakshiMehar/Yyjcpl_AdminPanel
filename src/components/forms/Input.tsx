import { forwardRef, useId } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/utils/cn';
import { controlClass, FormField, type FieldProps } from './FormField';

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'className'>, FieldProps {
  leftIcon?: LucideIcon;
  rightSlot?: React.ReactNode;
  inputClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, hint, required, className, leftIcon: Icon, rightSlot, inputClassName, id, ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <FormField id={inputId} label={label} error={error} hint={hint} required={required} className={className}>
      <div className="relative">
        {Icon && <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
          className={controlClass(Boolean(error), cn('h-11 px-3 md:h-10', Icon && 'pl-9', rightSlot && 'pr-11', inputClassName))}
          {...rest}
        />
        {rightSlot && <div className="absolute inset-y-0 right-0 flex items-center pr-1">{rightSlot}</div>}
      </div>
    </FormField>
  );
});
