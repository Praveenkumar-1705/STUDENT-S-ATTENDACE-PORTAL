import { useCallback, useState } from 'react';
import {
  AlertBanner,
  Badge,
  Card,
  Pagination,
  Select,
  Table,
} from '../../../components/ui';
import useAsyncFetch from '../../../hooks/useAsyncFetch';
import { fetchMarksReports } from '../../../services/adminService';

const EXAM_OPTIONS = [
  'Mid-1',
  'Mid-2',
  'Assignment',
  'Lab Internal',
  'Semester End',
  'Quiz',
].map((exam) => ({ value: exam, label: exam }));

/**
 * Admin Academic Reports view querying live /api/marks records with filters & pagination.
 */
function AcademicReportsSection({ subjectOptions = [] }) {
  const [filters, setFilters] = useState({
    subject: '',
    examinationType: '',
    page: 1,
  });

  const fetcher = useCallback(
    () =>
      fetchMarksReports({
        page: filters.page,
        limit: 10,
        subject: filters.subject,
        examinationType: filters.examinationType,
      }),
    [filters]
  );

  const { data: res, loading, error, setError } = useAsyncFetch(
    fetcher,
    'Failed to load academic marks reports.'
  );
  const marks = res?.data || [];
  const pagination = res?.meta?.pagination || null;

  const columns = [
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
      key: 'examinationType',
      header: 'Examination',
      render: (row) => <Badge variant="navy">{row.examinationType}</Badge>,
    },
    {
      key: 'score',
      header: 'Marks',
      render: (row) => (
        <span className="font-semibold text-oxford">
          {row.marksObtained} / {row.maxMarks}
        </span>
      ),
    },
    {
      key: 'percentage',
      header: 'Percentage',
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
      key: 'enteredBy',
      header: 'Evaluated By',
      render: (row) => row.enteredBy?.user?.name || 'Admin',
    },
  ];

  return (
    <div className="space-y-4">
      <AlertBanner type="error" message={error} onDismiss={() => setError('')} />

      <Card
        title="Academic Reports"
        subtitle="Review student examination marks and performance across subjects"
      >
        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Select
            placeholder="All Subjects"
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
          <div className="py-10 text-center text-sm text-slate-500">
            Loading academic reports...
          </div>
        ) : (
          <>
            <Table
              columns={columns}
              data={marks}
              rowKey="_id"
              emptyMessage="No examination mark records found."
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

export default AcademicReportsSection;
