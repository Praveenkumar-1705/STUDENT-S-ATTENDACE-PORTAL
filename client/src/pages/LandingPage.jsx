import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpenCheck,
  Building2,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  LogIn,
  Mail,
  MapPin,
  Phone,
  Send,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { Badge, Button, Card, Input, Modal } from '../components/ui';

const INSTITUTIONAL_HIGHLIGHTS = [
  { label: 'Attendance Policy', value: '75% Min' },
  { label: 'Portal Roles', value: '3 Tiers' },
  { label: 'Security', value: 'JWT + CSRF' },
  { label: 'Data Store', value: 'MongoDB Atlas' },
];

const PORTAL_FEATURES = [
  {
    icon: CalendarCheck2,
    title: 'Real-Time Attendance Ledger',
    description:
      'Instant period-wise and subject-wise attendance visibility with automated 75% eligibility alerts.',
  },
  {
    icon: BookOpenCheck,
    title: 'Faculty Session Marking',
    description:
      'Streamlined class roster marking for faculty with section-level summaries and rapid verification.',
  },
  {
    icon: BarChart3,
    title: 'Academic Trend Analytics',
    description:
      'Visual attendance trends across semesters and departments to support early mentoring interventions.',
  },
  {
    icon: ShieldCheck,
    title: 'Role-Based Access Control',
    description:
      'Dedicated workspaces tailored for Students, Faculty Staff, and Academic Administrators.',
  },
  {
    icon: Users,
    title: 'Mentor & Department Oversight',
    description:
      'Heads of Department and faculty advisors can review flagged rosters and student attendance standing.',
  },
  {
    icon: Clock,
    title: 'Timetable & Notice Sync',
    description:
      'Unified daily schedules, examination eligibility milestones, and official registrar circulars.',
  },
];

const INSTITUTIONAL_PILLARS = [
  'Unified academic compliance across 12 engineering & science departments.',
  'Transparent attendance visibility empowering students to stay examination-ready.',
  'Audit-ready institutional records aligned with university governance standards.',
];

/**
 * Public university landing page for Vignan's Students Portal.
 */
