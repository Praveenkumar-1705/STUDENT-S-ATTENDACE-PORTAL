import { useCallback, useState } from 'react';
import { Download } from 'lucide-react';
import {
  AlertBanner,
  Badge,
  Button,
  Card,
  Input,
  LoadingState,
  Pagination,
  Select,
  Table,
} from '../../../components/ui';
import { useToast } from '../../../context/useToast';
import useAsyncFetch from '../../../hooks/useAsyncFetch';
import { fetchAttendanceReports } from '../../../services/adminService';
import { exportToCsv } from '../../../utils/csvExport';

const STATUS_BADGE = {
  Present: 'success',
  Late: 'warning',
  Absent: 'danger',
  'Approved Leave': 'navy',
  Cancelled: 'neutral',
};

/**
 * Admin Attendance Reports view querying live /api/attendance logs with filters, pagination, and CSV export.
 */
function AttendanceReportsSection({ subjectOptions = [], classOptions = [] }) {
  const { showToast } = useToast();
  const [filters, setFilters] = useState({
    subject: '',
    class: '',
    status: '',
    startDate: '',
    endDate: '',
    page: 1,
  });

  const fetcher = useCallback(
    () =>
      fetchAttendanceReports({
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

  const { data: res, loading, error, setError } = useAsyncFetch(
    fetcher,
    'Failed to load attendance reports.'
  );
  const records = res?.data || [];
  const pagination = res?.meta?.pagination || null;

  const handleExportCsv = () => {
    const exported = exportToCsv(
      'admin-attendance-report',
      [
        { header: 'Date', accessor: (r) => new Date(r.date).toLocaleDateString() },
        { header: 'Session', accessor: (r) => r.session },
        { header: 'Roll Number', accessor: (r) => r.student?.rollNumber || '' },
        { header: 'Student Name', accessor: (r) => r.student?.user?.name || '' },
        { header: 'Subject Code', accessor: (r) => r.subject?.subjectCode || '' },
        { header: 'Subject Name', accessor: (r) => r.subject?.subjectName || '' },
        { header: 'Marked By', accessor: (r) => r.staff?.user?.name || '' },
        { header: 'Status', accessor: (r) => r.status },
      ],
      records
    );
    if (exported) {
      showToast({ type: 'success', message: 'Attendance report exported to CSV.' });
    }
  };

  const columns = [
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
          <p className="font-semibold text-oxford">{row.student?.rollNumber || '—'}</p>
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
      key: 'staff',
      header: 'Marked By',
      render: (row) => row.staff?.user?.name || '—',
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
  ];

  return (
    <div className="space-y-4">
      <AlertBanner type="error" message={error} onDismiss={() => setError('')} />

      <Card
        title="Attendance Reports"
        subtitle="Audit campus-wide attendance logs across subjects, classes, and dates"
        action={
          <Button
            variant="outline"
            size="sm"
            leftIcon={Download}
            disabled={records.length === 0}
            onClick={handleExportCsv}
          >
            Export CSV
          </Button>
        }
      >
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

        {loading ? (
          <LoadingState rows={5} label="Loading attendance reports..." />
        ) : (
          <>
            <Table
              columns={columns}
              data={records}
              rowKey="_id"
              emptyMessage="No attendance logs match the selected criteria."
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
    </div>
  );
}

export default AttendanceReportsSection;
