/** Undo and redo of an object that is no longer shown (`resetOn: 'never'`). */
import { updateOwner, type Owner } from './history-owners.js';
import { getPath } from './object-path.js';
import { isAccepted } from './property-changing.js';
import { createWritten } from './property-write.js';
import { createPublicPath } from './object-path.js';
import type { Edit } from './grid-state.js';
import type { GridContext } from './features/grid.js';

/**
 * Writes copies of the owner's objects and tells them with `war-value-change`
 * alone: `onValueChange` would hand them back as the shown value.
 */
export function applyAway(
  context: GridContext,
  edits: readonly Edit[],
  owner: Owner,
  source: 'undo' | 'redo',
  batchId?: string,
): boolean {
  const before = owner.targets;
  // With a `batchId` the change was already asked about.
  if (!batchId && !isAccepted(context, edits, source, before)) return false;
  const next = before.map((target, i) =>
    createWritten(target, edits, i, false, false),
  );
  updateOwner(context.host, owner, next);
  const records = edits.flatMap((edit) =>
    next.map((object, i) => ({
      path: createPublicPath(object, edit.path),
      prev: edit.before[i],
      next: getPath(object, edit.path),
      source,
      root: object,
    })),
  );
  const [first] = records;
  context.emit('value-change', {
    value: next.length > 1 ? next : next[0],
    path: first?.path,
    key: edits[0]?.path.join('.'),
    oldValue: first?.prev,
    newValue: first?.next,
    source,
    targets: next,
    oldValues: edits[0]?.before,
    records,
    batchId,
  });
  return true;
}
