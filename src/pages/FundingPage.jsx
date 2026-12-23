import { useEffect, useState } from 'react';
import { CardElement, Elements, useElements, useStripe } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import toast from 'react-hot-toast';
import { CreditCard, HandCoins, HeartHandshake, Lock } from 'lucide-react';
import { apiClient, getErrorMessage } from '../lib/api';
import { DEFAULT_AVATAR, formatDisplayDate } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import { useDynamicTitle } from '../components/common/DynamicTitle';
import { Pagination } from '../components/common/Pagination';
import { Spinner } from '../components/common/Spinner';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';
import { Input, Label } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';

const STRIPE_PK = (import.meta.env.VITE_STRIPE_PK || '').trim();
const stripePromise = STRIPE_PK ? loadStripe(STRIPE_PK) : null;

const PRESET_AMOUNTS = [10, 25, 50, 100];

function StripeCheckoutForm({ user, onSuccess, onCancel }) {
  const stripe = useStripe();
  const elements = useElements();
  const [amount, setAmount] = useState('25');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  const handlePay = async (e) => {
    e.preventDefault();
    setError('');
    const numericAmount = Number(amount);
    if (Number.isNaN(numericAmount) || numericAmount < 1) {
      setError('Please enter a valid funding amount of at least $1 USD.');
      return;
    }
    if (!stripe || !elements) {
      setError('Stripe is still initializing. Please try again in a moment.');
      return;
    }

    const card = elements.getElement(CardElement);
    if (!card) {
      setError('Card input is not ready.');
      return;
    }

    setProcessing(true);
    try {
      const { data: intentData } = await apiClient.post('/funds/create-payment-intent', {
        amount: numericAmount,
      });

      const { paymentIntent, error: stripeErr } = await stripe.confirmCardPayment(
        intentData.clientSecret,
        {
          payment_method: {
            card,
            billing_details: {
              name: user?.name || 'RedPulse Supporter',
              email: user?.email,
            },
          },
        }
      );

      if (stripeErr) {
        setError(stripeErr.message || 'Card authorization failed.');
        return;
      }

      if (paymentIntent?.status === 'succeeded') {
        await apiClient.post('/funds', {
          amount: numericAmount,
          paymentIntentId: paymentIntent.id,
        });
        toast.success(`Thank you for contributing $${numericAmount}!`);
        onSuccess();
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to complete Stripe payment.'));
    } finally {
      setProcessing(false);
    }
  };

  return (
    <form onSubmit={handlePay} className="space-y-5">
      {error && (
        <div className="rounded-xl border border-rose-200 dark:border-rose-800/60 bg-rose-50 dark:bg-rose-950/30 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}

      <div>
        <Label>Quick Amount (USD)</Label>
        <div className="grid grid-cols-4 gap-2 mb-3">
          {PRESET_AMOUNTS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setAmount(String(preset))}
              className={`rounded-xl py-2 text-xs font-bold border transition ${
                Number(amount) === preset
                  ? 'border-crimson-600 bg-crimson-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              ${preset}
            </button>
          ))}
        </div>
        <Label htmlFor="fund-amount">Custom Amount ($ USD)</Label>
        <Input
          id="fund-amount"
          type="number"
          min="1"
          step="1"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
        />
      </div>

      <div>
        <Label>Card Information</Label>
        <div className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5">
          <CardElement
            options={{
              style: {
                base: {
                  fontSize: '14px',
                  color: '#334155',
                  '::placeholder': { color: '#94a3b8' },
                },
                invalid: { color: '#e11d48' },
              },
            }}
          />
        </div>
        <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
          <Lock className="h-3 w-3" />
          Secured by Stripe payment gateway (USD test mode).
        </p>
      </div>

      <div className="pt-2 flex justify-end gap-2">
        <Button type="button" variant="outline" disabled={processing} onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={processing || !stripe}>
          <CreditCard className="h-4 w-4" />
          {processing ? 'Processing...' : `Pay $${Number(amount || 0).toFixed(2)}`}
        </Button>
      </div>
    </form>
  );
}

export function FundingPage() {
  useDynamicTitle('Support & Funding');
  const { user } = useAuth();
  const [funds, setFunds] = useState([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const loadFunds = async (targetPage = page) => {
    setLoading(true);
    try {
      const { data } = await apiClient.get('/funds', {
        params: { page: targetPage, limit: 10 },
      });
      setFunds(data.funds || []);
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-crimson-950 text-white p-6 sm:p-10 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-rose-400">
            <HeartHandshake className="h-4 w-4" />
            Community Blood Logistics Fund
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">
            Power Emergency Blood Drives
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            Financial contributions subsidize blood screening kits, cold-chain transport bags, and mobile emergency outreach camps across Bangladesh.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row md:flex-col items-start sm:items-center md:items-end gap-4 shrink-0">
          <div className="rounded-2xl bg-white/10 border border-white/15 px-5 py-3 text-left md:text-right">
            <p className="text-xs uppercase tracking-wider text-slate-300">Total Collected</p>
            <p className="font-display text-3xl font-bold text-emerald-400 mt-0.5">
              ${totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </p>
          </div>
          <Button size="lg" onClick={() => setModalOpen(true)}>
            <HandCoins className="h-5 w-5" />
            Give Fund
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Recent Contributions
            </h2>
          </div>

          {loading ? (
            <Spinner label="Loading funding records..." />
          ) : funds.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
              No funding contributions recorded yet. Be the first supporter!
            </div>
          ) : (
            <>
              <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                  <thead className="bg-slate-50 dark:bg-slate-950/60 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <tr>
                      <th className="px-4 py-3.5">Contributor</th>
                      <th className="px-4 py-3.5">Email</th>
                      <th className="px-4 py-3.5">Amount</th>
                      <th className="px-4 py-3.5">Funding Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {funds.map((fund) => (
                      <tr key={fund._id}>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            <img
                              src={fund.userAvatar || DEFAULT_AVATAR}
                              alt={fund.userName}
                              className="h-9 w-9 rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-700"
                            />
                            <span className="font-semibold text-slate-900 dark:text-white">
                              {fund.userName}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">
                          {fund.userEmail}
                        </td>
                        <td className="px-4 py-3.5 font-bold text-emerald-600 dark:text-emerald-400">
                          ${Number(fund.amount || 0).toFixed(2)}
                        </td>
                        <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">
                          {formatDisplayDate(fund.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
            </>
          )}
        </CardContent>
      </Card>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Contribute to RedPulse Fund"
        subtitle="Every dollar goes toward emergency blood screening and logistics."
        maxWidth="max-w-md"
      >
        {stripePromise ? (
          <Elements stripe={stripePromise}>
            <StripeCheckoutForm
              user={user}
              onCancel={() => setModalOpen(false)}
              onSuccess={() => {
                setModalOpen(false);
                loadFunds(1);
                setPage(1);
              }}
            />
          </Elements>
        ) : (
          <div className="space-y-4">
            <div className="rounded-xl border border-amber-200 dark:border-amber-800/60 bg-amber-50 dark:bg-amber-950/30 p-4 text-sm text-amber-800 dark:text-amber-200">
              Stripe checkout is waiting for <code className="font-mono font-bold">VITE_STRIPE_PK</code> in{' '}
              <code className="font-mono">blood-donation-client/.env</code> (and{' '}
              <code className="font-mono font-bold">STRIPE_SECRET_KEY</code> on the server) before test cards can be submitted.
            </div>
            <div className="flex justify-end">
              <Button variant="outline" onClick={() => setModalOpen(false)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
