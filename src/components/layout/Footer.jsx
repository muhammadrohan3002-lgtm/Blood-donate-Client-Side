import { Link } from 'react-router-dom';
import { Droplet, Github, Linkedin, Mail, MapPin, Phone, Youtube } from 'lucide-react';

function XBrandIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" className={className}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-crimson-500 to-crimson-700 text-white shadow-sm">
                <Droplet className="h-5 w-5 fill-current" />
              </span>
              <span className="brand-wordmark">
                Red<span className="text-crimson-600 dark:text-crimson-400">Pulse</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Connecting voluntary blood donors across all 64 districts of Bangladesh with hospitals and urgent
              patient requests cleanly and quickly.
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Quick Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/donation-requests" className="hover:text-crimson-600 dark:hover:text-crimson-400 transition">
                  Pending Donation Requests
                </Link>
              </li>
              <li>
                <Link to="/search" className="hover:text-crimson-600 dark:hover:text-crimson-400 transition">
                  Search Blood Donors
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-crimson-600 dark:hover:text-crimson-400 transition">
                  Join as a Donor
                </Link>
              </li>
              <li>
                <Link to="/funding" className="hover:text-crimson-600 dark:hover:text-crimson-400 transition">
                  Support Blood Bank Funding
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Emergency Desk
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-crimson-600 dark:text-crimson-400 shrink-0 mt-0.5" />
                <span>RedPulse Blood Dispatch Hub, Dhanmondi 27, Dhaka 1209</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-crimson-600 dark:text-crimson-400 shrink-0" />
                <a href="mailto:care@redpulse.org" className="hover:text-crimson-600 dark:hover:text-crimson-400">
                  care@redpulse.org
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-crimson-600 dark:text-crimson-400 shrink-0" />
                <span>+880 1700-998877 (24/7 Urgent Desk)</span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Connect With Us
            </h3>
            <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">
              Follow district blood camp announcements and emergency drives.
            </p>
            <div className="mt-4 flex items-center gap-2.5">
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Follow RedPulse on X"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-crimson-500 hover:text-crimson-600 dark:hover:text-crimson-400 transition"
              >
                <XBrandIcon className="h-4 w-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="RedPulse on LinkedIn"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-crimson-500 hover:text-crimson-600 dark:hover:text-crimson-400 transition"
              >
                <Linkedin className="h-4 w-4" />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                aria-label="RedPulse on YouTube"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-crimson-500 hover:text-crimson-600 dark:hover:text-crimson-400 transition"
              >
                <Youtube className="h-4 w-4" />
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                aria-label="RedPulse on GitHub"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-crimson-500 hover:text-crimson-600 dark:hover:text-crimson-400 transition"
              >
                <Github className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-200 dark:border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p>© {new Date().getFullYear()} RedPulse – Blood Donation Platform. All rights reserved.</p>
          <p>Every Drop Bridges a Life Across All 64 Districts</p>
        </div>
      </div>
    </footer>
  );
}
