import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '../ui/Button';

export function Pagination({
  page,
  totalPages,
  onPageChange,
  totalItems,
  limit,
  onLimitChange,
  limitOptions = [5, 10, 20],
  showAlways = false,
}) {
  if (!showAlways && (!totalPages || totalPages <= 1)) return null;
  if (showAlways && totalItems === 0) return null;

  const safeTotalPages = Math.max(1, totalPages || 1);
  const pages = Array.from({ length: safeTotalPages }, (_, i) => i + 1);

  return (
    <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 shadow-sm">
      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
        <span>
          Page <strong className="text-slate-800 dark:text-slate-200">{page}</strong> of{' '}
          <strong className="text-slate-800 dark:text-slate-200">{safeTotalPages}</strong>
          {typeof totalItems === 'number' && (
            <>
              {' '}
              • <strong className="text-slate-800 dark:text-slate-200">{totalItems}</strong> total
            </>
          )}
        </span>

        {onLimitChange && (
          <label className="inline-flex items-center gap-1.5">
            <span>Rows:</span>
            <select
              aria-label="Rows per page"
              value={limit}
              onChange={(e) => onLimitChange(Number(e.target.value))}
              className="h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2 text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-crimson-500/50"
            >
              {limitOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <Button
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
          Prev
        </Button>

        {pages.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            className={`h-9 min-w-[36px] rounded-xl px-3 text-xs font-semibold transition ${
              p === page
                ? 'bg-crimson-600 text-white shadow-sm'
                : 'border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            {p}
          </button>
        ))}

        <Button
          variant="outline"
          size="sm"
          disabled={page >= safeTotalPages}
          onClick={() => onPageChange(page + 1)}
          aria-label="Next page"
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
