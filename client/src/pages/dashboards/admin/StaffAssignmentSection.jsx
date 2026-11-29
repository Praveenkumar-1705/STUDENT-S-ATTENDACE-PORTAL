import { useCallback, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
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
  createAssignment,
  deleteAssignment,
  fetchAssignments,
  getApiErrorMessage,
} from '../../../services/adminService';

const INITIAL_FORM = {
  staff: '',
  subject: '',
  class: '',
  academicYear: '2026-2027',
  setAsClassAdvisor: false,
};

/**
 * Admin Staff Assignments management: maps faculty to subjects and class sections.
 */
function StaffAssignmentSection({
  staffOptions = [],
  subjectOptions = [],
  classOptions = [],
}) {
  const [banner, setBanner] = useState({ type: '', message: '' });

  const [filters, setFilters] = useState({ staff: '', subject: '', page: 1 });
  const [formOpen, setFormOpen] = useState(false);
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
      fetchAssignments({
        page: filters.page,
        limit: 8,
        staff: filters.staff,
        subject: filters.subject,
      }),
    [filters]
  );

  const {
    data: res,
    loading,
    error: loadError,
    setError: setLoadError,
    reload: loadAssignments,
  } = useAsyncFetch(fetcher, 'Failed to fetch staff assignments.');

  const assignments = res?.data || [];
  const pagination = res?.meta?.pagination || null;

  const openCreateModal = () => {
    setForm({
      staff: staffOptions[0]?.value || '',
      subject: subjectOptions[0]?.value || '',
      class: classOptions[0]?.value || '',
      academicYear: '2026-2027',
      setAsClassAdvisor: false,
    });
    setFormError('');
    setFormOpen(true);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFormError('');

    try {
      await createAssignment({
        staff: form.staff,
        subject: form.subject,
        class: form.class,
        academicYear: form.academicYear.trim(),
        setAsClassAdvisor: Boolean(form.setAsClassAdvisor),
      });
      setBanner({ type: 'success', message: 'Staff assigned to subject & class successfully.' });
      setFormOpen(false);
      await loadAssignments();
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Could not create staff assignment.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete.target) return;
    setConfirmDelete((prev) => ({ ...prev, loading: true }));
    try {
      await deleteAssignment(confirmDelete.target._id);
      setBanner({ type: 'success', message: 'Assignment removed successfully.' });
      setConfirmDelete({ open: false, target: null, loading: false });
      await loadAssignments();
    } catch (err) {
      setBanner({
        type: 'error',
        message: getApiErrorMessage(err, 'Could not remove assignment.'),
      });
      setConfirmDelete({ open: false, target: null, loading: false });
    }
  };

  const columns = [
    {
      key: 'staff',
      header: 'Faculty Member',
      render: (row) => (
        <div>
          <p className="font-semibold text-oxford">{row.staff?.user?.name || '—'}</p>
          <p className="text-xs text-slate-500">{row.staff?.employeeId}</p>
        </div>
      ),
    },
    {
      key: 'subject',
      header: 'Assigned Subject',
      render: (row) => (
        <div>
          <p className="font-medium text-oxford">{row.subject?.subjectCode}</p>
          <p className="text-xs text-slate-500">{row.subject?.subjectName}</p>
        </div>
      ),
    },
    {
      key: 'class',
      header: 'Class / Section',
      render: (row) =>
        row.class
          ? `${row.class.department?.code || ''} Yr ${row.class.year} • Sem ${row.class.semester} • Sec ${row.class.section}`
          : '—',
    },
    { key: 'academicYear', header: 'Academic Year' },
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
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setConfirmDelete({ open: true, target: row, loading: false })}
          title="Remove assignment"
        >
          <Trash2 className="h-4 w-4 text-rose-600" />
        </Button>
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
        title="Staff Assignments"
        subtitle="Assign faculty to subjects, classes, and sections"
        action={
          <Button variant="primary" size="sm" leftIcon={Plus} onClick={openCreateModal}>
            Assign Staff
          </Button>
        }
      >
        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Select
            placeholder="Filter by Staff"
            options={staffOptions}
            value={filters.staff}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, staff: e.target.value, page: 1 }))
            }
          />
          <Select
            placeholder="Filter by Subject"
            options={subjectOptions}
            value={filters.subject}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, subject: e.target.value, page: 1 }))
            }
          />
        </div>

        {loading ? (
          <div className="py-10 text-center text-sm text-slate-500">
            Loading staff assignments...
          </div>
        ) : (
          <>
            <Table
              columns={columns}
              data={assignments}
              rowKey="_id"
              emptyMessage="No staff assignments found."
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
        title="Assign Staff to Subject & Class"
        description="Grants faculty permission to manage attendance and marks for the selected section."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <AlertBanner type="error" message={formError} onDismiss={() => setFormError('')} />

          <Select
            label="Faculty Member"
            required
            options={staffOptions}
            value={form.staff}
            onChange={(e) => setForm({ ...form, staff: e.target.value })}
          />
          <Select
            label="Subject"
            required
            options={subjectOptions}
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
          />
          <Select
            label="Class & Section"
            required
            options={classOptions}
            value={form.class}
            onChange={(e) => setForm({ ...form, class: e.target.value })}
          />
          <Input
            label="Academic Year"
            required
            placeholder="2026-2027"
            value={form.academicYear}
            onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
          />

          <label className="inline-flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={form.setAsClassAdvisor}
              onChange={(e) =>
                setForm({ ...form, setAsClassAdvisor: e.target.checked })
              }
              className="h-4 w-4 rounded border-slate-300 text-oxford"
            />
            Also set as Class Advisor (transactional update)
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Assigning...' : 'Create Assignment'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={confirmDelete.open}
        onClose={() => setConfirmDelete({ open: false, target: null, loading: false })}
        onConfirm={handleDelete}
        loading={confirmDelete.loading}
        title="Remove Staff Assignment"
        confirmLabel="Remove"
        message={`Remove ${confirmDelete.target?.staff?.user?.name || 'this staff member'} from ${confirmDelete.target?.subject?.subjectCode || 'this subject'}?`}
      />
    </div>
  );
}

export default StaffAssignmentSection;
