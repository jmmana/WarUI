/** `history.mergeWindowMs`: edits of one property that make one step. */
import { getPathDescriptor } from './host-descriptors.js';
import type { Edit } from './grid-state.js';
import { getStepTime } from './history-labels.js';
import { getHistoryOptions } from './history-options.js';
import { isEqual } from './object-path.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/** The step the next edit may join. */
const growing = new WeakMap<WarPropertyGrid, readonly Edit[]>();

/** The next edit starts a step of its own. */
export function closeMerge(host: WarPropertyGrid): void {
  growing.delete(host);
}

/** Lets the next edit join `step`. */
export function openMerge(host: WarPropertyGrid, step: readonly Edit[]): void {
  growing.set(host, step);
}

function getWindow(host: WarPropertyGrid, path: readonly string[]): number {
  const own = getPathDescriptor(host, path).historyMerge;
  if (own === 'never') return 0;
  if (typeof own === 'number') return own;
  return getHistoryOptions(host).mergeWindowMs ?? 0;
}

/**
 * The last step with `edit` in it: the old values of the first, the new ones
 * of the last. Undefined when they are two steps.
 */
export function getMerged(
  host: WarPropertyGrid,
  last: readonly Edit[] | undefined,
  edit: Edit,
): Edit | undefined {
  if (!last || growing.get(host) !== last) return undefined;
  if (edit.list || last[0]!.list) return undefined;
  const [before] = last;
  const span = getWindow(host, edit.path);
  const isNext =
    span > 0 &&
    Date.now() - getStepTime(last) <= span &&
    before!.path.join('.') === edit.path.join('.') &&
    isEqual(before!.after, edit.before);
  const { added } = before!;
  return isNext ? { ...edit, before: before!.before, added } : undefined;
}
