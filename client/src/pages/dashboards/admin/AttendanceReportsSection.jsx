import { useCallback, useState } from 'react';
import {
  AlertBanner,
  Badge,
  Card,
  Input,
  Pagination,
  Select,
  Table,
} from '../../../components/ui';
import useAsyncFetch from '../../../hooks/useAsyncFetch';
import { fetchAttendanceReports } from '../../../services/adminService';

const STATUS_BADGE = {
  Present: 'success',
  Late: 'warning',
  Absent: 'danger',
};

/**
 * Admin Attendance Reports view querying live /api/attendance logs with filters & pagination.
 */
function AttendanceReportsSection({ subjectOptions = [], classOptions = [] }) {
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
          <div className="py-10 text-center text-sm text-slate-500">
            Loading attendance reports...
          </div>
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
