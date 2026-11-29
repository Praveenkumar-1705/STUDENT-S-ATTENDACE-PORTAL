import { useState } from 'react';
import {
  BookOpen,
  Calendar,
  FileCheck2,
  LayoutDashboard,
  Clock,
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
import DashboardLayout from '../../layouts/DashboardLayout';
import KpiGrid from '../../components/common/KpiGrid';
import { Badge, Button, Card, Input, Modal, Table } from '../../components/ui';
import { STUDENT_OVERVIEW } from '../../data/mockPortalData';

const STUDENT_NAV = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'courses', label: 'Course Attendance', icon: BookOpen },
  { id: 'timetable', label: 'Today’s Schedule', icon: Calendar },
];

/**
 * Student dashboard placeholder view using realistic academic attendance data.
 */
function StudentDashboard() {
  const [activeNav, setActiveNav] = useState('overview');
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [leaveModalOpen, setLeaveModalOpen] = useState(false);

  const courseColumns = [
    { key: 'code', header: 'Course Code', cellClassName: 'font-semibold text-oxford' },
    { key: 'title', header: 'Course Title' },
    { key: 'faculty', header: 'Faculty' },
    {
      key: 'attended',
      header: 'Sessions',
      render: (row) => `${row.attended} / ${row.total}`,
    },
    {
      key: 'percentage',
      header: 'Attendance',
      render: (row) => (
        <span className="font-semibold text-oxford">{row.percentage}%</span>
      ),
    },
    {
      key: 'status',
      header: 'Standing',
      render: (row) => (
        <Badge variant={row.status === 'Eligible' ? 'success' : 'warning'} dot>
          {row.status}
        </Badge>
      ),
    },
    {
      key: 'action',
      header: 'Details',
      render: (row) => (
        <Button
          variant="outline"
          size="sm"
          onClick={() => setSelectedCourse(row)}
        >
          Inspect
        </Button>
      ),
    },
  ];

  const showOverview = activeNav === 'overview';
  const showCourses = activeNav === 'overview' || activeNav === 'courses';
  const showSchedule = activeNav === 'overview' || activeNav === 'timetable';

  return (
    <DashboardLayout
      roleLabel="Student"
      pageTitle="Student Academic Overview"
      pageSubtitle={`${STUDENT_OVERVIEW.profile.program} • ${STUDENT_OVERVIEW.profile.semester}`}
      user={{
        name: STUDENT_OVERVIEW.profile.name,
        identifier: STUDENT_OVERVIEW.profile.regNo,
        meta: `Advisor: ${STUDENT_OVERVIEW.profile.mentor}`,
      }}
      navItems={STUDENT_NAV}
      activeNavId={activeNav}
      onSelectNav={setActiveNav}
    >
      {/* Top Action Banner */}
      <Card
        className="border-l-4 border-l-gold"
        padded={false}
        bodyClassName="p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gold-dark">
            Phase 2 Student Placeholder
          </p>
          <h2 className="mt-0.5 font-serif text-xl font-bold text-oxford">
            Welcome back, {STUDENT_OVERVIEW.profile.name}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            All figures below are sample UI placeholders demonstrating layout,
            charts, tables, and responsive cards.
          </p>
        </div>
        <Button
          variant="primary"
          leftIcon={FileCheck2}
          onClick={() => setLeaveModalOpen(true)}
        >
          Request Duty / Leave Note
        </Button>
      </Card>

      {showOverview && <KpiGrid items={STUDENT_OVERVIEW.kpis} />}

      {(showOverview || showSchedule) && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {showOverview && (
            <Card
              title="Monthly Attendance Trajectory"
              subtitle="Percentage trend across the current semester"
              className="lg:col-span-8"
            >
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={STUDENT_OVERVIEW.monthlyTrend}>
                    <defs>
                      <linearGradient id="studentGold" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#C5A059" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#C5A059" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="month" stroke="#64748B" fontSize={12} />
                    <YAxis domain={[70, 100]} stroke="#64748B" fontSize={12} unit="%" />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="percentage"
                      stroke="#0F1E36"
                      strokeWidth={2.5}
                      fill="url(#studentGold)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>
          )}

          {showSchedule && (
            <Card
              title="Today’s Timetable"
              subtitle="Scheduled lectures & laboratories"
              className={showOverview ? 'lg:col-span-4' : 'lg:col-span-12'}
            >
              <div className="space-y-3">
                {STUDENT_OVERVIEW.upcomingClasses.map((slot) => (
                  <div
                    key={`${slot.time}-${slot.subject}`}
                    className="flex items-start justify-between gap-3 rounded-xl border border-slate-200/80 bg-alabaster p-3.5"
                  >
                    <div className="flex items-start gap-2.5">
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" />
                      <div>
                        <p className="text-sm font-semibold text-oxford">
                          {slot.subject}
                        </p>
                        <p className="text-xs text-slate-500">
                          {slot.time} &bull; {slot.room}
                        </p>
                      </div>
                    </div>
                    <Badge variant="navy">{slot.type}</Badge>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}

      {showCourses && (
        <Card
          title="Registered Course Attendance"
          subtitle="Subject-wise session breakdown and exam eligibility"
        >
          <Table columns={courseColumns} data={STUDENT_OVERVIEW.courses} />
        </Card>
      )}

      {/* Course Details Modal */}
      <Modal
        isOpen={Boolean(selectedCourse)}
        onClose={() => setSelectedCourse(null)}
        title={selectedCourse ? `${selectedCourse.code} — ${selectedCourse.title}` : ''}
        description="Course attendance summary (placeholder)"
        footer={
          <Button variant="navy" onClick={() => setSelectedCourse(null)}>
            Close
          </Button>
        }
      >
        {selectedCourse && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3 rounded-xl bg-alabaster p-4 border border-slate-200">
              <div>
                <p className="text-xs text-slate-500">Instructor</p>
                <p className="font-semibold text-oxford">{selectedCourse.faculty}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Attendance Rate</p>
                <p className="font-semibold text-oxford">{selectedCourse.percentage}%</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Attended / Conducted</p>
                <p className="font-semibold text-oxford">
                  {selectedCourse.attended} / {selectedCourse.total} classes
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Eligibility</p>
                <Badge variant={selectedCourse.status === 'Eligible' ? 'success' : 'warning'}>
                  {selectedCourse.status}
                </Badge>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Duty Leave Placeholder Modal */}
      <Modal
        isOpen={leaveModalOpen}
        onClose={() => setLeaveModalOpen(false)}
        title="Submit Duty / Medical Note (UI Preview)"
        description="Form demonstration — backend submission will be connected later."
        footer={
          <>
            <Button variant="outline" onClick={() => setLeaveModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={() => setLeaveModalOpen(false)}>
              Save Draft Preview
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input label="Date(s) of Absence" placeholder="e.g., 14 Nov 2026" />
          <Input label="Reason Category" placeholder="e.g., Inter-University Hackathon / Medical" />
        </div>
      </Modal>
    </DashboardLayout>
  );
}

export default StudentDashboard;
