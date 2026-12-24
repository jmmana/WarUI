/** The hidden table of decimated data, a page at a time. */
import type { LineChartHost } from '../line-chart-host.js';

const PAGE_ROWS = 500;
const LARGE_ROWS = 1000;

/** Starts the table of a large decimated series with one page. */
export function setTablePage(chart: LineChartHost): void {
  const { categories, series } = chart.resolved;
  const isDecimated = series.some(
    (s) => s.def?.decimation && s.def.decimation !== 'none',
  );
  if (isDecimated && categories.length > LARGE_ROWS)
    chart.resolved.tableEnd ??= PAGE_ROWS;
}

/** After each render: the button for the next rows, seen when focused. */
export function renderTablePager(chart: LineChartHost): void {
  const root = chart.shadowRoot!;
  const { categories, tableEnd: end } = chart.resolved;
  let button = root.querySelector<HTMLButtonElement>('.table-more');
  if (!end || end >= categories.length) return button?.remove();
  if (!button) {
    const made = root.ownerDocument.createElement('button');
    made.type = 'button';
    made.className = 'sr-only table-more';
    made.addEventListener('focus', () => made.classList.remove('sr-only'));
    made.addEventListener('blur', () => made.classList.add('sr-only'));
    made.addEventListener('click', () => {
      chart.resolved.tableEnd! += PAGE_ROWS;
      chart.requestUpdate('linePart', 0);
    });
    root.querySelector('table')?.after((button = made));
  }
  if (button)
    button.textContent = chart.localize.message('lineChartMoreRows', {
      shown: end,
      total: categories.length,
    });
}
