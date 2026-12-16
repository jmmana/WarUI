/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-return */
import { html } from 'lit';
import type { Encoded } from '../bar-chart-conditional.js';
import { rowTotal } from '../bar-chart-data.js';

type Host = Record<string, any>;
export function render(host: Host) {
  const totals = host.isStacked;
  const heads = [
    host.text('category'),
    ...host.seriesList.map((_: unknown, i: number) => host.seriesLabel(i)),
  ];
  if (totals) heads.push(host.text('total'));
  const encoded = Boolean(host.dataTableView && host.encoding);
  if (encoded) heads.push('Class', 'Emphasis');
  const emphasis = (i: number) => {
    const own = host.shapes
      .filter((shape: any) => shape.category === i)
      .map((shape: any) => host.styles_.get(shape.id))
      .filter((style: any): style is Encoded => Boolean(style));
    const classes = [
      ...new Set(
        own.flatMap((style: any) => (style.label ? [style.label] : [])),
      ),
    ].join(', ');
    const lit = own.some((style: any) => style.outline);
    const dim = own.some(
      (style: any) => style.opacity !== undefined && style.opacity < 1,
    );
    return [classes || '–', lit ? 'highlighted' : dim ? 'de-emphasised' : '–'];
  };
  const body = host.rows.map((row: any, i: number) => ({
    name: host.categoryText(i),
    cells: totals ? [...row.values, rowTotal(row)] : row.values,
    extra: encoded ? emphasis(i) : [],
  }));
  const sort = host.tableSort;
  if (sort)
    body.sort(
      (a: any, b: any) =>
        sort.sign *
        (sort.column
          ? (a.cells[sort.column - 1] ?? 0) - (b.cells[sort.column - 1] ?? 0)
          : a.name.localeCompare(b.name)),
    );
  return html`<table part="data-table">
      <caption>
        ${host.label}
      </caption>
      <thead>
        <tr>
          ${heads.map(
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
                <button type="button" @click=${() => host.sortBy(i)}>
                  ${head}
                </button>
              </th>`,
          )}
        </tr>
      </thead>
      <tbody>
        ${host.perf.paged(body).map(
          (row: any) =>
            html`<tr>
              <th scope="row">${row.name}</th>
              ${row.cells.map(
                (v: any) => html`<td>${v === null ? '–' : host.format(v)}</td>`,
              )}
              ${row.extra.map((text: any) => html`<td>${text}</td>`)}
            </tr>`,
        )}
      </tbody>
    </table>
    ${host.perf.pager(body.length)}`;
}
