import { useEffect, useState } from 'react';
import { CheckCircle2, Database, RefreshCw, Server, AlertTriangle } from 'lucide-react';
import { getHealthStatus } from '../services/healthService';

function HomePage() {
  const [health, setHealth] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchHealth = async () => {
    try {
      const data = await getHealthStatus();
      return { data, error: '' };
    } catch (err) {
      return {
        data: null,
        error: err?.response?.data?.message || err.message || 'Unable to reach backend API',
      };
    }
  };

  const handleRecheck = async () => {
    setLoading(true);
    setError('');
    const result = await fetchHealth();
    setHealth(result.data);
    setError(result.error);
    setLoading(false);
  };

  useEffect(() => {
    let active = true;
    fetchHealth().then((result) => {
      if (!active) return;
      setHealth(result.data);
      setError(result.error);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const dbState = health?.database?.state || 'unknown';
  const dbConnected = dbState === 'connected';

  return (
    <main className="min-h-screen flex items-center justify-center p-6 bg-slate-50">
      <section className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Phase 1 — Environment Setup
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">
              Vignan&apos;s Students Portal
            </h1>
          </div>
          <button
            type="button"
            onClick={handleRecheck}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Recheck
          </button>
        </div>

        <div className="mt-6 space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-slate-200 p-4">
            <Server className="mt-0.5 h-5 w-5 text-indigo-600 shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-slate-900">Backend API Server</p>
              {loading ? (
                <p className="mt-1 text-sm text-slate-500">Checking /api/health...</p>
              ) : error ? (
                <p className="mt-1 flex items-center gap-1.5 text-sm text-rose-600">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  {error}
                </p>
              ) : (
                <p className="mt-1 flex items-center gap-1.5 text-sm text-emerald-700">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  Online ({health.environment}) — uptime {health.uptimeSeconds}s
                </p>
              )}
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-slate-200 p-4">
            <Database className="mt-0.5 h-5 w-5 text-indigo-600 shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-slate-900">MongoDB Atlas</p>
              {loading ? (
                <p className="mt-1 text-sm text-slate-500">Inspecting connection state...</p>
              ) : error ? (
                <p className="mt-1 text-sm text-slate-500">Unavailable while API is offline</p>
              ) : (
                <p
                  className={`mt-1 text-sm ${
                    dbConnected ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  Status: <span className="font-medium">{dbState}</span>
                  {health?.database?.host ? ` (${health.database.host})` : ''}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default HomePage;
