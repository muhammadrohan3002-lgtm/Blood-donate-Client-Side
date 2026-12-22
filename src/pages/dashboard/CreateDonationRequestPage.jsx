import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ShieldAlert } from 'lucide-react';
import { apiClient, getErrorMessage } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useDynamicTitle } from '../../components/common/DynamicTitle';
import { DonationRequestForm } from '../../components/requests/DonationRequestForm';
import { Card, CardContent } from '../../components/ui/Card';

export function CreateDonationRequestPage() {
  useDynamicTitle('Create Donation Request');
  const { user } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const isBlocked = user?.status === 'blocked';

  const handleSubmit = async (payload) => {
    if (isBlocked) {
      toast.error('Blocked accounts cannot create donation requests.');
      return;
    }

    setSubmitting(true);
    try {
      await apiClient.post('/donation-requests', payload);
      toast.success('Blood donation request created successfully!');
      navigate('/dashboard/my-donation-requests');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to create donation request.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Create Donation Request
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Submit a verified blood appeal so nearby registered donors can step forward immediately.
        </p>
      </div>

      {isBlocked && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 p-4 text-sm text-rose-800 dark:text-rose-200">
          <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
          <div>
            <p className="font-bold">Account Restricted (Blocked)</p>
            <p className="mt-0.5">
              Your account is currently blocked by an administrator, so creating new donation requests is disabled.
            </p>
          </div>
        </div>
      )}

      <Card>
        <CardContent className="p-6 sm:p-8">
          <DonationRequestForm
            user={user}
            onSubmit={handleSubmit}
            submitting={submitting}
            submitLabel="Request Blood"
            disabled={isBlocked}
          />
        </CardContent>
      </Card>
    </div>
  );
}
