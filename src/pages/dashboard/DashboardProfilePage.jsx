import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import {
  Camera,
  CheckCircle2,
  Droplet,
  ImagePlus,
  Lock,
  MapPin,
  Pencil,
  Save,
  ShieldAlert,
  Upload,
  User,
  X,
} from 'lucide-react';
import { BLOOD_GROUPS, DISTRICTS, getUpazilasByDistrict } from '../../data/bangladeshGeo';
import { getErrorMessage, uploadAvatarToImgBB } from '../../lib/api';
import { DEFAULT_AVATAR } from '../../lib/utils';
import { useAuth } from '../../context/AuthContext';
import { useDynamicTitle } from '../../components/common/DynamicTitle';
import { Button } from '../../components/ui/Button';
import { Input, Label, Select } from '../../components/ui/Input';

export function DashboardProfilePage() {
  useDynamicTitle('Profile Settings');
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

  const isActive = user?.status !== 'blocked';

  return (
    <div className="max-w-4xl mx-auto py-3 space-y-6">
      {/* Top Title & Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Profile <span className="text-crimson-600 dark:text-crimson-400">Settings</span>
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Manage your personal information and donor credentials.
          </p>
        </div>

        {!isEditing ? (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-xs font-bold text-crimson-600 dark:text-crimson-400 shadow-md shadow-slate-200/70 dark:shadow-slate-950/60 hover:bg-rose-50/70 dark:hover:bg-slate-800 hover:shadow-lg transition self-start sm:self-auto"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit Profile
          </button>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-3.5 py-1.5 text-xs font-bold text-amber-700 dark:text-amber-300 shadow-sm self-start sm:self-auto">
            Editing Profile
          </span>
        )}
      </div>

      {/* Main Floating Profile Card */}
      <div className="overflow-hidden rounded-3xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.14)] dark:shadow-[0_24px_60px_-15px_rgba(0,0,0,0.7)]">
        {/* Deep Maroon Dotted Header Banner */}
        <div
          className="relative min-h-[148px] sm:min-h-[164px] px-6 sm:px-8 pt-6 pb-5 flex items-end justify-between gap-4"
          style={{
            backgroundImage:
              'radial-gradient(rgba(255,255,255,0.11) 1px, transparent 1px), linear-gradient(90deg, #4b0817 0%, #5e0d20 50%, #390612 100%)',
            backgroundSize: '18px 18px, 100% 100%',
          }}
        >
          <div className="flex items-end gap-4 sm:gap-5">
            <div className="relative shrink-0 translate-y-12 sm:translate-y-14 z-10">
              <img
                src={form.avatar || user?.avatar || DEFAULT_AVATAR}
                alt={user?.name || 'Profile avatar'}
                onError={(e) => {
                  e.currentTarget.src = DEFAULT_AVATAR;
                }}
                className="h-24 w-24 sm:h-28 sm:w-28 rounded-full object-cover bg-white ring-4 ring-white dark:ring-slate-900 shadow-xl"
              />
              {isEditing && (
                <label
                  title="Upload new photo"
                  className="absolute bottom-0 right-0 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-crimson-600 text-white shadow-lg ring-2 ring-white dark:ring-slate-900 hover:bg-crimson-700 transition"
                >
                  <Camera className="h-4 w-4" />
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

            <div className="pb-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white drop-shadow-sm">
                  {user?.name}
                </h2>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider shadow-sm ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-rose-50 text-rose-700 border border-rose-200'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isActive ? 'bg-emerald-500' : 'bg-rose-500'
                    }`}
                  />
                  {user?.status} {user?.role}
                </span>
              </div>
            </div>
          </div>

          {/* Translucent Glassmorphic Blood Group Badge on Right */}
          <div className="hidden sm:flex flex-col items-center justify-center rounded-2xl border border-white/20 bg-white/10 backdrop-blur-md px-5 py-2.5 text-center shadow-lg shrink-0 self-center">
            <span className="text-[10px] font-bold uppercase tracking-widest text-rose-100/80">
              Blood Group
            </span>
            <span className="font-display text-2xl font-extrabold text-white mt-0.5">
              {form.bloodGroup || user?.bloodGroup || '—'}
            </span>
          </div>
        </div>

        {/* Location Subtitle Strip Below Avatar Overlap */}
        <div className="px-6 sm:px-8 pt-12 sm:pt-3 pb-2 flex items-center justify-between">
          <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5 sm:pl-32">
            <MapPin className="h-3.5 w-3.5 text-crimson-500 shrink-0" />
            {user?.district ? `${user.upazila}, ${user.district}` : 'Location not set'}
          </p>
        </div>

        {/* Form & Medical Sidebar Grid */}
        <form onSubmit={handleSave} className="p-6 sm:p-8 pt-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            {/* Left Main Form Sections */}
            <div className="lg:col-span-8 space-y-7">
              {/* Section 1: Personal Information */}
              <div className="space-y-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-50 dark:bg-crimson-950/60 text-crimson-500">
                    <User className="h-4 w-4" />
                  </span>
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    Personal Information
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="profile-name">Full Name</Label>
                    <Input
                      id="profile-name"
                      value={form.name}
                      disabled={!isEditing}
                      onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                      className="bg-slate-50/70 dark:bg-slate-950/70 shadow-sm"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="profile-email">Email (Fixed)</Label>
                    <div className="relative">
                      <Input
                        id="profile-email"
                        value={user?.email || ''}
                        disabled
                        readOnly
                        className="bg-slate-100/80 dark:bg-slate-950/90 pr-10 shadow-sm"
                      />
                      <Lock className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    </div>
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
                        placeholder="https://i.ibb.co/..."
                        className="bg-slate-50/70 dark:bg-slate-950/70 pl-10 shadow-sm"
                      />
                    </div>
                    {isEditing && (
                      <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 text-xs font-semibold text-slate-700 dark:text-slate-200 shadow-sm hover:bg-slate-100 dark:hover:bg-slate-700 transition">
                        <Upload className="h-3.5 w-3.5 text-crimson-600 dark:text-crimson-400" />
                        {uploading ? 'Uploading...' : 'Upload'}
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

              {/* Section 2: Address Details */}
              <div className="space-y-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-50 dark:bg-crimson-950/60 text-crimson-500">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    Address Details
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="profile-district">District</Label>
                    <Select
                      id="profile-district"
                      value={form.district}
                      disabled={!isEditing}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, district: e.target.value, upazila: '' }))
                      }
                      className="bg-slate-50/70 dark:bg-slate-950/70 shadow-sm"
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

                  <div>
                    <Label htmlFor="profile-upazila">Upazila</Label>
                    <Select
                      id="profile-upazila"
                      value={form.upazila}
                      disabled={!isEditing || !form.district}
                      onChange={(e) => setForm((p) => ({ ...p, upazila: e.target.value }))}
                      className="bg-slate-50/70 dark:bg-slate-950/70 shadow-sm"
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
            </div>

            {/* Right Column: Elevated Medical Profile Sub-Card */}
            <div className="lg:col-span-4 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-5 shadow-lg shadow-slate-200/70 dark:shadow-slate-950/60 space-y-5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-50 dark:bg-crimson-950/60 text-crimson-500 shadow-sm">
                  <Droplet className="h-4 w-4" />
                </span>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white leading-tight">
                  Medical Profile
                </h3>
              </div>

              <div>
                <Label htmlFor="profile-blood">Blood Group</Label>
                {isEditing ? (
                  <Select
                    id="profile-blood"
                    value={form.bloodGroup}
                    onChange={(e) => setForm((p) => ({ ...p, bloodGroup: e.target.value }))}
                    className="bg-white dark:bg-slate-900 shadow-sm font-bold text-crimson-600 dark:text-crimson-400"
                    required
                  >
                    <option value="">Select blood group</option>
                    {BLOOD_GROUPS.map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </Select>
                ) : (
                  <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2.5 font-display text-base font-extrabold text-crimson-600 dark:text-crimson-400 shadow-sm">
                    {user?.bloodGroup || 'Not Set'}
                  </div>
                )}
              </div>

              {isActive ? (
                <div className="rounded-xl border border-emerald-200/80 dark:border-emerald-900/50 bg-emerald-50/80 dark:bg-emerald-950/30 p-3.5 space-y-1 shadow-sm">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-300">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    Eligible to Donate
                  </p>
                  <p className="text-xs leading-relaxed text-emerald-700/90 dark:text-emerald-300/80">
                    Your account is in good standing. You are ready to save lives!
                  </p>
                </div>
              ) : (
                <div className="rounded-xl border border-rose-200/80 dark:border-rose-900/50 bg-rose-50/80 dark:bg-rose-950/30 p-3.5 space-y-1 shadow-sm">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-rose-800 dark:text-rose-300">
                    <ShieldAlert className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0" />
                    Account Restricted
                  </p>
                  <p className="text-xs leading-relaxed text-rose-700/90 dark:text-rose-300/80">
                    Your account is currently blocked by an administrator.
                  </p>
                </div>
              )}
            </div>
          </div>

          {isEditing && (
            <div className="mt-7 pt-5 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2.5">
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
