import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo';
import { Button } from '../components/ui';

/**
 * Fallback page for unmatched routes.
 */
function NotFoundPage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-alabaster px-4 py-12 text-center">
      <BrandLogo variant="dark" />
      <div className="mt-8 max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-oxford text-gold">
          <Compass className="h-6 w-6" />
        </div>
        <h1 className="mt-4 font-serif text-2xl font-bold text-oxford">
          Page Not Found
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          The requested portal route does not exist. Return to the landing page
          or sign in to access your role workspace.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link to="/">
            <Button variant="navy" leftIcon={ArrowLeft}>
              Back to Home
            </Button>
          </Link>
          <Link to="/login">
            <Button variant="primary">Portal Login</Button>
          </Link>
        </div>
      </div>
    </main>
  );
}

export default NotFoundPage;
