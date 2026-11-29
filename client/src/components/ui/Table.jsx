import EmptyState from './EmptyState';

/**
 * Responsive data table supporting custom cell renderers and meaningful empty states.
 */
function Table({
  columns = [],
  data = [],
  rowKey = 'id',
  emptyMessage = 'No records available.',
  emptyDescription = '',
  className = '',
}) {
  return (
    <div className={`overflow-x-auto rounded-xl border border-slate-200/80 ${className}`}>
      <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
        <thead className="bg-slate-50/90 text-xs font-semibold uppercase tracking-wider text-slate-500">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className={`whitespace-nowrap px-4 py-3.5 ${col.headerClassName || ''}`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length || 1} className="p-4">
                <EmptyState
                  compact
                  title={emptyMessage}
                  description={emptyDescription}
                />
              </td>
            </tr>
          ) : (
            data.map((row, rowIndex) => (
              <tr
                key={row[rowKey] ?? rowIndex}
                className="transition-colors hover:bg-alabaster"
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`whitespace-nowrap px-4 py-3.5 text-slate-deep ${
                      col.cellClassName || ''
                    }`}
                  >
                    {col.render ? col.render(row, rowIndex) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default Table;
