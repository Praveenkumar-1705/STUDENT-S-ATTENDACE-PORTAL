import { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import HomePage from '../pages/HomePage';
import LandingPage from '../pages/LandingPage';
import LoginPage from '../pages/LoginPage';
import NotFoundPage from '../pages/NotFoundPage';

const StudentDashboard = lazy(() => import('../pages/dashboards/StudentDashboard'));
const StaffDashboard = lazy(() => import('../pages/dashboards/StaffDashboard'));
const AdminDashboard = lazy(() => import('../pages/dashboards/AdminDashboard'));

function RouteLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-alabaster text-sm font-medium text-oxford">
      Loading workspace...
    </div>
  );
}

function AppRoutes() {
  return (
    <Suspense fallback={<RouteLoader />}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard/student" element={<StudentDashboard />} />
        <Route path="/dashboard/staff" element={<StaffDashboard />} />
        <Route path="/dashboard/admin" element={<AdminDashboard />} />
        <Route path="/system-status" element={<HomePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}

export default AppRoutes;
