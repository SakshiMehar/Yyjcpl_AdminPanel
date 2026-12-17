import { NavLink } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { Avatar } from '@/components/common/Avatar';
import { NAVIGATION } from '@/config/navigation';
import { useAuth } from '@/context/AuthContext';
import type { NavCounts } from '@/services/dashboard.service';
import { cn } from '@/utils/cn';
import { BrandLogo } from './BrandLogo';

interface SidebarNavProps {
  collapsed?: boolean;
  counts?: NavCounts;
  onNavigate?: () => void;
  onLogout: () => void;
  /** Extra content for the header row (e.g. the drawer close button). */
  headerAction?: React.ReactNode;
}

/** Menu content shared by the desktop/tablet sidebar and the mobile drawer. */
export function SidebarNav({ collapsed, counts, onNavigate, onLogout, headerAction }: SidebarNavProps) {
  const { user, can } = useAuth();

  return (
    <div className="flex h-full flex-col bg-navy-950 text-slate-300">
      <div className={cn('flex h-16 shrink-0 items-center border-b border-white/5', collapsed ? 'justify-center px-2' : 'justify-between px-5')}>
        <BrandLogo dark compact={collapsed} />
        {headerAction}
      </div>

      <nav className="scrollbar-thin flex-1 overflow-y-auto overflow-x-hidden px-3 py-4" aria-label="Main">
        {NAVIGATION.map(group => {
          const items = group.items.filter(i => !i.permission || can(i.permission));
          if (!items.length) return null;
          return (
            <div key={group.title} className="mb-5 last:mb-0">
              {collapsed ? (
                <div className="mx-auto mb-2 h-px w-8 bg-white/10" aria-hidden />
              ) : (
                <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">{group.title}</p>
              )}
              <ul className="space-y-0.5">
                {items.map(item => {
                  const Icon = item.icon;
                  const badge = item.badge ? counts?.[item.badge] : undefined;
                  return (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        end={item.end}
                        onClick={onNavigate}
                        title={collapsed ? item.label : undefined}
                        className={({ isActive }) =>
                          cn(
                            'group relative flex items-center gap-3 rounded-lg text-sm font-medium transition-all duration-200',
                            collapsed ? 'mx-auto h-11 w-11 justify-center' : 'h-11 px-3 md:h-10',
                            isActive ? 'bg-white/10 text-white shadow-inner' : 'text-slate-400 hover:bg-[#16233B] hover:text-white',
                          )
                        }
                      >
                        {({ isActive }) => (
                          <>
                            {isActive && !collapsed && <span className="absolute -left-3 top-2 bottom-2 w-1 rounded-r bg-brand-500" aria-hidden />}
                            <Icon className={cn('h-[18px] w-[18px] shrink-0 transition-all duration-200 group-hover:scale-110 group-hover:text-[#FF8A00]', isActive && 'text-[#FF8A00]')} />
                            {!collapsed && <span className="truncate">{item.label}</span>}
                            {badge ? (
                              collapsed ? (
                                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-brand-500" aria-label={`${badge} pending`} />
                              ) : (
                                <span className="ml-auto rounded-full bg-brand-500/90 px-2 py-0.5 text-[11px] font-semibold leading-none text-white">
                                  {badge}
                                </span>
                              )
                            ) : null}
                          </>
                        )}
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      <div className={cn('shrink-0 border-t border-white/5 p-3', collapsed && 'flex justify-center')}>
        {collapsed ? (
          <button
            type="button"
            onClick={onLogout}
            title="Sign out"
            aria-label="Sign out"
            className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-400 hover:bg-white/5 hover:text-white"
          >
            <LogOut className="h-[18px] w-[18px]" />
          </button>
        ) : (
          <div className="flex items-center gap-3 rounded-lg px-2 py-2">
            <Avatar name={user?.name ?? 'Admin'} src={user?.avatarUrl} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white">{user?.name}</p>
              <p className="truncate text-xs text-slate-400">{user?.roleName}</p>
            </div>
            <button
              type="button"
              onClick={onLogout}
              title="Sign out"
              aria-label="Sign out"
              className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white"
            >
              <LogOut className="h-[18px] w-[18px]" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
