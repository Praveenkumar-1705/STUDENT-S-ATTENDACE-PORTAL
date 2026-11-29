import Badge from '../ui/Badge';
import Card from '../ui/Card';

/**
 * Shared responsive KPI summary grid used across Student, Staff, and Admin dashboards.
 */
function KpiGrid({ items = [] }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <Card
          key={item.id}
          padded={false}
          bodyClassName="p-5"
          className="transition-shadow hover:shadow-md"
        >
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {item.label}
            </p>
            <Badge variant={item.status || 'neutral'} dot>
              {item.status === 'warning'
                ? 'Attention'
                : item.status === 'gold'
                  ? 'Active'
                  : 'Status'}
            </Badge>
          </div>
          <p className="mt-3 font-serif text-2xl font-bold text-oxford sm:text-3xl">
            {item.value}
          </p>
          <p className="mt-1 text-xs text-slate-500">{item.trend}</p>
        </Card>
      ))}
    </div>
  );
}

export default KpiGrid;
