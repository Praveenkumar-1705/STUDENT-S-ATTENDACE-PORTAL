import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Save, ShieldCheck, User } from 'lucide-react';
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
 * Student Profile retrieved from MongoDB (safe display-name update + password management).
 */
function StudentProfileSection({ student, onProfileUpdated }) {
  const { user, logout, updateProfileName } = useAuth();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState(
    student?.user?.name || user?.name || ''
  );
  const [nameSaving, setNameSaving] = useState(false);
  const [nameBanner, setNameBanner] = useState({ type: '', message: '' });

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState({ type: '', message: '' });

  const handleNameSubmit = async (event) => {
    event.preventDefault();
    setNameBanner({ type: '', message: '' });
    setNameSaving(true);
    try {
      await updateProfileName(displayName);
      setNameBanner({ type: 'success', message: 'Profile name updated.' });
      onProfileUpdated?.();
    } catch (err) {
      setNameBanner({
        type: 'error',
        message: getApiErrorMessage(err, 'Failed to update profile name.'),
      });
    } finally {
      setNameSaving(false);
    }
  };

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
        message: getApiErrorMessage(err, 'Failed to update password.'),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <Card
        title="My Academic Profile"
        subtitle="Verified student information stored in MongoDB"
        className="lg:col-span-6"
      >
        <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-alabaster p-5 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs text-slate-500">Student Name</p>
            <p className="font-semibold text-oxford">
              {student?.user?.name || user?.name || '—'}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Roll Number</p>
            <p className="font-semibold text-oxford">
              {student?.rollNumber || '—'}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">College Email</p>
            <p className="font-medium text-oxford break-all">
              {student?.user?.email || user?.email || '—'}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Department</p>
            <p className="font-medium text-oxford">
              {student?.department
                ? `${student.department.code} — ${student.department.name}`
                : '—'}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Year &amp; Semester</p>
            <p className="font-medium text-oxford">
              Year {student?.year ?? '—'} &bull; Semester {student?.semester ?? '—'}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Section &amp; Batch</p>
            <p className="font-medium text-oxford">
              Section {student?.section || '—'} &bull; {student?.batch || '—'}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Class Advisor</p>
            <p className="font-medium text-oxford">
              {student?.class?.classAdvisor?.user?.name || 'Not Assigned'}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Account Status</p>
            <Badge variant={student?.user?.isActive !== false ? 'success' : 'danger'} dot>
              {student?.user?.isActive !== false ? 'Active' : 'Inactive'}
            </Badge>
          </div>
        </div>

        <form onSubmit={handleNameSubmit} className="mt-5 space-y-3 border-t border-slate-100 pt-4">
          <AlertBanner
            type={nameBanner.type}
            message={nameBanner.message}
            onDismiss={() => setNameBanner({ type: '', message: '' })}
          />
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <Input
              label="Update Display Name"
              leftIcon={User}
              required
              minLength={2}
              maxLength={100}
              containerClassName="flex-1"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
            <Button
              type="submit"
              variant="navy"
              leftIcon={Save}
              disabled={nameSaving}
            >
              {nameSaving ? 'Saving...' : 'Save Name'}
            </Button>
          </div>
        </form>

        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-gold/30 bg-gold/10 p-3.5 text-xs text-oxford">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" />
          <span>
            Enrollment details, attendance records, and examination marks cannot
            be modified by students. Contact the Registrar Office for academic
            record corrections.
          </span>
        </div>
      </Card>

      <Card
        title="Security & Password"
        subtitle="Update your portal password (invalidates prior sessions)"
        className="lg:col-span-6"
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

export default StudentProfileSection;
