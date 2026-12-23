import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { HandCoins, HeartHandshake } from 'lucide-react';
import { apiClient, getErrorMessage } from '../lib/api';
import { DEFAULT_AVATAR, formatDisplayDate } from '../lib/utils';
import { useDynamicTitle } from '../components/common/DynamicTitle';
import { Pagination } from '../components/common/Pagination';
import { Spinner } from '../components/common/Spinner';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

const PRESET_AMOUNTS = [10, 25, 50, 100];

export function FundingPage() {
  useDynamicTitle('Funding History');
  const [searchParams, setSearchParams] = useSearchParams();
  const verifyGuardRef = useRef(false);

  const [funds, setFunds] = useState([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [verifyingCheckout, setVerifyingCheckout] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const [redirecting, setRedirecting] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');

  const loadFunds = async (targetPage = page) => {
    setLoading(true);
    try {
      const { data } = await apiClient.get('/funds', {
        params: { page: targetPage, limit: 10 },
      });
      setFunds(data.funds || []);
      setTotal(data.total || 0);
      setTotalAmount(data.totalAmount || 0);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load funding history.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFunds(page);
  }, [page]);

  useEffect(() => {
    const sessionId = searchParams.get('session_id');
    const canceled = searchParams.get('canceled');

    if (canceled) {
      toast.error('Checkout was canceled.');
      setSearchParams({}, { replace: true });
      return;
    }

    if (!sessionId || verifyGuardRef.current) return;
    verifyGuardRef.current = true;
    setVerifyingCheckout(true);

    apiClient
      .post('/funds/verify-checkout', { sessionId })
      .then(({ data }) => {
        toast.success(data?.message || 'Thank you for your contribution!');
        setSearchParams({}, { replace: true });
        loadFunds(1);
        setPage(1);
      })
      .catch((err) => {
        toast.error(getErrorMessage(err, 'Unable to verify Stripe payment session.'));
        setSearchParams({}, { replace: true });
      })
      .finally(() => {
        setVerifyingCheckout(false);
      });
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    if (!modalOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !redirecting) setModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen, redirecting]);

  const handleConfirmAndPay = async (e) => {
    e.preventDefault();
    setCheckoutError('');
    const numericAmount = Number(amount);
    if (!String(amount).trim() || Number.isNaN(numericAmount) || numericAmount < 1) {
      setCheckoutError('Please enter an amount of at least $1.');
      return;
    }

    setRedirecting(true);
    try {
      const { data } = await apiClient.post('/funds/create-checkout-session', {
        amount: numericAmount,
        returnBasePath: import.meta.env.BASE_URL || '/',
      });
      if (!data?.url) {
        throw new Error('Stripe did not return a checkout URL.');
      }
      window.location.href = data.url;
    } catch (err) {
      const msg = getErrorMessage(err, 'Unable to start Stripe Checkout.');
      setCheckoutError(msg);
      toast.error(msg);
      setRedirecting(false);
    }
  };

  if (verifyingCheckout) {
    return <Spinner fullScreen label="Confirming your Stripe contribution..." />;
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-7">
      {/* Minimalist Centered Heading */}
      <div className="text-center space-y-1.5">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-crimson-600 dark:text-crimson-400">
          <HeartHandshake className="h-3.5 w-3.5" />
          Community Blood Bank Fund
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Funding <span className="text-crimson-600 dark:text-crimson-400">History</span>
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
          Contributions support blood screening kits, cold-chain bags, and urgent blood drives.
        </p>
      </div>

      {/* Summary Bar + Give Fund CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-3.5 shadow-md shadow-slate-200/70 dark:shadow-slate-950/60 flex items-center gap-3.5 w-fit">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
            <HandCoins className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Total Collected
            </p>
            <p className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
              ${totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </p>
          </div>
        </div>

        <Button
          size="lg"
          onClick={() => {
            setAmount('');
            setCheckoutError('');
            setModalOpen(true);
          }}
          className="shadow-lg shadow-crimson-600/25 w-fit"
        >
          <HandCoins className="h-4 w-4" />
          Give Fund
        </Button>
      </div>

      {/* Floating White History Table */}
      {loading ? (
        <Spinner label="Loading funding records..." />
      ) : funds.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 py-14 text-center text-sm text-slate-500 dark:text-slate-400 shadow-sm">
          No funding contributions recorded yet. Be the first supporter!
        </div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-3xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.12)] dark:shadow-[0_24px_60px_-15px_rgba(0,0,0,0.65)]">
            <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              <thead className="bg-slate-50/70 dark:bg-slate-950/60 text-left text-[11px] font-bold uppercase tracking-widest text-slate-400">
                <tr>
                  <th className="px-5 py-4 w-12">#</th>
                  <th className="px-4 py-4">Contributor</th>
                  <th className="px-4 py-4">Email</th>
                  <th className="px-4 py-4">Amount</th>
                  <th className="px-4 py-4">Status</th>
                  <th className="px-5 py-4">Funding Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {funds.map((fund, idx) => (
                  <tr
                    key={fund._id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="px-5 py-4 font-display text-sm font-bold text-slate-300 dark:text-slate-600">
                      {String((page - 1) * 10 + idx + 1).padStart(2, '0')}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={fund.userAvatar || DEFAULT_AVATAR}
                          alt={fund.userName}
                          onError={(e) => {
                            e.currentTarget.src = DEFAULT_AVATAR;
                          }}
                          className="h-9 w-9 rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-700"
                        />
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {fund.userName}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-slate-600 dark:text-slate-300">
                      {fund.userEmail}
                    </td>
                    <td className="px-4 py-4 font-display font-bold text-emerald-600 dark:text-emerald-400">
                      ${Number(fund.amount || 0).toFixed(2)}
                    </td>
                    <td className="px-4 py-4">
                      <Badge tone="success" className="uppercase text-[10px]">
                        Completed
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                      {formatDisplayDate(fund.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
            totalItems={total}
            showAlways
          />
        </>
      )}

      {/* Minimalist "Make a Contribution" Modal matching Reference */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
          onClick={() => !redirecting && setModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="contribution-modal-title"
            className="w-full max-w-sm rounded-3xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 sm:p-8 shadow-2xl text-center space-y-5"
          >
            <div>
              <h2
                id="contribution-modal-title"
                className="font-display text-xl font-extrabold text-slate-900 dark:text-white"
              >
                Make a Contribution
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Enter the amount you wish to donate to support our lifesaving operations.
              </p>
            </div>

            {checkoutError && (
              <div className="rounded-xl border border-rose-200 dark:border-rose-800/60 bg-rose-50 dark:bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300 text-left">
                {checkoutError}
              </div>
            )}

            <form onSubmit={handleConfirmAndPay} className="space-y-4">
              <div className="grid grid-cols-4 gap-2">
                {PRESET_AMOUNTS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    disabled={redirecting}
                    onClick={() => setAmount(String(preset))}
                    className={`rounded-xl py-1.5 text-xs font-bold border transition ${
                      Number(amount) === preset
                        ? 'border-crimson-600 bg-crimson-50 dark:bg-crimson-950/50 text-crimson-600 dark:text-crimson-400'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    ${preset}
                  </button>
                ))}
              </div>

              <div className="relative">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-display font-bold text-slate-400">
                  $
                </span>
                <input
                  type="number"
                  min="1"
                  step="any"
                  required
                  value={amount}
                  disabled={redirecting}
                  onChange={(e) => {
                    setAmount(e.target.value);
                    if (checkoutError) setCheckoutError('');
                  }}
                  aria-label="Contribution amount in USD"
                  className="w-full rounded-2xl border-2 border-crimson-500/80 dark:border-crimson-600/80 bg-white dark:bg-slate-950 pl-9 pr-4 py-3 font-display text-lg font-extrabold text-slate-900 dark:text-white focus:outline-none focus:ring-4 focus:ring-crimson-500/15 transition"
                />
              </div>

              <Button
                type="submit"
                disabled={redirecting}
                size="lg"
                className="w-full rounded-2xl py-3 text-sm font-bold shadow-lg shadow-crimson-600/25"
              >
                {redirecting ? 'Redirecting to Stripe Checkout...' : 'Confirm & Pay'}
              </Button>
            </form>

            <button
              type="button"
              disabled={redirecting}
              onClick={() => setModalOpen(false)}
              className="text-xs font-semibold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
            >
              Maybe later
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
