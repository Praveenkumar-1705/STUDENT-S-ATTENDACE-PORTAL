import { useCallback, useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  CalendarCheck,
  FileSpreadsheet,
  History,
  LayoutDashboard,
  LogOut,
  User,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { useAuth } from '../../context/useAuth';
import useAsyncFetch from '../../hooks/useAsyncFetch';
import { fetchMyStudentDashboard } from '../../services/studentService';
import StudentAcademicPerformanceSection from './student/StudentAcademicPerformanceSection';
import StudentAttendanceHistorySection from './student/StudentAttendanceHistorySection';
import StudentAttendanceOverviewSection from './student/StudentAttendanceOverviewSection';
import StudentMarksSection from './student/StudentMarksSection';
import StudentOverviewSection from './student/StudentOverviewSection';
import StudentProfileSection from './student/StudentProfileSection';
import StudentSubjectAttendanceSection from './student/StudentSubjectAttendanceSection';

const STUDENT_NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'profile', label: 'My Profile', icon: User },
  { id: 'attendance-overview', label: 'Attendance Overview', icon: CalendarCheck },
  { id: 'subject-attendance', label: 'Subject-wise Attendance', icon: BookOpen },
  { id: 'attendance-history', label: 'Attendance History', icon: History },
  { id: 'internal-marks', label: 'Internal Marks', icon: FileSpreadsheet },
  { id: 'results', label: 'Examination Results', icon: Award },
  { id: 'performance', label: 'Academic Performance', icon: BarChart3 },
  { id: 'logout', label: 'Logout', icon: LogOut, isLogout: true, dividerBefore: true },
];

const SECTION_META = {
  dashboard: {
    title: 'Student Dashboard',
    subtitle: 'Attendance standing, subjects, and latest academic overview',
  },
  profile: {
    title: 'My Profile',
    subtitle: 'Personal and institutional enrollment details',
  },
  'attendance-overview': {
    title: 'Attendance Overview',
    subtitle: 'Cumulative attendance policy, progress, and trend',
  },
  'subject-attendance': {
    title: 'Subject-wise Attendance',
    subtitle: 'Conducted, attended, and absent breakdown by course',
  },
  'attendance-history': {
    title: 'Attendance History',
    subtitle: 'Chronological session attendance ledger',
  },
  'internal-marks': {
    title: 'Internal Marks',
    subtitle: 'Mid-term exams, assignments, and laboratory evaluations',
  },
  results: {
    title: 'Examination Results',
    subtitle: 'Published scores and pass/fail status',
  },
  performance: {
    title: 'Academic Performance',
    subtitle: 'Charts, semester summary, and academic history',
  },
};

/**
 * Complete Student Dashboard & Academic Information Portal retrieved from MongoDB via JWT identity.
 */
function StudentDashboard() {
  const [activeNav, setActiveNav] = useState('dashboard');
  const { user, profile } = useAuth();

  const fetcher = useCallback(() => fetchMyStudentDashboard(), []);
  const {
    data: dashboard,
    loading,
    error,
    setError,
    reload,
  } = useAsyncFetch(fetcher, 'Failed to load your academic dashboard.');

  const student = dashboard?.student || profile;
  const subjects = dashboard?.attendance?.subjects || [];
  const marks = dashboard?.marks || [];
  const meta = SECTION_META[activeNav] || SECTION_META.dashboard;

  return (
    <DashboardLayout
      roleLabel="Student"
      pageTitle={meta.title}
      pageSubtitle={meta.subtitle}
      user={{
        name: student?.user?.name || user?.name || 'Student',
        identifier: student?.rollNumber || user?.email || '',
        meta: student?.department?.code
          ? `${student.department.code} • Yr ${student.year} Sem ${student.semester}`
          : 'Student Portal',
      }}
      navItems={STUDENT_NAV}
      activeNavId={activeNav}
      onSelectNav={setActiveNav}
      hideBottomSignOut
    >
      {activeNav === 'dashboard' && (
        <StudentOverviewSection
          dashboard={dashboard}
          loading={loading}
          error={error}
          onDismissError={() => setError('')}
          onRefresh={reload}
          onNavigate={setActiveNav}
        />
      )}
      {activeNav === 'profile' && (
        <StudentProfileSection student={student} onProfileUpdated={reload} />
      )}
      {activeNav === 'attendance-overview' && (
        <StudentAttendanceOverviewSection
          attendance={dashboard?.attendance}
          loading={loading}
        />
      )}
      {activeNav === 'subject-attendance' && (
        <StudentSubjectAttendanceSection
          subjects={subjects}
          loading={loading}
        />
      )}
      {activeNav === 'attendance-history' && (
        <StudentAttendanceHistorySection subjects={subjects} />
      )}
      {activeNav === 'internal-marks' && (
        <StudentMarksSection
          mode="internal"
          marks={marks}
          subjects={subjects}
          loading={loading}
        />
      )}
      {activeNav === 'results' && (
        <StudentMarksSection
          mode="results"
          marks={marks}
          subjects={subjects}
          loading={loading}
        />
      )}
      {activeNav === 'performance' && (
        <StudentAcademicPerformanceSection
          dashboard={dashboard}
          loading={loading}
        />
      )}
    </DashboardLayout>
  );
}

export default StudentDashboard;
