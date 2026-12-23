import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, Droplets, Eye, MapPin } from 'lucide-react';
import { apiClient, getErrorMessage } from '../lib/api';
import { formatDisplayDate } from '../lib/utils';
import { useDynamicTitle } from '../components/common/DynamicTitle';
import { Pagination } from '../components/common/Pagination';
import { Spinner } from '../components/common/Spinner';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';

export function BloodDonationRequestsPage() {
  useDynamicTitle('Blood Donation Requests');
  const [requests, setRequests] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const fetchPending = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await apiClient.get('/donation-requests/pending', {
          params: { page, limit: 9 },
        });
        if (!active) return;
        setRequests(data.requests || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
      } catch (err) {
        if (!active) return;
        setError(getErrorMessage(err, 'Failed to load pending blood donation requests.'));
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchPending();
    return () => {
      active = false;
    };
  }, [page]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-crimson-600 dark:text-crimson-400">
            <Droplets className="h-3.5 w-3.5" />
            Pending Urgent Needs
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mt-1">
            Blood Donation Requests
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Browse verified pending blood donation appeals across Bangladesh and step forward to help.
          </p>
        </div>
        <div className="text-sm font-medium text-slate-600 dark:text-slate-400">
          {total} {total === 1 ? 'pending request' : 'pending requests'}
        </div>
      </div>

      {loading ? (
        <Spinner label="Loading pending donation requests..." />
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 dark:border-rose-800/60 bg-rose-50 dark:bg-rose-950/30 p-6 text-center text-sm text-rose-700 dark:text-rose-300">
          {error}
        </div>
      ) : requests.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <Droplets className="h-12 w-12 mx-auto text-slate-300 dark:text-slate-700 mb-3" />
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              All Requests Covered
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              There are no pending blood donation requests right now. Check back soon or spread the word.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {requests.map((item) => (
              <Card key={item._id} className="flex flex-col hover:shadow-xl hover:-translate-y-0.5 hover:border-crimson-300 dark:hover:border-crimson-900 transition-all duration-200">
                <CardContent className="flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          Recipient
                        </p>
                        <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                          {item.recipientName}
                        </h3>
                      </div>
                      <Badge tone="crimson" className="text-sm px-3 py-1">
                        {item.bloodGroup}
                      </Badge>
                    </div>

                    <div className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-crimson-500 shrink-0" />
                        <span>
                          {item.recipientDistrict}, {item.recipientUpazila}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-slate-400 shrink-0" />
                        <span>{formatDisplayDate(item.donationDate)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-slate-400 shrink-0" />
                        <span>{item.donationTime}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <Badge tone="info">Pending</Badge>
                    <Link to={`/donation-requests/${item._id}`}>
                      <Button size="sm" variant="primary">
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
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
    </div>
  );
}
