import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowRight, Droplets, HandCoins, Users } from 'lucide-react';
import { apiClient, getErrorMessage } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useDynamicTitle } from '../../components/common/DynamicTitle';
import { Spinner } from '../../components/common/Spinner';
import { RequestsAnalyticsChart } from '../../components/dashboard/RequestsAnalyticsChart';
import { DonationRequestsTable } from '../../components/requests/DonationRequestsTable';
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
    <div className="max-w-5xl mx-auto py-3 space-y-8">
      {/* Minimalist Clean Greeting */}
      <div className="space-y-1.5">
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Hello, <span className="text-crimson-600 dark:text-crimson-400">{user?.name}!</span>
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {isStaff
            ? `Monitor community blood demand, registered donors, and funding across RedPulse.`
            : 'Manage your activities and help save lives today.'}
        </p>
      </div>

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
        recentRequests.length > 0 && (
          <div className="space-y-7">
            <DonationRequestsTable
              requests={recentRequests}
              onStatusChange={handleStatusChange}
              onDelete={handleDelete}
              canEditDelete
              canView
              busyId={busyId}
            />

            <div className="flex justify-center">
              <Link
                to="/dashboard/my-donation-requests"
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-crimson-600 dark:hover:bg-crimson-700 px-7 py-3.5 text-xs font-bold uppercase tracking-widest text-white shadow-lg shadow-slate-900/20 dark:shadow-crimson-950/40 hover:-translate-y-0.5 transition-all"
              >
                View my all request
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, accent }) {
  return (
    <Card className="rounded-3xl border-slate-100 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.1)] dark:shadow-[0_20px_50px_-15px_rgba(0,0,0,0.65)] hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200">
      <CardContent className="p-6 flex items-center gap-4">
        <div className={`h-14 w-14 rounded-2xl grid place-items-center shrink-0 shadow-sm ${accent}`}>
          <Icon className="h-7 w-7" />
        </div>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            {label}
          </p>
          <p className="font-display text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
            {value}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
