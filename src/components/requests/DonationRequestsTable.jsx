import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  MapPin,
  MoreVertical,
  Pencil,
  Trash2,
  XCircle,
} from 'lucide-react';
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
  scrollMaxHeight = '',
  startIndex = 0,
}) {
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [openMenuId, setOpenMenuId] = useState('');

  useEffect(() => {
    const closeMenu = () => setOpenMenuId('');
    window.addEventListener('click', closeMenu);
    return () => window.removeEventListener('click', closeMenu);
  }, []);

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
      <div className="rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 py-14 px-4 text-center shadow-sm">
        <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
          No blood donation requests found for this view.
        </p>
      </div>
    );
  }

  return (
    <>
      <div
        className={`rounded-3xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.12)] dark:shadow-[0_24px_60px_-15px_rgba(0,0,0,0.65)] ${
          scrollMaxHeight
            ? `overflow-auto table-scrollbar ${scrollMaxHeight}`
            : 'overflow-x-auto'
        } ${requests.length <= 3 ? 'min-h-[340px]' : 'pb-6'}`}
      >
        <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800 text-sm">
          <thead
            className={`text-left text-[11px] font-bold uppercase tracking-widest text-slate-400 ${
              scrollMaxHeight
                ? 'sticky top-0 z-10 bg-slate-50/95 dark:bg-slate-950/95 backdrop-blur-sm shadow-[0_1px_0_0_rgba(226,232,240,0.8)] dark:shadow-[0_1px_0_0_rgba(30,41,59,0.8)]'
                : 'bg-slate-50/70 dark:bg-slate-950/60'
            }`}
          >
            <tr>
              <th className="px-5 py-4 w-12">#</th>
              <th className="px-4 py-4">Recipient</th>
              <th className="px-4 py-4">Location</th>
              <th className="px-4 py-4">Schedule</th>
              <th className="px-4 py-4">Need</th>
              <th className="px-4 py-4">Status</th>
              <th className="px-4 py-4">Donor Info</th>
              <th className="px-5 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {requests.map((item, idx) => {
              const isBusy = busyId === item._id;
              const dropUp = requests.length > 2 && idx >= requests.length - 2;
              const rowNumber = String(startIndex + idx + 1).padStart(2, '0');
              const hasMenuActions = canView || canEditDelete;

              return (
                <tr
                  key={item._id}
                  className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="px-5 py-4 font-display text-sm font-bold text-slate-300 dark:text-slate-600">
                    {rowNumber}
                  </td>

                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-slate-900 dark:text-white">
                        {item.recipientName}
                      </p>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Recipient
                      </span>
                    </div>
                    <p className="text-xs italic text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                      {item.hospitalName || `Requested by ${item.requesterName}`}
                    </p>
                  </td>

                  <td className="px-4 py-4 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium">
                      <MapPin className="h-3.5 w-3.5 text-crimson-500 shrink-0" />
                      {item.recipientUpazila}, {item.recipientDistrict}
                    </span>
                  </td>

                  <td className="px-4 py-4 whitespace-nowrap text-xs">
                    <p className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-200">
                      <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      {formatDisplayDate(item.donationDate)}
                    </p>
                    <p className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 mt-1">
                      <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      {item.donationTime}
                    </p>
                  </td>

                  <td className="px-4 py-4">
                    <span className="inline-flex items-center justify-center rounded-xl border border-rose-100 dark:border-crimson-900/60 bg-rose-50/90 dark:bg-crimson-950/50 px-3 py-1.5 font-display text-xs font-extrabold text-crimson-600 dark:text-crimson-400 shadow-sm">
                      {item.bloodGroup}
                    </span>
                  </td>

                  <td className="px-4 py-4">
                    <Badge tone={getStatusBadgeTone(item.donationStatus)} className="uppercase text-[11px] px-2.5 py-1">
                      {item.donationStatus}
                    </Badge>
                  </td>

                  <td className="px-4 py-4">
                    {item.donationStatus === 'inprogress' && (item.donorName || item.donorEmail) ? (
                      <div className="text-xs">
                        <p className="font-semibold text-slate-800 dark:text-slate-200">
                          {item.donorName}
                        </p>
                        <p className="text-slate-500 dark:text-slate-400">{item.donorEmail}</p>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-300 dark:text-slate-600">—</span>
                    )}
                  </td>

                  <td className="px-5 py-4 text-right relative">
                    <div className="inline-flex items-center justify-end gap-1.5">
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

                      {hasMenuActions || (allowStatusDropdown && onStatusChange) ? (
                        <button
                          type="button"
                          disabled={isBusy}
                          aria-label={`Actions for ${item.recipientName}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuId((prev) => (prev === item._id ? '' : item._id));
                          }}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-100 transition"
                        >
                          <MoreVertical className="h-4 w-4" />
                        </button>
                      ) : null}
                    </div>

                    {openMenuId === item._id && (hasMenuActions || (allowStatusDropdown && onStatusChange)) && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className={`absolute right-5 z-30 w-52 rounded-2xl border border-slate-200/90 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl py-2 text-left ${
                          dropUp ? 'bottom-full mb-1' : 'top-full mt-1'
                        }`}
                      >
                        <p className="px-3.5 pb-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                          Control Panel
                        </p>

                        {allowStatusDropdown && onStatusChange && (
                          <div className="px-3 py-2 border-y border-slate-100 dark:border-slate-800 mb-1">
                            <p className="text-[10px] font-semibold text-slate-400 mb-1.5">
                              Update Status
                            </p>
                            <div className="grid grid-cols-2 gap-1">
                              {ALL_STATUSES.map((st) => (
                                <button
                                  key={st}
                                  type="button"
                                  disabled={isBusy || item.donationStatus === st}
                                  onClick={() => {
                                    setOpenMenuId('');
                                    onStatusChange(item._id, st);
                                  }}
                                  className={`rounded-lg px-2 py-1 text-[11px] font-semibold capitalize transition ${
                                    item.donationStatus === st
                                      ? 'bg-crimson-600 text-white'
                                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
                                  }`}
                                >
                                  {st}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {canView && (
                          <Link
                            to={`/donation-requests/${item._id}`}
                            onClick={() => setOpenMenuId('')}
                            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
                          >
                            <Eye className="h-3.5 w-3.5 text-slate-500" />
                            View Details
                          </Link>
                        )}
                        {canEditDelete && (
                          <>
                            <Link
                              to={`/dashboard/edit-donation-request/${item._id}`}
                              onClick={() => setOpenMenuId('')}
                              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
                            >
                              <Pencil className="h-3.5 w-3.5 text-sky-500" />
                              Edit Request
                            </Link>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId('');
                                setDeleteTarget(item);
                              }}
                              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Delete Request
                            </button>
                          </>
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
