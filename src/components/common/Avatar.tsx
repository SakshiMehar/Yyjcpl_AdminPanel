import { useEffect, useState } from 'react';
import { resolveProfilePicture } from '@/services/media.service';
import { cn } from '@/utils/cn';
import { initials } from '@/utils/format';

const COLORS = [
  'bg-sky-100 text-sky-700',
  'bg-violet-100 text-violet-700',
  'bg-emerald-100 text-emerald-700',
  'bg-amber-100 text-amber-800',
  'bg-rose-100 text-rose-700',
  'bg-brand-100 text-brand-700',
  'bg-indigo-100 text-indigo-700',
];

const SIZES = { xs: 'h-7 w-7 text-[11px]', sm: 'h-9 w-9 text-xs', md: 'h-10 w-10 text-sm', lg: 'h-14 w-14 text-lg', xl: 'h-20 w-20 text-2xl' };

/**
 * Profile photo avatar. `src` may be a file name, an API path or a full URL – it is
 * loaded through GET /api/profile-pictures/{fileName} (see media.service).
 * Shows coloured initials (stable per name) while loading, when there is no photo,
 * or when it can't be loaded.
 */
export function Avatar({ name, src, size = 'md', className }: { name: string; src?: string; size?: keyof typeof SIZES; className?: string }) {
  const [url, setUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setUrl(null);
    setFailed(false);
    if (!src) return;
    let active = true;
    resolveProfilePicture(src).then(resolved => {
      if (active) setUrl(resolved);
    });
    return () => {
      active = false;
    };
  }, [src]);

  if (url && !failed) {
    return (
      <img
        src={url}
        alt=""
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={cn('shrink-0 rounded-full bg-slate-100 object-cover', SIZES[size], className)}
      />
    );
  }

  const hash = [...name].reduce((h, c) => h + c.charCodeAt(0), 0);
  return (
    <span
      aria-hidden
      className={cn('inline-flex shrink-0 items-center justify-center rounded-full font-semibold', SIZES[size], COLORS[hash % COLORS.length], className)}
    >
      {initials(name)}
    </span>
  );
}
