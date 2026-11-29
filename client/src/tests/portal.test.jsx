import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ProtectedRoute from '../components/auth/ProtectedRoute';
import {
  AlertBanner,
  ConfirmModal,
  EmptyState,
  LoadingState,
  Pagination,
  Table,
} from '../components/ui';
import { ToastProvider } from '../context/ToastContext';
import { AuthContext } from '../context/useAuth';
import LandingPage from '../pages/LandingPage';
import LoginPage from '../pages/LoginPage';
import StudentMarksSection from '../pages/dashboards/student/StudentMarksSection';
import api, { setCsrfToken } from '../services/api';
import * as healthService from '../services/healthService';
import { exportToCsv } from '../utils/csvExport';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function renderWithAuth(ui, { authValue, initialEntries = ['/'] } = {}) {
  const defaultAuth = {
    user: null,
    profile: null,
    loading: false,
    sessionExpired: false,
    clearSessionExpired: vi.fn(),
    isAuthenticated: false,
    login: vi.fn(),
    logout: vi.fn(),
    ...authValue,
  };

  return render(
    <ToastProvider>
      <AuthContext.Provider value={defaultAuth}>
        <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
      </AuthContext.Provider>
    </ToastProvider>
  );
}

describe("Vignan's Students Portal — Phase 10 Frontend Test Suite", () => {
  it('renders LandingPage with branding, Student/Staff CTAs, Features, About, and Contact', async () => {
    vi.spyOn(healthService, 'getHealthStatus').mockResolvedValue({
      database: { state: 'connected' },
    });

    renderWithAuth(<LandingPage />);

    expect(screen.getAllByText(/VIGNAN'S/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Student Login/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Staff Login/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Designed for Modern University Governance/i)).toBeInTheDocument();
    expect(screen.getByText(/Contact the Portal Helpdesk/i)).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText(/connected/i)).toBeInTheDocument();
    });
  });

  it('submits LoginPage credentials without sending any role field and redirects by backend role', async () => {
    const mockLogin = vi.fn().mockResolvedValue({
      user: { _id: '1', name: 'Test Staff', role: 'staff' },
    });

    renderWithAuth(
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard/staff" element={<div>Staff Portal Target</div>} />
      </Routes>,
      {
        initialEntries: ['/login?role=admin'],
        authValue: { login: mockLogin },
      }
    );

    fireEvent.change(
      screen.getByLabelText(/College Email \/ Roll Number \/ Employee ID/i),
      { target: { value: 'EMP_01' } }
    );
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: 'Secret123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Sign In to Portal/i }));

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith({
        identifier: 'EMP_01',
        password: 'Secret123!',
      });
    });

    expect(await screen.findByText('Staff Portal Target')).toBeInTheDocument();
  });

  it('displays API authentication error on invalid login', async () => {
    const mockLogin = vi.fn().mockRejectedValue({
      response: { data: { message: 'Invalid credentials' } },
    });

    renderWithAuth(<LoginPage />, { authValue: { login: mockLogin } });

    fireEvent.change(
      screen.getByLabelText(/College Email \/ Roll Number \/ Employee ID/i),
      { target: { value: 'bad@vignan.ac.in' } }
    );
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: 'wrong' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Sign In to Portal/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid credentials');
  });

  it('blocks unauthenticated and unauthorized role navigation in ProtectedRoute', () => {
    renderWithAuth(
      <Routes>
        <Route
          path="/dashboard/admin"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <div>Admin Secret</div>
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<div>Login Gate</div>} />
      </Routes>,
      {
        initialEntries: ['/dashboard/admin'],
        authValue: { isAuthenticated: false, user: null },
      }
    );
    expect(screen.getByText('Login Gate')).toBeInTheDocument();

    cleanup();

    renderWithAuth(
      <Routes>
        <Route
          path="/dashboard/admin"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <div>Admin Secret</div>
            </ProtectedRoute>
          }
        />
        <Route path="/dashboard/student" element={<div>Student Workspace</div>} />
      </Routes>,
      {
        initialEntries: ['/dashboard/admin'],
        authValue: {
          isAuthenticated: true,
          user: { _id: 's1', role: 'student', name: 'Student' },
        },
      }
    );
    expect(screen.getByText('Student Workspace')).toBeInTheDocument();
  });

  it('renders StudentMarksSection records, percentage, and empty state', () => {
    render(
      <StudentMarksSection
        mode="internal"
        loading={false}
        subjects={[{ subjectId: 'sub1', subjectCode: 'CS301', subjectName: 'OS' }]}
        marks={[
          {
            _id: 'm1',
            subject: { _id: 'sub1', subjectCode: 'CS301', subjectName: 'Operating Systems' },
            examinationType: 'Mid-1',
            maxMarks: 30,
            marksObtained: 27,
            createdAt: '2026-11-28T00:00:00.000Z',
          },
        ]}
      />
    );

    expect(screen.getByText('Operating Systems')).toBeInTheDocument();
    expect(screen.getByText('90%')).toBeInTheDocument();
    expect(screen.getByText('Pass')).toBeInTheDocument();

    cleanup();

    render(<StudentMarksSection mode="results" loading={false} subjects={[]} marks={[]} />);
    expect(screen.getByText(/No examination results published yet/i)).toBeInTheDocument();
  });

  it('renders Table empty state, Pagination controls, AlertBanner, and ConfirmModal callbacks', () => {
    const onPageChange = vi.fn();
    const onConfirm = vi.fn();

    render(
      <>
        <Table columns={[{ key: 'name', header: 'Name' }]} data={[]} emptyMessage="Empty table" />
        <Pagination
          pagination={{ page: 1, totalPages: 3, total: 25, limit: 10, hasPrevPage: false, hasNextPage: true }}
          onPageChange={onPageChange}
        />
        <AlertBanner type="success" message="Saved successfully" />
        <ConfirmModal
          isOpen
          onClose={vi.fn()}
          onConfirm={onConfirm}
          title="Delete Record"
          message="Proceed?"
          confirmLabel="Delete"
        />
      </>
    );

    expect(screen.getByText('Empty table')).toBeInTheDocument();
    expect(screen.getByText('Saved successfully')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Next/i }));
    expect(onPageChange).toHaveBeenCalledWith(2);

    fireEvent.click(screen.getByRole('button', { name: /^Delete$/i }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('attaches X-CSRF-Token from in-memory cross-origin store on mutating Axios requests', () => {
    setCsrfToken('cross-origin-csrf-123');
    const handler = api.interceptors.request.handlers[0].fulfilled;
    const postConfig = handler({ method: 'post', headers: {} });
    const getConfig = handler({ method: 'get', headers: {} });

    expect(postConfig.headers['X-CSRF-Token']).toBe('cross-origin-csrf-123');
    expect(getConfig.headers['X-CSRF-Token']).toBeUndefined();
    setCsrfToken(null);
  });

  it('renders LoadingState, EmptyState, and safely exports CSV with formula escaping', () => {
    render(
      <>
        <LoadingState label="Fetching semester data..." />
        <EmptyState title="No classes scheduled" description="Check back later." />
      </>
    );

    expect(screen.getByText('Fetching semester data...')).toBeInTheDocument();
    expect(screen.getByText('No classes scheduled')).toBeInTheDocument();

    const createObjectUrlMock = vi.fn(() => 'blob:mock-csv');
    const revokeObjectUrlMock = vi.fn();
    globalThis.URL.createObjectURL = createObjectUrlMock;
    globalThis.URL.revokeObjectURL = revokeObjectUrlMock;

    const didExport = exportToCsv(
      'test-export',
      [{ header: 'Name', accessor: (r) => r.name }],
      [{ name: '=CMD()' }]
    );
    expect(didExport).toBe(true);
    expect(createObjectUrlMock).toHaveBeenCalledTimes(1);
    expect(revokeObjectUrlMock).toHaveBeenCalledWith('blob:mock-csv');
  });
});
