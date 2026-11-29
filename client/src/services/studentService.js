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

/**
 * All student queries rely strictly on the authenticated JWT session identity.
 * No arbitrary studentId is ever passed by the student portal.
 */
export async function fetchMyStudentDashboard() {
  const { data } = await api.get('/students/dashboard');
  return data.data;
}

export async function fetchMyAttendanceSummary() {
  const { data } = await api.get('/attendance/summary/me');
  return data.data;
}

export async function fetchMyAttendanceHistory(params = {}) {
  const { data } = await api.get('/attendance', {
    params: cleanParams(params),
  });
  return data;
}

export async function fetchMyMarks(params = {}) {
  const { data } = await api.get('/marks', {
    params: cleanParams(params),
  });
  return data;
}