function LandingPage() {
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const handleContactSubmit = (event) => {
    event.preventDefault();
    setContactSubmitted(true);
    setContactForm({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-alabaster text-slate-deep">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-oxford text-white">
          <div className="pointer-events-none absolute inset-0 opacity-20">
            <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-gold blur-3xl" />
            <div className="absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-sky-500/30 blur-3xl" />
          </div>

          <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-22 lg:px-8 lg:py-24">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-7">
                <Badge variant="gold" dot className="bg-gold/20 text-gold-light border-gold/40">
                  Academic Year 2026–27 &bull; Official Portal
                </Badge>

                <h1 className="font-serif text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-[3.25rem]">
                  Vignan&apos;s Students Portal for{' '}
                  <span className="text-gold">Academic Excellence</span> &amp;
                  Attendance Clarity.
                </h1>

                <p className="max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                  A unified digital campus workspace connecting students, faculty,
                  and academic administrators—delivering transparent attendance
                  records, course schedules, and institutional insights in real
                  time.
                </p>

                <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
                  <Link to="/login?role=student">
                    <Button
                      variant="primary"
                      size="lg"
                      leftIcon={LogIn}
                      rightIcon={ArrowRight}
                      className="w-full sm:w-auto"
                    >
                      Student Login
                    </Button>
                  </Link>
                  <Link to="/login?role=staff">
                    <Button
                      variant="outlineGold"
                      size="lg"
                      leftIcon={UserCheck}
                      className="w-full sm:w-auto"
                    >
                      Staff Login
                    </Button>
                  </Link>
                  <Link
                    to="/login?role=admin"
                    className="inline-flex items-center justify-center px-3 py-2 text-sm font-medium text-slate-300 underline-offset-4 hover:text-gold hover:underline"
                  >
                    Admin Console &rarr;
                  </Link>
                </div>

                {/* Institutional highlights strip */}
                <div className="grid grid-cols-2 gap-4 border-t border-white/10 pt-8 sm:grid-cols-4">
                  {INSTITUTIONAL_HIGHLIGHTS.map((stat) => (
                    <div key={stat.label}>
                      <p className="font-serif text-xl font-bold text-gold sm:text-2xl">
                        {stat.value}
                      </p>
                      <p className="mt-0.5 text-xs font-medium text-slate-300">
                        {stat.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Hero Right Preview Card */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-white/15 bg-white/5 p-5 shadow-2xl backdrop-blur-md sm:p-6">
                  <div className="flex items-center justify-between border-b border-white/10 pb-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-gold">
                        Unified Campus Access
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-white">
                        Role-Based Academic Workspaces
                      </p>
                    </div>
                    <Award className="h-6 w-6 text-gold" />
                  </div>

                  <div className="mt-5 space-y-3.5">
                    {[
                      {
                        role: 'Student Portal',
                        desc: 'Subject-wise attendance, internal marks, and academic trends',
                      },
                      {
                        role: 'Faculty Portal',
                        desc: 'Session attendance marking, corrections, and marks entry',
                      },
                      {
                        role: 'Admin Console',
                        desc: 'Departments, subjects, classes, and staff allotment control',
                      },
                    ].map((item) => (
                      <div
                        key={item.role}
                        className="rounded-xl border border-white/10 bg-oxford-dark/60 p-3.5"
                      >
                        <p className="text-xs font-semibold text-gold">
                          {item.role}
                        </p>
                        <p className="mt-1 text-xs text-slate-300">
                          {item.desc}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 flex items-center justify-between rounded-xl bg-gold/15 px-4 py-3 text-xs text-gold-light border border-gold/30">
                    <span>Examination Eligibility Threshold</span>
                    <span className="font-bold text-white">&ge; 75.0%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="navy">Core Capabilities</Badge>
            <h2 className="mt-3 font-serif text-3xl font-bold text-oxford sm:text-4xl">
              Designed for Modern University Governance
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Every module is crafted to simplify daily attendance workflows,
              elevate academic accountability, and provide instant clarity.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {PORTAL_FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <Card
                  key={feature.title}
                  className="transition-all duration-200 hover:-translate-y-0.5 hover:border-gold/50 hover:shadow-md"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-oxford text-gold">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-oxford">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {feature.description}
                  </p>
                </Card>
              );
            })}
          </div>
        </section>

        {/* About Section */}
        <section id="about" className="border-y border-slate-200/80 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="space-y-5 lg:col-span-6">
                <Badge variant="gold">About Vignan&apos;s Portal</Badge>
                <h2 className="font-serif text-3xl font-bold text-oxford sm:text-4xl">
                  Built on Academic Rigor &amp; Institutional Transparency
                </h2>
                <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
                  Vignan&apos;s Students Portal serves as the official digital
                  bridge between classrooms and the Office of Academic Affairs.
                  By unifying attendance ledgers, faculty mentoring, and
                  departmental oversight, the portal ensures students stay
                  informed and on track throughout every semester.
                </p>

                <ul className="space-y-3 pt-1">
                  {INSTITUTIONAL_PILLARS.map((pillar) => (
                    <li
                      key={pillar}
                      className="flex items-start gap-2.5 text-sm text-slate-deep"
                    >
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-gold-dark" />
                      <span>{pillar}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-2">
                  <Link to="/login?role=student">
                    <Button variant="navy" rightIcon={ArrowRight}>
                      Explore Role Portals
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
                <Card className="border-t-4 border-t-oxford">
                  <Building2 className="h-7 w-7 text-oxford" />
                  <h3 className="mt-3 text-base font-semibold text-oxford">
                    Centralized Campus Hub
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600">
                    Connects all undergraduate, postgraduate, and research
                    programs under one consistent interface.
                  </p>
                </Card>

                <Card className="border-t-4 border-t-gold">
                  <ShieldCheck className="h-7 w-7 text-gold-dark" />
                  <h3 className="mt-3 text-base font-semibold text-oxford">
                    Verified Academic Records
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600">
                    Structured workflows help prevent attendance discrepancies
                    before semester examinations.
                  </p>
                </Card>

                <Card className="sm:col-span-2 bg-oxford text-white border-oxford">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-widest text-gold">
                        Preview Role Workspaces
                      </p>
                      <p className="mt-1 text-base font-semibold">
                        Quickly switch between Student, Staff, and Admin views.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Link to="/dashboard/student">
                        <Button variant="primary" size="sm">
                          Student
                        </Button>
                      </Link>
                      <Link to="/dashboard/staff">
                        <Button variant="outlineGold" size="sm">
                          Staff
                        </Button>
                      </Link>
                      <Link to="/dashboard/admin">
                        <Button variant="outlineGold" size="sm">
                          Admin
                        </Button>
                      </Link>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section id="contact" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              <Badge variant="navy">Academic Support</Badge>
              <h2 className="font-serif text-3xl font-bold text-oxford">
                Contact the Portal Helpdesk
              </h2>
              <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
                Have questions regarding attendance discrepancies, faculty portal
                onboarding, or institutional credentials? Reach out to the
                Academic Systems Cell.
              </p>

              <div className="space-y-4">
                <Card className="flex items-start gap-3.5" padded={false} bodyClassName="p-4 flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-oxford text-gold">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-oxford">
                      Main Campus Address
                    </p>
                    <p className="mt-0.5 text-sm text-slate-600">
                      Academic Block A, Vadlamudi, Guntur — 522213, AP
                    </p>
                  </div>
                </Card>

                <Card padded={false} bodyClassName="p-4 flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-oxford text-gold">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-oxford">
                      Registrar &amp; Helpdesk Hours
                    </p>
                    <p className="mt-0.5 text-sm text-slate-600">
                      Mon – Sat, 08:30 AM to 04:30 PM IST &bull; +91 (863) 234-4700
                    </p>
                  </div>
                </Card>

                <Card padded={false} bodyClassName="p-4 flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-oxford text-gold">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-oxford">
                      Support Email
                    </p>
                    <p className="mt-0.5 text-sm text-slate-600">
                      portal-support@vignan.ac.in
                    </p>
                  </div>
                </Card>
              </div>
            </div>

            <div className="lg:col-span-7">
              <Card
                title="Send an Inquiry"
                subtitle="UI preview form — backend ticket submission will be wired in later phases."
              >
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                      label="Full Name"
                      placeholder="e.g., Aarav Sharma"
                      required
                      value={contactForm.name}
                      onChange={(e) =>
                        setContactForm({ ...contactForm, name: e.target.value })
                      }
                    />
                    <Input
                      label="University Email"
                      type="email"
                      placeholder="e.g., 221fa04108@vignan.ac.in"
                      required
                      value={contactForm.email}
                      onChange={(e) =>
                        setContactForm({ ...contactForm, email: e.target.value })
                      }
                    />
                  </div>
                  <Input
                    label="Subject"
                    placeholder="e.g., Attendance discrepancy or staff access"
                    required
                    value={contactForm.subject}
                    onChange={(e) =>
                      setContactForm({ ...contactForm, subject: e.target.value })
                    }
                  />
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-message"
                      className="block text-sm font-medium text-oxford"
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      required
                      placeholder="Describe your request with registration or employee ID..."
                      value={contactForm.message}
                      onChange={(e) =>
                        setContactForm({ ...contactForm, message: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-deep placeholder:text-slate-400 focus:border-oxford focus:outline-none focus:ring-2 focus:ring-oxford/15"
                    />
                  </div>
                  <div className="flex justify-end">
                    <Button type="submit" variant="primary" leftIcon={Send}>
                      Submit Inquiry
                    </Button>
                  </div>
                </form>
              </Card>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      <Modal
        isOpen={contactSubmitted}
        onClose={() => setContactSubmitted(false)}
        title="Inquiry Received (UI Preview)"
        description="Your message preview has been captured."
        footer={
          <Button variant="navy" onClick={() => setContactSubmitted(false)}>
            Done
          </Button>
        }
      >
        <p className="text-slate-600">
          Thank you for contacting the Vignan&apos;s Students Portal Helpdesk.
          In Phase 2, this form demonstrates the responsive UI and confirmation
          modal; live email/database submission will be connected in upcoming
          phases.
        </p>
      </Modal>
    </div>
  );
}

export default LandingPage;
