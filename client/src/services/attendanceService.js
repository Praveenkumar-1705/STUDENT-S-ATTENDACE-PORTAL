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

export async function getAttendanceList(params = {}) {
  const { data } = await api.get('/attendance', { params: cleanParams(params) });
  return data;
}

export async function getMyAttendanceSummary() {
  const { data } = await api.get('/attendance/summary/me');
  return data.data;
}

export async function getStudentAttendanceSummary(studentId) {
  const { data } = await api.get(`/attendance/summary/${studentId}`);
  return data.data;
}

export async function recordAttendance(payload) {
  const { data } = await api.post('/attendance', payload);
  return data;
}

export async function updateAttendance(id, payload) {
  const { data } = await api.put(`/attendance/${id}`, payload);
  return data;
}

export async function deleteAttendance(id) {
  const { data } = await api.delete(`/attendance/${id}`);
  return data;
}
