import { GraduationCap } from 'lucide-react';

/**
 * Institutional crest and wordmark for Vignan's Students Portal.
 */
function BrandLogo({ variant = 'light', compact = false, showSubtext = true }) {
  const isDarkSurface = variant === 'light';

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors ${
          isDarkSurface
            ? 'border-gold/40 bg-gold/15 text-gold'
            : 'border-oxford/15 bg-oxford text-gold'
        }`}
      >
        <GraduationCap className="h-5 w-5" />
      </div>

      {!compact && (
        <div className="leading-tight">
          <span
            className={`block font-serif text-base font-bold tracking-wide sm:text-lg ${
              isDarkSurface ? 'text-white' : 'text-oxford'
            }`}
          >
            VIGNAN&apos;S
          </span>
          {showSubtext && (
            <span
              className={`block text-[10px] font-semibold uppercase tracking-[0.2em] ${
                isDarkSurface ? 'text-gold-light' : 'text-slate-500'
              }`}
            >
              Students Portal
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export default BrandLogo;
