import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  Building2,
  Calendar,
  Clock,
  HeartHandshake,
  MapPin,
  MessageSquareText,
  User,
} from 'lucide-react';
import { apiClient, getErrorMessage } from '../lib/api';
import { formatDisplayDate, getStatusBadgeTone } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import { useDynamicTitle } from '../components/common/DynamicTitle';
import { Spinner } from '../components/common/Spinner';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input, Label } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';

export function DonationRequestDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  useDynamicTitle('Request Details');

  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [donateModalOpen, setDonateModalOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchDetails = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await apiClient.get(`/donation-requests/${id}`);
        if (!active) return;
        setRequest(data);
      } catch (err) {
        if (!active) return;
        setError(getErrorMessage(err, 'Unable to load donation request details.'));
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchDetails();
    return () => {
      active = false;
    };
  }, [id]);

  const handleConfirmDonation = async (e) => {
    e.preventDefault();
    setConfirming(true);
    try {
      const { data } = await apiClient.patch(`/donation-requests/${id}/donate`);
      setRequest(data.request);
      setDonateModalOpen(false);
      toast.success('Donation confirmed! Status is now inprogress.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to confirm donation.'));
    } finally {
      setConfirming(false);
    }
  };

  if (loading) return <Spinner fullScreen label="Loading request details..." />;

  if (error || !request) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <p className="text-rose-600 dark:text-rose-400 font-medium">{error || 'Request not found.'}</p>
        <Link to="/donation-requests">
          <Button variant="outline">
            <ArrowLeft className="h-4 w-4" />
            Back to Requests
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-6">
      <div className="text-center space-y-1.5">
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Request <span className="text-crimson-600 dark:text-crimson-400">Details</span>
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          View urgency, location, and blood donation requirements.
        </p>
      </div>

      <div className="flex items-center justify-between gap-4">
        <Link
          to="/donation-requests"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-crimson-600 dark:hover:text-crimson-400 transition"
        >
          <ArrowLeft className="h-4 w-4" />
          All Donation Requests
        </Link>
        <Badge tone={getStatusBadgeTone(request.donationStatus)} className="px-3.5 py-1 uppercase shadow-sm">
          {request.donationStatus}
        </Badge>
      </div>

      {/* Floating Card with Soft Multi-Layer Shadow */}
      <div className="rounded-3xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-9 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.12)] dark:shadow-[0_24px_60px_-15px_rgba(0,0,0,0.65)] space-y-7">
        {/* Recipient & Blood Group Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-4">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50/90 dark:bg-rose-950/50 border border-rose-100 dark:border-rose-900/50 text-crimson-500 shadow-[0_12px_28px_-8px_rgba(225,29,72,0.25)] shrink-0">
              <User className="h-7 w-7" />
            </span>
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                {request.recipientName}
              </h2>
              <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mt-1">
                Recipient • Patient
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-rose-100 dark:border-rose-900/50 bg-rose-50/70 dark:bg-rose-950/30 px-4 py-3 flex items-center gap-3 w-fit shadow-sm">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-crimson-600 text-white font-display font-extrabold text-base shadow-sm">
              {request.bloodGroup}
            </span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-crimson-600 dark:text-crimson-400">
                Required
              </p>
              <p className="font-display text-sm font-bold text-slate-800 dark:text-slate-100">
                Blood Group
              </p>
            </div>
          </div>
        </div>

        {/* Two-Column Location & Timing Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
          <div className="space-y-5">
            <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
              Location &amp; Requester
            </p>

            <div className="flex items-start gap-3.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 shrink-0 shadow-sm">
                <Building2 className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Hospital</p>
                <p className="font-semibold text-sm text-slate-900 dark:text-white mt-0.5">
                  {request.hospitalName}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {request.recipientUpazila}, {request.recipientDistrict}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 dark:bg-rose-950/50 text-crimson-600 dark:text-crimson-400 shrink-0 shadow-sm">
                <MapPin className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Full Address
                </p>
                <p className="font-semibold text-sm text-slate-900 dark:text-white mt-0.5">
                  {request.fullAddress}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0 shadow-sm">
                <User className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Requester
                </p>
                <p className="font-semibold text-sm text-slate-900 dark:text-white mt-0.5">
                  {request.requesterName}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {request.requesterEmail}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-5">
            <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
              Timing &amp; Urgency
            </p>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-start gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 dark:bg-rose-950/50 text-crimson-500 shrink-0 shadow-sm">
                  <Calendar className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Required Date
                  </p>
                  <p className="font-semibold text-sm text-slate-900 dark:text-white mt-0.5">
                    {formatDisplayDate(request.donationDate)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0 shadow-sm">
                  <Clock className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Time
                  </p>
                  <p className="font-semibold text-sm text-slate-900 dark:text-white mt-0.5">
                    {request.donationTime}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-amber-200/70 dark:border-amber-900/50 bg-amber-50/70 dark:bg-amber-950/20 p-4 shadow-sm">
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                <MessageSquareText className="h-3.5 w-3.5" />
                Request Message
              </p>
              <p className="mt-2 text-sm italic leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-line">
                &ldquo;{request.requestMessage}&rdquo;
              </p>
            </div>

            {request.donorName && (
              <div className="rounded-2xl border border-emerald-200/70 dark:border-emerald-900/50 bg-emerald-50/70 dark:bg-emerald-950/20 p-4 shadow-sm">
                <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                  Assigned Donor
                </p>
                <p className="mt-1 text-sm font-semibold text-emerald-900 dark:text-emerald-200">
                  {request.donorName} ({request.donorEmail})
                </p>
              </div>
            )}
          </div>
        </div>

        {request.donationStatus === 'pending' && (
          <div className="pt-2 flex justify-end">
            <Button
              size="lg"
              onClick={() => setDonateModalOpen(true)}
              className="shadow-lg shadow-crimson-600/25 px-7"
            >
              <HeartHandshake className="h-5 w-5" />
              Donate Now
            </Button>
          </div>
        )}
      </div>

      <Modal
        isOpen={donateModalOpen}
        onClose={() => !confirming && setDonateModalOpen(false)}
        title="Confirm Blood Donation"
        subtitle="By confirming, this request status will change to inprogress."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleConfirmDonation} className="space-y-4">
          <div>
            <Label htmlFor="donor-name">Donor Name</Label>
            <Input id="donor-name" value={user?.name || ''} readOnly disabled />
          </div>
          <div>
            <Label htmlFor="donor-email">Donor Email</Label>
            <Input id="donor-email" value={user?.email || ''} readOnly disabled />
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={confirming}
              onClick={() => setDonateModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={confirming}>
              {confirming ? 'Confirming...' : 'Confirm Donation'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
