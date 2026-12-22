import type { TreeViewRow } from './tree-view-data.js';
import type { WarTreeSelectionMode } from './tree-view-types.js';

export interface SelectGesture {
  /** Add to or remove from the selection (Ctrl or Cmd, or Space). */
  toggle?: boolean;
  /** Everything from the anchor to this node (Shift). */
  range?: boolean;
}

/** The keys a gesture leaves selected, or undefined when it changes nothing. */
export function getNextSelection(
  mode: WarTreeSelectionMode,
  current: ReadonlySet<string>,
  target: string,
  context: {
    rows: readonly TreeViewRow[];
    anchor: string | undefined;
    canSelect: (row: TreeViewRow) => boolean;
  },
  gesture: SelectGesture,
): string[] | undefined {
  if (mode === 'none') return undefined;
  const { rows, anchor, canSelect } = context;
  const row = rows.find((entry) => entry.key === target);
  if (!row || !canSelect(row)) return undefined;
  if (mode === 'single')
    return current.has(target) && current.size === 1 ? undefined : [target];
  if (gesture.range) {
    const from = rows.findIndex((entry) => entry.key === (anchor ?? target));
    const to = rows.indexOf(row);
    const slice = rows.slice(
      Math.min(from < 0 ? to : from, to),
      Math.max(from, to) + 1,
    );
    return slice.filter(canSelect).map((entry) => entry.key);
  }
  if (!gesture.toggle)
    return current.has(target) && current.size === 1 ? undefined : [target];
  const next = new Set(current);
  if (!next.delete(target)) next.add(target);
  return [...next];
}
