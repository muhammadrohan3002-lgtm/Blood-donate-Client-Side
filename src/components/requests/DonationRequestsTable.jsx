import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Eye, Pencil, Trash2, XCircle, AlertTriangle } from 'lucide-react';
import { formatDisplayDate, getStatusBadgeTone } from '../../lib/utils';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

const ALL_STATUSES = ['pending', 'inprogress', 'done', 'canceled'];

export function DonationRequestsTable({
  requests = [],
  onStatusChange,
  onDelete,
  canEditDelete = true,
  canView = true,
  allowStatusDropdown = false,
  busyId = '',
}) {
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const handleConfirmDelete = async () => {
    if (!deleteTarget || !onDelete) return;
    setDeleting(true);
    try {
      await onDelete(deleteTarget._id);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  if (!requests.length) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 py-12 px-4 text-center">
        <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
          No blood donation requests found for this view.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-md shadow-slate-200/70 dark:shadow-slate-950/60">
        <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 text-sm">
          <thead className="bg-slate-50 dark:bg-slate-950/60 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3.5">Recipient</th>
              <th className="px-4 py-3.5">Location</th>
              <th className="px-4 py-3.5">Date &amp; Time</th>
              <th className="px-4 py-3.5">Blood</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5">Donor Info</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {requests.map((item) => {
              const isBusy = busyId === item._id;
              return (
                <tr
                  key={item._id}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {item.recipientName}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                      {item.hospitalName}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300">
                    {item.recipientDistrict}, {item.recipientUpazila}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <p className="font-medium text-slate-800 dark:text-slate-200">
                      {formatDisplayDate(item.donationDate)}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {item.donationTime}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge tone="crimson">{item.bloodGroup}</Badge>
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge tone={getStatusBadgeTone(item.donationStatus)}>
                      {item.donationStatus}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5">
                    {item.donationStatus === 'inprogress' && (item.donorName || item.donorEmail) ? (
                      <div className="text-xs">
                        <p className="font-semibold text-slate-800 dark:text-slate-200">
                          {item.donorName}
                        </p>
                        <p className="text-slate-500 dark:text-slate-400">{item.donorEmail}</p>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                      {item.donationStatus === 'inprogress' && onStatusChange && (
                        <>
                          <Button
                            size="sm"
                            variant="success"
                            disabled={isBusy}
                            onClick={() => onStatusChange(item._id, 'done')}
                            title="Mark as Done"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Done
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            disabled={isBusy}
                            onClick={() => onStatusChange(item._id, 'canceled')}
                            title="Cancel Donation"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Cancel
                          </Button>
                        </>
                      )}

                      {allowStatusDropdown && onStatusChange && (
                        <select
                          aria-label={`Change status for ${item.recipientName}`}
                          value={item.donationStatus}
                          disabled={isBusy}
                          onChange={(e) => onStatusChange(item._id, e.target.value)}
                          className="h-8 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-crimson-500/50"
                        >
                          {ALL_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      )}

                      {canView && (
                        <Link
                          to={`/donation-requests/${item._id}`}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                          title="View Details"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </Link>
                      )}

                      {canEditDelete && (
                        <>
                          <Link
                            to={`/dashboard/edit-donation-request/${item._id}`}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                            title="Edit Request"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </Link>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={isBusy}
                            onClick={() => setDeleteTarget(item)}
                            className="text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                            title="Delete Request"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </Button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        title="Delete Donation Request"
        subtitle="This action cannot be undone."
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/60 p-3.5 text-sm text-rose-700 dark:text-rose-300">
            <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
            <p>
              Are you sure you want to permanently delete the blood donation request for{' '}
              <span className="font-bold">{deleteTarget?.recipientName}</span> (
              {deleteTarget?.bloodGroup})?
            </p>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              disabled={deleting}
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button variant="danger" disabled={deleting} onClick={handleConfirmDelete}>
              {deleting ? 'Deleting...' : 'Confirm Delete'}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
