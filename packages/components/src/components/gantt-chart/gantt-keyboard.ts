import type { GanttNode } from '@warlockcode/warui-core/gantt/tree';
import { nextRovingIndex } from '../../controllers/roving-tabindex.js';
import { getRows } from './gantt-state.js';
import { computePanes } from './gantt-viewport.js';
import type { WarGanttChart } from './war-gantt-chart.js';

const EDIT_KEYS = /^(Arrow(Left|Right)|\+|-|=|l|L|Delete|Enter|Escape|[1-4])$/;

/** Number of cells in a row. */
export function computeColumnCount(host: WarGanttChart): number {
  const { columns, showTable, showLane } = computePanes(host);
  return (showTable ? columns.length : 0) + (showLane ? 1 : 0);
}

/** True when a key belongs to the editing feature. */
function isEditKey(host: WarGanttChart, event: KeyboardEvent): boolean {
  if (host.readonly || !EDIT_KEYS.test(event.key)) return false;
  if (host.linkFrom) return !event.key.startsWith('Arrow');
  if (event.key.startsWith('Arrow')) return event.altKey || event.shiftKey;
  return (
    !['Enter', 'Escape', 'Delete'].includes(event.key) &&
    !/[1-4]/.test(event.key)
  );
}

/** Expands or collapses from the name column, following the tree grid pattern. */
function handleOutlineKey(
  host: WarGanttChart,
  node: GanttNode,
  key: string,
): boolean {
  const forward = host.viewport.isRtl ? 'ArrowLeft' : 'ArrowRight';
  const back = host.viewport.isRtl ? 'ArrowRight' : 'ArrowLeft';
  const isClosed = host.collapsed.has(node.id);
  if (key === forward && node.children.length && isClosed) {
    host.expand(node.id);
    return true;
  }
  if (key === back && node.children.length && !isClosed) {
    host.collapse(node.id);
    return true;
  }
  if (key === back && node.parent) {
    host.focusCell(node.parent.id, host.activeCol);
    return true;
  }
  return false;
}

/** The row and column a navigation key leads to. */
function resolveMove(
  host: WarGanttChart,
  event: KeyboardEvent,
  at: number,
  column: number,
): [number, number] | undefined {
  const { rows } = getRows(host);
  const columns = computeColumnCount(host);
  const page = Math.max(
    1,
    Math.floor(host.viewport.height / host.rowHeight) - 2,
  );
  const key = event.key;
  if (key === 'PageUp') return [Math.max(0, at - page), column];
  if (key === 'PageDown') return [Math.min(rows.length - 1, at + page), column];
  if (key === 'Home' && event.ctrlKey) return [0, column];
  if (key === 'End' && event.ctrlKey) return [rows.length - 1, column];
  if (!/^(Arrow|Home|End)/.test(key)) return undefined;
  const next = nextRovingIndex(at * columns + column, key, {
    count: rows.length * columns,
    columns,
    rtl: host.viewport.isRtl,
    isEnabled: () => true,
  });
  return [Math.floor(next / columns), next % columns];
}

/** Keys on a cell of the chart. */
export function handleGridKey(host: WarGanttChart, event: KeyboardEvent): void {
  if (event.defaultPrevented) return;
  const node = host.activeRow();
  const cell = (event.composedPath()[0] as HTMLElement).closest?.('[data-col]');
  if (!node || !cell) return;
  const column = Number((cell as HTMLElement).dataset['col']);
  if (isEditKey(host, event)) {
    event.preventDefault();
    host.runEdit((editor) => editor.handleKey(event, node));
    return;
  }
  if (event.altKey || event.metaKey) return;
  const isNameCell = cell.classList.contains('name');
  if (isNameCell && handleOutlineKey(host, node, event.key))
    return event.preventDefault();
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    if (node.children.length && isNameCell) host.toggle(node.id);
    host.selectTask(node.id);
    return;
  }
  const at = getRows(host).index.get(node)!;
  const next = resolveMove(host, event, at, column);
  if (!next) return;
  event.preventDefault();
  host.focusCell(getRows(host).rows[next[0]]!.id, next[1]);
}
