import { Link } from 'react-router-dom';
import {
  ChevronDown,
  LogOut,
  Moon,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
} from 'lucide-react';
import { Avatar } from '@/components/common/Avatar';
import { DropdownMenu } from '@/components/common/DropdownMenu';
import { IconButton } from '@/components/common/Button';
import { ENV } from '@/config/env';
import { useAuth } from '@/context/AuthContext';
import { ROUTES } from '@/routes/paths';
import { BrandLogo } from './BrandLogo';
import { useEffect, useState } from 'react';

interface TopbarProps {
  collapsed: boolean;
  onToggleSidebar: () => void;
  onOpenDrawer: () => void;
  onLogout: () => void;
}

export function Topbar({ collapsed, onToggleSidebar, onOpenDrawer, onLogout }: TopbarProps) {
  const { user } = useAuth();
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('yyjcpl_admin_dark_mode') === 'true');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('yyjcpl_admin_dark_mode', String(darkMode));
  }, [darkMode]);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-slate-200 bg-white/95 px-3 backdrop-blur sm:px-6 lg:px-8">
      <IconButton icon={Menu} label="Open menu" onClick={onOpenDrawer} className="md:hidden" />
      <IconButton
        icon={collapsed ? PanelLeftOpen : PanelLeftClose}
        label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        onClick={onToggleSidebar}
        className="hidden md:inline-flex"
      />
      <Link to={ROUTES.dashboard} className="md:hidden" aria-label="Dashboard">
        <BrandLogo compact />
      </Link>

      <div className="ml-auto flex items-center gap-1 sm:gap-2">
        <IconButton
          icon={darkMode ? Sun : Moon}
          label={darkMode ? 'Turn dark mode off' : 'Turn dark mode on'}
          onClick={() => setDarkMode(value => !value)}
        />
        {ENV.USE_SAMPLE_DATA && (
          <span
            className="hidden items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800 sm:inline-flex"
            title="Screens show static sample data. Set VITE_USE_SAMPLE_DATA=false to use the backend."
          >
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            Sample data
          </span>
        )}

        <DropdownMenu
          trigger={({ toggle, open }) => (
            <button
              type="button"
              onClick={toggle}
              aria-expanded={open}
              aria-label="Account menu"
              className="flex items-center gap-2 rounded-lg p-1 pr-1 hover:bg-slate-100 sm:pr-2"
            >
              <Avatar name={user?.name ?? 'Admin'} src={user?.avatarUrl} size="sm" />
              <span className="hidden text-left leading-tight lg:block">
                <span className="block max-w-36 truncate text-sm font-medium text-slate-800">{user?.name}</span>
                <span className="block max-w-36 truncate text-xs text-slate-500">{user?.roleName}</span>
              </span>
              <ChevronDown className="hidden h-4 w-4 text-slate-400 sm:block" />
            </button>
          )}
          header={
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900">{user?.name}</p>
              <p className="truncate text-xs text-slate-500">{user?.email}</p>
            </div>
          }
          items={[{ label: 'Sign out', icon: LogOut, onClick: onLogout, danger: true }]}
        />
      </div>
    </header>
  );
}
