import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  HelpCircle,
  Lock,
  Mail,
} from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo';
import { Badge, Button, Card, Input, Modal } from '../components/ui';
import { useAuth } from '../context/useAuth';
import { forgotPasswordRequest } from '../services/authService';

const ROLE_HINTS = {
  student: 'Sign in with your college email or Student Roll Number (e.g., 221FA04108).',
  staff: 'Sign in with your college email or Staff Employee ID (e.g., VFSTR-FAC-218).',
  admin: 'Sign in with your Administrator college email.',
};

/**
 * Secure portal login page.
 * Role is strictly determined by the backend from the verified database user record.
 */
function LoginPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, sessionExpired, clearSessionExpired, login } =
    useAuth();

  const hintKey = searchParams.get('role');
  const hintMessage =
    ROLE_HINTS[hintKey] ||
    'Sign in with your college email, Student Roll Number, or Staff Employee ID.';

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resetIdentifier, setResetIdentifier] = useState('');
  const [resetSubmitting, setResetSubmitting] = useState(false);
  const [resetStatus, setResetStatus] = useState('');

  if (isAuthenticated && user) {
    return <Navigate to={`/dashboard/${user.role}`} replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMsg('');
    clearSessionExpired();
    setSubmitting(true);

    try {
      const result = await login({ identifier, password });
      const resolvedRole = result?.user?.role || 'student';
      navigate(`/dashboard/${resolvedRole}`, { replace: true });
    } catch (err) {
      setErrorMsg(
        err?.response?.data?.message ||
          err.message ||
          'Authentication failed. Please check your credentials.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async (event) => {
    event.preventDefault();
    setResetSubmitting(true);
    setResetStatus('');

    try {
      const res = await forgotPasswordRequest(resetIdentifier);
      setResetStatus(
        res?.message ||
          'If a matching active account exists, a password reset token has been generated.'
      );
      setResetIdentifier('');
    } catch (err) {
      setResetStatus(
        err?.response?.data?.message || 'Unable to process password reset request.'
      );
    } finally {
      setResetSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 bg-alabaster lg:grid-cols-12">
      {/* Left Institutional Panel */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-oxford p-10 text-white lg:col-span-5 lg:flex">
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-gold/20 blur-3xl" />

        <div className="relative z-10 flex items-center justify-between">
          <Link to="/">
            <BrandLogo variant="light" />
          </Link>
          <Badge variant="gold" className="bg-gold/20 text-gold-light border-gold/40">
            JWT + RBAC
          </Badge>
        </div>

        <div className="relative z-10 space-y-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
            Institutional Single Sign-On
          </p>
          <h1 className="font-serif text-3xl font-bold leading-snug text-white xl:text-4xl">
            Welcome back to Vignan&apos;s Academic Workspace.
          </h1>
          <p className="text-sm leading-relaxed text-slate-300">
            Your role and permissions are verified securely on the server using
            HTTP-only JWT cookies and CSRF protection.
          </p>

          <div className="space-y-2 rounded-2xl border border-white/10 bg-white/5 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-gold">
              Credential Guidance
            </p>
            <p className="text-sm text-slate-200">{hintMessage}</p>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6 text-xs text-slate-400">
          <span>Vignan&apos;s Foundation &bull; Academic Cell</span>
          <Link to="/" className="inline-flex items-center gap-1.5 text-gold hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
        </div>
      </aside>

      {/* Right Login Card */}
      <main className="flex flex-col justify-center px-4 py-10 sm:px-8 lg:col-span-7 lg:px-14">
        <div className="mx-auto w-full max-w-md space-y-6">
          <div className="flex items-center justify-between lg:hidden">
            <Link to="/">
              <BrandLogo variant="dark" />
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1 text-xs font-semibold text-oxford hover:text-gold-dark"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Home
            </Link>
          </div>

          <Card padded={false}>
            <div className="border-b border-slate-100 px-6 py-5 sm:px-8">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-serif text-2xl font-bold text-oxford">
                  Portal Sign In
                </h2>
                <Badge variant="navy">Secure Auth</Badge>
              </div>
              <p className="mt-1.5 text-sm text-slate-500">{hintMessage}</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 px-6 py-6 sm:px-8">
              {(errorMsg || sessionExpired) && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    {errorMsg || 'Your session has expired. Please sign in again.'}
                  </span>
                </div>
              )}

              <Input
                label="College Email / Roll Number / Employee ID"
                leftIcon={Mail}
                required
                autoComplete="username"
                placeholder="e.g., 221FA04108 or name@vignan.ac.in"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
              />

              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                leftIcon={Lock}
                required
                autoComplete="current-password"
                placeholder="Enter your portal password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                rightElement={
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="text-slate-400 hover:text-oxford"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                }
              />

              <div className="flex items-center justify-between text-xs sm:text-sm">
                <span className="text-slate-500">HTTP-only cookie session</span>
                <button
                  type="button"
                  onClick={() => {
                    setResetStatus('');
                    setResetModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1 font-medium text-oxford hover:text-gold-dark"
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                  Forgot password?
                </button>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                disabled={submitting}
              >
                {submitting ? 'Signing In...' : 'Sign In to Portal'}
              </Button>
            </form>
          </Card>
        </div>
      </main>

      <Modal
        isOpen={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        title="Reset Portal Password"
        description="Request a single-use expiring password reset token"
      >
        <form onSubmit={handleForgotPassword} className="space-y-4">
          {resetStatus && (
            <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{resetStatus}</span>
            </div>
          )}

          <Input
            label="College Email, Roll Number, or Employee ID"
            required
            placeholder="e.g., 221FA04108 or user@vignan.ac.in"
            value={resetIdentifier}
            onChange={(e) => setResetIdentifier(e.target.value)}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              onClick={() => setResetModalOpen(false)}
            >
              Close
            </Button>
            <Button type="submit" variant="navy" disabled={resetSubmitting}>
              {resetSubmitting ? 'Submitting...' : 'Request Reset'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default LoginPage;
