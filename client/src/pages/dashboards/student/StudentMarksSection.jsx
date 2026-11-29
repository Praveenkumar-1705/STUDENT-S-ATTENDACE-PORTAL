import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { Badge, Button, Card, LoadingState, Select, Table } from '../../../components/ui';
import { exportToCsv } from '../../../utils/csvExport';

const INTERNAL_TYPES = new Set([
  'Mid-1',
  'Mid-2',
  'Assignment',
  'Lab Internal',
  'Quiz',
]);

/**
 * Reusable read-only Student Marks & Examination Results module.
 */
function StudentMarksSection({
  mode = 'internal',
  marks = [],
  subjects = [],
  loading,
}) {
  const [subjectFilter, setSubjectFilter] = useState('');
  const [examFilter, setExamFilter] = useState('');

  const isInternal = mode === 'internal';

  const scopedMarks = useMemo(() => {
    return marks.filter((item) => {
      if (isInternal && !INTERNAL_TYPES.has(item.examinationType)) return false;
      if (subjectFilter && String(item.subject?._id) !== subjectFilter) return false;
      if (examFilter && item.examinationType !== examFilter) return false;
      return true;
    });
  }, [marks, isInternal, subjectFilter, examFilter]);

  const subjectOptions = useMemo(
    () =>
      subjects.map((s) => ({
        value: s.subjectId || s._id,
        label: `${s.subjectCode} — ${s.subjectName}`,
      })),
    [subjects]
  );

  const examOptions = useMemo(() => {
    const types = isInternal
      ? ['Mid-1', 'Mid-2', 'Assignment', 'Lab Internal', 'Quiz']
      : ['Semester End', 'Mid-1', 'Mid-2', 'Assignment', 'Lab Internal', 'Quiz'];
    return types.map((t) => ({ value: t, label: t }));
  }, [isInternal]);

  const columns = [
    {
      key: 'subject',
      header: 'Subject Name',
      render: (row) => (
        <div>
          <p className="font-semibold text-oxford">{row.subject?.subjectName || '—'}</p>
          <p className="text-xs text-slate-500">{row.subject?.subjectCode}</p>
        </div>
      ),
    },
    {
      key: 'examinationType',
      header: 'Examination',
      render: (row) => <Badge variant="navy">{row.examinationType}</Badge>,
    },
    { key: 'maxMarks', header: 'Maximum Marks' },
    {
      key: 'marksObtained',
      header: 'Marks Obtained',
      cellClassName: 'font-semibold text-oxford',
    },
    {
      key: 'percentage',
      header: 'Percentage',
      render: (row) => {
        const pct =
          row.maxMarks > 0
            ? Number(((row.marksObtained / row.maxMarks) * 100).toFixed(2))
            : 0;
        return <span className="font-semibold text-oxford">{pct}%</span>;
      },
    },
    {
      key: 'date',
      header: 'Examination Date',
      render: (row) => new Date(row.createdAt).toLocaleDateString(),
    },
    {
      key: 'status',
      header: 'Result Status',
      render: (row) => {
        const pct = row.maxMarks > 0 ? (row.marksObtained / row.maxMarks) * 100 : 0;
        const passed = pct >= 40;
        return (
          <Badge variant={passed ? 'success' : 'danger'} dot>
            {passed ? 'Pass' : 'Needs Improvement'}
          </Badge>
        );
      },
    },
  ];

  return (
    <Card
      title={isInternal ? 'Internal Marks' : 'Examination Results'}
      subtitle={
        isInternal
          ? 'Mid-term exams, assignments, lab internals, and quizzes (read-only)'
          : 'Published examination scores and pass standing (read-only)'
      }
      action={
        <Button
          variant="outline"
          size="sm"
          leftIcon={Download}
          disabled={scopedMarks.length === 0}
          onClick={() =>
            exportToCsv(
              isInternal ? 'my-internal-marks' : 'my-examination-results',
              [
                { header: 'Subject Code', accessor: (r) => r.subject?.subjectCode || '' },
                { header: 'Subject Name', accessor: (r) => r.subject?.subjectName || '' },
                { header: 'Examination', accessor: (r) => r.examinationType },
                { header: 'Marks Obtained', accessor: (r) => r.marksObtained },
                { header: 'Maximum Marks', accessor: (r) => r.maxMarks },
                {
                  header: 'Percentage',
                  accessor: (r) =>
                    r.maxMarks > 0
                      ? `${Number(((r.marksObtained / r.maxMarks) * 100).toFixed(2))}%`
                      : '0%',
                },
                {
                  header: 'Examination Date',
                  accessor: (r) => new Date(r.createdAt).toLocaleDateString(),
                },
              ],
              scopedMarks
            )
          }
        >
          Export CSV
        </Button>
      }
    >
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Select
          placeholder="All Subjects"
          options={subjectOptions}
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
        />
        <Select
          placeholder="All Examination Types"
          options={examOptions}
          value={examFilter}
          onChange={(e) => setExamFilter(e.target.value)}
        />
      </div>

      {loading ? (
        <LoadingState rows={4} label="Loading marks records..." />
      ) : (
        <Table
          columns={columns}
          data={scopedMarks}
          rowKey="_id"
          emptyMessage={
            isInternal
              ? 'No internal assessment marks recorded yet.'
              : 'No examination results published yet.'
          }
        />
      )}
    </Card>
  );
}

export default StudentMarksSection;
