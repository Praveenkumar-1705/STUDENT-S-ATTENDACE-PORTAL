import { useCallback, useMemo, useState } from 'react';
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
import useAsyncFetch from '../../../hooks/useAsyncFetch';
import { fetchMyAttendanceHistory } from '../../../services/studentService';
import { exportToCsv } from '../../../utils/csvExport';

const STATUS_BADGE = {
  Present: 'success',
  Late: 'warning',
  Absent: 'danger',
  'Approved Leave': 'navy',
  Cancelled: 'neutral',
};

/**
 * Read-only paginated Attendance History retrieved strictly via authenticated student identity.
 */
function StudentAttendanceHistorySection({ subjects = [] }) {
  const [filters, setFilters] = useState({
    subject: '',
    status: '',
    startDate: '',
    endDate: '',
    page: 1,
  });

  const fetcher = useCallback(
    () =>
      fetchMyAttendanceHistory({
        page: filters.page,
        limit: 10,
        subject: filters.subject,
        status: filters.status,
        startDate: filters.startDate,
        endDate: filters.endDate,
      }),
    [filters]
  );

  const { data: res, loading, error, setError } = useAsyncFetch(
    fetcher,
    'Failed to load your attendance history.'
  );

  const records = res?.data || [];
  const pagination = res?.meta?.pagination || null;

  const subjectOptions = useMemo(
    () =>
      subjects.map((s) => ({
        value: s.subjectId || s._id,
        label: `${s.subjectCode} — ${s.subjectName}`,
      })),
    [subjects]
  );

  const columns = [
    {
      key: 'date',
      header: 'Date',
      render: (row) => new Date(row.date).toLocaleDateString(),
    },
    { key: 'session', header: 'Session' },
    {
      key: 'subject',
      header: 'Subject',
      render: (row) => (
        <div>
          <p className="font-semibold text-oxford">{row.subject?.subjectCode}</p>
          <p className="text-xs text-slate-500">{row.subject?.subjectName}</p>
        </div>
      ),
    },
    {
      key: 'staff',
      header: 'Faculty',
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
    { key: 'remarks', header: 'Remarks', render: (row) => row.remarks || '—' },
  ];

  return (
    <div className="space-y-4">
      <AlertBanner type="error" message={error} onDismiss={() => setError('')} />

      <Card
        title="My Attendance History"
        subtitle="Session-by-session attendance records (read-only)"
        action={
          <Button
            variant="outline"
            size="sm"
            leftIcon={Download}
            disabled={records.length === 0}
            onClick={() =>
              exportToCsv(
                'my-attendance-history',
                [
                  { header: 'Date', accessor: (r) => new Date(r.date).toLocaleDateString() },
                  { header: 'Session', accessor: (r) => r.session },
                  { header: 'Subject Code', accessor: (r) => r.subject?.subjectCode || '' },
                  { header: 'Subject Name', accessor: (r) => r.subject?.subjectName || '' },
                  { header: 'Faculty', accessor: (r) => r.staff?.user?.name || '' },
                  { header: 'Status', accessor: (r) => r.status },
                  { header: 'Remarks', accessor: (r) => r.remarks || '' },
                ],
                records
              )
            }
          >
            Export CSV
          </Button>
        }
      >
        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Select
            placeholder="All Subjects"
            options={subjectOptions}
            value={filters.subject}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, subject: e.target.value, page: 1 }))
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
          <LoadingState rows={5} label="Loading your attendance records..." />
        ) : (
          <>
            <Table
              columns={columns}
              data={records}
              rowKey="_id"
              emptyMessage="No attendance records match your filters."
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

export default StudentAttendanceHistorySection;
