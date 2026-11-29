import { Inbox } from 'lucide-react';

/**
 * Meaningful empty state card for tables, charts, and filtered lists.
 */
function EmptyState({
  icon: Icon = Inbox,
  title = 'No records found',
  description = 'Try adjusting your filters or create a new record to get started.',
  action = null,
  compact = false,
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-alabaster/70 text-center ${
        compact ? 'px-4 py-8' : 'px-6 py-12'
      }`}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-oxford/5 text-oxford">
        <Icon className="h-6 w-6 text-gold-dark" />
      </div>
      <p className="mt-3 text-sm font-semibold text-oxford">{title}</p>
      {description && (
        <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export default EmptyState;
