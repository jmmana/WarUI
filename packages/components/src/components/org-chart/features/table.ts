/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return */
import { html } from 'lit';
import { warOrgChartText } from '../org-chart-integration.js';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Host = Record<string, any>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;
/** Renders editable table rows for visible org-chart nodes. */
function renderTableBody(host: Host, columns: string[], rows: Row[]) {
  return html`
    <tbody>
      ${rows.map((row: Row) => {
        const key = String(row[host.idField]);
        return html`<tr
          data-key=${key}
          aria-selected=${String(host.selected.includes(key))}
          @click=${() => (host.selected = [key])}
        >
          ${columns.map(
            (c: string) =>
              html`<td>
                <input
                  aria-label="${c} of ${key}"
                  .value=${warOrgChartText(row[c])}
                  @change=${(e: Event) =>
                    host.editCell(key, c, (e.target as HTMLInputElement).value)}
                />
              </td>`,
          )}
        </tr>`;
      })}
    </tbody>
  `;
}

export function render(host: Host) {
  const columns: string[] = host.columnsOf();
  const rows: Row[] = host.getTableRows();
  return html`<table
    class="org-table"
    part="table-view"
    aria-label="Chart data"
  >
    <thead>
      <tr>
        ${columns.map(
          (c: string) =>
            html`<th
              scope="col"
              aria-sort=${
                host.tableSort?.field === c
                  ? host.tableSort.dir === 'asc'
                    ? 'ascending'
                    : 'descending'
                  : 'none'
              }
            >
              <button type="button" @click=${() => host.sortTable(c)}>
                ${c}
              </button>
            </th>`,
        )}
      </tr>
    </thead>
    ${renderTableBody(host, columns, rows)}
  </table>`;
}
