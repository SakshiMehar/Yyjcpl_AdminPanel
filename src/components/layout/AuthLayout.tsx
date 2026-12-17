import { Outlet } from 'react-router-dom';
import { BadgeCheck, BarChart3, BriefcaseBusiness, Users } from 'lucide-react';
import { APP } from '@/config/app';
import { BrandLogo } from './BrandLogo';

const POINTS = [
  { icon: Users, text: 'Manage candidates & recruiters, block or unblock users' },
  { icon: BriefcaseBusiness, text: 'Approve job postings and track placements' },
  { icon: BadgeCheck, text: 'Verify candidates and handle complaints' },
  { icon: BarChart3, text: 'Reports, revenue and subscriptions' },
];

/** Split layout for login / forgot password: brand panel on desktop, single column on phones. */
export default function AuthLayout() {
  return (
    <div className="flex min-h-dvh bg-white">
      <aside className="relative hidden w-[44%] max-w-xl flex-col justify-between overflow-hidden bg-navy-950 p-10 text-white lg:flex xl:p-12">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-500/10" aria-hidden />
        <div className="pointer-events-none absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-white/[0.03]" aria-hidden />
        <BrandLogo dark />
        <div className="relative">
          <h2 className="text-3xl font-semibold leading-tight tracking-tight xl:text-4xl">
            Run the {APP.name} Jobs platform
            <span className="text-brand-400"> from one place.</span>
          </h2>
          <ul className="mt-8 space-y-4">
            {POINTS.map(p => (
              <li key={p.text} className="flex items-center gap-3 text-slate-300">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/5 text-brand-400">
                  <p.icon className="h-[18px] w-[18px]" />
                </span>
                {p.text}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-slate-500">
          © {new Date().getFullYear()} {APP.name} · {APP.tagline}
        </p>
      </aside>

      <main className="flex flex-1 flex-col items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <BrandLogo />
          </div>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
