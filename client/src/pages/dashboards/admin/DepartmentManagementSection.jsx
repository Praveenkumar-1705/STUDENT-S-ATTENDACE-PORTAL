import { useCallback, useState } from 'react';
import { Edit2, Eye, Plus, Search, Trash2 } from 'lucide-react';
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
  createDepartment,
  deleteDepartment,
  fetchDepartments,
  getApiErrorMessage,
  updateDepartment,
} from '../../../services/adminService';

const INITIAL_FORM = {
  name: '',
  code: '',
  hod: '',
  description: '',
  isActive: true,
};

/**
 * Admin Department Management CRUD, inspection modal, search, and pagination.
 */
function DepartmentManagementSection({ staffOptions = [], onDataChanged }) {
  const [banner, setBanner] = useState({ type: '', message: '' });

  const [filters, setFilters] = useState({ q: '', page: 1 });
  const [formOpen, setFormOpen] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [detailDept, setDetailDept] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState({
    open: false,
    target: null,
    loading: false,
  });

  const fetcher = useCallback(
    () =>
      fetchDepartments({
        page: filters.page,
        limit: 8,
        q: filters.q,
      }),
    [filters]
  );

  const {
    data: res,
    loading,
    error: loadError,
    setError: setLoadError,
    reload: loadDepartments,
  } = useAsyncFetch(fetcher, 'Failed to fetch departments.');

  const departments = res?.data || [];
  const pagination = res?.meta?.pagination || null;

  const openCreateModal = () => {
    setEditingDept(null);
    setForm(INITIAL_FORM);
    setFormError('');
    setFormOpen(true);
  };

  const openEditModal = (dept) => {
    setEditingDept(dept);
    setForm({
      name: dept.name || '',
      code: dept.code || '',
      hod: dept.hod?._id || '',
      description: dept.description || '',
      isActive: dept.isActive !== false,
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
        code: form.code.trim().toUpperCase(),
        hod: form.hod || null,
        description: form.description.trim(),
        isActive: Boolean(form.isActive),
      };

      if (editingDept) {
        await updateDepartment(editingDept._id, payload);
        setBanner({ type: 'success', message: 'Department updated successfully.' });
      } else {
        await createDepartment(payload);
        setBanner({ type: 'success', message: 'Department created successfully.' });
      }

      setFormOpen(false);
      await loadDepartments();
      onDataChanged?.();
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Could not save department.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete.target) return;
    setConfirmDelete((prev) => ({ ...prev, loading: true }));
    try {
      await deleteDepartment(confirmDelete.target._id);
      setBanner({
        type: 'success',
        message: `Department ${confirmDelete.target.code} deleted.`,
      });
      setConfirmDelete({ open: false, target: null, loading: false });
      await loadDepartments();
      onDataChanged?.();
    } catch (err) {
      setBanner({
        type: 'error',
        message: getApiErrorMessage(err, 'Could not delete department.'),
      });
      setConfirmDelete({ open: false, target: null, loading: false });
    }
  };

  const columns = [
    { key: 'code', header: 'Code', cellClassName: 'font-semibold text-oxford' },
    { key: 'name', header: 'Department Name' },
    {
      key: 'hod',
      header: 'Head of Department',
      render: (row) => row.hod?.user?.name || 'Unassigned',
    },
    {
      key: 'isActive',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.isActive ? 'success' : 'neutral'} dot>
          {row.isActive ? 'Active' : 'Archived'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <Button variant="ghost" size="sm" onClick={() => setDetailDept(row)} title="View details">
            <Eye className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => openEditModal(row)} title="Edit">
            <Edit2 className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setConfirmDelete({ open: true, target: row, loading: false })}
            title="Delete"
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
        title="Department Management"
        subtitle="Create, edit, and inspect academic departments"
        action={
          <Button variant="primary" size="sm" leftIcon={Plus} onClick={openCreateModal}>
            Create Department
          </Button>
        }
      >
        <div className="mb-5 max-w-sm">
          <Input
            leftIcon={Search}
            placeholder="Search department name or code..."
            value={filters.q}
            onChange={(e) => setFilters({ q: e.target.value, page: 1 })}
          />
        </div>

        {loading ? (
          <div className="py-10 text-center text-sm text-slate-500">
            Loading departments...
          </div>
        ) : (
          <>
            <Table
              columns={columns}
              data={departments}
              rowKey="_id"
              emptyMessage="No departments created yet."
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
        title={editingDept ? 'Edit Department' : 'Create Department'}
        description="Configure academic department identity and optional HOD."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <AlertBanner type="error" message={formError} onDismiss={() => setFormError('')} />

          <Input
            label="Department Name"
            required
            placeholder="e.g., Computer Science & Engineering"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Department Code"
              required
              placeholder="e.g., CSE"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
            />
            <Select
              label="Head of Department (Optional)"
              placeholder="Unassigned"
              options={staffOptions}
              value={form.hod}
              onChange={(e) => setForm({ ...form, hod: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="dept-desc" className="block text-sm font-medium text-oxford">
              Description
            </label>
            <textarea
              id="dept-desc"
              rows={3}
              placeholder="Department overview or academic focus..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-deep focus:border-oxford focus:outline-none focus:ring-2 focus:ring-oxford/15"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-oxford"
            />
            Department is active
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Saving...' : editingDept ? 'Save Changes' : 'Create Department'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(detailDept)}
        onClose={() => setDetailDept(null)}
        title={detailDept ? `${detailDept.code} — ${detailDept.name}` : ''}
        description="Department details"
        footer={
          <Button variant="navy" onClick={() => setDetailDept(null)}>
            Close
          </Button>
        }
      >
        {detailDept && (
          <div className="space-y-3">
            <div className="rounded-xl border border-slate-200 bg-alabaster p-4 space-y-2">
              <p className="text-xs text-slate-500">Head of Department</p>
              <p className="font-semibold text-oxford">
                {detailDept.hod?.user?.name
                  ? `${detailDept.hod.user.name} (${detailDept.hod.employeeId})`
                  : 'Not assigned'}
              </p>
              <p className="text-xs text-slate-500 pt-2">Description</p>
              <p className="text-sm text-slate-700">
                {detailDept.description || 'No description provided.'}
              </p>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmModal
        isOpen={confirmDelete.open}
        onClose={() => setConfirmDelete({ open: false, target: null, loading: false })}
        onConfirm={handleDelete}
        loading={confirmDelete.loading}
        title="Delete Department"
        confirmLabel="Delete"
        message={`Delete department ${confirmDelete.target?.name} (${confirmDelete.target?.code})? Departments with assigned students, staff, or subjects cannot be deleted.`}
      />
    </div>
  );
}

export default DepartmentManagementSection;
