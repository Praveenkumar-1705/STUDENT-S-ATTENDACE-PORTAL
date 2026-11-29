import {
  Award,
  BookOpen,
  CalendarCheck,
  GraduationCap,
  RefreshCw,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertBanner, Badge, Button, Card } from '../../../components/ui';

/**
 * Student Dashboard Overview displaying identity, KPIs, attendance trend, and subject progress.
 */
function StudentOverviewSection({
  dashboard,
  loading,
  error,
  onDismissError,
  onRefresh,
  onNavigate,
}) {
  const student = dashboard?.student;
  const overall = dashboard?.attendance?.overall || {};
  const subjects = dashboard?.attendance?.subjects || [];
  const trend = dashboard?.attendance?.trend || [];
  const latestExam = dashboard?.academicSummary?.latestExam;

  const kpiCards = [
    {
      id: 'overall',
      label: 'Overall Attendance',
      value: `${overall.overallPercentage ?? 0}%`,
      sub: overall.statusLabel || 'No Classes',
      variant:
        (overall.overallPercentage ?? 0) >= 75
          ? 'success'
          : (overall.eligibleClasses ?? 0) === 0
            ? 'neutral'
            : 'warning',
      icon: CalendarCheck,
      target: 'attendance-overview',
    },
    {
      id: 'subjects',
      label: 'Total Subjects',
      value: dashboard?.totalSubjects ?? 0,
      sub: `Semester ${student?.semester ?? '—'}`,
      variant: 'navy',
      icon: BookOpen,
      target: 'subject-attendance',
    },
    {
      id: 'attended',
      label: 'Classes Attended',
      value: `${overall.attendedCount ?? 0} / ${overall.eligibleClasses ?? 0}`,
      sub: 'Eligible sessions',
      variant: 'gold',
      icon: GraduationCap,
      target: 'attendance-history',
    },
    {
      id: 'latest-exam',
      label: 'Latest Exam',
      value: latestExam
        ? `${latestExam.marksObtained}/${latestExam.maxMarks}`
        : '—',
      sub: latestExam
        ? `${latestExam.subjectCode} • ${latestExam.examinationType} (${latestExam.percentage}%)`
        : 'No marks recorded yet',
      variant: latestExam ? (latestExam.percentage >= 40 ? 'success' : 'danger') : 'neutral',
      icon: Award,
      target: 'results',
    },
  ];

  return (
    <div className="space-y-6">
      <AlertBanner type="error" message={error} onDismiss={onDismissError} />

      {/* Student Identity Header */}
      <Card
        className="border-l-4 border-l-gold"
        padded={false}
        bodyClassName="p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="navy">{student?.rollNumber || '—'}</Badge>
            <Badge variant="gold">
              {student?.department?.code || 'DEPT'} &bull; Year{' '}
              {student?.year ?? '—'} &bull; Sem {student?.semester ?? '—'}
            </Badge>
            {student?.section && (
              <Badge variant="neutral">Section {student.section}</Badge>
            )}
          </div>
          <h2 className="font-serif text-xl font-bold text-oxford sm:text-2xl">
            {student?.user?.name || 'Student'}
          </h2>
          <p className="text-sm text-slate-600">
            {student?.department?.name || 'Department'} &bull; Batch{' '}
            {student?.batch || '—'}
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          leftIcon={RefreshCw}
          onClick={onRefresh}
          disabled={loading}
        >
          Refresh
        </Button>
      </Card>

      {/* 4 Required KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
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
                  <Badge variant={card.variant}>{card.sub}</Badge>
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

      {/* Attendance Trend Chart + Subject Progress Preview */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card
          title="Attendance Trend"
          subtitle="Monthly attendance trajectory from recorded sessions"
          className="lg:col-span-7"
        >
          {loading ? (
            <div className="flex h-64 items-center justify-center text-sm text-slate-500">
              Loading attendance trend...
            </div>
          ) : trend.length === 0 ? (
            <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-alabaster px-4 text-center text-xs text-slate-500">
              No eligible attendance records available yet to plot a trend.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trend}>
                  <defs>
                    <linearGradient id="studentTrendGold" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#C5A059" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#C5A059" stopOpacity={0.02} />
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
                    fill="url(#studentTrendGold)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card
          title="Subject Attendance Progress"
          subtitle="Minimum 75% required for exam eligibility"
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => onNavigate('subject-attendance')}
            >
              Full Table
            </Button>
          }
          className="lg:col-span-5"
        >
          {loading ? (
            <p className="py-10 text-center text-sm text-slate-500">
              Loading subjects...
            </p>
          ) : subjects.length === 0 ? (
            <p className="py-10 text-center text-xs text-slate-500">
              No subjects mapped for this semester yet.
            </p>
          ) : (
            <div className="space-y-3.5">
              {subjects.slice(0, 5).map((sub) => (
                <div key={sub.subjectId} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-oxford truncate pr-2">
                      {sub.subjectCode} — {sub.subjectName}
                    </span>
                    <span className="font-bold text-oxford shrink-0">
                      {sub.percentage}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all ${
                        sub.eligibleClasses === 0
                          ? 'bg-slate-300'
                          : sub.percentage >= 75
                            ? 'bg-emerald-600'
                            : sub.percentage >= 65
                              ? 'bg-amber-500'
                              : 'bg-rose-600'
                      }`}
                      style={{ width: `${Math.min(100, sub.percentage)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

export default StudentOverviewSection;
