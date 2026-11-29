import { useCallback, useMemo, useState } from 'react';
import { Download, Edit2 } from 'lucide-react';
import {
  AlertBanner,
  Badge,
  Button,
  Card,
  Input,
  LoadingState,
  Modal,
  Pagination,
  Select,
  Table,
} from '../../../components/ui';
import { useToast } from '../../../context/useToast';
import useAsyncFetch from '../../../hooks/useAsyncFetch';
import { getApiErrorMessage } from '../../../services/adminService';
import {
  fetchStaffMarksHistory,
  updateMarkRecord,
} from '../../../services/staffService';
import { exportToCsv } from '../../../utils/csvExport';

const EXAM_OPTIONS = [
  'Mid-1',
  'Mid-2',
  'Assignment',
  'Lab Internal',
  'Semester End',
  'Quiz',
].map((t) => ({ value: t, label: t }));

/**
 * Staff Marks History with filtering, pagination, and authorized score updates.
 */
function StaffMarksHistorySection({ assignments = [] }) {
  const { showToast } = useToast();
  const [filters, setFilters] = useState({
    subject: '',
    examinationType: '',
    page: 1,
  });
  const [banner, setBanner] = useState({ type: '', message: '' });

  const [editingMark, setEditingMark] = useState(null);
  const [editForm, setEditForm] = useState({
    marksObtained: '',
    maxMarks: '',
    remarks: '',
  });
  const [saving, setSaving] = useState(false);

  const fetcher = useCallback(
    () =>
      fetchStaffMarksHistory({
        page: filters.page,
        limit: 10,
        subject: filters.subject,
        examinationType: filters.examinationType,
      }),
    [filters]
  );

  const {
    data: res,
    loading,
    error,
    setError,
    reload,
  } = useAsyncFetch(fetcher, 'Failed to load marks history.');

  const marks = res?.data || [];
  const pagination = res?.meta?.pagination || null;

  const subjectOptions = useMemo(() => {
    const map = new Map();
    for (const a of assignments) {
      if (a.subject?._id && !map.has(a.subject._id)) {
        map.set(a.subject._id, {
          value: a.subject._id,
          label: `${a.subject.subjectCode} — ${a.subject.subjectName}`,
        });
      }
    }
    return Array.from(map.values());
  }, [assignments]);

  const openEditModal = (row) => {
    setEditingMark(row);
    setEditForm({
      marksObtained: String(row.marksObtained),
      maxMarks: String(row.maxMarks),
      remarks: row.remarks || '',
    });
  };

  const handleUpdate = async (event) => {
    event.preventDefault();
    if (!editingMark) return;

    const obtained = Number(editForm.marksObtained);
    const max = Number(editForm.maxMarks);
    if (obtained < 0 || obtained > max) {
      setBanner({
        type: 'error',
        message: `Marks obtained (${obtained}) must be between 0 and ${max}.`,
      });
      return;
    }

    setSaving(true);
    try {
      await updateMarkRecord(editingMark._id, {
        marksObtained: obtained,
        maxMarks: max,
        remarks: editForm.remarks.trim(),
      });
      setBanner({
        type: 'success',
        message: `Updated ${editingMark.examinationType} marks for ${editingMark.student?.rollNumber}.`,
      });
      setEditingMark(null);
      reload();
    } catch (err) {
      setBanner({
        type: 'error',
        message: getApiErrorMessage(err, 'Failed to update marks record.'),
      });
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      key: 'student',
      header: 'Student',
      render: (row) => (
        <div>
          <p className="font-semibold text-oxford">{row.student?.rollNumber}</p>
          <p className="text-xs text-slate-500">{row.student?.user?.name}</p>
        </div>
      ),
    },
    {
      key: 'subject',
      header: 'Subject',
      render: (row) => `${row.subject?.subjectCode || ''} — ${row.subject?.subjectName || ''}`,
    },
    {
      key: 'examinationType',
      header: 'Exam',
      render: (row) => <Badge variant="navy">{row.examinationType}</Badge>,
    },
    {
      key: 'marks',
      header: 'Score',
      render: (row) => (
        <span className="font-semibold text-oxford">
          {row.marksObtained} / {row.maxMarks}
        </span>
      ),
    },
    {
      key: 'percentage',
      header: '%',
      render: (row) => {
        const pct =
          row.maxMarks > 0
            ? Math.round((row.marksObtained / row.maxMarks) * 100)
            : 0;
        return (
          <Badge variant={pct >= 40 ? 'success' : 'danger'} dot>
            {pct}%
          </Badge>
        );
      },
    },
    {
      key: 'actions',
      header: 'Edit',
      render: (row) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => openEditModal(row)}
          title="Update marks"
        >
          <Edit2 className="h-4 w-4" />
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <AlertBanner type="error" message={error} onDismiss={() => setError('')} />
      <AlertBanner
        type={banner.type}
        message={banner.message}
        onDismiss={() => setBanner({ type: '', message: '' })}
      />

      <Card
        title="Marks History"
        subtitle="Review, update, and export submitted examination scores for your subjects"
        action={
          <Button
            variant="outline"
            size="sm"
            leftIcon={Download}
            disabled={marks.length === 0}
            onClick={() => {
              exportToCsv(
                'staff-marks-report',
                [
                  { header: 'Roll Number', accessor: (r) => r.student?.rollNumber || '' },
                  { header: 'Student Name', accessor: (r) => r.student?.user?.name || '' },
                  { header: 'Subject Code', accessor: (r) => r.subject?.subjectCode || '' },
                  { header: 'Examination', accessor: (r) => r.examinationType },
                  { header: 'Marks Obtained', accessor: (r) => r.marksObtained },
                  { header: 'Max Marks', accessor: (r) => r.maxMarks },
                ],
                marks
              );
              showToast({ type: 'success', message: 'Marks history exported to CSV.' });
            }}
          >
            Export CSV
          </Button>
        }
      >
        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Select
            placeholder="All Assigned Subjects"
            options={subjectOptions}
            value={filters.subject}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, subject: e.target.value, page: 1 }))
            }
          />
          <Select
            placeholder="All Examination Types"
            options={EXAM_OPTIONS}
            value={filters.examinationType}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                examinationType: e.target.value,
                page: 1,
              }))
            }
          />
        </div>

        {loading ? (
          <LoadingState rows={5} label="Loading marks history..." />
        ) : (
          <>
            <Table
              columns={columns}
              data={marks}
              rowKey="_id"
              emptyMessage="No marks records submitted yet."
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
        isOpen={Boolean(editingMark)}
        onClose={() => setEditingMark(null)}
        title="Update Marks Record"
        description={
          editingMark
            ? `${editingMark.student?.rollNumber} • ${editingMark.subject?.subjectCode} (${editingMark.examinationType})`
            : ''
        }
      >
        <form onSubmit={handleUpdate} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Marks Obtained"
              type="number"
              min={0}
              step="0.5"
              required
              value={editForm.marksObtained}
              onChange={(e) =>
                setEditForm({ ...editForm, marksObtained: e.target.value })
              }
            />
            <Input
              label="Maximum Marks"
              type="number"
              min={1}
              required
              value={editForm.maxMarks}
              onChange={(e) =>
                setEditForm({ ...editForm, maxMarks: e.target.value })
              }
            />
          </div>
          <Input
            label="Remarks"
            value={editForm.remarks}
            onChange={(e) => setEditForm({ ...editForm, remarks: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setEditingMark(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Updating...' : 'Save Marks'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default StaffMarksHistorySection;
