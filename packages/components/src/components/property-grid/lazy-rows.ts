/** The row under a value that is loading or could not be loaded. */
import { html, type TemplateResult } from 'lit';
import { retryLoad, startLoad, type Load } from './lazy-values.js';
import { getRowId } from './grid-state.js';
import type { PropertyRow, RowOptions } from './property-row.js';
import type { GridContext } from './features/grid.js';

/** Asks for the value when its row is open for the first time. */
export function createStatusRow(
  options: RowOptions,
  row: PropertyRow,
  load: Load | undefined,
): PropertyRow {
  if (!load) queueMicrotask(() => void startLoad(options.host, row));
  const failed = load?.status === 'error';
  const path = [...row.path, 'status'];
  return {
    ...row,
    id: `${getRowId(path)}status`,
    path,
    label: options.text(
      failed ? 'propertyGridValueError' : 'propertyGridValueLoading',
    ),
    level: row.level + 1,
    descriptor: {},
    type: 'status',
    value: failed ? row.path : undefined,
    readOnly: true,
    expandable: false,
    expanded: false,
    changed: false,
    busy: !failed,
    message: '',
  };
}

/** Says that the value is loading, or that it failed and can be asked again. */
export function renderStatusRow(
  context: GridContext,
  row: PropertyRow,
  tab: number,
): TemplateResult {
  const path = row.value as string[] | undefined;
  return html`<div
    part="row"
    role="row"
    data-row=${row.id}
    tabindex=${tab}
    aria-level=${row.level}
    aria-busy=${row.busy ? 'true' : 'false'}
    style="--_level:${row.level - 1}"
  >
    <div part="name" role="rowheader">
      <span class="gap"></span
      ><span class="label" role=${path ? 'alert' : 'status'}>${row.label}</span>
    </div>
    <div part="value" role="gridcell">
      ${
        path
          ? html`<button
              part="retry"
              type="button"
              tabindex=${tab}
              @click=${() => retryLoad(context.host, path)}
            >
              ${context.text('propertyGridRetry')}
            </button>`
          : html`<span class="summary" aria-hidden="true">…</span>`
      }
    </div>
  </div>`;
}
