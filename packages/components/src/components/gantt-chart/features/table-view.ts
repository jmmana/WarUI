/** The editable table that stands in for the Gantt. */
import { html, nothing, type ReactiveController } from 'lit';
import { getCellKind } from '../gantt-cell-edit.js';
import { openInput } from '../gantt-cell-editor.js';
import { getHeaderText } from '../gantt-cells.js';
import { focusCell } from '../gantt-focus.js';
import { GanttFormat } from '../gantt-format.js';
import { openPicker } from '../gantt-link-picker.js';
import { getData } from '../gantt-state.js';
import { createTableColumns } from '../gantt-table-columns.js';
import type { WarGanttViewMode } from '../gantt-view-types.js';
import { setViewMessages } from '../gantt-view-messages.js';
import { computePanes } from '../gantt-viewport.js';
import type { WarGanttChart } from '../war-gantt-chart.js';

export { tableStyles as styles } from '../gantt-table-styles.js';

setViewMessages();
export { createTableColumns as getTableColumns };

/** The task and field of the focused cell, or of the tab stop. */
function getPlace(host: WarGanttChart) {
  const cell = host.shadowRoot?.activeElement as HTMLElement | null;
  const id = cell?.closest<HTMLElement>('.row')?.dataset['id'];
  const at = Number(cell?.dataset['col']);
  const field = id ? computePanes(host).columns[at]?.field : undefined;
  return id ? { id, field } : undefined;
}

/** Changes the mode, keeping the task in focus, and says it. */
export function applyMode(host: WarGanttChart, mode: WarGanttViewMode): void {
  const { view } = host;
  const options = typeof view === 'string' ? { name: view } : view;
  if (mode === host.viewMode || options.allowTableMode === false) return;
  // A drag in progress is given up before its bar goes away.
  host.getEditor()?.stopDrag?.();
  const place = getPlace(host);
  host.view = { ...options, mode };
  host.announce(
    new GanttFormat(host.languageTag).text(
      mode === 'table' ? 'ModeTable' : 'ModeGantt',
    ),
  );
  host.onViewModeChange?.({ mode });
  host.emitEvent('view-mode-change', { mode });
  if (!place) return;
  void host.updateComplete.then(() => {
    const { columns } = computePanes(host);
    const at = columns.findIndex((column) => column.field === place.field);
    focusCell(host, place.id, Math.max(0, at));
  });
}

/** The two buttons of the toolbar. */
export function render(host: WarGanttChart, fmt: GanttFormat) {
  const { view } = host;
  if (typeof view === 'string' || !view.allowTableMode) return nothing;
  const button = (mode: WarGanttViewMode, key: string) =>
    html`<button
      type="button"
      part="button"
      aria-pressed=${String(host.viewMode === mode)}
      @click=${() => applyMode(host, mode)}
    >
      ${fmt.text(key)}
    </button>`;
  return html`<div
    class="view-toggle"
    role="group"
    aria-label=${fmt.text('ViewGroup')}
  >
    ${button('gantt', 'ViewGantt')} ${button('table', 'ViewTable')}
  </div>`;
}

/** Opens the editor of the cell an event started on. */
function handleEdit(host: WarGanttChart, event: Event): void {
  const target = event.composedPath()[0] as HTMLElement;
  if (host.viewMode !== 'table' || target.dataset?.['toggle']) return;
  const cell = target.closest?.<HTMLElement>('.row > .cell');
  const id = cell?.parentElement?.dataset['id'];
  const node = id ? getData(host).model.byId.get(id) : undefined;
  const column = computePanes(host).columns[Number(cell?.dataset['col'])];
  if (!cell || !node || !column || target.tagName === 'INPUT') return;
  event.preventDefault();
  event.stopPropagation();
  const kind = getCellKind(host, node, column);
  if (!kind) {
    const fmt = new GanttFormat(host.languageTag);
    const field = getHeaderText(column, fmt);
    host.announce(fmt.text('NotEditable', { field, name: node.task.name }));
  } else if (kind === 'links') openPicker(host, { cell, node, column });
  else openInput(host, { cell, node, column }, kind);
}

/** Enter, F2 and double click edit a cell of the table. */
export function createController(host: WarGanttChart): ReactiveController {
  const handleKey = (event: Event) => {
    const { key } = event as KeyboardEvent;
    if (key === 'Enter' || key === 'F2') handleEdit(host, event);
  };
  const handleDouble = (event: Event) => handleEdit(host, event);
  const handleFocus = (event: Event) => {
    if (host.viewMode !== 'table') return;
    const cell = event.composedPath()[0] as HTMLElement;
    cell.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  };
  return {
    hostConnected() {
      host.renderRoot.addEventListener('keydown', handleKey, true);
      host.renderRoot.addEventListener('dblclick', handleDouble, true);
      host.renderRoot.addEventListener('focusin', handleFocus);
    },
    hostDisconnected() {
      host.renderRoot.removeEventListener('keydown', handleKey, true);
      host.renderRoot.removeEventListener('dblclick', handleDouble, true);
      host.renderRoot.removeEventListener('focusin', handleFocus);
    },
  };
}
