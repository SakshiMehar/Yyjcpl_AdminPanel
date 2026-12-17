import { APP } from '@/config/app';
import { cn } from '@/utils/cn';
import appIcon from '../../../../src/assets/icons/AppIcon.jpeg';

/** YYJCPL mark + wordmark. `dark` = for navy backgrounds. */
export function BrandLogo({ compact, dark, className }: { compact?: boolean; dark?: boolean; className?: string }) {
  return (
    <span className={cn('flex min-w-0 items-center gap-2.5', className)}>
      <img src={appIcon} alt="" className="h-9 w-9 shrink-0 rounded-lg object-cover shadow-sm" />
      {!compact && (
        <span className="min-w-0 leading-tight">
          <span className={cn('block truncate text-[15px] font-bold tracking-tight', dark ? 'text-white' : 'text-slate-900')}>{APP.name}</span>
          <span className={cn('block truncate text-[11px] font-medium uppercase tracking-wider', dark ? 'text-slate-400' : 'text-slate-500')}>
            {APP.product}
          </span>
        </span>
      )}
    </span>
  );
}
