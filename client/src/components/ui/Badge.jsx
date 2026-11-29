const BADGE_VARIANTS = {
  gold: 'bg-gold/15 text-gold-dark border-gold/30',
  navy: 'bg-oxford/10 text-oxford border-oxford/20',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  warning: 'bg-amber-50 text-amber-700 border-amber-200',
  danger: 'bg-rose-50 text-rose-700 border-rose-200',
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
};

const DOT_COLORS = {
  gold: 'bg-gold',
  navy: 'bg-oxford',
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  danger: 'bg-rose-500',
  neutral: 'bg-slate-500',
};

/**
 * Compact status and category pill badge.
 */
function Badge({ children, variant = 'neutral', dot = false, className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
        BADGE_VARIANTS[variant] || BADGE_VARIANTS.neutral
      } ${className}`}
    >
      {dot && (
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            DOT_COLORS[variant] || DOT_COLORS.neutral
          }`}
        />
      )}
      {children}
    </span>
  );
}

export default Badge;
