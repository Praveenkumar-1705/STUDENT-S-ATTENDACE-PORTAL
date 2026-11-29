import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import {
  AlertBanner,
  Badge,
  Button,
  Card,
  Input,
} from '../../../components/ui';
import { useAuth } from '../../../context/useAuth';
import {
  changePasswordRequest,
  getApiErrorMessage,
} from '../../../services/adminService';

/**
 * Staff Profile & Password Update section.
 */
function StaffProfileSection() {
  const { user, profile, logout } = useAuth();
  const navigate = useNavigate();

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState({ type: '', message: '' });

  const handlePasswordChange = async (event) => {
    event.preventDefault();
    setBanner({ type: '', message: '' });

    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setBanner({ type: 'error', message: 'New passwords do not match.' });
      return;
    }

    setSaving(true);
    try {
      await changePasswordRequest({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      setBanner({
        type: 'success',
        message: 'Password updated. Redirecting to login...',
      });
      setTimeout(async () => {
        await logout();
        navigate('/login', { replace: true });
      }, 1200);
    } catch (err) {
      setBanner({
        type: 'error',
        message: getApiErrorMessage(err, 'Failed to change password.'),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <Card
        title="Faculty Profile"
        subtitle="Verified institutional credentials"
        className="lg:col-span-5"
      >
        <div className="space-y-3 rounded-xl border border-slate-200 bg-alabaster p-4 text-sm">
          <div>
            <p className="text-xs text-slate-500">Full Name</p>
            <p className="font-semibold text-oxford">{user?.name}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Employee ID</p>
            <p className="font-semibold text-oxford">{profile?.employeeId || '—'}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">College Email</p>
            <p className="font-medium text-oxford">{user?.email}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Department</p>
            <p className="font-medium text-oxford">
              {profile?.department?.name || '—'}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Designation</p>
            <Badge variant="gold">{profile?.designation || 'Faculty'}</Badge>
          </div>
        </div>
      </Card>

      <Card
        title="Change Password"
        subtitle="Changing your password clears active session cookies."
        className="lg:col-span-7"
      >
        <form onSubmit={handlePasswordChange} className="space-y-4">
          <AlertBanner
            type={banner.type}
            message={banner.message}
            onDismiss={() => setBanner({ type: '', message: '' })}
          />
          <Input
            label="Current Password"
            type="password"
            leftIcon={Lock}
            required
            value={pwForm.currentPassword}
            onChange={(e) =>
              setPwForm({ ...pwForm, currentPassword: e.target.value })
            }
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="New Password"
              type="password"
              leftIcon={Lock}
              required
              minLength={6}
              value={pwForm.newPassword}
              onChange={(e) =>
                setPwForm({ ...pwForm, newPassword: e.target.value })
              }
            />
            <Input
              label="Confirm New Password"
              type="password"
              leftIcon={Lock}
              required
              minLength={6}
              value={pwForm.confirmPassword}
              onChange={(e) =>
                setPwForm({ ...pwForm, confirmPassword: e.target.value })
              }
            />
          </div>
          <div className="flex justify-end">
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Updating...' : 'Update Password'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

export default StaffProfileSection;
