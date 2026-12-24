/** Every task in a plain table, for reading (loaded for `view="text"`). */
import { css, html } from 'lit';
import { formatCell, getColumns, getHeaderText } from '../gantt-cells.js';
import type { GanttFormat } from '../gantt-format.js';
import { getData } from '../gantt-state.js';
import type { WarGanttColumn } from '../gantt-types.js';
import type { WarGanttChart } from '../war-gantt-chart.js';
import { setPartMessages } from '../gantt-part-messages.js';

setPartMessages();

export const styles = css`
  .text-view {
    flex: 1;
    overflow: auto;
  }
  table {
    inline-size: 100%;
    border-collapse: collapse;
  }
  th,
  td {
    padding: 4px 8px;
    border-block-end: 1px solid var(--war-color-border);
    text-align: start;
    vertical-align: top;
  }
  caption {
    padding: 8px;
    font-weight: 600;
  }
`;

/** The columns of the table: the chart's own plus what only the timeline shows. */
function getTextColumns(host: WarGanttChart): WarGanttColumn[] {
  const columns = [{ field: 'wbs' }, ...getColumns(host)];
  const extra = ['assignees', 'predecessors'];
  if (host.criticalPath) extra.push('slack');
  for (const field of extra)
    if (!columns.some((column) => column.field === field))
      columns.push({ field });
  return columns;
}

/** The kind of a task, and whether it is critical. */
function formatKind(
  host: WarGanttChart,
  id: string,
  type: string,
  fmt: GanttFormat,
): string {
  const kinds: Record<string, string> = {
    summary: 'Summary',
    milestone: 'Milestone',
    task: 'PlainTask',
  };
  const kind = fmt.text(kinds[type] ?? 'PlainTask');
  return host.critical?.critical.has(id)
    ? `${kind}, ${fmt.text('Critical')}`
    : kind;
}

/** The whole project as a table. */
export function render(host: WarGanttChart, fmt: GanttFormat) {
  const columns = getTextColumns(host);
  return html`<div class="text-view" part="text" tabindex="0">
    <table>
      <caption>
        ${host.label || fmt.text('Label')}
      </caption>
      <thead>
        <tr>
          ${columns.map(
            (column) =>
              html`<th scope="col">${getHeaderText(column, fmt)}</th>`,
          )}
          <th scope="col">${fmt.text('Type')}</th>
        </tr>
      </thead>
      <tbody>
        ${getData(host).model.nodes.map(
          (node) =>
            html`<tr>
              ${columns.map((column) =>
                column.field === 'name'
                  ? html`<th scope="row">
                      ${formatCell(host, node, column, fmt)}
                    </th>`
                  : html`<td>${formatCell(host, node, column, fmt)}</td>`,
              )}
              <td>${formatKind(host, node.id, node.type, fmt)}</td>
            </tr>`,
        )}
      </tbody>
    </table>
  </div>`;
}
