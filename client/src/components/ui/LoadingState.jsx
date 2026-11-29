/**
 * Professional Oxford Navy & Champagne Gold loading spinner with optional skeleton rows.
 */
function LoadingState({
  label = 'Loading data...',
  fullScreen = false,
  rows = 0,
}) {
  const spinner = (
    <div className="flex flex-col items-center justify-center gap-3 py-8 text-center">
      <div className="relative h-10 w-10">
        <div className="absolute inset-0 rounded-full border-3 border-slate-200" />
        <div className="absolute inset-0 animate-spin rounded-full border-3 border-transparent border-t-oxford border-r-gold" />
      </div>
      <p className="text-sm font-medium text-slate-600">{label}</p>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-alabaster px-4">
        {spinner}
      </div>
    );
  }

  if (rows > 0) {
    return (
      <div className="space-y-3 py-4" aria-busy="true" aria-label={label}>
        {Array.from({ length: rows }).map((_, idx) => (
          <div
            key={idx}
            className="h-11 w-full animate-pulse rounded-xl bg-slate-100"
          />
        ))}
      </div>
    );
  }

  return spinner;
}

export default LoadingState;
