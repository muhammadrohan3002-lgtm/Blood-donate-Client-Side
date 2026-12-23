import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import {
  Camera,
  Droplet,
  ImagePlus,
  Mail,
  MapPin,
  Pencil,
  Save,
  ShieldCheck,
  Upload,
  User,
  X,
} from 'lucide-react';
import { BLOOD_GROUPS, DISTRICTS, getUpazilasByDistrict } from '../../data/bangladeshGeo';
import { getErrorMessage, uploadAvatarToImgBB } from '../../lib/api';
import { DEFAULT_AVATAR, getStatusBadgeTone } from '../../lib/utils';
import { useAuth } from '../../context/AuthContext';
import { useDynamicTitle } from '../../components/common/DynamicTitle';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input, Label, Select } from '../../components/ui/Input';

export function DashboardProfilePage() {
  useDynamicTitle('My Profile');
  const { user, updateUserProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    avatar: '',
    bloodGroup: '',
    district: '',
    upazila: '',
  });

  const syncFromUser = () => {
    setForm({
      name: user?.name || '',
      avatar: user?.avatar || '',
      bloodGroup: user?.bloodGroup || '',
      district: user?.district || '',
      upazila: user?.upazila || '',
    });
  };

  useEffect(() => {
    syncFromUser();
  }, [user]);

  const upazilaOptions = useMemo(() => getUpazilasByDistrict(form.district), [form.district]);

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadAvatarToImgBB(file);
      setForm((prev) => ({ ...prev, avatar: url }));
      toast.success(
        url.startsWith('data:')
          ? 'Photo selected! Click Save Changes to update your profile.'
          : 'Avatar uploaded to ImgBB! Click Save Changes to finish.'
      );
    } catch (err) {
      toast.error(err.message || 'Avatar upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.bloodGroup || !form.district || !form.upazila) {
      toast.error('Please fill in name, blood group, district, and upazila.');
      return;
    }

    setSaving(true);
    try {
      await updateUserProfile({
        name: form.name.trim(),
        avatar: form.avatar.trim(),
        bloodGroup: form.bloodGroup,
        district: form.district,
        upazila: form.upazila,
      });
      setIsEditing(false);
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update profile.'));
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    syncFromUser();
    setIsEditing(false);
  };

  return (
    <div className="max-w-3xl mx-auto py-4 space-y-6">
      {/* Centered Minimalist Two-Tone Heading */}
      <div className="text-center space-y-1.5">
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          My <span className="text-crimson-600 dark:text-crimson-400">Profile</span>
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          View your donor identity, location, and blood group details.
        </p>
      </div>

      {/* Top Status & Edit Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Badge tone={getStatusBadgeTone(user?.status)} className="px-3 py-1 shadow-sm">
            <ShieldCheck className="h-3.5 w-3.5" />
            {user?.status}
          </Badge>
          <Badge tone="crimson" className="px-3 py-1 shadow-sm">
            {user?.role}
          </Badge>
        </div>

        {!isEditing && (
          <Button
            onClick={() => setIsEditing(true)}
            className="shadow-md shadow-crimson-600/20"
          >
            <Pencil className="h-4 w-4" />
            Edit Profile
          </Button>
        )}
      </div>

      {/* Elevated Floating Minimalist Card */}
      <div className="rounded-3xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-9 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.12)] dark:shadow-[0_24px_60px_-15px_rgba(0,0,0,0.65)]">
        {/* Top Identity Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 pb-7 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              <img
                src={form.avatar || user?.avatar || DEFAULT_AVATAR}
                alt={user?.name || 'Profile avatar'}
                onError={(e) => {
                  e.currentTarget.src = DEFAULT_AVATAR;
                }}
                className="h-20 w-20 rounded-2xl object-cover ring-2 ring-rose-100 dark:ring-slate-800 bg-rose-50 dark:bg-slate-800 shadow-[0_12px_28px_-8px_rgba(225,29,72,0.28)]"
              />
              {isEditing && (
                <label
                  title="Upload new photo"
                  className="absolute -bottom-1.5 -right-1.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl bg-crimson-600 text-white shadow-md ring-2 ring-white dark:ring-slate-900 hover:bg-crimson-700 transition"
                >
                  <Camera className="h-3.5 w-3.5" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    disabled={uploading}
                    className="sr-only"
                  />
                </label>
              )}
            </div>

            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                {user?.name}
              </h2>
              <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mt-1">
                {user?.role} • {user?.email}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-rose-100 dark:border-rose-900/50 bg-rose-50/70 dark:bg-rose-950/30 px-4 py-3 flex items-center gap-3 w-fit shadow-sm">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-crimson-600 text-white font-display font-extrabold text-base shadow-sm">
              {form.bloodGroup || user?.bloodGroup || '—'}
            </span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-crimson-600 dark:text-crimson-400">
                Registered
              </p>
              <p className="font-display text-sm font-bold text-slate-800 dark:text-slate-100">
                Blood Group
              </p>
            </div>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="pt-7 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left Column: Account Details */}
            <div className="space-y-4">
              <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                Identity &amp; Avatar
              </p>

              <div>
                <Label htmlFor="profile-name">Full Name</Label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    id="profile-name"
                    value={form.name}
                    disabled={!isEditing}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="profile-email">Email Address (Uneditable)</Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    id="profile-email"
                    value={user?.email || ''}
                    disabled
                    readOnly
                    className="pl-10"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="profile-avatar">Avatar Image URL</Label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <ImagePlus className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <Input
                      id="profile-avatar"
                      type="text"
                      value={form.avatar}
                      disabled={!isEditing}
                      onChange={(e) => setForm((p) => ({ ...p, avatar: e.target.value }))}
                      placeholder="https://..."
                      className="pl-10"
                    />
                  </div>
                  {isEditing && (
                    <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition">
                      <Upload className="h-3.5 w-3.5 text-crimson-600 dark:text-crimson-400" />
                      {uploading ? '...' : 'Upload'}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarUpload}
                        className="sr-only"
                      />
                    </label>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column: Location & Blood Group */}
            <div className="space-y-4">
              <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                Location &amp; Medical Group
              </p>

              <div>
                <Label htmlFor="profile-blood">Blood Group</Label>
                <div className="relative">
                  <Droplet className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-crimson-500" />
                  <Select
                    id="profile-blood"
                    value={form.bloodGroup}
                    disabled={!isEditing}
                    onChange={(e) => setForm((p) => ({ ...p, bloodGroup: e.target.value }))}
                    className="pl-10"
                    required
                  >
                    <option value="">Select blood group</option>
                    {BLOOD_GROUPS.map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="profile-district">District</Label>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-emerald-500" />
                  <Select
                    id="profile-district"
                    value={form.district}
                    disabled={!isEditing}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, district: e.target.value, upazila: '' }))
                    }
                    className="pl-10"
                    required
                  >
                    <option value="">Select district</option>
                    {DISTRICTS.map((d) => (
                      <option key={d.id} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="profile-upazila">Upazila</Label>
                <Select
                  id="profile-upazila"
                  value={form.upazila}
                  disabled={!isEditing || !form.district}
                  onChange={(e) => setForm((p) => ({ ...p, upazila: e.target.value }))}
                  required
                >
                  <option value="">Select upazila</option>
                  {upazilaOptions.map((u) => (
                    <option key={u.id} value={u.name}>
                      {u.name}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
          </div>

          {isEditing && (
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2.5">
              <Button type="button" variant="outline" onClick={handleCancel} disabled={saving}>
                <X className="h-4 w-4" />
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving || uploading}
                className="shadow-md shadow-crimson-600/25"
              >
                <Save className="h-4 w-4" />
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
