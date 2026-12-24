/** Keys on the cells of the chart (loaded when a cell takes the focus). */
import type { GanttNode } from '@warlockcode/warui-core/gantt/tree';
import { nextRovingIndex } from '../../../controllers/roving-tabindex.js';
import type { GanttKeyPress } from '../gantt-events.js';
import { focusCell } from '../gantt-focus.js';
import { getLinkKeys, isBinding, isLinkModeKey } from '../gantt-link-keys.js';
import { setSelectedTask } from '../gantt-select.js';
import { getRows } from '../gantt-state.js';
import { computePanes } from '../gantt-viewport.js';
import type { WarGanttChart } from '../war-gantt-chart.js';
import type * as Edit from './edit.js';
import type * as Pane from './pane.js';
import { setPartMessages } from '../gantt-part-messages.js';

setPartMessages();

const EDIT_KEYS = /^(Arrow(Left|Right)|\+|-|=|Delete|Enter|Escape|[1-4])$/;

/** Number of cells in a row. */
function computeColumnCount(host: WarGanttChart): number {
  const { columns, showTable, showLane } = computePanes(host);
  return (showTable ? columns.length : 0) + (showLane ? 1 : 0);
}

/** True when a key changes the focused task or one of its links. */
function isEditKey(host: WarGanttChart, press: GanttKeyPress): boolean {
  const { key } = press;
  if (host.linkFrom) return isLinkModeKey(host, press);
  const isStart =
    host.keyboardLinking && isBinding(press, getLinkKeys(host).link);
  if (!EDIT_KEYS.test(key) && !isStart) return false;
  if (key.startsWith('Arrow')) return press.altKey || press.shiftKey;
  return (
    isStart ||
    (!['Enter', 'Escape', 'Delete'].includes(key) && !/[1-4]/.test(key))
  );
}

/** Ctrl or Cmd with Z or Y. */
function handleHistoryKey(host: WarGanttChart, press: GanttKeyPress): boolean {
  const key = press.key.toLowerCase();
  if (!(press.ctrlKey || press.metaKey) || (key !== 'z' && key !== 'y'))
    return false;
  press.preventDefault();
  if (host.readonly) return true;
  const isRedo = key === 'y' || press.shiftKey;
  host.useFeature<typeof Edit>('edit', (edit) =>
    edit.getController(host)?.applyHistory(isRedo ? 'redo' : 'undo'),
  );
  return true;
}

/** Ctrl and Shift with arrows on a table cell resize its column. */
function handleResizeKey(
  host: WarGanttChart,
  press: GanttKeyPress,
  column: number,
): boolean {
  const { columns, showTable } = computePanes(host);
  const target = showTable ? columns[column] : undefined;
  if (!target || !(press.ctrlKey || press.metaKey) || !press.shiftKey)
    return false;
  if (press.key !== 'ArrowLeft' && press.key !== 'ArrowRight') return false;
  press.preventDefault();
  const forward = host.viewport.isRtl ? 'ArrowLeft' : 'ArrowRight';
  const step = press.key === forward ? 16 : -16;
  host.useFeature<typeof Pane>('pane', (pane) =>
    pane.applyColumnStep(host, target, step),
  );
  return true;
}

/** Add, rename, delete, indent and outdent. */
function handleOutlineEditKey(
  host: WarGanttChart,
  press: GanttKeyPress,
  node: GanttNode,
): boolean {
  const { key } = press;
  const isTable = !press.cell.classList.contains('lane');
  const isIndent =
    isTable && press.altKey && press.shiftKey && /Arrow(Left|Right)/.test(key);
  const isDelete = key === 'Delete' && !host.linkFrom;
  if (!isIndent && !isDelete && key !== 'Insert' && key !== 'F2') return false;
  press.preventDefault();
  const forward = host.viewport.isRtl ? 'ArrowLeft' : 'ArrowRight';
  host.useFeature<typeof Edit>('edit', (edit) => {
    const editor = edit.getController(host);
    if (isIndent) editor?.moveLevel(node.id, key === forward ? 1 : -1);
    else if (isDelete) editor?.deleteTask(node.id);
    else if (key === 'F2') editor?.startRename(node.id);
    else editor?.addTask(node.id);
  });
  return true;
}

/** Every key that edits; false when the key only moves around. */
function handleChangeKey(
  host: WarGanttChart,
  press: GanttKeyPress,
  node: GanttNode,
): boolean {
  // With Ctrl or Cmd the key belongs to the browser: zoom, the address bar.
  if (host.readonly || press.ctrlKey || press.metaKey) return false;
  if (handleOutlineEditKey(host, press, node)) return true;
  if (!isEditKey(host, press)) return false;
  press.preventDefault();
  host.useFeature<typeof Edit>('edit', (edit) =>
    edit.getController(host)?.handleKey(press, node),
  );
  return true;
}

/** Expands or collapses from the name column, following the tree grid pattern. */
function handleTreeKey(
  host: WarGanttChart,
  node: GanttNode,
  key: string,
): boolean {
  const forward = host.viewport.isRtl ? 'ArrowLeft' : 'ArrowRight';
  const back = host.viewport.isRtl ? 'ArrowRight' : 'ArrowLeft';
  const isClosed = host.collapsed.has(node.id);
  if (key === forward && node.children.length && isClosed) host.expand(node.id);
  else if (key === back && node.children.length && !isClosed)
    host.collapse(node.id);
  else if (key === back && node.parent)
    focusCell(host, node.parent.id, host.activeCol);
  else return false;
  return true;
}

/** The row and column a navigation key leads to. */
function resolveMove(
  host: WarGanttChart,
  press: GanttKeyPress,
  at: number,
  column: number,
): [number, number] | undefined {
  const { rows } = getRows(host);
  const columns = computeColumnCount(host);
  const page = Math.max(
    1,
    Math.floor(host.viewport.height / host.rowHeight) - 2,
  );
  const { key, ctrlKey } = press;
  if (key === 'PageUp') return [Math.max(0, at - page), column];
  if (key === 'PageDown') return [Math.min(rows.length - 1, at + page), column];
  if (key === 'Home' && ctrlKey) return [0, column];
  if (key === 'End' && ctrlKey) return [rows.length - 1, column];
  if (!/^(Arrow|Home|End)/.test(key)) return undefined;
  const next = nextRovingIndex(at * columns + column, key, {
    count: rows.length * columns,
    columns,
    rtl: host.viewport.isRtl,
    isEnabled: () => true,
  });
  return [Math.floor(next / columns), next % columns];
}

/** A key on a cell of the chart. */
export function handleKey(host: WarGanttChart, press: GanttKeyPress): void {
  const node = host.activeRow();
  if (!node) return;
  const column = Number(press.cell.dataset['col']);
  if (handleHistoryKey(host, press)) return;
  if (handleResizeKey(host, press, column)) return;
  if (handleChangeKey(host, press, node)) return;
  if (press.altKey || press.metaKey) return;
  const isNameCell = press.cell.classList.contains('name');
  if (isNameCell && handleTreeKey(host, node, press.key))
    return press.preventDefault();
  if (press.key === 'Enter' || press.key === ' ') {
    press.preventDefault();
    if (node.children.length && isNameCell) host.toggle(node.id);
    return setSelectedTask(host, node.id);
  }
  const at = getRows(host).index.get(node)!;
  const next = resolveMove(host, press, at, column);
  if (!next) return;
  press.preventDefault();
  focusCell(host, getRows(host).rows[next[0]]!.id, next[1]);
}
