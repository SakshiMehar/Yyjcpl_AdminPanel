import { forwardRef, useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { cn } from '@/utils/cn';
import { passwordStrength } from '@/utils/validation';
import { Input, type InputProps } from './Input';

interface PasswordInputProps extends Omit<InputProps, 'type' | 'rightSlot'> {
  /** Shows a 4-step strength meter under the field (for new passwords). */
  showStrength?: boolean;
}

const STRENGTH = [
  { label: 'Too weak', color: 'bg-red-500' },
  { label: 'Weak', color: 'bg-red-500' },
  { label: 'Fair', color: 'bg-amber-500' },
  { label: 'Good', color: 'bg-sky-500' },
  { label: 'Strong', color: 'bg-emerald-500' },
];

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(function PasswordInput(
  { showStrength, leftIcon = Lock, value, onChange, ...rest },
  ref,
) {
  const [visible, setVisible] = useState(false);
  const [local, setLocal] = useState('');
  const current = typeof value === 'string' ? value : local;
  const score = passwordStrength(current);

  return (
    <div>
      <Input
        ref={ref}
        type={visible ? 'text' : 'password'}
        leftIcon={leftIcon}
        value={value}
        onChange={e => {
          setLocal(e.target.value);
          onChange?.(e);
        }}
        rightSlot={
          <button
            type="button"
            onClick={() => setVisible(v => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label={visible ? 'Hide password' : 'Show password'}
            aria-pressed={visible}
          >
            {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        }
        {...rest}
      />
      {showStrength && current && (
        <div className="mt-2" aria-live="polite">
          <div className="flex gap-1">
            {[1, 2, 3, 4].map(i => (
              <span key={i} className={cn('h-1 flex-1 rounded-full', i <= score ? STRENGTH[score].color : 'bg-slate-200')} />
            ))}
          </div>
          <p className="mt-1 text-xs text-slate-500">Password strength: {STRENGTH[score].label}</p>
        </div>
      )}
    </div>
  );
});
