import { useState } from 'react';
import {
  Building2,
  LayoutDashboard,
  Megaphone,
  TrendingUp,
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
import { Badge, Button, Card, Input, Modal, Table } from '../../components/ui';
import { ADMIN_OVERVIEW } from '../../data/mockPortalData';

const ADMIN_NAV = [
  { id: 'overview', label: 'Campus Overview', icon: LayoutDashboard },
  { id: 'departments', label: 'Departments', icon: Building2 },
  { id: 'analytics', label: 'Attendance Analytics', icon: TrendingUp },
];

/**
 * Admin/Registrar dashboard placeholder view for institutional oversight.
 */
function AdminDashboard() {
  const [activeNav, setActiveNav] = useState('overview');
  const [noticeModalOpen, setNoticeModalOpen] = useState(false);

  const deptColumns = [
    { key: 'code', header: 'Code', cellClassName: 'font-semibold text-oxford' },
    { key: 'name', header: 'Department Name' },
    { key: 'students', header: 'Students' },
    { key: 'faculty', header: 'Faculty' },
    {
      key: 'avgAttendance',
      header: 'Avg. Attendance',
      cellClassName: 'font-semibold text-oxford',
    },
    {
      key: 'status',
      header: 'Compliance',
      render: (row) => (
        <Badge variant={row.status === 'Optimal' ? 'success' : 'warning'} dot>
          {row.status}
        </Badge>
      ),
    },
  ];

  const showOverview = activeNav === 'overview';
  const showAnalytics = activeNav === 'overview' || activeNav === 'analytics';
  const showDepartments = activeNav === 'overview' || activeNav === 'departments';

  return (
    <DashboardLayout
      roleLabel="Admin"
      pageTitle="Institutional Administration"
      pageSubtitle={ADMIN_OVERVIEW.profile.office}
      user={{
        name: ADMIN_OVERVIEW.profile.name,
        identifier: ADMIN_OVERVIEW.profile.adminId,
        meta: 'Academic Governance',
      }}
      navItems={ADMIN_NAV}
      activeNavId={activeNav}
      onSelectNav={setActiveNav}
    >
      <Card
        className="border-l-4 border-l-gold"
        padded={false}
        bodyClassName="p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gold-dark">
            Phase 2 Admin Placeholder
          </p>
          <h2 className="mt-0.5 font-serif text-xl font-bold text-oxford">
            Campus Governance Console
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Monitor department-wide attendance compliance, faculty submission
            rates, and institutional announcements.
          </p>
        </div>
        <Button
          variant="primary"
          leftIcon={Megaphone}
          onClick={() => setNoticeModalOpen(true)}
        >
          Publish Circular
        </Button>
      </Card>

      {showOverview && <KpiGrid items={ADMIN_OVERVIEW.kpis} />}

      {showAnalytics && (
        <Card
          title="Department Attendance Comparison"
          subtitle="Campus attendance rate across core academic departments"
        >
          <div className="h-68 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ADMIN_OVERVIEW.departmentStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="dept" stroke="#64748B" fontSize={12} />
                <YAxis domain={[60, 100]} stroke="#64748B" fontSize={12} unit="%" />
                <Tooltip />
                <Bar dataKey="rate" fill="#C5A059" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      {showDepartments && (
        <Card
          title="Departmental Summary Directory"
          subtitle="Enrollment and attendance overview (placeholder metrics)"
        >
          <Table columns={deptColumns} data={ADMIN_OVERVIEW.departments} />
        </Card>
      )}

      <Modal
        isOpen={noticeModalOpen}
        onClose={() => setNoticeModalOpen(false)}
        title="Publish Campus Circular (UI Preview)"
        description="Draft an institutional notice for students and faculty."
        footer={
          <>
            <Button variant="outline" onClick={() => setNoticeModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={() => setNoticeModalOpen(false)}>
              Save Preview Notice
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input label="Circular Title" placeholder="e.g., End-Semester Attendance Freeze Date" />
          <Input label="Target Audience" placeholder="All Departments • Students & Faculty" />
        </div>
      </Modal>
    </DashboardLayout>
  );
}

export default AdminDashboard;
