import { useCallback, useState } from 'react';
import { Edit2, Plus, Trash2, Users } from 'lucide-react';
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
  createClass,
  deleteClass,
  fetchClasses,
  fetchClassStudents,
  getApiErrorMessage,
  updateClass,
} from '../../../services/adminService';

const INITIAL_FORM = {
  department: '',
  year: '1',
  semester: '1',
  section: 'A',
  batch: '2026-2030',
  academicYear: '2026-2027',
  classAdvisor: '',
  isActive: true,
};

/**
 * Admin Class Management CRUD, roster inspection modal, filters, and pagination.
 */
function ClassManagementSection({
  departments = [],
  staffOptions = [],
  onDataChanged,
}) {
  const [banner, setBanner] = useState({ type: '', message: '' });

  const [filters, setFilters] = useState({ department: '', year: '', page: 1 });
  const [formOpen, setFormOpen] = useState(false);
  const [editingClass, setEditingClass] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [rosterModal, setRosterModal] = useState({
    open: false,
    classDoc: null,
    students: [],
    loading: false,
  });

  const [confirmDelete, setConfirmDelete] = useState({
    open: false,
    target: null,
    loading: false,
  });

  const fetcher = useCallback(
    () =>
      fetchClasses({
        page: filters.page,
        limit: 8,
        department: filters.department,
        year: filters.year,
      }),
    [filters]
  );

  const {
    data: res,
    loading,
    error: loadError,
    setError: setLoadError,
    reload: loadClasses,
  } = useAsyncFetch(fetcher, 'Failed to fetch classes.');

  const classes = res?.data || [];
  const pagination = res?.meta?.pagination || null;

  const openCreateModal = () => {
    setEditingClass(null);
    setForm({
      ...INITIAL_FORM,
      department: departments[0]?._id || '',
    });
    setFormError('');
    setFormOpen(true);
  };

  const openEditModal = (cls) => {
    setEditingClass(cls);
    setForm({
      department: cls.department?._id || '',
      year: String(cls.year || 1),
      semester: String(cls.semester || 1),
      section: cls.section || 'A',
      batch: cls.batch || '',
      academicYear: cls.academicYear || '',
      classAdvisor: cls.classAdvisor?._id || '',
      isActive: cls.isActive !== false,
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
        department: form.department,
        year: Number(form.year),
        semester: Number(form.semester),
        section: form.section.trim().toUpperCase(),
        batch: form.batch.trim(),
        academicYear: form.academicYear.trim(),
        classAdvisor: form.classAdvisor || null,
        isActive: Boolean(form.isActive),
      };

      if (editingClass) {
        await updateClass(editingClass._id, payload);
        setBanner({ type: 'success', message: 'Class updated successfully.' });
      } else {
        await createClass(payload);
        setBanner({ type: 'success', message: 'Class created successfully.' });
      }

      setFormOpen(false);
      await loadClasses();
      onDataChanged?.();
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Could not save class.'));
    } finally {
      setSaving(false);
    }
  };

  const handleViewRoster = async (cls) => {
    setRosterModal({ open: true, classDoc: cls, students: [], loading: true });
    try {
      const res = await fetchClassStudents(cls._id, { limit: 50 });
      setRosterModal({
        open: true,
        classDoc: cls,
        students: res.data || [],
        loading: false,
      });
    } catch {
      setRosterModal({ open: true, classDoc: cls, students: [], loading: false });
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete.target) return;
    setConfirmDelete((prev) => ({ ...prev, loading: true }));
    try {
      await deleteClass(confirmDelete.target._id);
      setBanner({ type: 'success', message: 'Class deleted successfully.' });
      setConfirmDelete({ open: false, target: null, loading: false });
      await loadClasses();
      onDataChanged?.();
    } catch (err) {
      setBanner({
        type: 'error',
        message: getApiErrorMessage(err, 'Could not delete class.'),
      });
      setConfirmDelete({ open: false, target: null, loading: false });
    }
  };

  const departmentOptions = departments.map((d) => ({
    value: d._id,
    label: `${d.code} — ${d.name}`,
  }));

  const columns = [
    {
      key: 'department',
      header: 'Department',
      render: (row) => (
        <span className="font-semibold text-oxford">{row.department?.code || '—'}</span>
      ),
    },
    {
      key: 'cohort',
      header: 'Class / Section',
      render: (row) => `Year ${row.year} • Sem ${row.semester} • Section ${row.section}`,
    },
    { key: 'batch', header: 'Batch' },
    { key: 'academicYear', header: 'Academic Year' },
    {
      key: 'advisor',
      header: 'Class Advisor',
      render: (row) => row.classAdvisor?.user?.name || 'Unassigned',
    },
    {
      key: 'isActive',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.isActive ? 'success' : 'neutral'} dot>
          {row.isActive ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleViewRoster(row)}
            title="View enrolled students"
          >
            <Users className="h-4 w-4" />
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
        title="Class Management"
        subtitle="Manage year, semester, section cohorts, and class advisors"
        action={
          <Button variant="primary" size="sm" leftIcon={Plus} onClick={openCreateModal}>
            Create Class
          </Button>
        }
      >
        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Select
            placeholder="All Departments"
            options={departmentOptions}
            value={filters.department}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, department: e.target.value, page: 1 }))
            }
          />
          <Select
            placeholder="All Years"
            options={[1, 2, 3, 4].map((y) => ({ value: String(y), label: `Year ${y}` }))}
            value={filters.year}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, year: e.target.value, page: 1 }))
            }
          />
        </div>

        {loading ? (
          <div className="py-10 text-center text-sm text-slate-500">
            Loading classes...
          </div>
        ) : (
          <>
            <Table
              columns={columns}
              data={classes}
              rowKey="_id"
              emptyMessage="No classes configured yet."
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
        title={editingClass ? 'Edit Class' : 'Create Class'}
        description="Configure academic section and optional faculty class advisor."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <AlertBanner type="error" message={formError} onDismiss={() => setFormError('')} />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Department"
              required
              options={departmentOptions}
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
            />
            <Select
              label="Class Advisor (Optional)"
              placeholder="Unassigned"
              options={staffOptions}
              value={form.classAdvisor}
              onChange={(e) => setForm({ ...form, classAdvisor: e.target.value })}
            />
            <Input
              label="Year"
              type="number"
              min={1}
              max={6}
              required
              value={form.year}
              onChange={(e) => setForm({ ...form, year: e.target.value })}
            />
            <Input
              label="Semester"
              type="number"
              min={1}
              max={12}
              required
              value={form.semester}
              onChange={(e) => setForm({ ...form, semester: e.target.value })}
            />
            <Input
              label="Section"
              required
              placeholder="A"
              value={form.section}
              onChange={(e) => setForm({ ...form, section: e.target.value })}
            />
            <Input
              label="Batch"
              required
              placeholder="2023-2027"
              value={form.batch}
              onChange={(e) => setForm({ ...form, batch: e.target.value })}
            />
            <Input
              label="Academic Year"
              required
              placeholder="2026-2027"
              value={form.academicYear}
              onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Saving...' : editingClass ? 'Save Changes' : 'Create Class'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={rosterModal.open}
        onClose={() =>
          setRosterModal({ open: false, classDoc: null, students: [], loading: false })
        }
        title={
          rosterModal.classDoc
            ? `Enrolled Roster — ${rosterModal.classDoc.department?.code} Yr ${rosterModal.classDoc.year} Sec ${rosterModal.classDoc.section}`
            : ''
        }
        size="lg"
        footer={
          <Button
            variant="navy"
            onClick={() =>
              setRosterModal({ open: false, classDoc: null, students: [], loading: false })
            }
          >
            Close
          </Button>
        }
      >
        {rosterModal.loading ? (
          <p className="py-6 text-center text-sm text-slate-500">Loading roster...</p>
        ) : rosterModal.students.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            No students are currently assigned to this class.
          </p>
        ) : (
          <Table
            columns={[
              { key: 'rollNumber', header: 'Roll No', cellClassName: 'font-semibold text-oxford' },
              { key: 'name', header: 'Name', render: (r) => r.user?.name },
              { key: 'email', header: 'Email', render: (r) => r.user?.email },
            ]}
            data={rosterModal.students}
            rowKey="_id"
          />
        )}
      </Modal>

      <ConfirmModal
        isOpen={confirmDelete.open}
        onClose={() => setConfirmDelete({ open: false, target: null, loading: false })}
        onConfirm={handleDelete}
        loading={confirmDelete.loading}
        title="Delete Class"
        confirmLabel="Delete"
        message="Delete this class configuration? Classes referenced by students or staff assignments cannot be deleted."
      />
    </div>
  );
}

export default ClassManagementSection;
