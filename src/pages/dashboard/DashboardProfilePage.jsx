import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Pencil, Save, Upload, X } from 'lucide-react';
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
      toast.success('Avatar image ready!');
    } catch (err) {
      toast.error(err.message || 'Avatar upload failed.');
    } finally {
      setUploading(false);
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
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            My Profile
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            View and maintain your personal donor identity and location details.
          </p>
        </div>

        {!isEditing && (
          <Button onClick={() => setIsEditing(true)}>
            <Pencil className="h-4 w-4" />
            Edit Profile
          </Button>
        )}
      </div>

      <Card>
        <CardContent className="p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 pb-6 mb-6 border-b border-slate-100 dark:border-slate-800">
            <img
              src={form.avatar || user?.avatar || DEFAULT_AVATAR}
              alt={user?.name}
              className="h-20 w-20 rounded-2xl object-cover ring-2 ring-crimson-500/30"
            />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  {user?.name}
                </h2>
                <Badge tone="crimson">{user?.role}</Badge>
                <Badge tone={getStatusBadgeTone(user?.status)}>{user?.status}</Badge>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400">{user?.email}</p>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="profile-name">Full Name</Label>
                <Input
                  id="profile-name"
                  value={form.name}
                  disabled={!isEditing}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  required
                />
              </div>

              <div>
                <Label htmlFor="profile-email">Email Address (Uneditable)</Label>
                <Input id="profile-email" value={user?.email || ''} disabled readOnly />
              </div>

              <div>
                <Label htmlFor="profile-blood">Blood Group</Label>
                <Select
                  id="profile-blood"
                  value={form.bloodGroup}
                  disabled={!isEditing}
                  onChange={(e) => setForm((p) => ({ ...p, bloodGroup: e.target.value }))}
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

              <div>
                <Label htmlFor="profile-avatar">Avatar Image URL</Label>
                <div className="flex gap-2">
                  <Input
                    id="profile-avatar"
                    type="text"
                    value={form.avatar}
                    disabled={!isEditing}
                    onChange={(e) => setForm((p) => ({ ...p, avatar: e.target.value }))}
                    placeholder="https://..."
                  />
                  {isEditing && (
                    <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition">
                      <Upload className="h-3.5 w-3.5" />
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

              <div>
                <Label htmlFor="profile-district">District</Label>
                <Select
                  id="profile-district"
                  value={form.district}
                  disabled={!isEditing}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, district: e.target.value, upazila: '' }))
                  }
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
              <div className="pt-2 flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={handleCancel} disabled={saving}>
                  <X className="h-4 w-4" />
                  Cancel
                </Button>
                <Button type="submit" disabled={saving || uploading}>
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
