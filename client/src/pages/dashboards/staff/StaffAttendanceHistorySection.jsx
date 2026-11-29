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
  fetchStaffAttendanceHistory,
  fetchStaffAttendanceReports,
  updateAttendanceRecord,
} from '../../../services/staffService';
import { exportToCsv } from '../../../utils/csvExport';

const STATUS_BADGE = {
  Present: 'success',
  Late: 'warning',
  Absent: 'danger',
  'Approved Leave': 'navy',
  Cancelled: 'neutral',
};

/**
 * Staff Attendance History, authorized corrections, and calculated attendance reports
 * (Daily, Subject-wise, Class-wise, and Student-wise).
 */
function StaffAttendanceHistorySection({ assignments = [] }) {
  const { showToast } = useToast();
  const [viewMode, setViewMode] = useState('history'); // history | reports
  const [reportTab, setReportTab] = useState('daily'); // daily | subject | class | student

  const [filters, setFilters] = useState({
    subject: '',
    class: '',
    status: '',
    startDate: '',
    endDate: '',
    page: 1,
  });

  const [banner, setBanner] = useState({ type: '', message: '' });

  // Edit / Correction modal
  const [editingRecord, setEditingRecord] = useState(null);
  const [editForm, setEditForm] = useState({ status: 'Present', remarks: '' });
  const [savingEdit, setSavingEdit] = useState(false);

  const historyFetcher = useCallback(
    () =>
      fetchStaffAttendanceHistory({
        page: filters.page,
        limit: 10,
        subject: filters.subject,
        class: filters.class,
        status: filters.status,
        startDate: filters.startDate,
        endDate: filters.endDate,
      }),
    [filters]
  );

  const reportsFetcher = useCallback(
    () =>
      fetchStaffAttendanceReports({
        subject: filters.subject,
        class: filters.class,
        startDate: filters.startDate,
        endDate: filters.endDate,
      }),
    [filters.subject, filters.class, filters.startDate, filters.endDate]
  );

  const {
    data: historyRes,
    loading: loadingHistory,
    error: historyError,
    setError: setHistoryError,
    reload: reloadHistory,
  } = useAsyncFetch(historyFetcher, 'Failed to fetch attendance history.');

  const {
    data: reportsData,
    loading: loadingReports,
    error: reportsError,
    setError: setReportsError,
    reload: reloadReports,
  } = useAsyncFetch(reportsFetcher, 'Failed to load attendance reports.');

  const records = historyRes?.data || [];
  const pagination = historyRes?.meta?.pagination || null;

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

  const classOptions = useMemo(() => {
    const map = new Map();
    for (const a of assignments) {
      if (a.class?._id && !map.has(a.class._id)) {
        map.set(a.class._id, {
          value: a.class._id,
          label: `${a.class.department?.code || ''} Yr ${a.class.year} Sem ${a.class.semester} • Sec ${a.class.section}`,
        });
      }
    }
    return Array.from(map.values());
  }, [assignments]);

  const openEditModal = (record) => {
    setEditingRecord(record);
    setEditForm({
      status: record.status,
      remarks: record.remarks || '',
    });
  };

  const handleSaveCorrection = async (event) => {
    event.preventDefault();
    if (!editingRecord) return;
    setSavingEdit(true);
    try {
      await updateAttendanceRecord(editingRecord._id, {
        status: editForm.status,
        remarks: editForm.remarks.trim(),
      });
      setBanner({
        type: 'success',
        message: `Updated attendance for ${editingRecord.student?.rollNumber} to ${editForm.status}.`,
      });
      setEditingRecord(null);
      reloadHistory();
      reloadReports();
    } catch (err) {
      setBanner({
        type: 'error',
        message: getApiErrorMessage(err, 'Failed to update attendance record.'),
      });
    } finally {
      setSavingEdit(false);
    }
  };

  const historyColumns = [
    {
      key: 'date',
      header: 'Date',
      render: (row) => new Date(row.date).toLocaleDateString(),
    },
    { key: 'session', header: 'Session' },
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
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge variant={STATUS_BADGE[row.status] || 'neutral'} dot>
          {row.status}
        </Badge>
      ),
    },
    { key: 'remarks', header: 'Remarks', render: (row) => row.remarks || '—' },
    {
      key: 'actions',
      header: 'Correct',
      render: (row) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => openEditModal(row)}
          title="Correct attendance record"
        >
          <Edit2 className="h-4 w-4" />
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <AlertBanner
        type="error"
        message={historyError || reportsError}
        onDismiss={() => {
          setHistoryError('');
          setReportsError('');
        }}
      />
      <AlertBanner
        type={banner.type}
        message={banner.message}
        onDismiss={() => setBanner({ type: '', message: '' })}
      />

      <Card
        title="Attendance History & Reports"
        subtitle="Inspect submitted logs, apply authorized corrections, and export attendance percentages"
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              leftIcon={Download}
              disabled={viewMode === 'history' && records.length === 0}
              onClick={() => {
                if (viewMode === 'history') {
                  exportToCsv(
                    'staff-attendance-logs',
                    [
                      { header: 'Date', accessor: (r) => new Date(r.date).toLocaleDateString() },
                      { header: 'Session', accessor: (r) => r.session },
                      { header: 'Roll No', accessor: (r) => r.student?.rollNumber || '' },
                      { header: 'Student', accessor: (r) => r.student?.user?.name || '' },
                      { header: 'Subject', accessor: (r) => r.subject?.subjectCode || '' },
                      { header: 'Status', accessor: (r) => r.status },
                      { header: 'Remarks', accessor: (r) => r.remarks || '' },
                    ],
                    records
                  );
                } else {
                  const rows = reportsData?.studentWise || [];
                  if (rows.length === 0) return;
                  exportToCsv(
                    'staff-student-attendance-summary',
                    [
                      { header: 'Roll No', accessor: (r) => r.rollNumber },
                      { header: 'Student', accessor: (r) => r.name },
                      { header: 'Year', accessor: (r) => r.year },
                      { header: 'Section', accessor: (r) => r.section },
                      { header: 'Total Sessions', accessor: (r) => r.total },
                      { header: 'Present', accessor: (r) => r.present },
                      { header: 'Late', accessor: (r) => r.late },
                      { header: 'Absent', accessor: (r) => r.absent },
                      { header: 'Attendance %', accessor: (r) => `${r.percentage}%` },
                    ],
                    rows
                  );
                }
                showToast({ type: 'success', message: 'Attendance CSV exported.' });
              }}
            >
              Export CSV
            </Button>
            <div className="inline-flex rounded-xl border border-slate-200 bg-alabaster p-1">
              {[
                { id: 'history', label: 'Session Logs' },
                { id: 'reports', label: 'Calculated Reports' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setViewMode(tab.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    viewMode === tab.id
                      ? 'bg-oxford text-gold shadow-xs'
                      : 'text-slate-600 hover:text-oxford'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        }
      >
        {/* Shared Filters */}
        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Select
            placeholder="All Subjects"
            options={subjectOptions}
            value={filters.subject}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, subject: e.target.value, page: 1 }))
            }
          />
          <Select
            placeholder="All Classes"
            options={classOptions}
            value={filters.class}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, class: e.target.value, page: 1 }))
            }
          />
          {viewMode === 'history' && (
            <Select
              placeholder="All Statuses"
              options={[
                { value: 'Present', label: 'Present' },
                { value: 'Absent', label: 'Absent' },
                { value: 'Late', label: 'Late' },
                { value: 'Approved Leave', label: 'Approved Leave' },
                { value: 'Cancelled', label: 'Cancelled' },
              ]}
              value={filters.status}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, status: e.target.value, page: 1 }))
              }
            />
          )}
          <Input
            type="date"
            aria-label="Start date"
            value={filters.startDate}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, startDate: e.target.value, page: 1 }))
            }
          />
          <Input
            type="date"
            aria-label="End date"
            value={filters.endDate}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, endDate: e.target.value, page: 1 }))
            }
          />
        </div>

        {viewMode === 'history' ? (
          loadingHistory ? (
            <LoadingState rows={5} label="Loading attendance logs..." />
          ) : (
            <>
              <Table
                columns={historyColumns}
                data={records}
                rowKey="_id"
                emptyMessage="No attendance records found."
              />
              <Pagination
                pagination={pagination}
                onPageChange={(nextPage) =>
                  setFilters((prev) => ({ ...prev, page: nextPage }))
                }
              />
            </>
          )
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'daily', label: 'Daily Attendance' },
                { id: 'subject', label: 'Subject-wise' },
                { id: 'class', label: 'Class-wise' },
                { id: 'student', label: 'Student-wise' },
              ].map((t) => (
                <Button
                  key={t.id}
                  variant={reportTab === t.id ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setReportTab(t.id)}
                >
                  {t.label}
                </Button>
              ))}
            </div>

            {loadingReports ? (
              <p className="py-10 text-center text-sm text-slate-500">
                Calculating attendance reports...
              </p>
            ) : reportTab === 'daily' ? (
              <Table
                columns={[
                  { key: 'date', header: 'Date', render: (r) => new Date(r.date).toLocaleDateString() },
                  { key: 'total', header: 'Records' },
                  { key: 'present', header: 'Present' },
                  { key: 'late', header: 'Late' },
                  { key: 'absent', header: 'Absent' },
                  {
                    key: 'percentage',
                    header: 'Attendance %',
                    render: (r) => (
                      <Badge variant={r.percentage >= 75 ? 'success' : 'warning'} dot>
                        {r.percentage}%
                      </Badge>
                    ),
                  },
                ]}
                data={reportsData?.daily || []}
                rowKey="date"
                emptyMessage="No daily attendance data available."
              />
            ) : reportTab === 'subject' ? (
              <Table
                columns={[
                  { key: 'subjectCode', header: 'Code', cellClassName: 'font-semibold text-oxford' },
                  { key: 'subjectName', header: 'Subject' },
                  { key: 'total', header: 'Total Marks' },
                  { key: 'present', header: 'Present' },
                  { key: 'late', header: 'Late' },
                  { key: 'absent', header: 'Absent' },
                  {
                    key: 'percentage',
                    header: 'Attendance %',
                    render: (r) => (
                      <Badge variant={r.percentage >= 75 ? 'success' : 'warning'} dot>
                        {r.percentage}%
                      </Badge>
                    ),
                  },
                ]}
                data={reportsData?.subjectWise || []}
                rowKey="subjectId"
                emptyMessage="No subject-wise attendance data available."
              />
            ) : reportTab === 'class' ? (
              <Table
                columns={[
                  {
                    key: 'class',
                    header: 'Class / Section',
                    render: (r) =>
                      `${r.departmentCode || ''} Yr ${r.year} • Sem ${r.semester} • Sec ${r.section}`,
                  },
                  { key: 'batch', header: 'Batch' },
                  { key: 'total', header: 'Total Records' },
                  { key: 'present', header: 'Present' },
                  { key: 'absent', header: 'Absent' },
                  {
                    key: 'percentage',
                    header: 'Attendance %',
                    render: (r) => (
                      <Badge variant={r.percentage >= 75 ? 'success' : 'warning'} dot>
                        {r.percentage}%
                      </Badge>
                    ),
                  },
                ]}
                data={reportsData?.classWise || []}
                rowKey="classId"
                emptyMessage="No class-wise attendance data available."
              />
            ) : (
              <Table
                columns={[
                  { key: 'rollNumber', header: 'Roll No', cellClassName: 'font-semibold text-oxford' },
                  { key: 'name', header: 'Student Name' },
                  {
                    key: 'section',
                    header: 'Class',
                    render: (r) => `Yr ${r.year} • Sec ${r.section}`,
                  },
                  { key: 'total', header: 'Sessions' },
                  { key: 'present', header: 'Present' },
                  { key: 'late', header: 'Late' },
                  { key: 'absent', header: 'Absent' },
                  {
                    key: 'percentage',
                    header: 'Attendance %',
                    render: (r) => (
                      <Badge variant={r.percentage >= 75 ? 'success' : 'danger'} dot>
                        {r.percentage}%
                      </Badge>
                    ),
                  },
                ]}
                data={reportsData?.studentWise || []}
                rowKey="studentId"
                emptyMessage="No student-wise attendance data available."
              />
            )}
          </div>
        )}
      </Card>

      <Modal
        isOpen={Boolean(editingRecord)}
        onClose={() => setEditingRecord(null)}
        title="Correct Attendance Record"
        description={
          editingRecord
            ? `${editingRecord.student?.rollNumber} — ${editingRecord.subject?.subjectCode} (${new Date(editingRecord.date).toLocaleDateString()} • ${editingRecord.session})`
            : ''
        }
      >
        <form onSubmit={handleSaveCorrection} className="space-y-4">
          <Select
            label="Attendance Status"
            required
            placeholder={null}
            options={[
              { value: 'Present', label: 'Present' },
              { value: 'Absent', label: 'Absent' },
              { value: 'Late', label: 'Late' },
              { value: 'Approved Leave', label: 'Approved Leave' },
              { value: 'Cancelled', label: 'Cancelled' },
            ]}
            value={editForm.status}
            onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
          />
          <Input
            label="Correction Remarks"
            placeholder="Reason for correction..."
            value={editForm.remarks}
            onChange={(e) => setEditForm({ ...editForm, remarks: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setEditingRecord(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={savingEdit}>
              {savingEdit ? 'Updating...' : 'Save Correction'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default StaffAttendanceHistorySection;
