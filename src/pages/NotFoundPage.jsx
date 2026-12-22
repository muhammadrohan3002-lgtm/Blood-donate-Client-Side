import { Link } from 'react-router-dom';
import { Home, SearchX } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useDynamicTitle } from '../components/common/DynamicTitle';

export function NotFoundPage() {
  useDynamicTitle('404 Page Not Found');

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 px-4 py-16">
      <div className="max-w-md w-full text-center rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-9 shadow-xl">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-crimson-50 dark:bg-crimson-950/60 text-crimson-600 dark:text-crimson-400">
          <SearchX className="h-8 w-8" />
        </div>
        <p className="font-mono text-sm font-semibold uppercase tracking-widest text-crimson-600 dark:text-crimson-400">
          Error 404
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold text-slate-900 dark:text-white">Page Not Found</h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          The requested blood donation route or dashboard page does not exist.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link to="/">
            <Button>
              <Home className="h-4 w-4" />
              Back to Home
            </Button>
          </Link>
          <Link to="/donation-requests">
            <Button variant="outline">Donation Requests</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
