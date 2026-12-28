/** `propagateModifiedState`: parents that only hold modified properties. */
import { createRows } from './property-rows.js';
import { getRowId, getState, type Edit, type GridState } from './grid-state.js';
import { getPath, isEqual } from './object-path.js';
import type { GridRow, PropertyRow } from './property-rows.js';
import type { GridContext } from './features/grid.js';

/** The objects written as a whole, by the clean copy they differ from. */
const replaced = new WeakMap<object, Set<string>>();

/** Records which parents a write gave a whole new value. */
export function updateReplaced(
  state: GridState,
  edits: readonly Edit[],
  next: readonly object[],
): void {
  const baseline = state.baselines[0]!;
  let found = replaced.get(baseline);
  if (!found) replaced.set(baseline, (found = new Set<string>()));
  for (const edit of edits) {
    const value = getPath(next[0], edit.path);
    if (typeof value !== 'object' || value === null) continue;
    const id = getRowId(edit.path);
    // Taking a write back puts the record as it was before it.
    if (!edit.isBack) edit.wasWhole = found.has(id);
    const isWhole = edit.isBack ? edit.wasWhole : true;
    // The original written back is nobody's replacement.
    if (isWhole && !isEqual(value, getPath(baseline, edit.path))) found.add(id);
    else found.delete(id);
  }
}

const isModified = (row: PropertyRow): boolean =>
  row.nonDefault === true || row.dirty === true;

/** How many modified properties each parent holds, also a closed one. */
function getCounts(context: GridContext): Map<string, number> {
  const state = getState(context.host);
  const rows = createRows({ ...context, state, all: true });
  const counts = new Map<string, number>();
  // From the leaves up: a parent comes before its children.
  for (const row of rows.reverse()) {
    if (row.kind !== 'property') continue;
    const held = counts.get(row.id) ?? (isModified(row) ? 1 : 0);
    if (!held || row.path.length < 2) continue;
    const parent = getRowId(row.path.slice(0, -1).map(String));
    counts.set(parent, (counts.get(parent) ?? 0) + held);
  }
  return counts;
}

/** The counts of one draw, worked out once for all its rows. */
const known = new WeakMap<readonly GridRow[], Map<string, number>>();

/**
 * The number of modified properties inside a parent that was not written
 * itself; 0 for any other row, which keeps its own marks.
 */
export function getContainedCount(
  context: GridContext,
  row: PropertyRow,
): number {
  if (!context.host.propagateModifiedState || !row.expandable) return 0;
  const rows = getState(context.host).drawn ?? [];
  let counts = known.get(rows);
  if (!counts) known.set(rows, (counts = getCounts(context)));
  const count = counts.get(row.id) ?? 0;
  const [baseline] = getState(context.host).baselines;
  return replaced.get(baseline!)?.has(row.id) ? 0 : count;
}

/** The row as its marks see it: a parent that only holds has none. */
export function getMarkedRow(
  context: GridContext,
  row: PropertyRow,
): PropertyRow {
  if (!getContainedCount(context, row)) return row;
  return { ...row, nonDefault: false, dirty: false, changed: false };
}
