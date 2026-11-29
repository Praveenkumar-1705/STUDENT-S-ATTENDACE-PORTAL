import api from './api';
import {
  getAttendanceList,
  getStudentAttendanceSummary,
  recordAttendance,
  updateAttendance,
} from './attendanceService';
import {
  getMarksList,
  recordMarks,
  updateMarks,
} from './marksService';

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

export const fetchStaffAttendanceHistory = getAttendanceList;
export const submitBulkAttendance = recordAttendance;
export const updateAttendanceRecord = updateAttendance;
export const fetchStaffMarksHistory = getMarksList;
export const submitBulkMarks = recordMarks;
export const updateMarkRecord = updateMarks;
export const fetchStudentSummaryForStaff = getStudentAttendanceSummary;
