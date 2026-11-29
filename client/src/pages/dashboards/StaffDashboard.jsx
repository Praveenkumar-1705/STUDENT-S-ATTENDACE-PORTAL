import { useCallback, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  ClipboardCheck,
  FileSpreadsheet,
  History,
  Layers,
  LayoutDashboard,
  LogOut,
  User,
  Users,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { useAuth } from '../../context/useAuth';
import useAsyncFetch from '../../hooks/useAsyncFetch';
import { fetchStaffDashboard } from '../../services/staffService';
import StaffAttendanceHistorySection from './staff/StaffAttendanceHistorySection';
import StaffClassesSection from './staff/StaffClassesSection';
import StaffEnterMarksSection from './staff/StaffEnterMarksSection';
import StaffMarksHistorySection from './staff/StaffMarksHistorySection';
import StaffOverviewSection from './staff/StaffOverviewSection';
import StaffProfileSection from './staff/StaffProfileSection';
import StaffStudentsSection from './staff/StaffStudentsSection';
import StaffSubjectsSection from './staff/StaffSubjectsSection';
import StaffMarkAttendanceSection from './staff/StaffMarkAttendanceSection';

const STAFF_NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'subjects', label: 'My Subjects', icon: BookOpen },
  { id: 'classes', label: 'My Classes', icon: Layers },
  { id: 'mark-attendance', label: 'Mark Attendance', icon: ClipboardCheck },
  { id: 'attendance-history', label: 'Attendance History', icon: History },
  { id: 'enter-marks', label: 'Enter Marks', icon: Award },
  { id: 'marks-history', label: 'Marks History', icon: FileSpreadsheet },
  { id: 'students', label: 'Student Details', icon: Users },
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'logout', label: 'Logout', icon: LogOut, isLogout: true, dividerBefore: true },
];

const SECTION_META = {
  dashboard: {
    title: 'Staff Dashboard',
    subtitle: "Assigned classes, today's attendance, and completion overview",
  },
  subjects: {
    title: 'My Subjects',
    subtitle: 'Curriculum subjects allotted to your teaching schedule',
  },
  classes: {
    title: 'My Classes',
    subtitle: 'Assigned sections and enrolled student rosters',
  },
  'mark-attendance': {
    title: 'Mark Attendance',
    subtitle: 'Record session attendance for your assigned classes and subjects',
  },
  'attendance-history': {
    title: 'Attendance History & Reports',
    subtitle: 'Audit logs, corrections, and calculated attendance percentages',
  },
  'enter-marks': {
    title: 'Enter Marks',
    subtitle: 'Submit examination scores for assigned students',
  },
  'marks-history': {
    title: 'Marks History',
    subtitle: 'Review and update submitted examination records',
  },
  students: {
    title: 'Student Details',
    subtitle: 'Inspect student attendance summaries across assigned classes',
  },
  profile: {
    title: 'Faculty Profile',
    subtitle: 'Institutional account details and password security',
  },
};

/**
 * Complete Staff Dashboard, Attendance Management, and Marks Management module.
 */
function StaffDashboard() {
  const [activeNav, setActiveNav] = useState('dashboard');
  const { user, profile } = useAuth();

  const fetcher = useCallback(() => fetchStaffDashboard(), []);
  const {
    data: dashData,
    loading,
    reload: reloadAssignments,
  } = useAsyncFetch(fetcher, 'Failed to load staff assignments.');

  const assignments = useMemo(() => dashData?.assignments || [], [dashData]);
  const meta = SECTION_META[activeNav] || SECTION_META.dashboard;

  return (
    <DashboardLayout
      roleLabel="Staff"
      pageTitle={meta.title}
      pageSubtitle={meta.subtitle}
      user={{
        name: user?.name || 'Faculty Member',
        identifier: profile?.employeeId || user?.email || '',
        meta: profile?.designation || 'Faculty',
      }}
      navItems={STAFF_NAV}
      activeNavId={activeNav}
      onSelectNav={setActiveNav}
      hideBottomSignOut
    >
      {activeNav === 'dashboard' && (
        <StaffOverviewSection onNavigate={setActiveNav} />
      )}
      {activeNav === 'subjects' && (
        <StaffSubjectsSection
          assignments={assignments}
          loading={loading}
          onNavigate={setActiveNav}
        />
      )}
      {activeNav === 'classes' && (
        <StaffClassesSection assignments={assignments} loading={loading} />
      )}
      {activeNav === 'mark-attendance' && (
        <StaffMarkAttendanceSection
          assignments={assignments}
          onSuccess={reloadAssignments}
        />
      )}
      {activeNav === 'attendance-history' && (
        <StaffAttendanceHistorySection assignments={assignments} />
      )}
      {activeNav === 'enter-marks' && (
        <StaffEnterMarksSection assignments={assignments} />
      )}
      {activeNav === 'marks-history' && (
        <StaffMarksHistorySection assignments={assignments} />
      )}
      {activeNav === 'students' && (
        <StaffStudentsSection assignments={assignments} />
      )}
      {activeNav === 'profile' && <StaffProfileSection />}
    </DashboardLayout>
  );
}

export default StaffDashboard;
