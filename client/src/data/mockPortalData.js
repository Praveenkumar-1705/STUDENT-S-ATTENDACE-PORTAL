export const PORTAL_STATS = [
  { label: 'Enrolled Students', value: '14,800+' },
  { label: 'Faculty Members', value: '620+' },
  { label: 'Academic Departments', value: '12' },
  { label: 'Attendance Accuracy', value: '99.4%' },
];

export const STUDENT_OVERVIEW = {
  profile: {
    name: 'Aarav Sharma',
    regNo: '221FA04108',
    program: 'B.Tech — Computer Science & Engineering',
    semester: 'Semester VI • Section A',
    mentor: 'Dr. Kavitha Rao',
  },
  kpis: [
    { id: 'overall', label: 'Overall Attendance', value: '88.6%', trend: '+2.1% this month', status: 'success' },
    { id: 'classes', label: 'Classes Attended', value: '186 / 210', trend: 'Current Term', status: 'navy' },
    { id: 'credits', label: 'Registered Courses', value: '6', trend: '22 Credits', status: 'gold' },
    { id: 'alerts', label: 'Threshold Status', value: 'Safe', trend: 'Min. required 75%', status: 'success' },
  ],
  monthlyTrend: [
    { month: 'Jul', percentage: 84 },
    { month: 'Aug', percentage: 86 },
    { month: 'Sep', percentage: 85 },
    { month: 'Oct', percentage: 89 },
    { month: 'Nov', percentage: 91 },
  ],
  courses: [
    { id: 'CS301', code: '22CS301', title: 'Operating Systems', faculty: 'Dr. R. Subramanian', attended: 34, total: 38, percentage: 89.5, status: 'Eligible' },
    { id: 'CS302', code: '22CS302', title: 'Database Management Systems', faculty: 'Prof. M. Anitha', attended: 33, total: 36, percentage: 91.7, status: 'Eligible' },
    { id: 'CS303', code: '22CS303', title: 'Computer Networks', faculty: 'Dr. S. Venkatesh', attended: 30, total: 35, percentage: 85.7, status: 'Eligible' },
    { id: 'CS304', code: '22CS304', title: 'Software Engineering', faculty: 'Prof. K. Praveen', attended: 28, total: 36, percentage: 77.8, status: 'Watch' },
    { id: 'CS305', code: '22CS305', title: 'Machine Learning Foundations', faculty: 'Dr. N. Deepika', attended: 32, total: 34, percentage: 94.1, status: 'Eligible' },
    { id: 'HS301', code: '22HS301', title: 'Engineering Economics', faculty: 'Dr. P. Lakshmi', attended: 29, total: 31, percentage: 93.5, status: 'Eligible' },
  ],
  upcomingClasses: [
    { time: '09:00 AM', subject: 'Operating Systems', room: 'A-304', type: 'Lecture' },
    { time: '10:50 AM', subject: 'DBMS Laboratory', room: 'Lab-2', type: 'Practical' },
    { time: '01:40 PM', subject: 'Computer Networks', room: 'A-308', type: 'Lecture' },
  ],
};

export const STAFF_OVERVIEW = {
  profile: {
    name: 'Dr. Kavitha Rao',
    staffId: 'VFSTR-FAC-218',
    department: 'Department of Computer Science & Engineering',
    designation: 'Associate Professor',
  },
  kpis: [
    { id: 'sections', label: 'Assigned Sections', value: '4', trend: 'III & IV Year CSE', status: 'navy' },
    { id: 'students', label: 'Total Students', value: '248', trend: 'Active Roster', status: 'gold' },
    { id: 'avg', label: 'Avg. Section Attendance', value: '86.4%', trend: '+1.4% vs last week', status: 'success' },
    { id: 'pending', label: 'Pending Submissions', value: '1', trend: 'Today 02:30 PM slot', status: 'warning' },
  ],
  sectionAttendance: [
    { section: 'CSE-3A', attendance: 89 },
    { section: 'CSE-3B', attendance: 85 },
    { section: 'CSE-4A', attendance: 88 },
    { section: 'CSE-4C', attendance: 83 },
  ],
  schedule: [
    { id: 'S1', slot: '09:00 AM – 09:50 AM', course: '22CS301 • Operating Systems', section: 'III CSE - A', room: 'Block A-304', rosterCount: 62, marked: true },
    { id: 'S2', slot: '11:00 AM – 11:50 AM', course: '22CS402 • Cloud Architecture', section: 'IV CSE - A', room: 'Block B-210', rosterCount: 64, marked: true },
    { id: 'S3', slot: '02:30 PM – 03:20 PM', course: '22CS301 • Operating Systems', section: 'III CSE - B', room: 'Block A-306', rosterCount: 61, marked: false },
  ],
  lowAttendanceAlerts: [
    { id: 'L1', regNo: '221FA04142', name: 'Rohan Kulkarni', section: 'III CSE - B', percentage: 68.5, status: 'Critical' },
    { id: 'L2', regNo: '221FA04167', name: 'Sneha Reddy', section: 'III CSE - A', percentage: 72.1, status: 'Warning' },
    { id: 'L3', regNo: '211FA04089', name: 'Vikram Aditya', section: 'IV CSE - C', percentage: 73.4, status: 'Warning' },
  ],
};

export const ADMIN_OVERVIEW = {
  profile: {
    name: 'Prof. S. Madhavan',
    adminId: 'REG-ADMIN-01',
    office: 'Office of Academic Affairs & Registrar',
  },
  kpis: [
    { id: 'campus', label: 'Campus Attendance Today', value: '87.9%', trend: 'Across 12 Departments', status: 'success' },
    { id: 'students', label: 'Active Student Records', value: '14,820', trend: 'AY 2026–27', status: 'navy' },
    { id: 'faculty', label: 'Faculty Active Today', value: '594 / 620', trend: '95.8% Logging Rate', status: 'gold' },
    { id: 'detention', label: 'Below 75% Flagged', value: '312', trend: 'Requires Mentor Review', status: 'warning' },
  ],
  departmentStats: [
    { dept: 'CSE', rate: 89 },
    { dept: 'ECE', rate: 86 },
    { dept: 'EEE', rate: 84 },
    { dept: 'MECH', rate: 82 },
    { dept: 'CIVIL', rate: 85 },
    { dept: 'IT', rate: 90 },
  ],
  departments: [
    { id: 'D1', code: 'CSE', name: 'Computer Science & Engineering', students: 3420, faculty: 138, avgAttendance: '89.2%', status: 'Optimal' },
    { id: 'D2', code: 'ECE', name: 'Electronics & Communication', students: 2640, faculty: 108, avgAttendance: '86.4%', status: 'Optimal' },
    { id: 'D3', code: 'IT', name: 'Information Technology', students: 1850, faculty: 74, avgAttendance: '90.1%', status: 'Optimal' },
    { id: 'D4', code: 'MECH', name: 'Mechanical Engineering', students: 1920, faculty: 86, avgAttendance: '82.3%', status: 'Review' },
    { id: 'D5', code: 'EEE', name: 'Electrical & Electronics', students: 1580, faculty: 68, avgAttendance: '84.7%', status: 'Optimal' },
  ],
};
