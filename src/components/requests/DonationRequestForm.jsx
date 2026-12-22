import { useEffect, useMemo, useState } from 'react';
import { BLOOD_GROUPS, DISTRICTS, getUpazilasByDistrict } from '../../data/bangladeshGeo';
import { Button } from '../ui/Button';
import { Input, Label, Select, Textarea } from '../ui/Input';

export function DonationRequestForm({
  user,
  initialData = null,
  onSubmit,
  submitting = false,
  submitLabel = 'Submit Blood Request',
  disabled = false,
}) {
  const [form, setForm] = useState({
    recipientName: initialData?.recipientName || '',
    recipientDistrict: initialData?.recipientDistrict || '',
    recipientUpazila: initialData?.recipientUpazila || '',
    hospitalName: initialData?.hospitalName || '',
    fullAddress: initialData?.fullAddress || '',
    bloodGroup: initialData?.bloodGroup || '',
    donationDate: initialData?.donationDate || '',
    donationTime: initialData?.donationTime || '',
    requestMessage: initialData?.requestMessage || '',
  });
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!initialData) return;
    setForm({
      recipientName: initialData.recipientName || '',
      recipientDistrict: initialData.recipientDistrict || '',
      recipientUpazila: initialData.recipientUpazila || '',
      hospitalName: initialData.hospitalName || '',
      fullAddress: initialData.fullAddress || '',
      bloodGroup: initialData.bloodGroup || '',
      donationDate: initialData.donationDate || '',
      donationTime: initialData.donationTime || '',
      requestMessage: initialData.requestMessage || '',
    });
  }, [initialData]);

  const upazilaOptions = useMemo(
    () => getUpazilasByDistrict(form.recipientDistrict),
    [form.recipientDistrict]
  );

  const requesterName = initialData?.requesterName || user?.name || '';
  const requesterEmail = initialData?.requesterEmail || user?.email || '';

  const handleDistrictChange = (e) => {
    setForm((prev) => ({
      ...prev,
      recipientDistrict: e.target.value,
      recipientUpazila: '',
    }));
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const requiredFields = [
      ['recipientName', 'Recipient name'],
      ['recipientDistrict', 'Recipient district'],
      ['recipientUpazila', 'Recipient upazila'],
      ['hospitalName', 'Hospital name'],
      ['fullAddress', 'Full address line'],
      ['bloodGroup', 'Blood group'],
      ['donationDate', 'Donation date'],
      ['donationTime', 'Donation time'],
      ['requestMessage', 'Request message'],
    ];

    for (const [key, label] of requiredFields) {
      if (!String(form[key] || '').trim()) {
        setFormError(`${label} is required.`);
        return;
      }
    }

    await onSubmit({
      ...form,
      recipientName: form.recipientName.trim(),
      hospitalName: form.hospitalName.trim(),
      fullAddress: form.fullAddress.trim(),
      requestMessage: form.requestMessage.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {formError && (
        <div className="rounded-xl border border-rose-200 dark:border-rose-800/60 bg-rose-50 dark:bg-rose-950/30 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">
          {formError}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="requester-name">Requester Name</Label>
          <Input id="requester-name" value={requesterName} readOnly disabled />
        </div>
        <div>
          <Label htmlFor="requester-email">Requester Email</Label>
          <Input id="requester-email" value={requesterEmail} readOnly disabled />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="recipient-name">Recipient Name</Label>
          <Input
            id="recipient-name"
            placeholder="e.g., Tanvir Ahmed"
            value={form.recipientName}
            onChange={handleChange('recipientName')}
            disabled={disabled}
            required
          />
        </div>
        <div>
          <Label htmlFor="blood-group">Blood Group</Label>
          <Select
            id="blood-group"
            value={form.bloodGroup}
            onChange={handleChange('bloodGroup')}
            disabled={disabled}
            required
          >
            <option value="">Select blood group</option>
            {BLOOD_GROUPS.map((group) => (
              <option key={group} value={group}>
                {group}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="recipient-district">Recipient District</Label>
          <Select
            id="recipient-district"
            value={form.recipientDistrict}
            onChange={handleDistrictChange}
            disabled={disabled}
            required
          >
            <option value="">Select district</option>
            {DISTRICTS.map((dist) => (
              <option key={dist.id} value={dist.name}>
                {dist.name}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="recipient-upazila">Recipient Upazila</Label>
          <Select
            id="recipient-upazila"
            value={form.recipientUpazila}
            onChange={handleChange('recipientUpazila')}
            disabled={disabled || !form.recipientDistrict}
            required
          >
            <option value="">Select upazila</option>
            {upazilaOptions.map((upa) => (
              <option key={upa.id} value={upa.name}>
                {upa.name}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="hospital-name">Hospital Name</Label>
          <Input
            id="hospital-name"
            placeholder="e.g., Dhaka Medical College Hospital"
            value={form.hospitalName}
            onChange={handleChange('hospitalName')}
            disabled={disabled}
            required
          />
        </div>
        <div>
          <Label htmlFor="full-address">Full Address Line</Label>
          <Input
            id="full-address"
            placeholder="e.g., Zahir Raihan Rd, Dhaka"
            value={form.fullAddress}
            onChange={handleChange('fullAddress')}
            disabled={disabled}
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="donation-date">Donation Date</Label>
          <Input
            id="donation-date"
            type="date"
            value={form.donationDate}
            onChange={handleChange('donationDate')}
            disabled={disabled}
            required
          />
        </div>
        <div>
          <Label htmlFor="donation-time">Donation Time</Label>
          <Input
            id="donation-time"
            type="time"
            value={form.donationTime}
            onChange={handleChange('donationTime')}
            disabled={disabled}
            required
          />
        </div>
      </div>

      <div>
        <Label htmlFor="request-message">Request Message</Label>
        <Textarea
          id="request-message"
          rows={4}
          placeholder="Explain why blood is needed in detail (patient ward, urgency, contact guidance)..."
          value={form.requestMessage}
          onChange={handleChange('requestMessage')}
          disabled={disabled}
          required
        />
      </div>

      <div className="pt-2 flex justify-end">
        <Button type="submit" disabled={submitting || disabled} size="lg">
          {submitting ? 'Saving...' : submitLabel}
        </Button>
      </div>
    </form>
  );
}
