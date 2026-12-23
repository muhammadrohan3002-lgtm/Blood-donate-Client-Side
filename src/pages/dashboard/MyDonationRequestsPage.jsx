import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FilePlus2 } from 'lucide-react';
import { apiClient, getErrorMessage } from '../../lib/api';
import { useDynamicTitle } from '../../components/common/DynamicTitle';
import { Pagination } from '../../components/common/Pagination';
import { Spinner } from '../../components/common/Spinner';
import { DonationRequestsTable } from '../../components/requests/DonationRequestsTable';
import { Button } from '../../components/ui/Button';
import { Select } from '../../components/ui/Input';

const STATUS_FILTERS = [
  { value: '', label: 'All Statuses' },
  { value: 'pending', label: 'Pending' },
  { value: 'inprogress', label: 'In Progress' },
  { value: 'done', label: 'Done' },
  { value: 'canceled', label: 'Canceled' },
];

export function MyDonationRequestsPage() {
  useDynamicTitle('My Donation Requests');
  const [requests, setRequests] = useState([]);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');

  const fetchMyRequests = async (
    targetPage = page,
    targetStatus = status,
    targetLimit = limit
  ) => {
    setLoading(true);
    try {
      const { data } = await apiClient.get('/donation-requests/my', {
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
      toast.error(getErrorMessage(err, 'Failed to load your donation requests.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyRequests(page, status, limit);
  }, [page, status, limit]);

  const handleStatusFilter = (e) => {
    setStatus(e.target.value);
    setPage(1);
  };

  const handleLimitChange = (nextLimit) => {
    setLimit(nextLimit);
    setPage(1);
  };

  const handleStatusChange = async (id, nextStatus) => {
    setBusyId(id);
    try {
      const { data } = await apiClient.patch(`/donation-requests/${id}/status`, {
        status: nextStatus,
      });
      setRequests((prev) => prev.map((r) => (r._id === id ? data.request : r)));
      toast.success(`Status updated to ${nextStatus}.`);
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
      toast.success('Donation request deleted.');
      await fetchMyRequests(page, status, limit);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete request.'));
    } finally {
      setBusyId('');
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-3 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            My <span className="text-crimson-600 dark:text-crimson-400">Requests</span>
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Track, filter, edit, or manage all blood donation requests you have submitted.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="w-44">
            <Select
              aria-label="Filter by donation status"
              value={status}
              onChange={handleStatusFilter}
              className="shadow-sm"
            >
              {STATUS_FILTERS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </Select>
          </div>
          <Link to="/dashboard/create-donation-request">
            <Button size="md" className="shadow-md shadow-crimson-600/20">
              <FilePlus2 className="h-4 w-4" />
              New Request
            </Button>
          </Link>
        </div>
      </div>

      {loading ? (
        <Spinner label="Loading your requests..." />
      ) : (
        <>
          <DonationRequestsTable
            requests={requests}
            onStatusChange={handleStatusChange}
            onDelete={handleDelete}
            canEditDelete
            canView
            busyId={busyId}
            startIndex={(page - 1) * limit}
          />
          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
            totalItems={total}
            limit={limit}
            onLimitChange={handleLimitChange}
            limitOptions={[3, 5, 10, 20]}
            showAlways
          />
        </>
      )}
    </div>
  );
}
