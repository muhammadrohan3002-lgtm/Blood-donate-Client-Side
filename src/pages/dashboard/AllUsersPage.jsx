import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { MoreVertical, ShieldCheck, UserCheck, UserX, Users } from 'lucide-react';
import { apiClient, getErrorMessage } from '../../lib/api';
import { DEFAULT_AVATAR, getStatusBadgeTone } from '../../lib/utils';
import { useAuth } from '../../context/AuthContext';
import { useDynamicTitle } from '../../components/common/DynamicTitle';
import { Pagination } from '../../components/common/Pagination';
import { Spinner } from '../../components/common/Spinner';
import { Badge } from '../../components/ui/Badge';
import { Select } from '../../components/ui/Input';

const STATUS_FILTER_OPTIONS = [
  { value: '', label: 'All Users' },
  { value: 'active', label: 'Active Users' },
  { value: 'blocked', label: 'Blocked Users' },
];

export function AllUsersPage() {
  useDynamicTitle('All Users');
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [openMenuId, setOpenMenuId] = useState('');

  const fetchUsers = async (
    targetPage = page,
    targetStatus = status,
    targetLimit = limit
  ) => {
    setLoading(true);
    try {
      const { data } = await apiClient.get('/users', {
        params: {
          page: targetPage,
          limit: targetLimit,
          ...(targetStatus ? { status: targetStatus } : {}),
        },
      });
      setUsers(data.users || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load user directory.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers(page, status, limit);
  }, [page, status, limit]);

  useEffect(() => {
    const closeMenus = () => setOpenMenuId('');
    window.addEventListener('click', closeMenus);
    return () => window.removeEventListener('click', closeMenus);
  }, []);

  const handleStatusUpdate = async (userId, nextStatus) => {
    setBusyId(userId);
    setOpenMenuId('');
    try {
      const { data } = await apiClient.patch(`/users/${userId}/status`, { status: nextStatus });
      if (status && data.user.status !== status) {
        await fetchUsers(page, status, limit);
      } else {
        setUsers((prev) => prev.map((u) => (u._id === userId ? data.user : u)));
      }
      toast.success(data.message || `User ${nextStatus}.`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update user status.'));
    } finally {
      setBusyId('');
    }
  };

  const handleRoleUpdate = async (userId, nextRole) => {
    setBusyId(userId);
    setOpenMenuId('');
    try {
      const { data } = await apiClient.patch(`/users/${userId}/role`, { role: nextRole });
      setUsers((prev) => prev.map((u) => (u._id === userId ? data.user : u)));
      toast.success(data.message || `Role changed to ${nextRole}.`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update user role.'));
    } finally {
      setBusyId('');
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-3 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-crimson-600 dark:text-crimson-400">
            <Users className="h-3.5 w-3.5" />
            Admin Directory ({total})
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white mt-1">
            All <span className="text-crimson-600 dark:text-crimson-400">Users</span>
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Manage registered donors, promote volunteers or admins, and moderate account status.
          </p>
        </div>

        <div className="w-48">
          <Select
            aria-label="Filter users by status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="shadow-sm"
          >
            {STATUS_FILTER_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {loading ? (
        <Spinner label="Loading user directory..." />
      ) : users.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 py-14 text-center text-sm text-slate-500 dark:text-slate-400 shadow-sm">
          No users match this filter.
        </div>
      ) : (
        <>
          <div
            className={`overflow-x-auto rounded-3xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.12)] dark:shadow-[0_24px_60px_-15px_rgba(0,0,0,0.65)] ${
              users.length <= 2 ? 'min-h-[260px]' : 'pb-4'
            }`}
          >
            <table className="w-full divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              <thead className="bg-slate-50/70 dark:bg-slate-950/60 text-left text-[11px] font-bold uppercase tracking-widest text-slate-400">
                <tr>
                  <th className="px-4 py-3.5">User</th>
                  <th className="px-3 py-3.5">Email</th>
                  <th className="px-3 py-3.5">Blood &amp; Area</th>
                  <th className="px-3 py-3.5">Role</th>
                  <th className="px-3 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {users.map((item, idx) => {
                  const isSelf = item._id === currentUser?._id;
                  const isBusy = busyId === item._id;
                  const dropUp = users.length > 2 && idx >= users.length - 2;

                  return (
                    <tr
                      key={item._id}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={item.avatar || DEFAULT_AVATAR}
                            alt={item.name}
                            onError={(e) => {
                              e.currentTarget.src = DEFAULT_AVATAR;
                            }}
                            className="h-10 w-10 rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-700 shrink-0"
                          />
                          <div>
                            <p className="font-semibold text-slate-900 dark:text-white">
                              {item.name}
                              {isSelf && (
                                <span className="ml-1.5 text-[11px] font-medium text-slate-400">
                                  (You)
                                </span>
                              )}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3.5 text-xs text-slate-600 dark:text-slate-300 max-w-[200px] truncate" title={item.email}>
                        {item.email}
                      </td>
                      <td className="px-3 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                        <span className="font-bold text-crimson-600 dark:text-crimson-400 mr-1.5">
                          {item.bloodGroup || '—'}
                        </span>
                        <span>
                          {item.district}
                          {item.upazila ? `, ${item.upazila}` : ''}
                        </span>
                      </td>
                      <td className="px-3 py-3.5">
                        <Badge tone={item.role === 'admin' ? 'crimson' : item.role === 'volunteer' ? 'info' : 'neutral'}>
                          {item.role}
                        </Badge>
                      </td>
                      <td className="px-3 py-3.5">
                        <Badge tone={getStatusBadgeTone(item.status)}>{item.status}</Badge>
                      </td>
                      <td className="px-4 py-3.5 text-right relative">
                        <button
                          type="button"
                          disabled={isBusy}
                          aria-label={`Manage user ${item.name}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuId((prev) => (prev === item._id ? '' : item._id));
                          }}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-100 transition"
                        >
                          <MoreVertical className="h-4 w-4" />
                        </button>

                        {openMenuId === item._id && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className={`absolute right-5 z-30 w-48 rounded-2xl border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl py-1.5 text-left ${
                              dropUp ? 'bottom-full mb-1' : 'top-full mt-1'
                            }`}
                          >
                            {item.status === 'active' ? (
                              <button
                                type="button"
                                disabled={isSelf}
                                onClick={() => handleStatusUpdate(item._id, 'blocked')}
                                className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 disabled:opacity-40 disabled:cursor-not-allowed"
                              >
                                <UserX className="h-3.5 w-3.5" />
                                Block User
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleStatusUpdate(item._id, 'active')}
                                className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
                              >
                                <UserCheck className="h-3.5 w-3.5" />
                                Unblock User
                              </button>
                            )}

                            {item.role !== 'volunteer' && (
                              <button
                                type="button"
                                disabled={isSelf}
                                onClick={() => handleRoleUpdate(item._id, 'volunteer')}
                                className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
                              >
                                <ShieldCheck className="h-3.5 w-3.5 text-sky-500" />
                                Make Volunteer
                              </button>
                            )}

                            {item.role !== 'admin' && (
                              <button
                                type="button"
                                onClick={() => handleRoleUpdate(item._id, 'admin')}
                                className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                              >
                                <ShieldCheck className="h-3.5 w-3.5 text-crimson-500" />
                                Make Admin
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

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
            limitOptions={[3, 5, 10, 20]}
            showAlways
          />
        </>
      )}
    </div>
  );
}
