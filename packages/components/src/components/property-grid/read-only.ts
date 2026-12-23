/** Whether a write from code may reach a path. */
import { resolveDescriptor } from './property-commit.js';
import { getFlag } from './row-facts.js';
import { getState } from './grid-state.js';
import type { GridContext } from './features/grid.js';

/** True when the grid, or a descriptor on the way, forbids the write. */
export function isReadOnlyPath(
  { host }: GridContext,
  keys: readonly string[],
): boolean {
  if (host.readOnly) return true;
  const { targets } = getState(host);
  return keys.some((_, end) => {
    const { readOnly, readOnlyWhen } = resolveDescriptor(
      host.descriptors,
      keys.slice(0, end + 1),
    );
    return targets.some(
      (object) =>
        getFlag(readOnlyWhen, object, false) ||
        (typeof readOnly === 'function'
          ? getFlag(readOnly, object, true)
          : Boolean(readOnly)),
    );
  });
}
