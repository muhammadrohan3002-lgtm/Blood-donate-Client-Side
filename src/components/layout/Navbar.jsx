import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ChevronDown, Droplet, HeartHandshake, LayoutDashboard, LogOut, Menu, Moon, Search, Sun, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { DEFAULT_AVATAR, cn } from '../../lib/utils';
import { Button } from '../ui/Button';

export function Navbar() {
  const { user, logoutUser } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const onOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const handleLogout = async () => {
    await logoutUser();
    setDropdownOpen(false);
    setMobileOpen(false);
    toast.success('Signed out of RedPulse successfully.');
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    cn(
      'px-3.5 py-2 rounded-xl text-sm font-medium transition-colors',
      isActive
        ? 'bg-crimson-50 text-crimson-700 dark:bg-crimson-950/60 dark:text-crimson-300 font-semibold'
        : 'text-slate-600 dark:text-slate-300 hover:text-crimson-600 dark:hover:text-crimson-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/70'
    );

  const navItems = [
    { to: '/', label: 'Home' },
    { to: '/donation-requests', label: 'Donation Requests' },
    { to: '/search', label: 'Search Donors' },
    ...(user ? [{ to: '/funding', label: 'Funding' }] : []),
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-crimson-500 to-crimson-700 text-white shadow-sm shadow-crimson-600/30">
              <Droplet className="h-5 w-5 fill-current" />
            </span>
            <span className="brand-wordmark">
              Red<span className="text-crimson-600 dark:text-crimson-400">Pulse</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.to === '/'} className={navLinkClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </button>

            {!user ? (
              <div className="hidden sm:flex items-center gap-2">
                <Link to="/login">
                  <Button variant="outline" size="sm">
                    Login
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm">Join as a Donor</Button>
                </Link>
              </div>
            ) : (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setDropdownOpen((o) => !o)}
                  className="flex items-center gap-2 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1 pr-2.5 hover:border-crimson-500 transition"
                  aria-expanded={dropdownOpen}
                  aria-label="Open user menu"
                >
                  <img
                    src={user.avatar || DEFAULT_AVATAR}
                    alt={user.name || 'Donor avatar'}
                    onError={(e) => {
                      e.currentTarget.src = DEFAULT_AVATAR;
                    }}
                    className="h-8 w-8 rounded-full object-cover"
                  />
                  <span className="hidden sm:block max-w-[120px] truncate text-sm font-medium text-slate-700 dark:text-slate-200">
                    {user.name}
                  </span>
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2 shadow-xl">
                    <div className="border-b border-slate-100 dark:border-slate-800 px-3 py-2.5">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{user.name}</p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {user.email} • <span className="capitalize font-semibold">{user.role}</span>
                      </p>
                    </div>
                    <div className="py-1 space-y-0.5">
                      <Link
                        to="/dashboard"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                      >
                        <LayoutDashboard className="h-4 w-4 text-crimson-600 dark:text-crimson-400" />
                        Dashboard
                      </Link>
                      <Link
                        to="/funding"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition md:hidden"
                      >
                        <HeartHandshake className="h-4 w-4 text-crimson-600 dark:text-crimson-400" />
                        Funding
                      </Link>
                    </div>
                    <div className="border-t border-slate-100 dark:border-slate-800 pt-1">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                      >
                        <LogOut className="h-4 w-4" />
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Toggle mobile menu"
              className="md:hidden flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-slate-200 dark:border-slate-800 py-4 space-y-2">
            <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass}
                >
                  {item.label}
                </NavLink>
              ))}
              <Link
                to="/search"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 px-3.5 py-2 text-sm text-slate-600 dark:text-slate-300"
              >
                <Search className="h-4 w-4" />
                Find Blood Donors
              </Link>
            </nav>

            {!user && (
              <div className="flex gap-2 pt-2 border-t border-slate-200 dark:border-slate-800 sm:hidden">
                <Link to="/login" onClick={() => setMobileOpen(false)} className="flex-1">
                  <Button variant="outline" className="w-full">
                    Login
                  </Button>
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="flex-1">
                  <Button className="w-full">Join Donor</Button>
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
