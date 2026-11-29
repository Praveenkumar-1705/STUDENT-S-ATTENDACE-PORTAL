import { useCallback, useMemo, useState } from 'react';
import { Download, Search } from 'lucide-react';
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
import { fetchMarksReports } from '../../../services/adminService';
import { exportToCsv } from '../../../utils/csvExport';

const EXAM_OPTIONS = [
  'Mid-1',
  'Mid-2',
  'Assignment',
  'Lab Internal',
  'Semester End',
  'Quiz',
].map((exam) => ({ value: exam, label: exam }));

/**
 * Admin Academic Reports view querying live /api/marks records with filtering & CSV export.
 */
function AcademicReportsSection({ subjectOptions = [] }) {
  const { showToast } = useToast();
  const [filters, setFilters] = useState({
    subject: '',
    examinationType: '',
    search: '',
    resultFilter: '',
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
    [filters.page, filters.subject, filters.examinationType]
  );

  const { data: res, loading, error, setError } = useAsyncFetch(
    fetcher,
    'Failed to load academic marks reports.'
  );
  const rawMarks = useMemo(() => res?.data || [], [res]);
  const pagination = res?.meta?.pagination || null;

  const marks = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    return rawMarks.filter((row) => {
      const pct = row.maxMarks > 0 ? (row.marksObtained / row.maxMarks) * 100 : 0;
      if (filters.resultFilter === 'pass' && pct < 40) return false;
      if (filters.resultFilter === 'fail' && pct >= 40) return false;
      if (q) {
        const hay = `${row.student?.rollNumber || ''} ${row.student?.user?.name || ''} ${row.subject?.subjectCode || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [rawMarks, filters.search, filters.resultFilter]);

  const handleExportCsv = () => {
    const exported = exportToCsv(
      'admin-academic-marks-report',
      [
        { header: 'Roll Number', accessor: (r) => r.student?.rollNumber || '' },
        { header: 'Student Name', accessor: (r) => r.student?.user?.name || '' },
        { header: 'Subject Code', accessor: (r) => r.subject?.subjectCode || '' },
        { header: 'Subject Name', accessor: (r) => r.subject?.subjectName || '' },
        { header: 'Examination', accessor: (r) => r.examinationType },
        { header: 'Marks Obtained', accessor: (r) => r.marksObtained },
        { header: 'Max Marks', accessor: (r) => r.maxMarks },
        {
          header: 'Percentage',
          accessor: (r) =>
            r.maxMarks > 0 ? `${Math.round((r.marksObtained / r.maxMarks) * 100)}%` : '0%',
        },
        {
          header: 'Result',
          accessor: (r) =>
            r.maxMarks > 0 && (r.marksObtained / r.maxMarks) * 100 >= 40
              ? 'Pass'
              : 'Needs Improvement',
        },
      ],
      marks
    );
    if (exported) {
      showToast({ type: 'success', message: 'Academic report exported to CSV.' });
    }
  };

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
        subtitle="Filter student examination marks, review pass standing, and export CSV reports"
        action={
          <Button
            variant="outline"
            size="sm"
            leftIcon={Download}
            disabled={marks.length === 0}
            onClick={handleExportCsv}
          >
            Export CSV
          </Button>
        }
      >
        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            leftIcon={Search}
            placeholder="Filter roll no, name, or subject..."
            value={filters.search}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, search: e.target.value }))
            }
          />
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
          <Select
            placeholder="All Results"
            options={[
              { value: 'pass', label: 'Pass (>= 40%)' },
              { value: 'fail', label: 'Needs Improvement (< 40%)' },
            ]}
            value={filters.resultFilter}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, resultFilter: e.target.value }))
            }
          />
        </div>

        {loading ? (
          <LoadingState rows={5} label="Loading academic reports..." />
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
