/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-return */
import { applySort } from '../bar-chart-data-window.js';
import type { BarChartHost } from '../bar-chart-host.js';
import {
  getSeriesLabel,
  getSeriesList,
  isStacked,
  formatValue,
} from '../bar-chart-series-style.js';
import { formatCategory, formatText } from '../bar-chart-series-text.js';
import { html } from 'lit';
import type { Encoded } from '../bar-chart-conditional.js';
import { rowTotal } from '../bar-chart-data.js';

type Host = Record<string, any>;
type TableRow = { name: string; cells: any[]; extra: string[] };

/** Computes the class and emphasis texts of one category row. */
function computeEmphasis(host: Host, index: number): string[] {
  const own = host.shapes
    .filter((shape: any) => shape.category === index)
    .map((shape: any) => host.styles_.get(shape.id))
    .filter((style: any): style is Encoded => Boolean(style));
  const classes = [
    ...new Set(own.flatMap((style: any) => (style.label ? [style.label] : []))),
  ].join(', ');
  const lit = own.some((style: any) => style.outline);
  const dim = own.some(
    (style: any) => style.opacity !== undefined && style.opacity < 1,
  );
  return [classes || '–', lit ? 'highlighted' : dim ? 'de-emphasised' : '–'];
}

/** Computes the table header labels. */
function computeHeads(host: Host, isEncoded: boolean): string[] {
  const heads = [
    formatText((host as BarChartHost), 'category'),
    ...getSeriesList((host as BarChartHost)).map((_, i) =>
      getSeriesLabel((host as BarChartHost), i),
    ),
  ];
  if (isStacked((host as BarChartHost))) heads.push(formatText((host as BarChartHost), 'total'));
  if (isEncoded) heads.push('Class', 'Emphasis');
  return heads;
}

/** Creates the sorted table rows. */
function createTableBody(host: Host, isEncoded: boolean): TableRow[] {
  const totals = isStacked((host as BarChartHost));
  const body: TableRow[] = host.rows.map((row: any, i: number) => ({
    name: formatCategory((host as BarChartHost), i),
    cells: totals ? [...row.values, rowTotal(row)] : row.values,
    extra: isEncoded ? computeEmphasis(host, i) : [],
  }));
  const sort = host.tableSort;
  if (sort)
    body.sort(
      (a, b) =>
        sort.sign *
        (sort.column
          ? (a.cells[sort.column - 1] ?? 0) - (b.cells[sort.column - 1] ?? 0)
          : a.name.localeCompare(b.name)),
    );
  return body;
}

/** Renders the table header cells. */
function renderHeads(host: Host, heads: string[]) {
  const sort = host.tableSort;
  return heads.map(
    (head, i) =>
      html`<th
        scope="col"
        aria-sort=${
          sort?.column === i
            ? sort.sign === 1
              ? 'ascending'
              : 'descending'
            : 'none'
        }
      >
        <button type="button" @click=${() => applySort((host as BarChartHost), i)}>${head}</button>
      </th>`,
  );
}

/** Renders the table body rows. */
function renderRows(host: Host, body: TableRow[]) {
  return host.perf.paged(body).map(
    (row: TableRow) =>
      html`<tr>
        <th scope="row">${row.name}</th>
        ${row.cells.map(
          (v: any) => html`<td>${v === null ? '–' : formatValue((host as BarChartHost), v)}</td>`,
        )}
        ${row.extra.map((text: any) => html`<td>${text}</td>`)}
      </tr>`,
  );
}

/** Renders the accessible data table. */
export function render(host: Host) {
  const isEncoded = Boolean(host.dataTableView && host.encoding);
  const heads = computeHeads(host, isEncoded);
  const body = createTableBody(host, isEncoded);
  return html`<table part="data-table">
      <caption>
        ${host.label}
      </caption>
      <thead>
        <tr>
          ${renderHeads(host, heads)}
        </tr>
      </thead>
      <tbody>
        ${renderRows(host, body)}
      </tbody>
    </table>
    ${host.perf.pager(body.length)}`;
}
