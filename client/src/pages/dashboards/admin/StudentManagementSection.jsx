import { useCallback, useState } from 'react';
import {
  Edit2,
  Eye,
  Plus,
  Power,
  Search,
  Trash2,
} from 'lucide-react';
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
  createStudent,
  deleteStudent,
  fetchStudentAttendanceSummary,
  fetchStudents,
  getApiErrorMessage,
  toggleUserActiveStatus,
  updateStudent,
} from '../../../services/adminService';

const INITIAL_FORM = {
  name: '',
  email: '',
  password: '',
  rollNumber: '',
  department: '',
  class: '',
  year: '1',
  section: 'A',
  semester: '1',
  batch: '2026-2030',
};

/**
 * Admin Student Management CRUD, search, filtering, account toggle, and detail inspection.
 */
function StudentManagementSection({
  departments = [],
  classes = [],
  onDataChanged,
}) {
  const [banner, setBanner] = useState({ type: '', message: '' });

  // Search & filters
  const [filters, setFilters] = useState({
    q: '',
    department: '',
    year: '',
    section: '',
    page: 1,
  });

  // Add / Edit Modal
  const [formOpen, setFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  // View Details Modal
  const [detailStudent, setDetailStudent] = useState(null);
  const [detailSummary, setDetailSummary] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Confirm Dialog (delete or toggle status)
  const [confirmState, setConfirmState] = useState({
    open: false,
    mode: null,
    target: null,
    loading: false,
  });

  const fetcher = useCallback(
    () =>
      fetchStudents({
        page: filters.page,
        limit: 8,
        q: filters.q,
        department: filters.department,
        year: filters.year,
        section: filters.section,
      }),
    [filters]
  );

  const {
    data: res,
    loading,
    error: loadError,
    setError: setLoadError,
    reload: loadStudents,
  } = useAsyncFetch(fetcher, 'Failed to fetch students.');

  const students = res?.data || [];
  const pagination = res?.meta?.pagination || null;

  const openCreateModal = () => {
    setEditingStudent(null);
    setForm({
      ...INITIAL_FORM,
      department: departments[0]?._id || '',
    });
    setFormError('');
    setFormOpen(true);
  };

  const openEditModal = (student) => {
    setEditingStudent(student);
    setForm({
      name: student.user?.name || '',
      email: student.user?.email || '',
      password: '',
      rollNumber: student.rollNumber || '',
      department: student.department?._id || '',
      class: student.class?._id || '',
      year: String(student.year || 1),
      section: student.section || 'A',
      semester: String(student.semester || 1),
      batch: student.batch || '',
    });
    setFormError('');
    setFormOpen(true);
  };

  const handleSaveStudent = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFormError('');

    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        rollNumber: form.rollNumber.trim().toUpperCase(),
        department: form.department,
        class: form.class || null,
        year: Number(form.year),
        section: form.section.trim().toUpperCase(),
        semester: Number(form.semester),
        batch: form.batch.trim(),
      };

      if (editingStudent) {
        await updateStudent(editingStudent._id, payload);
        setBanner({ type: 'success', message: 'Student record updated successfully.' });
      } else {
        payload.password = form.password;
        await createStudent(payload);
        setBanner({ type: 'success', message: 'New student registered successfully.' });
      }

      setFormOpen(false);
      await loadStudents();
      onDataChanged?.();
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Could not save student record.'));
    } finally {
      setSaving(false);
    }
  };

  const handleViewDetails = async (student) => {
    setDetailStudent(student);
    setDetailSummary(null);
    setDetailLoading(true);
    try {
      const summary = await fetchStudentAttendanceSummary(student._id);
      setDetailSummary(summary);
    } catch {
      setDetailSummary(null);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleConfirmAction = async () => {
    const { mode, target } = confirmState;
    if (!target) return;

    setConfirmState((prev) => ({ ...prev, loading: true }));
    try {
      if (mode === 'delete') {
        await deleteStudent(target._id);
        setBanner({ type: 'success', message: `Deleted student ${target.rollNumber}.` });
      } else if (mode === 'toggle') {
        const nextActive = !target.user?.isActive;
        await toggleUserActiveStatus(target.user._id, nextActive);
        setBanner({
          type: 'success',
          message: `Account ${nextActive ? 'activated' : 'deactivated'} for ${target.rollNumber}.`,
        });
      }
      setConfirmState({ open: false, mode: null, target: null, loading: false });
      await loadStudents();
      onDataChanged?.();
    } catch (err) {
      setBanner({
        type: 'error',
        message: getApiErrorMessage(err, 'Action failed.'),
      });
      setConfirmState({ open: false, mode: null, target: null, loading: false });
    }
  };

  const departmentOptions = departments.map((d) => ({
    value: d._id,
    label: `${d.code} — ${d.name}`,
  }));

  const classOptions = classes
    .filter((c) => !form.department || c.department?._id === form.department)
    .map((c) => ({
      value: c._id,
      label: `${c.department?.code || ''} Yr ${c.year} Sem ${c.semester} - Sec ${c.section} (${c.batch})`,
    }));

  const columns = [
    { key: 'rollNumber', header: 'Roll No', cellClassName: 'font-semibold text-oxford' },
    {
      key: 'name',
      header: 'Student',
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
    {
      key: 'academic',
      header: 'Year / Sec',
      render: (row) => `Yr ${row.year} • Sem ${row.semester} • ${row.section}`,
    },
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
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleViewDetails(row)}
            title="View student details"
          >
            <Eye className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => openEditModal(row)}
            title="Edit student"
          >
            <Edit2 className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              setConfirmState({ open: true, mode: 'toggle', target: row, loading: false })
            }
            title={row.user?.isActive ? 'Deactivate account' : 'Activate account'}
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
            title="Delete student"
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
        title="Student Management"
        subtitle="Search, filter, enroll, edit, and manage student accounts"
        action={
          <Button variant="primary" size="sm" leftIcon={Plus} onClick={openCreateModal}>
            Add Student
          </Button>
        }
      >
        {/* Search & Filters */}
        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            leftIcon={Search}
            placeholder="Search name, email, or roll no..."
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
            placeholder="All Years"
            options={[1, 2, 3, 4].map((y) => ({ value: String(y), label: `Year ${y}` }))}
            value={filters.year}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, year: e.target.value, page: 1 }))
            }
          />
          <Input
            placeholder="Filter Section (e.g., A)"
            value={filters.section}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, section: e.target.value, page: 1 }))
            }
          />
        </div>

        {loading ? (
          <div className="py-10 text-center text-sm text-slate-500">
            Loading students from database...
          </div>
        ) : (
          <>
            <Table
              columns={columns}
              data={students}
              rowKey="_id"
              emptyMessage="No students matched your search or filters."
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

      {/* Add / Edit Student Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingStudent ? 'Edit Student Record' : 'Add New Student'}
        description="Creates both login credentials and student academic profile transactionally."
        size="lg"
      >
        <form onSubmit={handleSaveStudent} className="space-y-4">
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
            {!editingStudent && (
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
              label="Roll Number"
              required
              placeholder="e.g., 221FA04108"
              value={form.rollNumber}
              onChange={(e) => setForm({ ...form, rollNumber: e.target.value })}
            />
            <Select
              label="Department"
              required
              options={departmentOptions}
              value={form.department}
              onChange={(e) =>
                setForm({ ...form, department: e.target.value, class: '' })
              }
            />
            <Select
              label="Assigned Class (Optional)"
              placeholder="None / Select Class"
              options={classOptions}
              value={form.class}
              onChange={(e) => setForm({ ...form, class: e.target.value })}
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
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Saving...' : editingStudent ? 'Save Changes' : 'Create Student'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Student Details Modal */}
      <Modal
        isOpen={Boolean(detailStudent)}
        onClose={() => setDetailStudent(null)}
        title={detailStudent ? `${detailStudent.user?.name} (${detailStudent.rollNumber})` : ''}
        description="Student profile & live attendance overview"
        size="lg"
        footer={
          <Button variant="navy" onClick={() => setDetailStudent(null)}>
            Close
          </Button>
        }
      >
        {detailStudent && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-alabaster p-4 sm:grid-cols-3">
              <div>
                <p className="text-xs text-slate-500">Email</p>
                <p className="font-medium text-oxford break-all">{detailStudent.user?.email}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Department</p>
                <p className="font-medium text-oxford">{detailStudent.department?.name}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Academic Term</p>
                <p className="font-medium text-oxford">
                  Yr {detailStudent.year} • Sem {detailStudent.semester} • Sec {detailStudent.section}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Batch</p>
                <p className="font-medium text-oxford">{detailStudent.batch}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Account Status</p>
                <Badge variant={detailStudent.user?.isActive ? 'success' : 'danger'}>
                  {detailStudent.user?.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 p-4">
              <p className="text-sm font-semibold text-oxford">Attendance Summary</p>
              {detailLoading ? (
                <p className="mt-2 text-xs text-slate-500">Loading attendance summary...</p>
              ) : !detailSummary || detailSummary.overall.totalSessions === 0 ? (
                <p className="mt-2 text-xs text-slate-500">
                  No attendance sessions recorded for this student yet.
                </p>
              ) : (
                <div className="mt-2 space-y-2">
                  <p className="text-sm">
                    Overall:{' '}
                    <span className="font-bold text-oxford">
                      {detailSummary.overall.overallPercentage}%
                    </span>{' '}
                    ({detailSummary.overall.attendedCount} /{' '}
                    {detailSummary.overall.totalSessions} sessions)
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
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
            ? 'Delete Student Record'
            : confirmState.target?.user?.isActive
              ? 'Deactivate Student Account'
              : 'Activate Student Account'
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
            ? `Are you sure you want to permanently remove ${confirmState.target?.user?.name} (${confirmState.target?.rollNumber}) along with their attendance and marks?`
            : `Confirm account status change for ${confirmState.target?.user?.name} (${confirmState.target?.rollNumber})?`
        }
      />
    </div>
  );
}

export default StudentManagementSection;
