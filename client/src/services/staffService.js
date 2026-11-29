import api from './api';

function cleanParams(params = {}) {
  const cleaned = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      cleaned[key] = value;
    }
  }
  return cleaned;
}

export async function fetchStaffDashboard() {
  const { data } = await api.get('/staff/dashboard');
  return data.data;
}

export async function fetchStaffAssignments(params = {}) {
  const { data } = await api.get('/staff/assignments', {
    params: cleanParams(params),
  });
  return data;
}

export async function fetchStaffAttendanceReports(params = {}) {
  const { data } = await api.get('/staff/reports', {
    params: cleanParams(params),
  });
  return data.data;
}

export async function fetchAssignedClassStudents(classId, params = {}) {
  const { data } = await api.get(`/classes/${classId}/students`, {
    params: cleanParams(params),
  });
  return data;
}

export async function fetchStaffAttendanceHistory(params = {}) {
  const { data } = await api.get('/attendance', {
    params: cleanParams(params),
  });
  return data;
}

export async function submitBulkAttendance(payload) {
  const { data } = await api.post('/attendance', payload);
  return data;
}

export async function updateAttendanceRecord(id, payload) {
  const { data } = await api.put(`/attendance/${id}`, payload);
  return data;
}

export async function fetchStaffMarksHistory(params = {}) {
  const { data } = await api.get('/marks', {
    params: cleanParams(params),
  });
  return data;
}

export async function submitBulkMarks(payload) {
  const { data } = await api.post('/marks', payload);
  return data;
}

export async function updateMarkRecord(id, payload) {
  const { data } = await api.put(`/marks/${id}`, payload);
  return data;
}

export async function fetchStudentSummaryForStaff(studentId) {
  const { data } = await api.get(`/attendance/summary/${studentId}`);
  return data.data;
}
