import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  Building2,
  Calendar,
  Clock,
  Droplets,
  HeartHandshake,
  Mail,
  MapPin,
  User,
} from 'lucide-react';
import { apiClient, getErrorMessage } from '../lib/api';
import { formatDisplayDate, getStatusBadgeTone } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import { useDynamicTitle } from '../components/common/DynamicTitle';
import { Spinner } from '../components/common/Spinner';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';
import { Input, Label } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';

export function DonationRequestDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  useDynamicTitle('Donation Request Details');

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
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/donation-requests"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-crimson-600 dark:hover:text-crimson-400 transition"
        >
          <ArrowLeft className="h-4 w-4" />
          All Donation Requests
        </Link>
        <Badge tone={getStatusBadgeTone(request.donationStatus)} className="px-3 py-1">
          Status: {request.donationStatus}
        </Badge>
      </div>

      <Card className="shadow-lg">
        <CardContent className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-crimson-600 dark:text-crimson-400">
                Patient Blood Appeal
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1">
                Recipient: {request.recipientName}
              </h1>
            </div>
            <div className="inline-flex items-center gap-2 rounded-2xl bg-crimson-50 dark:bg-crimson-950/50 border border-crimson-200 dark:border-crimson-800/60 px-4 py-2.5">
              <Droplets className="h-5 w-5 text-crimson-600 dark:text-crimson-400" />
              <span className="font-display text-2xl font-bold text-crimson-700 dark:text-crimson-300">
                {request.bloodGroup}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <DetailRow icon={User} label="Requester Name" value={request.requesterName} />
            <DetailRow icon={Mail} label="Requester Email" value={request.requesterEmail} />
            <DetailRow
              icon={MapPin}
              label="Location"
              value={`${request.recipientDistrict}, ${request.recipientUpazila}`}
            />
            <DetailRow icon={Building2} label="Hospital Name" value={request.hospitalName} />
            <DetailRow
              icon={Calendar}
              label="Donation Date"
              value={formatDisplayDate(request.donationDate)}
            />
            <DetailRow icon={Clock} label="Donation Time" value={request.donationTime} />
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Full Address
            </p>
            <p className="mt-1 text-sm font-medium text-slate-800 dark:text-slate-200">
              {request.fullAddress}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Request Message
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-line">
              {request.requestMessage}
            </p>
          </div>

          {request.donorName && (
            <div className="rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-amber-800 dark:text-amber-300">
                Assigned Donor
              </p>
              <p className="mt-1 text-sm font-medium text-amber-900 dark:text-amber-200">
                {request.donorName} ({request.donorEmail})
              </p>
            </div>
          )}

          {request.donationStatus === 'pending' && (
            <div className="pt-2 flex justify-end">
              <Button size="lg" onClick={() => setDonateModalOpen(true)}>
                <HeartHandshake className="h-5 w-5" />
                Donate Now
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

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

function DetailRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-slate-100 dark:border-slate-800 p-3.5 shadow-sm bg-white dark:bg-slate-900/60">
      <Icon className="h-4 w-4 text-crimson-500 shrink-0 mt-0.5" />
      <div>
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
        <p className="font-semibold text-slate-900 dark:text-white mt-0.5">{value || 'N/A'}</p>
      </div>
    </div>
  );
}
