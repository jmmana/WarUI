/** Layout description and data table for keyboard and screen-reader navigation. */
export interface LayoutCell {
  category: number;
  series: number;
  value: number;
}
export interface LayoutInput {
  layout: string;
  categories: string[];
  series: { label: string; stack?: string }[];
  cells: LayoutCell[];
}
export interface DataTable {
  header: string[];
  rows: (string | number)[][];
}

/** Sentence such as "stacked bar chart, 3 stack groups, 4 categories". */
export function describeLayout(input: LayoutInput): string {
  const groups = new Set(input.series.map((s) => s.stack ?? s.label));
  const kind =
    input.layout === 'percent'
      ? 'percent stacked'
      : input.layout === 'stacked'
        ? 'stacked'
        : input.layout === 'overlapped'
          ? 'overlapped'
          : input.layout === 'waterfall'
            ? 'waterfall'
            : 'grouped';
  const stackText =
    kind.includes('stacked') && groups.size
      ? `, ${groups.size} stack group${groups.size === 1 ? '' : 's'}`
      : `, ${input.series.length} series`;
  const n = input.categories.length;
  return `${kind} bar chart${stackText}, ${n} categor${n === 1 ? 'y' : 'ies'}`;
}

/** Rows by category, with totals, percentages or running totals by layout. */
export function buildDataTable(input: LayoutInput): DataTable {
  const extra =
    input.layout === 'percent'
      ? 'Share'
      : input.layout === 'waterfall'
        ? 'Running total'
        : 'Total';
  const header = ['Category', ...input.series.map((s) => s.label), extra];
  let running = 0;
  const rows = input.categories.map((name, c) => {
    const values = input.series.map(
      (_, s) =>
        input.cells.find((x) => x.category === c && x.series === s)?.value ?? 0,
    );
    const total = values.reduce((a, b) => a + b, 0);
    running += total;
    const last =
      input.layout === 'percent'
        ? values
            .map((v) => `${total ? Math.round((v / total) * 100) : 0}%`)
            .join(' / ')
        : input.layout === 'waterfall'
          ? running
          : total;
    return [name, ...values, last];
  });
  return { header, rows };
}

/** Next category index for Home, End and arrows; clamps at the ends. */
export function navigate(
  key: string,
  current: number,
  count: number,
): number | undefined {
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  if (key === 'ArrowRight' || key === 'ArrowDown')
    return Math.min(count - 1, current + 1);
  if (key === 'ArrowLeft' || key === 'ArrowUp') return Math.max(0, current - 1);
  return undefined;
}
