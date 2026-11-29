import { useCallback, useState } from 'react';
import { Edit2, Plus, Search, Trash2 } from 'lucide-react';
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
  createSubject,
  deleteSubject,
  fetchSubjects,
  getApiErrorMessage,
  updateSubject,
} from '../../../services/adminService';

const INITIAL_FORM = {
  subjectName: '',
  subjectCode: '',
  department: '',
  semester: '1',
  credits: '4',
  isActive: true,
};

/**
 * Admin Subject Management CRUD with subject codes, semester, credits, search, and pagination.
 */
function SubjectManagementSection({ departments = [], onDataChanged }) {
  const [banner, setBanner] = useState({ type: '', message: '' });

  const [filters, setFilters] = useState({ q: '', department: '', semester: '', page: 1 });
  const [formOpen, setFormOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [confirmDelete, setConfirmDelete] = useState({
    open: false,
    target: null,
    loading: false,
  });

  const fetcher = useCallback(
    () =>
      fetchSubjects({
        page: filters.page,
        limit: 8,
        q: filters.q,
        department: filters.department,
        semester: filters.semester,
      }),
    [filters]
  );

  const {
    data: res,
    loading,
    error: loadError,
    setError: setLoadError,
    reload: loadSubjects,
  } = useAsyncFetch(fetcher, 'Failed to fetch subjects.');

  const subjects = res?.data || [];
  const pagination = res?.meta?.pagination || null;

  const openCreateModal = () => {
    setEditingSubject(null);
    setForm({
      ...INITIAL_FORM,
      department: departments[0]?._id || '',
    });
    setFormError('');
    setFormOpen(true);
  };

  const openEditModal = (subject) => {
    setEditingSubject(subject);
    setForm({
      subjectName: subject.subjectName || '',
      subjectCode: subject.subjectCode || '',
      department: subject.department?._id || '',
      semester: String(subject.semester || 1),
      credits: String(subject.credits ?? 3),
      isActive: subject.isActive !== false,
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
        subjectName: form.subjectName.trim(),
        subjectCode: form.subjectCode.trim().toUpperCase(),
        department: form.department,
        semester: Number(form.semester),
        credits: Number(form.credits),
        isActive: Boolean(form.isActive),
      };

      if (editingSubject) {
        await updateSubject(editingSubject._id, payload);
        setBanner({ type: 'success', message: 'Subject updated successfully.' });
      } else {
        await createSubject(payload);
        setBanner({ type: 'success', message: 'Subject added successfully.' });
      }

      setFormOpen(false);
      await loadSubjects();
      onDataChanged?.();
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Could not save subject.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete.target) return;
    setConfirmDelete((prev) => ({ ...prev, loading: true }));
    try {
      await deleteSubject(confirmDelete.target._id);
      setBanner({
        type: 'success',
        message: `Subject ${confirmDelete.target.subjectCode} deleted.`,
      });
      setConfirmDelete({ open: false, target: null, loading: false });
      await loadSubjects();
      onDataChanged?.();
    } catch (err) {
      setBanner({
        type: 'error',
        message: getApiErrorMessage(err, 'Could not delete subject.'),
      });
      setConfirmDelete({ open: false, target: null, loading: false });
    }
  };

  const departmentOptions = departments.map((d) => ({
    value: d._id,
    label: `${d.code} — ${d.name}`,
  }));

  const columns = [
    { key: 'subjectCode', header: 'Code', cellClassName: 'font-semibold text-oxford' },
    { key: 'subjectName', header: 'Subject Title' },
    {
      key: 'department',
      header: 'Department',
      render: (row) => row.department?.code || '—',
    },
    { key: 'semester', header: 'Semester', render: (row) => `Sem ${row.semester}` },
    { key: 'credits', header: 'Credits' },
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
        title="Subject Management"
        subtitle="Manage curriculum subjects, codes, semesters, and credits"
        action={
          <Button variant="primary" size="sm" leftIcon={Plus} onClick={openCreateModal}>
            Add Subject
          </Button>
        }
      >
        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Input
            leftIcon={Search}
            placeholder="Search subject name or code..."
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
          <Select
            placeholder="All Semesters"
            options={[1, 2, 3, 4, 5, 6, 7, 8].map((s) => ({
              value: String(s),
              label: `Semester ${s}`,
            }))}
            value={filters.semester}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, semester: e.target.value, page: 1 }))
            }
          />
        </div>

        {loading ? (
          <div className="py-10 text-center text-sm text-slate-500">
            Loading subjects...
          </div>
        ) : (
          <>
            <Table
              columns={columns}
              data={subjects}
              rowKey="_id"
              emptyMessage="No subjects found."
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
        title={editingSubject ? 'Edit Subject' : 'Add Subject'}
        description="Configure subject code, department, semester, and credit weightage."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <AlertBanner type="error" message={formError} onDismiss={() => setFormError('')} />

          <Input
            label="Subject Name"
            required
            placeholder="e.g., Operating Systems"
            value={form.subjectName}
            onChange={(e) => setForm({ ...form, subjectName: e.target.value })}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Subject Code"
              required
              placeholder="e.g., 22CS301"
              value={form.subjectCode}
              onChange={(e) => setForm({ ...form, subjectCode: e.target.value })}
            />
            <Select
              label="Department"
              required
              options={departmentOptions}
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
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
              label="Credits"
              type="number"
              step="0.5"
              min={0}
              max={10}
              required
              value={form.credits}
              onChange={(e) => setForm({ ...form, credits: e.target.value })}
            />
          </div>

          <label className="inline-flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-oxford"
            />
            Subject is active
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Saving...' : editingSubject ? 'Save Changes' : 'Add Subject'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={confirmDelete.open}
        onClose={() => setConfirmDelete({ open: false, target: null, loading: false })}
        onConfirm={handleDelete}
        loading={confirmDelete.loading}
        title="Delete Subject"
        confirmLabel="Delete"
        message={`Delete subject ${confirmDelete.target?.subjectCode} — ${confirmDelete.target?.subjectName}? Subjects with existing attendance or marks cannot be removed.`}
      />
    </div>
  );
}

export default SubjectManagementSection;
