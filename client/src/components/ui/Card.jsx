/**
 * White surface card designed to contrast cleanly against the Alabaster (#F8FAFC) canvas.
 */
function Card({
  children,
  title,
  subtitle,
  action,
  className = '',
  bodyClassName = '',
  padded = true,
}) {
  const hasHeader = title || subtitle || action;

  return (
    <div
      className={`rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,30,54,0.05)] ${className}`}
    >
      {hasHeader && (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div>
            {title && (
              <h3 className="text-base font-semibold text-oxford">{title}</h3>
            )}
            {subtitle && (
              <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                {subtitle}
              </p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className={`${padded ? 'p-5 sm:p-6' : ''} ${bodyClassName}`}>
        {children}
      </div>
    </div>
  );
}

export default Card;
