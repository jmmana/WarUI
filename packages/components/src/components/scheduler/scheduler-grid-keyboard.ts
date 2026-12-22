import { DAY_MS } from '@warlockcode/warui-core/scheduler/civil';
import { getDayColumns, type SchedulerColumn } from './scheduler-columns.js';
import { getWallAt } from './scheduler-context.js';
import { getSlotMinutes } from './scheduler-grid.js';
import { setShownPeriod, setSelectedSpan } from './scheduler-actions.js';
import { getState, type SchedulerCursor } from './scheduler-state.js';
import type { WarScheduler } from './war-scheduler.js';

/** The span between two rows of a column; row -1 is the whole day. */
export function getCellSpan(
  host: WarScheduler,
  column: SchedulerColumn,
  from: number,
  to = from,
) {
  const ctx = getState(host).context!;
  const resourceId = column.resourceId || undefined;
  if (from < 0) {
    const endWall = column.day + DAY_MS;
    return { startWall: column.day, endWall, allDay: true, resourceId };
  }
  const minutes = getSlotMinutes(ctx);
  const low = minutes[Math.min(from, to)]!;
  const high = minutes[Math.max(from, to)]! + ctx.slot;
  const startWall = getWallAt(column.day, low);
  const endWall = getWallAt(column.day, Math.min(high, ctx.rules.maxMinute));
  return { startWall, endWall, allDay: false, resourceId };
}

/** Where a key takes the focused cell. */
function getNextCell(
  cursor: SchedulerCursor,
  event: KeyboardEvent,
  rtl: boolean,
  columns: number,
  rows: number,
): SchedulerCursor | undefined {
  const clamp = (value: number, low: number, high: number) =>
    Math.min(high, Math.max(low, value));
  const at = (col: number, row: number) => ({
    col: clamp(col, 0, columns - 1),
    row: clamp(row, -1, rows - 1),
  });
  const { col, row } = cursor;
  const side = rtl ? -1 : 1;
  const edge = event.ctrlKey || event.metaKey;
  const moves: Record<string, () => SchedulerCursor> = {
    ArrowUp: () => at(col, row - 1),
    ArrowDown: () => at(col, row + 1),
    ArrowLeft: () => at(col - side, row),
    ArrowRight: () => at(col + side, row),
    Home: () => (edge ? at(col, 0) : at(0, row)),
    End: () => (edge ? at(col, rows - 1) : at(columns - 1, row)),
  };
  return moves[event.key]?.();
}

/** Enter or Space books the focused cell, or the rows chosen with Shift. */
function handleChooseCell(
  host: WarScheduler,
  columns: readonly SchedulerColumn[],
): void {
  const state = getState(host);
  const { cursor, anchor } = state;
  const from = cursor.row < 0 ? -1 : (anchor ?? cursor.row);
  state.anchor = undefined;
  setSelectedSpan(
    host,
    getCellSpan(host, columns[cursor.col]!, from, cursor.row),
  );
}

/** Keys on a cell of the time grid. */
export function handleGridKey(
  host: WarScheduler,
  event: KeyboardEvent,
  columns = getDayColumns(getState(host).context!),
): void {
  const state = getState(host);
  const ctx = state.context!;
  if (event.key === 'PageUp' || event.key === 'PageDown') {
    event.preventDefault();
    if (setShownPeriod(host, event.key === 'PageUp' ? -1 : 1))
      state.focusNext = '[role="gridcell"][tabindex="0"]';
    return;
  }
  if (event.key === 'Escape' && state.selection) {
    event.stopPropagation();
    state.selection = state.anchor = undefined;
    return host.requestUpdate();
  }
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    return handleChooseCell(host, columns);
  }
  const rows = getSlotMinutes(ctx).length;
  const next = getNextCell(state.cursor, event, ctx.rtl, columns.length, rows);
  if (!next) return;
  event.preventDefault();
  const extend = event.shiftKey && next.row >= 0 && state.cursor.row >= 0;
  state.anchor = extend ? (state.anchor ?? state.cursor.row) : undefined;
  state.selection = extend
    ? getCellSpan(host, columns[next.col]!, state.anchor!, next.row)
    : undefined;
  state.cursor = next;
  state.focusNext = `[data-col="${next.col}"][data-row="${next.row}"]`;
  host.requestUpdate();
}
