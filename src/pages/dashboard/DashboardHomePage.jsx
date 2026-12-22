import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AlertCircle, ArrowRight, Droplets, FilePlus2, HandCoins, Users } from 'lucide-react';
import { apiClient, getErrorMessage } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useDynamicTitle } from '../../components/common/DynamicTitle';
import { Spinner } from '../../components/common/Spinner';
import { RequestsAnalyticsChart } from '../../components/dashboard/RequestsAnalyticsChart';
import { DonationRequestsTable } from '../../components/requests/DonationRequestsTable';
import { Button } from '../../components/ui/Button';
import { Card, CardContent } from '../../components/ui/Card';

export function DashboardHomePage() {
  const { user } = useAuth();
  const isStaff = user?.role === 'admin' || user?.role === 'volunteer';
  useDynamicTitle(isStaff ? 'Admin Dashboard' : 'Donor Dashboard');

  const [recentRequests, setRecentRequests] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');

  useEffect(() => {
    let active = true;
    const loadHomeData = async () => {
      setLoading(true);
      try {
        if (isStaff) {
          const { data } = await apiClient.get('/stats/overview');
          if (active) setStats(data);
        } else {
          const { data } = await apiClient.get('/donation-requests/my', {
            params: { page: 1, limit: 3 },
          });
          if (active) setRecentRequests(data.requests || []);
        }
      } catch (err) {
        if (active) toast.error(getErrorMessage(err, 'Failed to load dashboard overview.'));
      } finally {
        if (active) setLoading(false);
      }
    };
    loadHomeData();
    return () => {
      active = false;
    };
  }, [isStaff]);

  const handleStatusChange = async (id, status) => {
    setBusyId(id);
    try {
      const { data } = await apiClient.patch(`/donation-requests/${id}/status`, { status });
      setRecentRequests((prev) => prev.map((r) => (r._id === id ? data.request : r)));
      toast.success(`Donation marked as ${status}.`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update status.'));
    } finally {
      setBusyId('');
    }
  };

  const handleDelete = async (id) => {
    setBusyId(id);
    try {
      await apiClient.delete(`/donation-requests/${id}`);
      const { data } = await apiClient.get('/donation-requests/my', {
        params: { page: 1, limit: 3 },
      });
      setRecentRequests(data.requests || []);
      toast.success('Donation request deleted.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete request.'));
    } finally {
      setBusyId('');
    }
  };

  if (loading) return <Spinner label="Loading dashboard..." />;

  return (
    <div className="space-y-8">
      <div className="rounded-3xl bg-gradient-to-r from-crimson-600 to-rose-700 text-white p-6 sm:p-8 shadow-lg">
        <span className="text-xs font-bold uppercase tracking-widest text-rose-100">
          Welcome back to RedPulse
        </span>
        <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">
          Hello, {user?.name}!
        </h1>
        <p className="mt-2 text-sm text-rose-100 max-w-2xl">
          {isStaff
            ? `Signed in as ${user?.role}. Monitor community blood demand, donor activity, and platform funding in real time.`
            : 'Thank you for being an active life-saver in our donor community. Manage your urgent blood appeals below.'}
        </p>
      </div>

      {(!user?.bloodGroup || !user?.district || !user?.upazila) && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-amber-200 dark:border-amber-800/60 bg-amber-50 dark:bg-amber-950/30 p-4 text-sm text-amber-900 dark:text-amber-200">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Complete your donor profile</p>
              <p className="mt-0.5 text-xs text-amber-800 dark:text-amber-300">
                Add your blood group, district, and upazila so patients near you can find you in Search Donors.
              </p>
            </div>
          </div>
          <Link to="/dashboard/profile" className="shrink-0">
            <Button size="sm" variant="primary">
              Complete Profile
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      )}

      {isStaff ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <StatCard
              icon={Users}
              label="Total Registered Donors"
              value={stats?.totalDonors ?? 0}
              accent="bg-rose-50 dark:bg-rose-950/50 text-crimson-600 dark:text-crimson-400"
            />
            <StatCard
              icon={HandCoins}
              label="Total Funding Collected"
              value={`$${(stats?.totalFunding ?? 0).toLocaleString()}`}
              accent="bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400"
            />
            <StatCard
              icon={Droplets}
              label="Total Blood Requests"
              value={stats?.totalRequests ?? 0}
              accent="bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400"
            />
          </div>

          <RequestsAnalyticsChart charts={stats?.charts} />
        </>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Recent Donation Requests
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Showing up to 3 of your latest blood donation requests.
              </p>
            </div>
            <Link to="/dashboard/create-donation-request">
              <Button size="sm">
                <FilePlus2 className="h-4 w-4" />
                Create Request
              </Button>
            </Link>
          </div>

          {recentRequests.length > 0 && (
            <>
              <DonationRequestsTable
                requests={recentRequests}
                onStatusChange={handleStatusChange}
                onDelete={handleDelete}
                canEditDelete
                canView
                busyId={busyId}
              />

              <div className="flex justify-end pt-2">
                <Link to="/dashboard/my-donation-requests">
                  <Button variant="outline">
                    View my all request
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </>
          )}

          {recentRequests.length === 0 && (
            <Card>
              <CardContent className="py-12 text-center space-y-3">
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  You have not submitted any blood donation requests yet.
                </p>
                <Link to="/dashboard/create-donation-request" className="inline-block">
                  <Button size="sm">Create Your First Request</Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, accent }) {
  return (
    <Card>
      <CardContent className="p-6 flex items-center gap-4">
        <div className={`h-14 w-14 rounded-2xl grid place-items-center shrink-0 ${accent}`}>
          <Icon className="h-7 w-7" />
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {label}
          </p>
          <p className="font-display text-3xl font-bold text-slate-900 dark:text-white mt-1">
            {value}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
