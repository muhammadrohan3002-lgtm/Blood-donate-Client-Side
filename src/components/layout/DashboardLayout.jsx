import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Droplets,
  FilePlus2,
  Home,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  Moon,
  Sun,
  UserCircle2,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { DEFAULT_AVATAR, getStatusBadgeTone } from '../../lib/utils';
import { Badge } from '../ui/Badge';

export function DashboardLayout() {
  const { user, logoutUser } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const mainNav = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/dashboard/profile', label: 'My Profile', icon: UserCircle2 },
  ];

  const donationsNav = [];
  const managementNav = [];

  if (user?.role === 'donor' || user?.role === 'admin') {
    donationsNav.push(
      { to: '/dashboard/my-donation-requests', label: 'My Requests', icon: ListChecks },
      { to: '/dashboard/create-donation-request', label: 'Create Request', icon: FilePlus2 }
    );
  }
  if (user?.role === 'admin') {
    managementNav.push(
      { to: '/dashboard/all-users', label: 'All Users', icon: Users },
      {
        to: '/dashboard/all-blood-donation-request',
        label: 'All Blood Requests',
        icon: Droplets,
      }
    );
  }
  if (user?.role === 'volunteer') {
    managementNav.push({
      to: '/dashboard/all-blood-donation-request',
      label: 'All Blood Requests',
      icon: Droplets,
    });
  }

  const handleLogout = async () => {
    await logoutUser();
    setSidebarOpen(false);
    navigate('/login');
  };

  const navLinkClasses = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
      isActive
        ? 'bg-gradient-to-r from-crimson-600 to-rose-600 text-white font-semibold shadow-md shadow-crimson-600/25'
        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
    }`;

  const renderSidebarBody = () => (
    <div className="flex h-full flex-col justify-between p-5">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-2.5 font-display font-bold text-lg text-slate-900 dark:text-white"
          >
            <span className="h-9 w-9 rounded-xl bg-crimson-600 text-white grid place-items-center shadow-sm">
              <Droplets className="h-5 w-5" />
            </span>
            <span>
              Red<span className="text-crimson-600">Pulse</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/60 p-3.5 flex items-center gap-3 shadow-sm">
          <img
            src={user?.avatar || DEFAULT_AVATAR}
            alt={user?.name || 'User'}
            onError={(e) => {
              e.currentTarget.src = DEFAULT_AVATAR;
            }}
            className="h-11 w-11 rounded-full object-cover ring-2 ring-crimson-500/30 shrink-0"
          />
          <div className="min-w-0">
            <p className="font-semibold text-sm text-slate-900 dark:text-white truncate">
              {user?.name}
            </p>
            <div className="flex items-center gap-1.5 mt-1">
              <Badge tone="crimson">{user?.role}</Badge>
              <Badge tone={getStatusBadgeTone(user?.status)}>{user?.status}</Badge>
            </div>
          </div>
        </div>

        <nav className="space-y-5" aria-label="Dashboard navigation">
          <div>
            <p className="px-3.5 mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Main Menu
            </p>
            <div className="space-y-1">
              {mainNav.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setSidebarOpen(false)}
                    className={navLinkClasses}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </div>

          {donationsNav.length > 0 && (
            <div>
              <p className="px-3.5 mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                Donations
              </p>
              <div className="space-y-1">
                {donationsNav.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setSidebarOpen(false)}
                      className={navLinkClasses}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            </div>
          )}

          {managementNav.length > 0 && (
            <div>
              <p className="px-3.5 mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                Management
              </p>
              <div className="space-y-1">
                {managementNav.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setSidebarOpen(false)}
                      className={navLinkClasses}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            </div>
          )}
        </nav>
      </div>

      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
        <Link
          to="/funding"
          onClick={() => setSidebarOpen(false)}
          className="flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
        >
          <Wallet className="h-4 w-4" />
          <span>Funding Page</span>
        </Link>
        <Link
          to="/"
          onClick={() => setSidebarOpen(false)}
          className="flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
        >
          <Home className="h-4 w-4" />
          <span>Back to Home</span>
        </Link>
        <button
          type="button"
          onClick={toggleTheme}
          className="w-full flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
        </button>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50/70 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex">
      <aside className="hidden lg:block w-72 shrink-0 border-r border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-0 h-screen overflow-y-auto shadow-[4px_0_24px_-12px_rgba(15,23,42,0.06)]">
        {renderSidebarBody()}
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 h-full overflow-y-auto shadow-2xl">
            {renderSidebarBody()}
          </aside>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <div className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-sm font-semibold text-slate-700 dark:text-slate-200"
            aria-label="Open dashboard menu"
          >
            <Menu className="h-4 w-4" />
            Menu
          </button>
          <span className="font-display font-bold text-sm text-crimson-600 dark:text-crimson-400 capitalize">
            {user?.role} Dashboard
          </span>
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
