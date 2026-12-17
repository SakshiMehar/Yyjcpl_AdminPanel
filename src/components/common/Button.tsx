import { forwardRef } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/utils/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
export type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-gradient-to-r from-amber-300 via-orange-500 to-orange-600 text-white shadow-[0_8px_20px_-6px_rgba(249,115,22,0.58)] hover:-translate-y-0.5 hover:from-amber-300 hover:via-orange-500 hover:to-red-600 hover:shadow-[0_12px_28px_-5px_rgba(249,115,22,0.72)] active:translate-y-0 active:scale-[0.98] active:shadow-[0_4px_12px_-4px_rgba(249,115,22,0.55)]',
  secondary: 'bg-navy-900 text-white hover:bg-navy-800 shadow-sm',
  outline: 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-400 shadow-sm',
  ghost: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
  danger: 'bg-red-600 text-white hover:bg-red-700 shadow-sm',
  success: 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm',
};

// Heights stay ≥ 40px on touch screens; `sm` shrinks only from the md breakpoint.
const SIZES: Record<ButtonSize, string> = {
  sm: 'h-10 md:h-9 px-3 text-sm gap-1.5',
  md: 'h-11 md:h-10 px-4 text-sm gap-2',
  lg: 'h-12 px-5 text-base gap-2',
};

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: LucideIcon;
  rightIcon?: LucideIcon;
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', loading, leftIcon: Left, rightIcon: Right, fullWidth, className, children, disabled, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={cn(
        'inline-flex select-none items-center justify-center whitespace-nowrap rounded-full font-semibold transition-all duration-300 ease-out',
        'disabled:cursor-not-allowed disabled:opacity-60',
        VARIANTS[variant],
        SIZES[size],
        fullWidth && 'w-full',
        className,
      )}
      {...rest}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : Left ? <Left className="h-4 w-4 shrink-0" /> : null}
      {children}
      {Right && !loading ? <Right className="h-4 w-4 shrink-0" /> : null}
    </button>
  );
});

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: LucideIcon;
  label: string;
  variant?: 'ghost' | 'outline';
  badge?: number;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { icon: Icon, label, variant = 'ghost', badge, className, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-95 disabled:opacity-50',
        variant === 'ghost'
          ? 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
          : 'border border-slate-300 bg-white text-slate-600 hover:bg-slate-50',
        className,
      )}
      {...rest}
    >
      <Icon className="h-5 w-5" />
      {badge ? (
        <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-semibold leading-none text-white">
          {badge > 99 ? '99+' : badge}
        </span>
      ) : null}
    </button>
  );
});
