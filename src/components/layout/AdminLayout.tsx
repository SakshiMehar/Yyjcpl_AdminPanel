import { useCallback, useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { useAuth } from '@/context/AuthContext';
import { useApiQuery } from '@/hooks/useApiQuery';
import { useIsDesktop } from '@/hooks/useMediaQuery';
import { ROUTES } from '@/routes/paths';
import { dashboardService } from '@/services/dashboard.service';
import { cn } from '@/utils/cn';
import { DrawerCloseButton, MobileDrawer } from './MobileDrawer';
import { SidebarNav } from './SidebarNav';
import { Topbar } from './Topbar';

/**
 * App shell for signed-in screens.
 *  - Desktop (≥1024px): full sidebar (can be collapsed to icons).
 *  - Tablet (768–1023px): icon sidebar by default, expandable.
 *  - Phone (<768px): hamburger → slide-in drawer.
 */
export default function AdminLayout() {
  const isDesktop = useIsDesktop();
  const [collapsed, setCollapsed] = useState(!isDesktop);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Re-evaluate the default when crossing the desktop breakpoint.
  useEffect(() => setCollapsed(!isDesktop), [isDesktop]);
  // Close the drawer and scroll to top on navigation.
  useEffect(() => {
    setDrawerOpen(false);
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  // Badge counters – refreshed on every page change so approvals reflect quickly.
  const { data: counts } = useApiQuery(() => dashboardService.getNavCounts(), [location.pathname]);

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  const askLogout = useCallback(() => setConfirmLogout(true), []);

  return (
    <div className="min-h-dvh bg-slate-50">
      {/* Tablet / desktop sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 hidden transition-[width] duration-200 md:block',
          collapsed ? 'w-[76px]' : 'w-[280px]',
        )}
      >
        <SidebarNav collapsed={collapsed} counts={counts} onLogout={askLogout} />
      </aside>

      {/* Phone drawer */}
      <MobileDrawer open={drawerOpen} onClose={closeDrawer}>
        <SidebarNav counts={counts} onNavigate={closeDrawer} onLogout={askLogout} headerAction={<DrawerCloseButton onClick={closeDrawer} />} />
      </MobileDrawer>

      <div className={cn('flex min-h-dvh min-w-0 flex-col transition-[padding] duration-200', collapsed ? 'md:pl-[76px]' : 'md:pl-[280px]')}>
        <Topbar
          collapsed={collapsed}
          onToggleSidebar={() => setCollapsed(c => !c)}
          onOpenDrawer={() => setDrawerOpen(true)}
          onLogout={askLogout}
        />
        <main id="main" className="mx-auto w-full min-w-0 max-w-[1440px] flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>

      <ConfirmDialog
        open={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        onConfirm={() => {
          setConfirmLogout(false);
          logout();
          navigate(ROUTES.login, { replace: true });
        }}
        title="Sign out?"
        message="You will need to sign in again to access the admin panel."
        confirmLabel="Sign out"
        variant="danger"
      />
    </div>
  );
}
