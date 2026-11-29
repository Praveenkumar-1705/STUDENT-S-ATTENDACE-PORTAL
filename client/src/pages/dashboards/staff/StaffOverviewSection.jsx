import { useCallback } from 'react';
import {
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  Layers,
  RefreshCw,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertBanner, Badge, Button, Card, Table } from '../../../components/ui';
import useAsyncFetch from '../../../hooks/useAsyncFetch';
import { fetchStaffDashboard } from '../../../services/staffService';

/**
 * Staff overview displaying assigned subjects/classes, total students,
 * today's attendance, and per-section attendance completion status.
 */
function StaffOverviewSection({ onNavigate }) {
  const fetcher = useCallback(() => fetchStaffDashboard(), []);
  const {
    data: stats,
    loading,
    error,
    setError,
    reload,
  } = useAsyncFetch(fetcher, 'Failed to load staff dashboard.');

  const summary = stats?.summary || {};
  const today = stats?.todayAttendance || {};
  const completion = stats?.completionStatus || [];
  const subjectBreakdown = stats?.subjectBreakdown || [];

  const kpiCards = [
    {
      id: 'subjects',
      label: 'Assigned Subjects',
      value: summary.subjectsCount ?? 0,
      badge: `${summary.assignedSectionsCount ?? 0} allotments`,
      variant: 'navy',
      icon: BookOpen,
      target: 'subjects',
    },
    {
      id: 'classes',
      label: 'Assigned Classes',
      value: summary.classesCount ?? 0,
      badge: 'Active cohorts',
      variant: 'gold',
      icon: Layers,
      target: 'classes',
    },
    {
      id: 'students',
      label: 'Total Students',
      value: summary.totalStudents ?? 0,
      badge: 'In assigned classes',
      variant: 'navy',
      icon: Users,
      target: 'students',
    },
    {
      id: 'today',
      label: "Today's Attendance",
      value: `${today.rate ?? 0}%`,
      badge: `${today.sessionsCount ?? 0} session(s)`,
      variant: (today.recordsMarked ?? 0) > 0 ? 'success' : 'neutral',
      icon: CalendarCheck,
      target: 'mark-attendance',
    },
    {
      id: 'completion',
      label: 'Completion Status',
      value: `${summary.completedTodayCount ?? 0} / ${summary.assignedSectionsCount ?? 0}`,
      badge:
        (summary.pendingTodayCount ?? 0) === 0 && (summary.assignedSectionsCount ?? 0) > 0
          ? 'All Done'
          : `${summary.pendingTodayCount ?? 0} pending`,
      variant: (summary.pendingTodayCount ?? 0) === 0 ? 'success' : 'warning',
      icon: CheckCircle2,
      target: 'mark-attendance',
    },
  ];

  const completionColumns = [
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
      key: 'class',
      header: 'Class / Section',
      render: (row) =>
        row.class
          ? `${row.class.department?.code || ''} Yr ${row.class.year} • Sem ${row.class.semester} • Sec ${row.class.section}`
          : '—',
    },
    {
      key: 'sessionsToday',
      header: 'Sessions Today',
      render: (row) =>
        row.sessionsToday?.length > 0 ? row.sessionsToday.join(', ') : 'None yet',
    },
    {
      key: 'markedToday',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.markedToday ? 'success' : 'warning'} dot>
          {row.markedToday ? `Completed (${row.recordsToday})` : 'Pending'}
        </Badge>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      render: (row) => (
        <Button
          variant={row.markedToday ? 'outline' : 'primary'}
          size="sm"
          onClick={() => onNavigate('mark-attendance')}
        >
          {row.markedToday ? 'Mark Next' : 'Mark Now'}
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <Card
        className="border-l-4 border-l-gold"
        padded={false}
        bodyClassName="p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gold-dark">
            Faculty Academic Workspace
          </p>
          <h2 className="mt-0.5 font-serif text-xl font-bold text-oxford">
            Welcome, {stats?.staff?.user?.name || 'Faculty'}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {stats?.staff?.designation} &bull; {stats?.staff?.department?.name}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            leftIcon={RefreshCw}
            onClick={reload}
            disabled={loading}
          >
            Refresh
          </Button>
          <Button
            variant="primary"
            size="sm"
            leftIcon={ClipboardCheck}
            onClick={() => onNavigate('mark-attendance')}
          >
            Mark Attendance
          </Button>
        </div>
      </Card>

      <AlertBanner type="error" message={error} onDismiss={() => setError('')} />

      {/* 5 Staff Dashboard Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card
              key={card.id}
              padded={false}
              bodyClassName="p-5"
              className="cursor-pointer transition-all hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-md"
            >
              <button
                type="button"
                onClick={() => onNavigate(card.target)}
                className="w-full text-left"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-oxford text-gold">
                    <Icon className="h-4 w-4" />
                  </div>
                  <Badge variant={card.variant}>{card.badge}</Badge>
                </div>
                <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {card.label}
                </p>
                <p className="mt-1 font-serif text-2xl font-bold text-oxford">
                  {loading ? '—' : card.value}
                </p>
              </button>
            </Card>
          );
        })}
      </div>

      {/* Attendance Completion Table & Subject Rate Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card
          title="Today's Attendance Completion Status"
          subtitle="Assigned subject and class sections for today"
          className="lg:col-span-7"
        >
          {loading ? (
            <p className="py-8 text-center text-sm text-slate-500">
              Loading assignment status...
            </p>
          ) : (
            <Table
              columns={completionColumns}
              data={completion}
              rowKey="assignmentId"
              emptyMessage="No active subject/class assignments found for your account."
            />
          )}
        </Card>

        <Card
          title="Subject Attendance Rates"
          subtitle="Calculated from stored attendance records"
          className="lg:col-span-5"
        >
          {loading ? (
            <div className="flex h-64 items-center justify-center text-sm text-slate-500">
              Loading subject rates...
            </div>
          ) : subjectBreakdown.length === 0 ? (
            <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-alabaster px-4 text-center text-xs text-slate-500">
              No attendance records recorded yet.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={subjectBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="subjectCode" stroke="#64748B" fontSize={12} />
                  <YAxis domain={[0, 100]} stroke="#64748B" fontSize={12} unit="%" />
                  <Tooltip />
                  <Bar dataKey="attendanceRate" fill="#0F1E36" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

export default StaffOverviewSection;
