import api from './api';
import {
  getAttendanceList,
  getMyAttendanceSummary,
} from './attendanceService';
import { getMarksList } from './marksService';

export async function fetchMyStudentDashboard() {
  const { data } = await api.get('/students/dashboard');
  return data.data;
}

export const fetchMyAttendanceSummary = getMyAttendanceSummary;
export const fetchMyAttendanceHistory = getAttendanceList;
export const fetchMyMarks = getMarksList;
