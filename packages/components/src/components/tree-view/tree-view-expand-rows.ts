/** Rows of a long tree: only those a change touched are made again. */
import type { TreeRowPatch } from './tree-view-data.js';

const isNode = (row: { kind: string }) => row.kind === 'node';

/**
 * The model reuses the entries a change leaves alone: what is before and after
 * them is kept, so the work grows with the subtree that changed.
 */
export const computePatchedRows: TreeRowPatch = (all, old, make) => {
  if (!old) return undefined;
  const from = old.rows;
  const most = Math.min(all.length, from.length);
  let head = 0;
  while (head < most && all[head] === from[head]) head++;
  let tail = 0;
  while (tail < most - head && all.at(-1 - tail) === from.at(-1 - tail)) tail++;
  // The node before the change is the one that opened or closed.
  while (head && !isNode(all[--head]!));
  const kept = from.slice(0, head).filter(isNode).length;
  const rest = from.slice(from.length - tail).filter(isNode).length;
  return old.list
    .slice(0, kept)
    .concat(
      make(all.slice(head, all.length - tail)),
      old.list.slice(old.list.length - rest),
    );
};
