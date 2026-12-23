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
import { Card, CardContent } from '../../components/ui/Card';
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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-crimson-600 dark:text-crimson-400">
            Account Identity
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-0.5">
            My Profile
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            View and maintain your personal donor identity, blood group, and service area.
          </p>
        </div>

        {!isEditing && (
          <Button onClick={() => setIsEditing(true)} className="shadow-md shadow-crimson-600/25">
            <Pencil className="h-4 w-4" />
            Edit Profile
          </Button>
        )}
      </div>

      {/* Elevated Showcase Header Card */}
      <Card className="overflow-hidden shadow-xl shadow-slate-200/80 dark:shadow-slate-950/80">
        <div className="relative h-28 sm:h-32 bg-gradient-to-r from-crimson-700 via-crimson-600 to-rose-700">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(255,255,255,0.2),_transparent_55%)]" />
        </div>

        <CardContent className="px-6 sm:px-8 pb-7 pt-0">
          <div className="relative -mt-12 sm:-mt-14 flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
              <div className="relative inline-block w-fit">
                <img
                  src={form.avatar || user?.avatar || DEFAULT_AVATAR}
                  alt={user?.name || 'Profile avatar'}
                  onError={(e) => {
                    e.currentTarget.src = DEFAULT_AVATAR;
                  }}
                  className="h-24 w-24 sm:h-28 sm:w-28 rounded-3xl object-cover ring-4 ring-white dark:ring-slate-900 bg-white shadow-xl"
                />
                {isEditing && (
                  <label
                    title="Upload new photo"
                    className="absolute -bottom-1.5 -right-1.5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-crimson-600 text-white shadow-lg ring-2 ring-white dark:ring-slate-900 hover:bg-crimson-700 transition"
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

              <div className="space-y-1.5 pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                    {user?.name}
                  </h2>
                  <Badge tone="crimson">{user?.role}</Badge>
                  <Badge tone={getStatusBadgeTone(user?.status)}>{user?.status}</Badge>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-slate-400" />
                  {user?.email}
                </p>
              </div>
            </div>

            {isEditing && (
              <Badge tone="warning" className="w-fit px-3 py-1">
                Edit Mode Active
              </Badge>
            )}
          </div>

          {/* 3 Elevated Quick Summary Boxes */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/60 p-4 flex items-center gap-3.5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-crimson-100 dark:bg-crimson-950/70 text-crimson-600 dark:text-crimson-400 shrink-0 shadow-sm">
                <Droplet className="h-5 w-5 fill-current" />
              </span>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Blood Group
                </p>
                <p className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {user?.bloodGroup || 'Not Set'}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/60 p-4 flex items-center gap-3.5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-100 dark:bg-sky-950/70 text-sky-600 dark:text-sky-400 shrink-0 shadow-sm">
                <MapPin className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Service Location
                </p>
                <p className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                  {user?.district ? `${user.upazila}, ${user.district}` : 'Not Set'}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/60 p-4 flex items-center gap-3.5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 shrink-0 shadow-sm">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Account Standing
                </p>
                <p className="font-display text-base font-bold text-slate-900 dark:text-white capitalize">
                  {user?.status} {user?.role}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Profile Form Card */}
      <Card className="shadow-xl shadow-slate-200/80 dark:shadow-slate-950/80">
        <CardContent className="p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-6 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Personal &amp; Donor Details
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isEditing
                  ? 'Update your editable details below and click Save Changes.'
                  : 'Click "Edit Profile" at the top to unlock and update your information.'}
              </p>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <Label htmlFor="profile-name">Full Name</Label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    id="profile-name"
                    value={form.name}
                    disabled={!isEditing}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    className="pl-10 shadow-sm"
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
                    className="pl-10 shadow-sm"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="profile-blood">Blood Group</Label>
                <div className="relative">
                  <Droplet className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-crimson-500" />
                  <Select
                    id="profile-blood"
                    value={form.bloodGroup}
                    disabled={!isEditing}
                    onChange={(e) => setForm((p) => ({ ...p, bloodGroup: e.target.value }))}
                    className="pl-10 shadow-sm"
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
                      className="pl-10 shadow-sm"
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

              <div>
                <Label htmlFor="profile-district">District</Label>
                <Select
                  id="profile-district"
                  value={form.district}
                  disabled={!isEditing}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, district: e.target.value, upazila: '' }))
                  }
                  className="shadow-sm"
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
                  className="shadow-sm"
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

            {isEditing && (
              <div className="pt-3 flex justify-end gap-2.5">
                <Button type="button" variant="outline" onClick={handleCancel} disabled={saving}>
                  <X className="h-4 w-4" />
                  Cancel
                </Button>
                <Button type="submit" disabled={saving || uploading} className="shadow-md shadow-crimson-600/25">
                  <Save className="h-4 w-4" />
                  {saving ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
