import { useCallback, useState } from 'react';
import { Edit2, Plus, Power, Search, Trash2 } from 'lucide-react';
import {
  AlertBanner,
  Badge,
  Button,
  Card,
  ConfirmModal,
  Input,
  Modal,
  Pagination,
  Select,
  Table,
} from '../../../components/ui';
import useAsyncFetch from '../../../hooks/useAsyncFetch';
import {
  createStaff,
  deleteStaff,
  fetchStaff,
  getApiErrorMessage,
  toggleUserActiveStatus,
  updateStaff,
} from '../../../services/adminService';

const INITIAL_FORM = {
  name: '',
  email: '',
  password: '',
  employeeId: '',
  department: '',
  designation: 'Assistant Professor',
};

/**
 * Admin Staff Management CRUD, employee ID search, department assignment, and status toggle.
 */
function StaffManagementSection({ departments = [], onDataChanged }) {
  const [banner, setBanner] = useState({ type: '', message: '' });

  const [filters, setFilters] = useState({ q: '', department: '', page: 1 });

  const [formOpen, setFormOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [confirmState, setConfirmState] = useState({
    open: false,
    mode: null,
    target: null,
    loading: false,
  });

  const fetcher = useCallback(
    () =>
      fetchStaff({
        page: filters.page,
        limit: 8,
        q: filters.q,
        department: filters.department,
      }),
    [filters]
  );

  const {
    data: res,
    loading,
    error: loadError,
    setError: setLoadError,
    reload: loadStaff,
  } = useAsyncFetch(fetcher, 'Failed to fetch staff records.');

  const staffList = res?.data || [];
  const pagination = res?.meta?.pagination || null;

  const openCreateModal = () => {
    setEditingStaff(null);
    setForm({
      ...INITIAL_FORM,
      department: departments[0]?._id || '',
    });
    setFormError('');
    setFormOpen(true);
  };

  const openEditModal = (staff) => {
    setEditingStaff(staff);
    setForm({
      name: staff.user?.name || '',
      email: staff.user?.email || '',
      password: '',
      employeeId: staff.employeeId || '',
      department: staff.department?._id || '',
      designation: staff.designation || '',
    });
    setFormError('');
    setFormOpen(true);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFormError('');

    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        employeeId: form.employeeId.trim().toUpperCase(),
        department: form.department,
        designation: form.designation.trim(),
      };

      if (editingStaff) {
        await updateStaff(editingStaff._id, payload);
        setBanner({ type: 'success', message: 'Staff profile updated successfully.' });
      } else {
        payload.password = form.password;
        await createStaff(payload);
        setBanner({ type: 'success', message: 'Staff member registered successfully.' });
      }

      setFormOpen(false);
      await loadStaff();
      onDataChanged?.();
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Could not save staff record.'));
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmAction = async () => {
    const { mode, target } = confirmState;
    if (!target) return;

    setConfirmState((prev) => ({ ...prev, loading: true }));
    try {
      if (mode === 'delete') {
        await deleteStaff(target._id);
        setBanner({ type: 'success', message: `Removed staff member ${target.employeeId}.` });
      } else if (mode === 'toggle') {
        const nextActive = !target.user?.isActive;
        await toggleUserActiveStatus(target.user._id, nextActive);
        setBanner({
          type: 'success',
          message: `Account ${nextActive ? 'activated' : 'deactivated'} for ${target.employeeId}.`,
        });
      }
      setConfirmState({ open: false, mode: null, target: null, loading: false });
      await loadStaff();
      onDataChanged?.();
    } catch (err) {
      setBanner({ type: 'error', message: getApiErrorMessage(err, 'Action failed.') });
      setConfirmState({ open: false, mode: null, target: null, loading: false });
    }
  };

  const departmentOptions = departments.map((d) => ({
    value: d._id,
    label: `${d.code} — ${d.name}`,
  }));

  const columns = [
    { key: 'employeeId', header: 'Employee ID', cellClassName: 'font-semibold text-oxford' },
    {
      key: 'name',
      header: 'Faculty Member',
      render: (row) => (
        <div>
          <p className="font-medium text-oxford">{row.user?.name}</p>
          <p className="text-xs text-slate-500">{row.user?.email}</p>
        </div>
      ),
    },
    {
      key: 'department',
      header: 'Department',
      render: (row) => row.department?.code || '—',
    },
    { key: 'designation', header: 'Designation' },
    {
      key: 'status',
      header: 'Account',
      render: (row) => (
        <Badge variant={row.user?.isActive ? 'success' : 'danger'} dot>
          {row.user?.isActive ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <Button variant="ghost" size="sm" onClick={() => openEditModal(row)} title="Edit staff">
            <Edit2 className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              setConfirmState({ open: true, mode: 'toggle', target: row, loading: false })
            }
            title={row.user?.isActive ? 'Deactivate' : 'Activate'}
          >
            <Power
              className={`h-4 w-4 ${
                row.user?.isActive ? 'text-amber-600' : 'text-emerald-600'
              }`}
            />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              setConfirmState({ open: true, mode: 'delete', target: row, loading: false })
            }
            title="Delete staff"
          >
            <Trash2 className="h-4 w-4 text-rose-600" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <AlertBanner
        type="error"
        message={loadError}
        onDismiss={() => setLoadError('')}
      />
      <AlertBanner
        type={banner.type}
        message={banner.message}
        onDismiss={() => setBanner({ type: '', message: '' })}
      />

      <Card
        title="Staff Management"
        subtitle="Register faculty, assign departments, and manage account access"
        action={
          <Button variant="primary" size="sm" leftIcon={Plus} onClick={openCreateModal}>
            Register Staff
          </Button>
        }
      >
        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            leftIcon={Search}
            placeholder="Search by employee ID, name, or designation..."
            value={filters.q}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, q: e.target.value, page: 1 }))
            }
          />
          <Select
            placeholder="All Departments"
            options={departmentOptions}
            value={filters.department}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, department: e.target.value, page: 1 }))
            }
          />
        </div>

        {loading ? (
          <div className="py-10 text-center text-sm text-slate-500">
            Loading staff directory...
          </div>
        ) : (
          <>
            <Table
              columns={columns}
              data={staffList}
              rowKey="_id"
              emptyMessage="No staff members matched your filters."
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

      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingStaff ? 'Edit Staff Member' : 'Register Faculty Staff'}
        description="Creates or updates staff credentials and department assignment."
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <AlertBanner
            type="error"
            message={formError}
            onDismiss={() => setFormError('')}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Full Name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <Input
              label="College Email"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            {!editingStaff && (
              <Input
                label="Initial Password"
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            )}
            <Input
              label="Employee ID"
              required
              placeholder="e.g., VFSTR-FAC-218"
              value={form.employeeId}
              onChange={(e) => setForm({ ...form, employeeId: e.target.value })}
            />
            <Select
              label="Department"
              required
              options={departmentOptions}
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
            />
            <Input
              label="Designation"
              required
              placeholder="e.g., Associate Professor"
              value={form.designation}
              onChange={(e) => setForm({ ...form, designation: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Saving...' : editingStaff ? 'Save Changes' : 'Register Staff'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={confirmState.open}
        onClose={() =>
          setConfirmState({ open: false, mode: null, target: null, loading: false })
        }
        onConfirm={handleConfirmAction}
        loading={confirmState.loading}
        title={
          confirmState.mode === 'delete'
            ? 'Delete Staff Member'
            : confirmState.target?.user?.isActive
              ? 'Deactivate Staff Account'
              : 'Activate Staff Account'
        }
        confirmLabel={
          confirmState.mode === 'delete'
            ? 'Delete Permanently'
            : confirmState.target?.user?.isActive
              ? 'Deactivate'
              : 'Activate'
        }
        confirmVariant={confirmState.mode === 'delete' ? 'danger' : 'navy'}
        message={
          confirmState.mode === 'delete'
            ? `Permanently delete ${confirmState.target?.user?.name} (${confirmState.target?.employeeId}) and their teaching assignments?`
            : `Confirm account status change for ${confirmState.target?.user?.name} (${confirmState.target?.employeeId})?`
        }
      />
    </div>
  );
}

export default StaffManagementSection;
