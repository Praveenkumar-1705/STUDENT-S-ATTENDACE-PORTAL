import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  GraduationCap,
  HelpCircle,
  Lock,
  Mail,
  Shield,
  UserCheck,
} from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo';
import { Badge, Button, Card, Input, Modal } from '../components/ui';

const ROLE_CONFIG = {
  student: {
    label: 'Student',
    icon: GraduationCap,
    placeholderId: '221FA04108 or student@vignan.ac.in',
    idLabel: 'Registration Number / University Email',
    description: 'Access your attendance ledger, enrolled courses, and timetable.',
  },
  staff: {
    label: 'Staff',
    icon: UserCheck,
    placeholderId: 'VFSTR-FAC-218 or faculty@vignan.ac.in',
    idLabel: 'Employee ID / Faculty Email',
    description: 'Mark class rosters, review assigned sections, and track alerts.',
  },
  admin: {
    label: 'Admin',
    icon: Shield,
    placeholderId: 'REG-ADMIN-01 or registrar@vignan.ac.in',
    idLabel: 'Administrator ID / Official Email',
    description: 'Oversee campus-wide attendance metrics, departments, and notices.',
  },
};

const VALID_ROLES = new Set(['student', 'staff', 'admin']);

/**
 * Responsive multi-role login interface (UI preview only; no live authentication in Phase 2).
 */
function LoginPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const paramRole = searchParams.get('role');
  const activeRole = VALID_ROLES.has(paramRole) ? paramRole : 'student';
  const config = ROLE_CONFIG[activeRole];

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const handleRoleSelect = (role) => {
    setSearchParams({ role });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    navigate(`/dashboard/${activeRole}`);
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
            Phase 2 UI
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
            Select your institutional role to preview the dedicated portal
            experience. Authentication and database verification will be
            integrated in the next phase.
          </p>

          <div className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-gold">
              Active Selection: {config.label} Portal
            </p>
            <p className="text-sm text-slate-200">{config.description}</p>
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
          {/* Mobile Header */}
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

          <Card className="p-0" padded={false}>
            <div className="border-b border-slate-100 px-6 py-5 sm:px-8">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-serif text-2xl font-bold text-oxford">
                  Portal Sign In
                </h2>
                <Badge variant="navy">{config.label}</Badge>
              </div>
              <p className="mt-1 text-sm text-slate-500">
                Choose your role and proceed to the dashboard preview.
              </p>

              {/* Role Selector Tabs */}
              <div
                className="mt-5 grid grid-cols-3 gap-1.5 rounded-xl bg-alabaster p-1 border border-slate-200/70"
                role="tablist"
                aria-label="Select portal role"
              >
                {Object.entries(ROLE_CONFIG).map(([key, item]) => {
                  const Icon = item.icon;
                  const isActive = activeRole === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleRoleSelect(key)}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-all sm:text-sm ${
                        isActive
                          ? 'bg-oxford text-gold shadow-sm'
                          : 'text-slate-600 hover:text-oxford'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 px-6 py-6 sm:px-8">
              <Input
                label={config.idLabel}
                leftIcon={Mail}
                placeholder={config.placeholderId}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                helperText="UI preview mode: leave blank or enter any sample ID."
              />

              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                leftIcon={Lock}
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
                <label className="inline-flex items-center gap-2 text-slate-600">
                  <input
                    type="checkbox"
                    defaultChecked
                    className="h-4 w-4 rounded border-slate-300 text-oxford focus:ring-gold"
                  />
                  Keep session active
                </label>
                <button
                  type="button"
                  onClick={() => setHelpOpen(true)}
                  className="inline-flex items-center gap-1 font-medium text-oxford hover:text-gold-dark"
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                  Need help?
                </button>
              </div>

              <Button type="submit" variant="primary" size="lg" fullWidth>
                Sign In to {config.label} Dashboard
              </Button>
            </form>
          </Card>

          {/* Direct preview links */}
          <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-slate-500">
            <span>Quick UI Preview:</span>
            <Link to="/dashboard/student" className="font-semibold text-oxford hover:text-gold-dark">
              Student
            </Link>
            <span>&bull;</span>
            <Link to="/dashboard/staff" className="font-semibold text-oxford hover:text-gold-dark">
              Staff
            </Link>
            <span>&bull;</span>
            <Link to="/dashboard/admin" className="font-semibold text-oxford hover:text-gold-dark">
              Admin
            </Link>
          </div>
        </div>
      </main>

      <Modal
        isOpen={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="Credential & Portal Assistance"
        description="Institutional helpdesk guidance"
        footer={
          <Button variant="navy" onClick={() => setHelpOpen(false)}>
            Understood
          </Button>
        }
      >
        <div className="space-y-3 text-slate-600">
          <p>
            For official password resets, contact the Academic Systems Cell at{' '}
            <span className="font-semibold text-oxford">
              portal-support@vignan.ac.in
            </span>{' '}
            with your Registration or Employee ID.
          </p>
          <p className="rounded-xl bg-alabaster p-3 text-xs text-slate-500 border border-slate-200">
            Note: In Phase 2, authentication is mocked for UI navigation. Click
            &ldquo;Sign In&rdquo; directly to preview the selected role dashboard.
          </p>
        </div>
      </Modal>
    </div>
  );
}

export default LoginPage;
