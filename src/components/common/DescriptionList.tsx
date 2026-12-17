import { cn } from '@/utils/cn';

export interface DescriptionItem {
  label: string;
  value: React.ReactNode;
  /** Span both columns on wide screens. */
  full?: boolean;
}

/** Label / value grid for detail screens – 1 column on phones, 2 from `sm`. */
export function DescriptionList({ items, className, columns = 2 }: { items: DescriptionItem[]; className?: string; columns?: 1 | 2 | 3 }) {
  return (
    <dl className={cn('grid grid-cols-1 gap-x-6 gap-y-4', columns >= 2 && 'sm:grid-cols-2', columns === 3 && 'xl:grid-cols-3', className)}>
      {items.map(item => (
        <div key={item.label} className={cn('min-w-0', item.full && 'sm:col-span-2 xl:col-span-3')}>
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">{item.label}</dt>
          <dd className="mt-1 break-words text-sm text-slate-800">{item.value ?? '—'}</dd>
        </div>
      ))}
    </dl>
  );
}
