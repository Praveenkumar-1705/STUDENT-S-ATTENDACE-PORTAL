const VARIANT_CLASSES = {
  primary:
    'bg-gold text-oxford hover:bg-gold-light active:bg-gold-dark shadow-sm focus-visible:ring-gold',
  navy:
    'bg-oxford text-white hover:bg-oxford-light active:bg-oxford-dark shadow-sm focus-visible:ring-oxford',
  outline:
    'border border-slate-300 bg-white text-oxford hover:bg-slate-50 hover:border-oxford/40 focus-visible:ring-oxford',
  outlineGold:
    'border border-gold/60 bg-transparent text-gold hover:bg-gold/10 focus-visible:ring-gold',
  ghost:
    'bg-transparent text-slate-deep hover:bg-slate-100 focus-visible:ring-slate-400',
  danger:
    'bg-rose-600 text-white hover:bg-rose-700 shadow-sm focus-visible:ring-rose-500',
};

const SIZE_CLASSES = {
  sm: 'px-3 py-1.5 text-xs rounded-lg gap-1.5',
  md: 'px-4 py-2.5 text-sm rounded-xl gap-2',
  lg: 'px-6 py-3 text-sm sm:text-base rounded-xl gap-2',
};

/**
 * Reusable action button aligned with Vignan's Oxford Navy and Champagne Gold palette.
 */
function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  disabled = false,
  fullWidth = false,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary
      } ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
      {...props}
    >
      {LeftIcon && <LeftIcon className="h-4 w-4 shrink-0" />}
      {children}
      {RightIcon && <RightIcon className="h-4 w-4 shrink-0" />}
    </button>
  );
}

export default Button;
