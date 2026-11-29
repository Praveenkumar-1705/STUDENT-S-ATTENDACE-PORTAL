import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, LogIn, UserCheck } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import Button from '../ui/Button';

const NAV_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
];

/**
 * Primary top navigation bar in Oxford Navy with Champagne Gold accents.
 */
function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-oxford/95 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" aria-label="Vignan's Students Portal Home">
          <BrandLogo variant="light" />
        </Link>

        {/* Desktop links */}
        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary Navigation">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-slate-200 transition-colors hover:text-gold"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Desktop CTAs */}
        <div className="hidden items-center gap-3 md:flex">
          <Link to="/login?role=staff">
            <Button variant="outlineGold" size="sm" leftIcon={UserCheck}>
              Staff Login
            </Button>
          </Link>
          <Link to="/login?role=student">
            <Button variant="primary" size="sm" leftIcon={LogIn}>
              Student Login
            </Button>
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          className="inline-flex items-center justify-center rounded-lg border border-white/15 p-2 text-slate-200 hover:bg-white/10 md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-oxford-dark px-4 pb-5 pt-4 md:hidden">
          <nav className="flex flex-col space-y-2">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-200 hover:bg-white/10 hover:text-gold"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <Link to="/login?role=staff" onClick={() => setMobileOpen(false)}>
              <Button variant="outlineGold" fullWidth leftIcon={UserCheck}>
                Staff Login
              </Button>
            </Link>
            <Link to="/login?role=student" onClick={() => setMobileOpen(false)}>
              <Button variant="primary" fullWidth leftIcon={LogIn}>
                Student Login
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
