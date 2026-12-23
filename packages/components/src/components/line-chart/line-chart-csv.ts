/** Rows as CSV text; quotes cells that need it. */
export function formatLineChartCsv(
  columns: readonly string[],
  rows: readonly (readonly unknown[])[],
): string {
  const cell = (v: unknown) => {
    const s =
      typeof v === 'string'
        ? v
        : typeof v === 'number' || typeof v === 'boolean'
          ? String(v)
          : '';
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [columns, ...rows].map((r) => r.map(cell).join(',')).join('\n');
}

export { formatLineChartCsv as lineChartToCsv };
