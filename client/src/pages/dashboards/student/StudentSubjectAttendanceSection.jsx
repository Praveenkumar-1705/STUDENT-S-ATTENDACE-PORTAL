import { Download } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge, Button, Card, LoadingState, Table } from '../../../components/ui';
import { exportToCsv } from '../../../utils/csvExport';

function getStatusVariant(statusLabel) {
  if (statusLabel === 'Eligible') return 'success';
  if (statusLabel === 'Condone / Watch') return 'warning';
  if (statusLabel === 'Shortfall') return 'danger';
  return 'neutral';
}

/**
 * Subject-wise Attendance Table with progress bars and comparative BarChart.
 */
function StudentSubjectAttendanceSection({ subjects = [], loading }) {
  const columns = [
    { key: 'subjectCode', header: 'Subject Code', cellClassName: 'font-semibold text-oxford' },
    { key: 'subjectName', header: 'Subject Name' },
    {
      key: 'eligibleClasses',
      header: 'Conducted (Eligible)',
      render: (row) => (
        <div>
          <span className="font-medium text-oxford">{row.eligibleClasses}</span>
          {(row.approvedLeaveCount > 0 || row.cancelledCount > 0) && (
            <p className="text-[11px] text-slate-500">
              +{row.approvedLeaveCount} leave / {row.cancelledCount} cancelled
            </p>
          )}
        </div>
      ),
    },
    { key: 'attendedCount', header: 'Attended' },
    { key: 'absentCount', header: 'Absent' },
    {
      key: 'percentage',
      header: 'Attendance %',
      render: (row) => (
        <div className="w-36 space-y-1">
          <div className="flex justify-between text-xs font-semibold text-oxford">
            <span>{row.percentage}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full ${
                row.eligibleClasses === 0
                  ? 'bg-slate-300'
                  : row.percentage >= 75
                    ? 'bg-emerald-600'
                    : row.percentage >= 65
                      ? 'bg-amber-500'
                      : 'bg-rose-600'
              }`}
              style={{ width: `${Math.min(100, row.percentage)}%` }}
            />
          </div>
        </div>
      ),
    },
    {
      key: 'statusLabel',
      header: 'Status',
      render: (row) => (
        <Badge variant={getStatusVariant(row.statusLabel)} dot>
          {row.statusLabel}
        </Badge>
      ),
    },
  ];

  const chartData = subjects.filter((s) => s.eligibleClasses > 0);

  return (
    <div className="space-y-6">
      <Card
        title="Subject-wise Attendance Chart"
        subtitle="Comparison across subjects with recorded classes"
      >
        {loading ? (
          <div className="flex h-60 items-center justify-center text-sm text-slate-500">
            Loading chart...
          </div>
        ) : chartData.length === 0 ? (
          <div className="flex h-52 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-alabaster text-xs text-slate-500">
            No classes conducted yet for chart display.
          </div>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="subjectCode" stroke="#64748B" fontSize={12} />
                <YAxis domain={[0, 100]} stroke="#64748B" fontSize={12} unit="%" />
                <Tooltip />
                <Bar dataKey="percentage" fill="#0F1E36" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      <Card
        title="Subject-wise Attendance Breakdown"
        subtitle="Conducted classes exclude approved leave and cancelled sessions per university policy"
        action={
          <Button
            variant="outline"
            size="sm"
            leftIcon={Download}
            disabled={subjects.length === 0}
            onClick={() =>
              exportToCsv(
                'my-subject-attendance',
                [
                  { header: 'Subject Code', accessor: (r) => r.subjectCode },
                  { header: 'Subject Name', accessor: (r) => r.subjectName },
                  { header: 'Conducted (Eligible)', accessor: (r) => r.eligibleClasses },
                  { header: 'Attended', accessor: (r) => r.attendedCount },
                  { header: 'Absent', accessor: (r) => r.absentCount },
                  { header: 'Approved Leave', accessor: (r) => r.approvedLeaveCount },
                  { header: 'Attendance %', accessor: (r) => `${r.percentage}%` },
                  { header: 'Status', accessor: (r) => r.statusLabel },
                ],
                subjects
              )
            }
          >
            Export CSV
          </Button>
        }
      >
        {loading ? (
          <LoadingState rows={4} label="Loading subject breakdown..." />
        ) : (
          <Table
            columns={columns}
            data={subjects}
            rowKey="subjectId"
            emptyMessage="No subjects found for your semester."
          />
        )}
      </Card>
    </div>
  );
}

export default StudentSubjectAttendanceSection;
