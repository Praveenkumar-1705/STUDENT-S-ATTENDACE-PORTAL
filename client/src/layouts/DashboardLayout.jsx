import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Bell,
  ChevronRight,
  LogOut,
  Menu,
  Search,
  X,
} from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo';
import { Badge, Button, Modal } from '../components/ui';

const ROLE_LINKS = [
  { label: 'Student View', to: '/dashboard/student' },
  { label: 'Staff View', to: '/dashboard/staff' },
  { label: 'Admin View', to: '/dashboard/admin' },
];

const SAMPLE_NOTICES = [
  {
    id: 'N1',
    title: 'Mid-Semester Attendance Review',
    time: 'Today, 09:30 AM',
    detail: 'All departments are requested to verify student attendance logs prior to mid-term hall ticket generation.',
  },
  {
    id: 'N2',
    title: 'Academic Calendar Updated',
    time: 'Yesterday',
    detail: 'Revised lab schedule for Semester VI has been published by the Office of Academic Affairs.',
  },
];

/**
 * Reusable dashboard shell with Oxford Navy sidebar, top navigation bar, and Alabaster workspace.
 */
function DashboardLayout({
  roleLabel,
  pageTitle,
  pageSubtitle,
  user,
  navItems = [],
  activeNavId,
  onSelectNav,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [noticesOpen, setNoticesOpen] = useState(false);

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col justify-between bg-oxford text-white">
      <div>
        <div className="flex h-18 items-center justify-between border-b border-white/10 px-5">
          <Link to="/" aria-label="Go to Landing Page">
            <BrandLogo variant="light" />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-4 py-5">
          <div className="mb-4 flex items-center justify-between px-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
              {roleLabel} Workspace
            </span>
            <Badge
              variant="gold"
              className="border-gold/30 bg-gold/15 text-[10px] text-gold-light"
            >
              AY 26–27
            </Badge>
          </div>

          <nav className="space-y-1.5" aria-label="Dashboard Navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeNavId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectNav?.(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-gold text-oxford font-semibold shadow-sm'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0" />
                    {item.label}
                  </span>
                  {isActive && <ChevronRight className="h-4 w-4 shrink-0" />}
                </button>
              );
            })}
          </nav>

          {/* Role Preview Switcher */}
          <div className="mt-8 border-t border-white/10 pt-5">
            <p className="px-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              Switch Role Preview
            </p>
            <div className="mt-2.5 space-y-1">
              {ROLE_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `block rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-white/15 text-gold-light font-semibold'
                        : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Sidebar User Card */}
      <div className="border-t border-white/10 p-4">
        <div className="rounded-xl bg-oxford-dark/70 p-3.5 border border-white/10">
          <p className="truncate text-sm font-semibold text-white">
            {user?.name}
          </p>
          <p className="truncate text-xs text-gold-light">{user?.identifier}</p>
          <p className="mt-0.5 truncate text-[11px] text-slate-400">
            {user?.meta}
          </p>
        </div>

        <Link
          to="/login"
          className="mt-3 flex items-center justify-center gap-2 rounded-xl border border-white/15 px-3 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-gold/50 hover:text-gold"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-alabaster text-slate-deep">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden w-68 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">{renderSidebarContent()}</div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-oxford/60 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] shadow-2xl">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-30 flex h-18 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation sidebar"
              className="rounded-lg border border-slate-200 p-2 text-oxford hover:bg-slate-50 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate font-serif text-lg font-bold text-oxford sm:text-xl">
                  {pageTitle}
                </h1>
                <Badge variant="gold" className="hidden sm:inline-flex">
                  {roleLabel}
                </Badge>
              </div>
              {pageSubtitle && (
                <p className="hidden truncate text-xs text-slate-500 sm:block">
                  {pageSubtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="relative hidden md:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                placeholder="Search courses or records..."
                className="w-56 rounded-xl border border-slate-200 bg-alabaster py-2 pl-9 pr-3 text-xs text-slate-deep placeholder:text-slate-400 focus:border-oxford focus:bg-white focus:outline-none lg:w-64"
              />
            </div>

            <button
              type="button"
              onClick={() => setNoticesOpen(true)}
              aria-label="Open notifications"
              className="relative rounded-xl border border-slate-200 bg-white p-2 text-oxford transition-colors hover:bg-alabaster"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-gold" />
            </button>

            <Link to="/" className="hidden sm:block">
              <Button variant="outline" size="sm">
                Portal Home
              </Button>
            </Link>
          </div>
        </header>

        {/* Main Workspace Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl space-y-6">{children}</div>
        </main>
      </div>

      <Modal
        isOpen={noticesOpen}
        onClose={() => setNoticesOpen(false)}
        title="Institutional Notices"
        description="Recent academic announcements (placeholder preview)"
        footer={
          <Button variant="navy" onClick={() => setNoticesOpen(false)}>
            Close
          </Button>
        }
      >
        <div className="space-y-3">
          {SAMPLE_NOTICES.map((notice) => (
            <div
              key={notice.id}
              className="rounded-xl border border-slate-200 bg-alabaster p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold text-oxford">{notice.title}</p>
                <span className="text-xs text-slate-500">{notice.time}</span>
              </div>
              <p className="mt-1.5 text-sm text-slate-600">{notice.detail}</p>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
}

export default DashboardLayout;
