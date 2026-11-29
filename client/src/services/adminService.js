import api from './api';

/**
 * Extracts a human-readable error message from an Axios/Express API error.
 */
export function getApiErrorMessage(err, fallback = 'An unexpected error occurred.') {
  const data = err?.response?.data;
  if (data?.errors && Array.isArray(data.errors) && data.errors.length > 0) {
    return data.errors.map((e) => e.message).join(' • ');
  }
  return data?.message || err?.message || fallback;
}

/**
 * Strips empty-string query parameters so API filters stay clean.
 */
function cleanParams(params = {}) {
  const cleaned = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      cleaned[key] = value;
    }
  }
  return cleaned;
}

// Dashboard & Users
export async function fetchAdminDashboard() {
  const { data } = await api.get('/admin/dashboard');
  return data.data;
}

export async function fetchUsers(params = {}) {
  const { data } = await api.get('/admin/users', { params: cleanParams(params) });
  return data;
}

export async function toggleUserActiveStatus(userId, isActive) {
  const { data } = await api.patch(`/admin/users/${userId}/status`, { isActive });
  return data;
}

export async function changePasswordRequest({ currentPassword, newPassword }) {
  const { data } = await api.patch('/auth/change-password', {
    currentPassword,
    newPassword,
  });
  return data;
}

// Students
export async function fetchStudents(params = {}) {
  const { data } = await api.get('/students', { params: cleanParams(params) });
  return data;
}

export async function createStudent(payload) {
  const { data } = await api.post('/students', payload);
  return data;
}

export async function updateStudent(id, payload) {
  const { data } = await api.put(`/students/${id}`, payload);
  return data;
}

export async function deleteStudent(id) {
  const { data } = await api.delete(`/students/${id}`);
  return data;
}

export async function fetchStudentAttendanceSummary(studentId) {
  const { data } = await api.get(`/attendance/summary/${studentId}`);
  return data.data;
}

// Staff
export async function fetchStaff(params = {}) {
  const { data } = await api.get('/staff', { params: cleanParams(params) });
  return data;
}

export async function createStaff(payload) {
  const { data } = await api.post('/staff', payload);
  return data;
}

export async function updateStaff(id, payload) {
  const { data } = await api.put(`/staff/${id}`, payload);
  return data;
}

export async function deleteStaff(id) {
  const { data } = await api.delete(`/staff/${id}`);
  return data;
}

// Departments
export async function fetchDepartments(params = {}) {
  const { data } = await api.get('/departments', { params: cleanParams(params) });
  return data;
}

export async function createDepartment(payload) {
  const { data } = await api.post('/departments', payload);
  return data;
}

export async function updateDepartment(id, payload) {
  const { data } = await api.put(`/departments/${id}`, payload);
  return data;
}

export async function deleteDepartment(id) {
  const { data } = await api.delete(`/departments/${id}`);
  return data;
}

// Subjects
export async function fetchSubjects(params = {}) {
  const { data } = await api.get('/subjects', { params: cleanParams(params) });
  return data;
}

export async function createSubject(payload) {
  const { data } = await api.post('/subjects', payload);
  return data;
}

export async function updateSubject(id, payload) {
  const { data } = await api.put(`/subjects/${id}`, payload);
  return data;
}

export async function deleteSubject(id) {
  const { data } = await api.delete(`/subjects/${id}`);
  return data;
}

// Classes
export async function fetchClasses(params = {}) {
  const { data } = await api.get('/classes', { params: cleanParams(params) });
  return data;
}

export async function fetchClassStudents(classId, params = {}) {
  const { data } = await api.get(`/classes/${classId}/students`, {
    params: cleanParams(params),
  });
  return data;
}

export async function createClass(payload) {
  const { data } = await api.post('/classes', payload);
  return data;
}

export async function updateClass(id, payload) {
  const { data } = await api.put(`/classes/${id}`, payload);
  return data;
}

export async function deleteClass(id) {
  const { data } = await api.delete(`/classes/${id}`);
  return data;
}

// Staff Assignments
export async function fetchAssignments(params = {}) {
  const { data } = await api.get('/admin/assignments', {
    params: cleanParams(params),
  });
  return data;
}

export async function createAssignment(payload) {
  const { data } = await api.post('/admin/assignments', payload);
  return data;
}

export async function deleteAssignment(id) {
  const { data } = await api.delete(`/admin/assignments/${id}`);
  return data;
}

// Reports (Attendance & Marks)
export async function fetchAttendanceReports(params = {}) {
  const { data } = await api.get('/attendance', { params: cleanParams(params) });
  return data;
}

export async function fetchMarksReports(params = {}) {
  const { data } = await api.get('/marks', { params: cleanParams(params) });
  return data;
}
