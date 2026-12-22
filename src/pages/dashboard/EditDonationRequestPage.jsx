import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';
import { apiClient, getErrorMessage } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useDynamicTitle } from '../../components/common/DynamicTitle';
import { Spinner } from '../../components/common/Spinner';
import { DonationRequestForm } from '../../components/requests/DonationRequestForm';
import { Card, CardContent } from '../../components/ui/Card';

export function EditDonationRequestPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  useDynamicTitle('Edit Donation Request');

  const [initialData, setInitialData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    const loadRequest = async () => {
      setLoading(true);
      try {
        const { data } = await apiClient.get(`/donation-requests/${id}`);
        if (active) setInitialData(data);
      } catch (err) {
        toast.error(getErrorMessage(err, 'Unable to load donation request.'));
      } finally {
        if (active) setLoading(false);
      }
    };
    loadRequest();
    return () => {
      active = false;
    };
  }, [id]);

  const handleUpdate = async (payload) => {
    setSubmitting(true);
    try {
      await apiClient.put(`/donation-requests/${id}`, payload);
      toast.success('Donation request updated successfully!');
      navigate(
        user?.role === 'admin'
          ? '/dashboard/all-blood-donation-request'
          : '/dashboard/my-donation-requests'
      );
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update donation request.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Spinner label="Loading request details..." />;

  const backPath =
    user?.role === 'admin'
      ? '/dashboard/all-blood-donation-request'
      : '/dashboard/my-donation-requests';

  return (
    <div className="space-y-6">
      <div>
        <Link
          to={backPath}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-crimson-600 dark:hover:text-crimson-400 transition mb-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Requests
        </Link>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Edit Donation Request
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Keep hospital, schedule, and recipient information accurate.
        </p>
      </div>

      <Card>
        <CardContent className="p-6 sm:p-8">
          <DonationRequestForm
            user={user}
            initialData={initialData}
            onSubmit={handleUpdate}
            submitting={submitting}
            submitLabel="Update Donation Request"
          />
        </CardContent>
      </Card>
    </div>
  );
}
