import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import { getHealthStatus } from '../../services/healthService';

const CURRENT_YEAR = new Date().getFullYear();

/**
 * Institutional footer in Oxford Navy with quick portal links, campus contact details,
 * and live API + MongoDB Atlas connectivity status.
 */
function Footer() {
  const [dbState, setDbState] = useState('checking');

  useEffect(() => {
    let active = true;
    getHealthStatus()
      .then((data) => {
        if (!active) return;
        setDbState(data?.database?.state || 'disconnected');
      })
      .catch(() => {
        if (!active) return;
        setDbState('offline');
      });

    return () => {
      active = false;
    };
  }, []);

  const isConnected = dbState === 'connected';

  return (
    <footer className="border-t border-white/10 bg-oxford text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <BrandLogo variant="light" />
            <p className="text-sm leading-relaxed text-slate-400">
              Centralized academic attendance, course engagement, and campus
              administration platform built for Vignan&apos;s Foundation for
              Science, Technology &amp; Research.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-gold">
              Portal Access
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/login?role=student" className="hover:text-gold transition-colors">
                  Student Login
                </Link>
              </li>
              <li>
                <Link to="/login?role=staff" className="hover:text-gold transition-colors">
                  Staff Login
                </Link>
              </li>
              <li>
                <Link to="/login?role=admin" className="hover:text-gold transition-colors">
                  Admin Console
                </Link>
              </li>
              <li>
                <Link to="/system-status" className="hover:text-gold transition-colors">
                  API Health Status
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-gold">
              Quick Sections
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a href="#features" className="hover:text-gold transition-colors">
                  Portal Features
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-gold transition-colors">
                  About the Institution
                </a>
              </li>
              <li>
                <a href="#contact" className="hover:text-gold transition-colors">
                  Registrar &amp; Helpdesk
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-widest text-gold">
              Campus Helpdesk
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span>Vadlamudi, Guntur District, Andhra Pradesh — 522213</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-gold" />
                <span>+91 (863) 234-4700</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-gold" />
                <span>portal-support@vignan.ac.in</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>
            &copy; {CURRENT_YEAR} Vignan&apos;s Students Portal. All rights
            reserved.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              to="/system-status"
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-200 hover:border-gold/40"
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isConnected
                    ? 'bg-emerald-400'
                    : dbState === 'checking'
                      ? 'bg-gold animate-pulse'
                      : 'bg-amber-400'
                }`}
              />
              <span>
                MongoDB Atlas:{' '}
                <strong className="font-semibold text-white">{dbState}</strong>
              </span>
            </Link>
            <span className="text-slate-500">
              Academic Year 2026–27 &bull; Institutional Attendance Suite
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
