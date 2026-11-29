import { useState } from 'react';
import {
  AlertTriangle,
  CalendarCheck,
  ClipboardList,
  LayoutDashboard,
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
import DashboardLayout from '../../layouts/DashboardLayout';
import KpiGrid from '../../components/common/KpiGrid';
import { Badge, Button, Card, Modal, Table } from '../../components/ui';
import { STAFF_OVERVIEW } from '../../data/mockPortalData';

const STAFF_NAV = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'schedule', label: 'Assigned Sessions', icon: CalendarCheck },
  { id: 'alerts', label: 'Low-Attendance Alerts', icon: AlertTriangle },
];

/**
 * Staff/Faculty dashboard placeholder view for class attendance management.
 */
function StaffDashboard() {
  const [activeNav, setActiveNav] = useState('overview');
  const [selectedSession, setSelectedSession] = useState(null);

  const scheduleColumns = [
    { key: 'slot', header: 'Time Slot', cellClassName: 'font-medium text-oxford' },
    { key: 'course', header: 'Course' },
    { key: 'section', header: 'Section' },
    { key: 'room', header: 'Room' },
    {
      key: 'marked',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.marked ? 'success' : 'warning'} dot>
          {row.marked ? 'Submitted' : 'Pending'}
        </Badge>
      ),
    },
    {
      key: 'action',
      header: 'Roster',
      render: (row) => (
        <Button
          variant={row.marked ? 'outline' : 'primary'}
          size="sm"
          onClick={() => setSelectedSession(row)}
        >
          {row.marked ? 'View Log' : 'Preview Mark'}
        </Button>
      ),
    },
  ];

  const alertColumns = [
    { key: 'regNo', header: 'Reg. No', cellClassName: 'font-semibold text-oxford' },
    { key: 'name', header: 'Student Name' },
    { key: 'section', header: 'Section' },
    {
      key: 'percentage',
      header: 'Attendance',
      render: (row) => `${row.percentage}%`,
    },
    {
      key: 'status',
      header: 'Alert Level',
      render: (row) => (
        <Badge variant={row.status === 'Critical' ? 'danger' : 'warning'} dot>
          {row.status}
        </Badge>
      ),
    },
  ];

  const showOverview = activeNav === 'overview';
  const showSchedule = activeNav === 'overview' || activeNav === 'schedule';
  const showAlerts = activeNav === 'overview' || activeNav === 'alerts';

  return (
    <DashboardLayout
      roleLabel="Staff"
      pageTitle="Faculty Attendance Ledger"
      pageSubtitle={`${STAFF_OVERVIEW.profile.designation} • ${STAFF_OVERVIEW.profile.department}`}
      user={{
        name: STAFF_OVERVIEW.profile.name,
        identifier: STAFF_OVERVIEW.profile.staffId,
        meta: STAFF_OVERVIEW.profile.designation,
      }}
      navItems={STAFF_NAV}
      activeNavId={activeNav}
      onSelectNav={setActiveNav}
    >
      <Card
        className="border-l-4 border-l-oxford"
        padded={false}
        bodyClassName="p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gold-dark">
            Phase 2 Faculty Placeholder
          </p>
          <h2 className="mt-0.5 font-serif text-xl font-bold text-oxford">
            Good morning, {STAFF_OVERVIEW.profile.name}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Review assigned class sections, inspect low-attendance alerts, and
            preview roster submission workflows.
          </p>
        </div>
        <Button
          variant="navy"
          leftIcon={ClipboardList}
          onClick={() => setSelectedSession(STAFF_OVERVIEW.schedule[2])}
        >
          Open Pending Slot
        </Button>
      </Card>

      {showOverview && <KpiGrid items={STAFF_OVERVIEW.kpis} />}

      {showOverview && (
        <Card
          title="Section-Wise Attendance Average"
          subtitle="Current term attendance distribution across assigned sections"
        >
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={STAFF_OVERVIEW.sectionAttendance}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="section" stroke="#64748B" fontSize={12} />
                <YAxis domain={[60, 100]} stroke="#64748B" fontSize={12} unit="%" />
                <Tooltip />
                <Bar dataKey="attendance" fill="#0F1E36" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      {showSchedule && (
        <Card
          title="Today’s Teaching Sessions"
          subtitle="Assigned lectures and attendance submission status"
        >
          <Table columns={scheduleColumns} data={STAFF_OVERVIEW.schedule} />
        </Card>
      )}

      {showAlerts && (
        <Card
          title="Students Below 75% Threshold"
          subtitle="Early mentoring alert list (placeholder records)"
        >
          <Table columns={alertColumns} data={STAFF_OVERVIEW.lowAttendanceAlerts} />
        </Card>
      )}

      <Modal
        isOpen={Boolean(selectedSession)}
        onClose={() => setSelectedSession(null)}
        title={selectedSession ? `Roster Preview — ${selectedSession.section}` : ''}
        description={selectedSession ? `${selectedSession.course} (${selectedSession.slot})` : ''}
        footer={
          <>
            <Button variant="outline" onClick={() => setSelectedSession(null)}>
              Close
            </Button>
            <Button variant="primary" onClick={() => setSelectedSession(null)}>
              Confirm UI Preview
            </Button>
          </>
        }
      >
        {selectedSession && (
          <div className="space-y-3">
            <p className="text-slate-600">
              Classroom <span className="font-semibold text-oxford">{selectedSession.room}</span>{' '}
              has <span className="font-semibold text-oxford">{selectedSession.rosterCount}</span>{' '}
              enrolled students. Live attendance persistence will be connected in
              Phase 3/4.
            </p>
            <div className="rounded-xl border border-slate-200 bg-alabaster p-3.5 text-xs text-slate-500">
              Sample Roster Preview: 221FA04101 (Present), 221FA04102 (Present),
              221FA04103 (Absent)...
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}

export default StaffDashboard;
