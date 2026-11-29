import { useCallback } from 'react';
import {
  BookOpen,
  Building2,
  GraduationCap,
  RefreshCw,
  TrendingUp,
  UserCheck,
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
import { AlertBanner, Badge, Button, Card } from '../../../components/ui';
import useAsyncFetch from '../../../hooks/useAsyncFetch';
import { fetchAdminDashboard } from '../../../services/adminService';

/**
 * Admin dashboard overview displaying real-time MongoDB counts and attendance analytics.
 */
function AdminOverviewSection({ onNavigate }) {
  const fetcher = useCallback(() => fetchAdminDashboard(), []);
  const {
    data: stats,
    loading,
    error,
    setError,
    reload: loadStats,
  } = useAsyncFetch(fetcher, 'Failed to load dashboard statistics.');

  const counts = stats?.counts || {};
  const kpiCards = [
    {
      id: 'students',
      label: 'Total Students',
      value: counts.students ?? 0,
      icon: GraduationCap,
      badge: 'Enrolled',
      variant: 'navy',
      target: 'students',
    },
    {
      id: 'staff',
      label: 'Total Staff',
      value: counts.staff ?? 0,
      icon: UserCheck,
      badge: 'Faculty',
      variant: 'gold',
      target: 'staff',
    },
    {
      id: 'departments',
      label: 'Total Departments',
      value: counts.departments ?? 0,
      icon: Building2,
      badge: 'Active',
      variant: 'navy',
      target: 'departments',
    },
    {
      id: 'subjects',
      label: 'Total Subjects',
      value: counts.subjects ?? 0,
      icon: BookOpen,
      badge: 'Curriculum',
      variant: 'gold',
      target: 'subjects',
    },
    {
      id: 'attendance',
      label: 'Average Attendance',
      value: `${stats?.campusAttendanceRate ?? 0}%`,
      icon: TrendingUp,
      badge: `${counts.lowAttendanceStudents ?? 0} below 75%`,
      variant: (stats?.campusAttendanceRate ?? 0) >= 75 ? 'success' : 'warning',
      target: 'attendance-reports',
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
            College Management Console
          </p>
          <h2 className="mt-0.5 font-serif text-xl font-bold text-oxford">
            Live Institutional Summary
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Real-time metrics aggregated directly from MongoDB Atlas collections.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            leftIcon={RefreshCw}
            onClick={loadStats}
            disabled={loading}
          >
            Refresh
          </Button>
          <Button
            variant="primary"
            size="sm"
            leftIcon={Users}
            onClick={() => onNavigate('students')}
          >
            Manage Students
          </Button>
        </div>
      </Card>

      <AlertBanner type="error" message={error} onDismiss={() => setError('')} />

      {/* 5 Required Dashboard Statistics */}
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

      {/* Department Attendance Chart + Quick Management Links */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card
          title="Department Attendance Breakdown"
          subtitle="Aggregated attendance rates per academic department"
          className="lg:col-span-8"
        >
          {loading ? (
            <div className="flex h-64 items-center justify-center text-sm text-slate-500">
              Loading department analytics...
            </div>
          ) : !stats?.departmentAttendance?.length ? (
            <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-alabaster px-4 text-center">
              <p className="text-sm font-semibold text-oxford">
                No attendance records logged yet
              </p>
              <p className="mt-1 max-w-sm text-xs text-slate-500">
                Department attendance averages will appear here automatically once
                faculty begin recording sessions.
              </p>
            </div>
          ) : (
            <div className="h-68 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.departmentAttendance}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="code" stroke="#64748B" fontSize={12} />
                  <YAxis domain={[0, 100]} stroke="#64748B" fontSize={12} unit="%" />
                  <Tooltip />
                  <Bar dataKey="attendanceRate" fill="#C5A059" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card
          title="Quick Administration"
          subtitle="Jump directly to college modules"
          className="lg:col-span-4"
        >
          <div className="space-y-2.5">
            {[
              { label: 'Register New Student', tab: 'students', variant: 'primary' },
              { label: 'Register Faculty Staff', tab: 'staff', variant: 'navy' },
              { label: 'Create Department', tab: 'departments', variant: 'outline' },
              { label: 'Add Curriculum Subject', tab: 'subjects', variant: 'outline' },
              { label: 'Configure Classes', tab: 'classes', variant: 'outline' },
              { label: 'Assign Staff to Classes', tab: 'assignments', variant: 'outline' },
            ].map((item) => (
              <Button
                key={item.tab}
                variant={item.variant}
                fullWidth
                onClick={() => onNavigate(item.tab)}
              >
                {item.label}
              </Button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

export default AdminOverviewSection;
