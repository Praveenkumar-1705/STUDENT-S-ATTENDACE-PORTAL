import { useCallback, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Building2,
  ClipboardCheck,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Link2,
  LogOut,
  Settings,
  UserCheck,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { useAuth } from '../../context/useAuth';
import useAsyncFetch from '../../hooks/useAsyncFetch';
import {
  fetchClasses,
  fetchDepartments,
  fetchStaff,
  fetchSubjects,
} from '../../services/adminService';
import AcademicReportsSection from './admin/AcademicReportsSection';
import AdminOverviewSection from './admin/AdminOverviewSection';
import AdminSettingsSection from './admin/AdminSettingsSection';
import AttendanceReportsSection from './admin/AttendanceReportsSection';
import ClassManagementSection from './admin/ClassManagementSection';
import DepartmentManagementSection from './admin/DepartmentManagementSection';
import StaffAssignmentSection from './admin/StaffAssignmentSection';
import StaffManagementSection from './admin/StaffManagementSection';
import StudentManagementSection from './admin/StudentManagementSection';
import SubjectManagementSection from './admin/SubjectManagementSection';

const ADMIN_NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'students', label: 'Student Management', icon: GraduationCap },
  { id: 'staff', label: 'Staff Management', icon: UserCheck },
  { id: 'departments', label: 'Department Management', icon: Building2 },
  { id: 'subjects', label: 'Subject Management', icon: BookOpen },
  { id: 'classes', label: 'Class Management', icon: Layers },
  { id: 'assignments', label: 'Staff Assignments', icon: Link2 },
  { id: 'attendance-reports', label: 'Attendance Reports', icon: ClipboardCheck },
  { id: 'academic-reports', label: 'Academic Reports', icon: Award },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'logout', label: 'Logout', icon: LogOut, isLogout: true, dividerBefore: true },
];

const SECTION_META = {
  dashboard: {
    title: 'Admin Dashboard',
    subtitle: 'Campus-wide statistics and management overview',
  },
  students: {
    title: 'Student Management',
    subtitle: 'Enroll, search, filter, and manage student accounts',
  },
  staff: {
    title: 'Staff Management',
    subtitle: 'Register faculty and assign academic departments',
  },
  departments: {
    title: 'Department Management',
    subtitle: 'Create and oversee institutional departments',
  },
  subjects: {
    title: 'Subject Management',
    subtitle: 'Manage curriculum subjects, codes, and credits',
  },
  classes: {
    title: 'Class Management',
    subtitle: 'Configure year, semester, section, and advisors',
  },
  assignments: {
    title: 'Staff Assignments',
    subtitle: 'Map faculty members to subjects and classes',
  },
  'attendance-reports': {
    title: 'Attendance Reports',
    subtitle: 'Institutional attendance logs and filtering',
  },
  'academic-reports': {
    title: 'Academic Reports',
    subtitle: 'Examination marks and performance insights',
  },
  settings: {
    title: 'Portal Settings',
    subtitle: 'Account security and user access control',
  },
};

/**
 * Complete Admin Dashboard & College Management System connected to MongoDB Atlas APIs.
 */
function AdminDashboard() {
  const [activeNav, setActiveNav] = useState('dashboard');
  const { user } = useAuth();

  const fetchLookups = useCallback(async () => {
    const [deptRes, staffRes, subjectRes, classRes] = await Promise.all([
      fetchDepartments({ limit: 100 }),
      fetchStaff({ limit: 100 }),
      fetchSubjects({ limit: 100 }),
      fetchClasses({ limit: 100 }),
    ]);
    return {
      departments: deptRes.data || [],
      staffList: staffRes.data || [],
      subjects: subjectRes.data || [],
      classes: classRes.data || [],
    };
  }, []);

  const { data: lookups, reload: loadLookups } = useAsyncFetch(
    fetchLookups,
    'Failed to load lookup data.'
  );

  const departments = useMemo(() => lookups?.departments || [], [lookups]);
  const staffList = useMemo(() => lookups?.staffList || [], [lookups]);
  const subjects = useMemo(() => lookups?.subjects || [], [lookups]);
  const classes = useMemo(() => lookups?.classes || [], [lookups]);

  const staffOptions = useMemo(
    () =>
      staffList.map((s) => ({
        value: s._id,
        label: `${s.employeeId} — ${s.user?.name || 'Faculty'}`,
      })),
    [staffList]
  );

  const subjectOptions = useMemo(
    () =>
      subjects.map((sub) => ({
        value: sub._id,
        label: `${sub.subjectCode} — ${sub.subjectName}`,
      })),
    [subjects]
  );

  const classOptions = useMemo(
    () =>
      classes.map((c) => ({
        value: c._id,
        label: `${c.department?.code || ''} Yr ${c.year} • Sem ${c.semester} • Sec ${c.section} (${c.batch})`,
      })),
    [classes]
  );

  const meta = SECTION_META[activeNav] || SECTION_META.dashboard;

  return (
    <DashboardLayout
      roleLabel="Admin"
      pageTitle={meta.title}
      pageSubtitle={meta.subtitle}
      user={{
        name: user?.name || 'Administrator',
        identifier: user?.email || '',
        meta: 'Academic Governance',
      }}
      navItems={ADMIN_NAV}
      activeNavId={activeNav}
      onSelectNav={setActiveNav}
      hideBottomSignOut
    >
      {activeNav === 'dashboard' && (
        <AdminOverviewSection onNavigate={setActiveNav} />
      )}
      {activeNav === 'students' && (
        <StudentManagementSection
          departments={departments}
          classes={classes}
          onDataChanged={loadLookups}
        />
      )}
      {activeNav === 'staff' && (
        <StaffManagementSection
          departments={departments}
          onDataChanged={loadLookups}
        />
      )}
      {activeNav === 'departments' && (
        <DepartmentManagementSection
          staffOptions={staffOptions}
          onDataChanged={loadLookups}
        />
      )}
      {activeNav === 'subjects' && (
        <SubjectManagementSection
          departments={departments}
          onDataChanged={loadLookups}
        />
      )}
      {activeNav === 'classes' && (
        <ClassManagementSection
          departments={departments}
          staffOptions={staffOptions}
          onDataChanged={loadLookups}
        />
      )}
      {activeNav === 'assignments' && (
        <StaffAssignmentSection
          staffOptions={staffOptions}
          subjectOptions={subjectOptions}
          classOptions={classOptions}
        />
      )}
      {activeNav === 'attendance-reports' && (
        <AttendanceReportsSection
          subjectOptions={subjectOptions}
          classOptions={classOptions}
        />
      )}
      {activeNav === 'academic-reports' && (
        <AcademicReportsSection subjectOptions={subjectOptions} />
      )}
      {activeNav === 'settings' && <AdminSettingsSection />}
    </DashboardLayout>
  );
}

export default AdminDashboard;
