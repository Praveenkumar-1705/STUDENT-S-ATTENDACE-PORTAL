/**
 * Escapes CSV cell values per RFC 4180 and neutralizes spreadsheet formula injection.
 */
function formatCsvCell(value) {
  if (value === null || value === undefined) return '""';
  let str = String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  const escaped = str.replace(/"/g, '""');
  return `"${escaped}"`;
}

/**
 * Generates a UTF-8 CSV file from column definitions and triggers browser download.
 * @param {string} filename
 * @param {Array<{ header: string, accessor: (row: any) => any }>} columns
 * @param {Array<any>} rows
 * @returns {boolean} True if export ran with non-empty rows.
 */
export function exportToCsv(filename, columns = [], rows = []) {
  if (!Array.isArray(rows) || rows.length === 0) return false;

  const headerLine = columns.map((col) => formatCsvCell(col.header)).join(',');
  const dataLines = rows.map((row) =>
    columns.map((col) => formatCsvCell(col.accessor(row))).join(',')
  );

  const csvContent = `\uFEFF${[headerLine, ...dataLines].join('\r\n')}`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename.endsWith('.csv') ? filename : `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return true;
}
