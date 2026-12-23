import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Droplets } from 'lucide-react';
import { apiClient, getErrorMessage } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useDynamicTitle } from '../../components/common/DynamicTitle';
import { Pagination } from '../../components/common/Pagination';
import { Spinner } from '../../components/common/Spinner';
import { DonationRequestsTable } from '../../components/requests/DonationRequestsTable';
import { Select } from '../../components/ui/Input';

const STATUS_FILTERS = [
  { value: '', label: 'All Statuses' },
  { value: 'pending', label: 'Pending' },
  { value: 'inprogress', label: 'In Progress' },
  { value: 'done', label: 'Done' },
  { value: 'canceled', label: 'Canceled' },
];

export function AllDonationRequestsPage() {
  useDynamicTitle('All Blood Donation Requests');
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [requests, setRequests] = useState([]);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');

  const fetchAllRequests = async (
    targetPage = page,
    targetStatus = status,
    targetLimit = limit
  ) => {
    setLoading(true);
    try {
      const { data } = await apiClient.get('/donation-requests', {
        params: {
          page: targetPage,
          limit: targetLimit,
          ...(targetStatus ? { status: targetStatus } : {}),
        },
      });
      const fetched = data.requests || [];
      if (fetched.length === 0 && targetPage > 1) {
        setPage(targetPage - 1);
        return;
      }
      setRequests(fetched);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load all blood donation requests.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllRequests(page, status, limit);
  }, [page, status, limit]);

  const handleStatusChange = async (id, nextStatus) => {
    setBusyId(id);
    try {
      const { data } = await apiClient.patch(`/donation-requests/${id}/status`, {
        status: nextStatus,
      });
      setRequests((prev) => prev.map((r) => (r._id === id ? data.request : r)));
      toast.success(`Request status updated to ${nextStatus}.`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update status.'));
    } finally {
      setBusyId('');
    }
  };

  const handleDelete = async (id) => {
    if (!isAdmin) return;
    setBusyId(id);
    try {
      await apiClient.delete(`/donation-requests/${id}`);
      toast.success('Donation request deleted.');
      await fetchAllRequests(page, status, limit);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete donation request.'));
    } finally {
      setBusyId('');
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-3 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-crimson-600 dark:text-crimson-400">
            <Droplets className="h-3.5 w-3.5" />
            Platform Operations ({total})
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white mt-1">
            All Blood <span className="text-crimson-600 dark:text-crimson-400">Requests</span>
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {isAdmin
              ? 'Manage all user blood donation requests, statuses, edits, and deletions.'
              : 'Monitor platform requests and update donation fulfillment statuses.'}
          </p>
        </div>

        <div className="w-48">
          <Select
            aria-label="Filter all requests by status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="shadow-sm"
          >
            {STATUS_FILTERS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {loading ? (
        <Spinner label="Loading platform donation requests..." />
      ) : (
        <>
          <DonationRequestsTable
            requests={requests}
            onStatusChange={handleStatusChange}
            onDelete={isAdmin ? handleDelete : undefined}
            canEditDelete={isAdmin}
            canView
            allowStatusDropdown
            busyId={busyId}
            scrollMaxHeight="max-h-[340px] sm:max-h-[390px]"
            startIndex={(page - 1) * limit}
          />
          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
            totalItems={total}
            limit={limit}
            onLimitChange={(nextLimit) => {
              setLimit(nextLimit);
              setPage(1);
            }}
            limitOptions={[5, 10, 20, 50]}
            showAlways
          />
        </>
      )}
    </div>
  );
}
