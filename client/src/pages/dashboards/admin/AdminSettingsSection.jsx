import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Power, Search } from 'lucide-react';
import {
  AlertBanner,
  Badge,
  Button,
  Card,
  ConfirmModal,
  Input,
  Pagination,
  Select,
  Table,
} from '../../../components/ui';
import { useAuth } from '../../../context/useAuth';
import useAsyncFetch from '../../../hooks/useAsyncFetch';
import {
  changePasswordRequest,
  fetchUsers,
  getApiErrorMessage,
  toggleUserActiveStatus,
} from '../../../services/adminService';

/**
 * Admin Settings: Password update (invalidating older JWT sessions) and User account directory.
 */
function AdminSettingsSection() {
  const { user: currentUser, logout } = useAuth();
  const navigate = useNavigate();

  // Password Change
  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [pwSaving, setPwSaving] = useState(false);
  const [pwBanner, setPwBanner] = useState({ type: '', message: '' });

  // User Accounts Table
  const [filters, setFilters] = useState({ q: '', role: '', page: 1 });
  const [usersBanner, setUsersBanner] = useState({ type: '', message: '' });
  const [confirmToggle, setConfirmToggle] = useState({
    open: false,
    target: null,
    loading: false,
  });

  const fetcher = useCallback(
    () =>
      fetchUsers({
        page: filters.page,
        limit: 8,
        q: filters.q,
        role: filters.role,
      }),
    [filters]
  );

  const {
    data: res,
    loading: loadingUsers,
    error: usersLoadError,
    setError: setUsersLoadError,
    reload: loadUsers,
  } = useAsyncFetch(fetcher, 'Failed to fetch user accounts.');

  const users = res?.data || [];
  const pagination = res?.meta?.pagination || null;

  const handlePasswordChange = async (event) => {
    event.preventDefault();
    setPwBanner({ type: '', message: '' });

    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwBanner({ type: 'error', message: 'New passwords do not match.' });
      return;
    }

    setPwSaving(true);
    try {
      await changePasswordRequest({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      setPwBanner({
        type: 'success',
        message: 'Password updated. Redirecting to login...',
      });
      setTimeout(async () => {
        await logout();
        navigate('/login', { replace: true });
      }, 1200);
    } catch (err) {
      setPwBanner({
        type: 'error',
        message: getApiErrorMessage(err, 'Could not update password.'),
      });
    } finally {
      setPwSaving(false);
    }
  };

  const handleToggleUser = async () => {
    const target = confirmToggle.target;
    if (!target) return;

    setConfirmToggle((prev) => ({ ...prev, loading: true }));
    try {
      await toggleUserActiveStatus(target._id, !target.isActive);
      setUsersBanner({
        type: 'success',
        message: `Account ${!target.isActive ? 'activated' : 'deactivated'} for ${target.email}.`,
      });
      setConfirmToggle({ open: false, target: null, loading: false });
      await loadUsers();
    } catch (err) {
      setUsersBanner({
        type: 'error',
        message: getApiErrorMessage(err, 'Could not update account status.'),
      });
      setConfirmToggle({ open: false, target: null, loading: false });
    }
  };

  const userColumns = [
    { key: 'name', header: 'Name', cellClassName: 'font-medium text-oxford' },
    { key: 'email', header: 'Email' },
    {
      key: 'role',
      header: 'Role',
      render: (row) => (
        <Badge variant={row.role === 'admin' ? 'gold' : 'navy'}>
          {row.role}
        </Badge>
      ),
    },
    {
      key: 'isActive',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.isActive ? 'success' : 'danger'} dot>
          {row.isActive ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Access',
      render: (row) => (
        <Button
          variant="ghost"
          size="sm"
          disabled={String(row._id) === String(currentUser?._id)}
          onClick={() => setConfirmToggle({ open: true, target: row, loading: false })}
          title={row.isActive ? 'Deactivate user' : 'Activate user'}
        >
          <Power
            className={`h-4 w-4 ${
              row.isActive ? 'text-amber-600' : 'text-emerald-600'
            }`}
          />
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card
          title="Administrator Account"
          subtitle="Authenticated portal session details"
          className="lg:col-span-5"
        >
          <div className="space-y-3 rounded-xl border border-slate-200 bg-alabaster p-4 text-sm">
            <div>
              <p className="text-xs text-slate-500">Full Name</p>
              <p className="font-semibold text-oxford">{currentUser?.name}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Email</p>
              <p className="font-medium text-oxford">{currentUser?.email}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Role</p>
              <Badge variant="gold">{currentUser?.role}</Badge>
            </div>
          </div>
        </Card>

        <Card
          title="Change Security Password"
          subtitle="Updating your password clears active session cookies."
          className="lg:col-span-7"
        >
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <AlertBanner
              type={pwBanner.type}
              message={pwBanner.message}
              onDismiss={() => setPwBanner({ type: '', message: '' })}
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
              <Button type="submit" variant="primary" disabled={pwSaving}>
                {pwSaving ? 'Updating...' : 'Update Password'}
              </Button>
            </div>
          </form>
        </Card>
      </div>

      <AlertBanner
        type="error"
        message={usersLoadError}
        onDismiss={() => setUsersLoadError('')}
      />
      <AlertBanner
        type={usersBanner.type}
        message={usersBanner.message}
        onDismiss={() => setUsersBanner({ type: '', message: '' })}
      />

      <Card
        title="Portal User Accounts"
        subtitle="Manage account activation across Students, Staff, and Admins"
      >
        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            leftIcon={Search}
            placeholder="Search user name or email..."
            value={filters.q}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, q: e.target.value, page: 1 }))
            }
          />
          <Select
            placeholder="All Roles"
            options={[
              { value: 'student', label: 'Student' },
              { value: 'staff', label: 'Staff' },
              { value: 'admin', label: 'Admin' },
            ]}
            value={filters.role}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, role: e.target.value, page: 1 }))
            }
          />
        </div>

        {loadingUsers ? (
          <div className="py-10 text-center text-sm text-slate-500">
            Loading user accounts...
          </div>
        ) : (
          <>
            <Table
              columns={userColumns}
              data={users}
              rowKey="_id"
              emptyMessage="No user accounts found."
            />
            <Pagination
              pagination={pagination}
              onPageChange={(nextPage) =>
                setFilters((prev) => ({ ...prev, page: nextPage }))
              }
            />
          </>
        )}
      </Card>

      <ConfirmModal
        isOpen={confirmToggle.open}
        onClose={() =>
          setConfirmToggle({ open: false, target: null, loading: false })
        }
        onConfirm={handleToggleUser}
        loading={confirmToggle.loading}
        title={
          confirmToggle.target?.isActive
            ? 'Deactivate User Account'
            : 'Activate User Account'
        }
        confirmLabel={confirmToggle.target?.isActive ? 'Deactivate' : 'Activate'}
        confirmVariant="navy"
        message={`Confirm account status change for ${confirmToggle.target?.name} (${confirmToggle.target?.email})?`}
      />
    </div>
  );
}

export default AdminSettingsSection;
