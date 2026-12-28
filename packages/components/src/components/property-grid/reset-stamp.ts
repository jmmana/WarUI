/**
 * What the edits of a reset carry, so that an answer of `beforeChange` that
 * comes later is remembered as the reset asked: in its one step, or in none.
 */
import type { Edit } from './grid-state.js';
import type { GridContext } from './features/grid.js';
import type { WarPropertyGrid } from './war-property-grid.js';

type Stamp = Pick<Edit, 'join' | 'unrecorded'>;

const stamps = new WeakMap<WarPropertyGrid, Stamp>();

/** Runs `write`; the reset edits it makes at once carry `stamp`. */
export function applyStamped<T>(
  { host }: Pick<GridContext, 'host'>,
  stamp: Stamp,
  write: () => T,
): T {
  const before = stamps.get(host);
  stamps.set(host, { ...before, ...stamp });
  try {
    return write();
  } finally {
    if (before) stamps.set(host, before);
    else stamps.delete(host);
  }
}

/** The edit with what the reset that is running says about it. */
export const createStamped = (host: WarPropertyGrid, edit: Edit): Edit => ({
  ...edit,
  ...stamps.get(host),
});
