import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge, Card, Table } from '../../../components/ui';

/**
 * Student Academic Performance analytics:
 * subject-wise marks chart, attendance trend chart, semester summary, and academic history.
 */
function StudentAcademicPerformanceSection({ dashboard, loading }) {
  const student = dashboard?.student;
  const overall = dashboard?.attendance?.overall || {};
  const trend = dashboard?.attendance?.trend || [];
  const academic = dashboard?.academicSummary || {};
  const subjectMarks = academic.subjectMarksChart || [];
  const marks = dashboard?.marks || [];

  const historyColumns = [
    {
      key: 'semester',
      header: 'Semester',
      render: (row) => `Sem ${row.subject?.semester ?? student?.semester ?? '—'}`,
    },
    {
      key: 'subject',
      header: 'Subject',
      render: (row) => `${row.subject?.subjectCode || ''} — ${row.subject?.subjectName || ''}`,
    },
    {
      key: 'examinationType',
      header: 'Assessment',
      render: (row) => <Badge variant="navy">{row.examinationType}</Badge>,
    },
    {
      key: 'score',
      header: 'Score',
      render: (row) => `${row.marksObtained} / ${row.maxMarks}`,
    },
    {
      key: 'percentage',
      header: '%',
      render: (row) => {
        const pct =
          row.maxMarks > 0
            ? Number(((row.marksObtained / row.maxMarks) * 100).toFixed(2))
            : 0;
        return (
          <Badge variant={pct >= 40 ? 'success' : 'danger'} dot>
            {pct}%
          </Badge>
        );
      },
    },
    {
      key: 'date',
      header: 'Recorded On',
      render: (row) => new Date(row.createdAt).toLocaleDateString(),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Semester Performance Summary */}
      <Card
        title="Semester Performance Summary"
        subtitle={`Year ${student?.year ?? '—'} • Semester ${student?.semester ?? '—'} • ${student?.department?.name || ''}`}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-alabaster p-4">
            <p className="text-xs font-medium text-slate-500">Overall Attendance</p>
            <p className="mt-1 font-serif text-2xl font-bold text-oxford">
              {overall.overallPercentage ?? 0}%
            </p>
            <Badge
              variant={(overall.overallPercentage ?? 0) >= 75 ? 'success' : 'warning'}
              className="mt-2"
            >
              {overall.statusLabel || 'No Classes'}
            </Badge>
          </div>

          <div className="rounded-xl border border-slate-200 bg-alabaster p-4">
            <p className="text-xs font-medium text-slate-500">Average Exam Score</p>
            <p className="mt-1 font-serif text-2xl font-bold text-oxford">
              {academic.averagePercentage ?? 0}%
            </p>
            <p className="mt-2 text-xs text-slate-500">
              Across {academic.totalExams ?? 0} assessment(s)
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-alabaster p-4">
            <p className="text-xs font-medium text-slate-500">Assessments Passed</p>
            <p className="mt-1 font-serif text-2xl font-bold text-oxford">
              {academic.passedCount ?? 0} / {academic.totalExams ?? 0}
            </p>
            <p className="mt-2 text-xs text-slate-500">Minimum 40% pass criterion</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-alabaster p-4">
            <p className="text-xs font-medium text-slate-500">Registered Subjects</p>
            <p className="mt-1 font-serif text-2xl font-bold text-oxford">
              {dashboard?.totalSubjects ?? 0}
            </p>
            <p className="mt-2 text-xs text-slate-500">
              Batch {student?.batch || '—'}
            </p>
          </div>
        </div>
      </Card>

      {/* Dual Charts: Subject-wise Marks + Attendance Trend */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card
          title="Subject-wise Marks Performance"
          subtitle="Aggregate percentage scored per subject"
        >
          {loading ? (
            <div className="flex h-64 items-center justify-center text-sm text-slate-500">
              Loading marks chart...
            </div>
          ) : subjectMarks.length === 0 ? (
            <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-alabaster text-xs text-slate-500">
              No marks recorded yet to plot chart.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={subjectMarks}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="subjectCode" stroke="#64748B" fontSize={12} />
                  <YAxis domain={[0, 100]} stroke="#64748B" fontSize={12} unit="%" />
                  <Tooltip />
                  <Bar dataKey="percentage" fill="#C5A059" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card
          title="Attendance Trend"
          subtitle="Monthly attendance rate progression"
        >
          {loading ? (
            <div className="flex h-64 items-center justify-center text-sm text-slate-500">
              Loading attendance chart...
            </div>
          ) : trend.length === 0 ? (
            <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-alabaster text-xs text-slate-500">
              No eligible attendance data available yet.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trend}>
                  <defs>
                    <linearGradient id="perfTrendNavy" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0F1E36" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#0F1E36" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="period" stroke="#64748B" fontSize={12} />
                  <YAxis domain={[0, 100]} stroke="#64748B" fontSize={12} unit="%" />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="percentage"
                    stroke="#0F1E36"
                    strokeWidth={2.5}
                    fill="url(#perfTrendNavy)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      {/* Consolidated Academic History */}
      <Card
        title="Academic Assessment History"
        subtitle="Chronological examination and internal assessment ledger"
      >
        <Table
          columns={historyColumns}
          data={marks}
          rowKey="_id"
          emptyMessage="No academic assessments recorded yet."
        />
      </Card>
    </div>
  );
}

export default StudentAcademicPerformanceSection;
