import type { WarBarChartChange } from './bar-chart-edit-types.js';
import { readPath } from './bar-chart-layout.js';

import type { EditController } from './bar-chart-edit.js';
import { getDatumCategory } from './bar-chart-edit-rows.js';

/** Records a change on the undo stack. */
export function recordEditHistory(
  c: EditController,
  next: unknown[],
  changes: WarBarChartChange[],
  record: boolean,
): void {
  if (c.options.trackChanges)
    for (const change of changes) {
      const id = `${change.category}|${change.series}`;
      if (!c.original.has(id)) c.original.set(id, change.previous);
    }
  if (record && c.options.history !== false && !c.group) {
    c.past.push(c.rows());
    c.past.splice(0, c.past.length - (c.options.historyLimit ?? 100));
    c.future = [];
  }
  const controlled = c.options.dataMode === 'controlled';
  if (!controlled) c.host.data = next;
  c.host.emit('data-change', { data: next, changes, controlled });
  emitHistoryChange(c);
  syncDirtyState(c, next);
}

/** Emits the history-changed event. */
export function emitHistoryChange(c: EditController): void {
  c.host.emit('history-change', {
    canUndo: c.canUndo,
    canRedo: c.canRedo,
    size: c.past.length,
  });
}

/** Moves between two history states. */
export function applyHistoryStep(
  c: EditController,
  from: unknown[][],
  to: unknown[][],
): boolean {
  const data = from.pop();
  if (!data) return false;
  to.push(c.rows());
  c.host.data = data;
  c.host.emit('data-change', { data, changes: [], controlled: false });
  emitHistoryChange(c);
  syncDirtyState(c, data);
  return true;
}

/** Undoes the last change. */
export function applyUndo(c: EditController): boolean {
  const done = applyHistoryStep(c, c.past, c.future);
  if (done) c.say('undo');
  return done;
}

/** Redoes the last undone change. */
export function applyRedo(c: EditController): boolean {
  const done = applyHistoryStep(c, c.future, c.past);
  if (done) c.say('redo');
  return done;
}

/** Opens a group of changes that undo together. */
export function openTransaction(c: EditController): void {
  c.group ??= c.rows();
}

/** Closes the open group of changes. */
export function closeTransaction(c: EditController): void {
  const start = c.group;
  c.group = undefined;
  if (!start || start === c.host.data) return;
  c.past.push(start);
  c.future = [];
  emitHistoryChange(c);
}

/** Runs a function as one undoable group. */
export async function applyTransaction(
  c: EditController,
  run: () => unknown,
): Promise<void> {
  c.beginTransaction();
  try {
    await run();
  } finally {
    c.endTransaction();
  }
}

/** Gets the changes made since the data was accepted. */
export function getEditChanges(c: EditController): WarBarChartChange[] {
  return [...c.original].flatMap(([id, previous]) => {
    const [category = '', series = ''] = id.split('|');
    const value = c.valueOf({
      category,
      series: c.seriesIndex(series),
    });
    return value === previous ? [] : [{ category, series, previous, value }];
  });
}

/** Updates the dirty flag from the data. */
export function syncDirtyState(c: EditController, data: unknown[]): void {
  if (!c.options.trackChanges) return;
  const dirty = [...c.original].some(([id, before]) => {
    const [category = '', series = ''] = id.split('|');
    const row = data.find((d) => getDatumCategory(c, d) === category);
    return (
      Number(readPath(row, c.host.seriesKeys[c.seriesIndex(series)]!)) !==
      before
    );
  });
  if (dirty === c.dirty) return;
  c.dirty = dirty;
  c.host.emit('dirty-change', { dirty });
}

/** Restores the data as it was accepted. */
export function applyRevert(c: EditController): void {
  let next = c.rows();
  const back = c.changes().map((c) => ({ ...c, value: c.previous }));
  for (const change of back) next = c.write(next, change);
  c.push(next, back, true);
}

/** Accepts the current data as the new baseline. */
export function applyAcceptedChanges(c: EditController): void {
  c.original.clear();
  c.dirty = false;
  c.host.emit('dirty-change', { dirty: false });
  c.host.requestUpdate();
}
