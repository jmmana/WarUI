/** The steps as plain, frozen data: `getHistory()` and the events. */
import { getState, type Edit } from './grid-state.js';
import { formatStep, getStepTime } from './history-labels.js';
import { getHistoryOptions, hasHistory } from './history-options.js';
import { createPublicPath } from './object-path.js';
import { getCopy } from './property-changing.js';
import type { WarPropertyHistoryEntry } from './property-grid-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/** One step; `index` is how many steps are applied right after it. */
export function createEntry(
  host: WarPropertyGrid,
  step: readonly Edit[],
  kind: 'undo' | 'redo',
  index: number,
): WarPropertyHistoryEntry {
  const [target] = getState(host).targets;
  const byPath = new Map<string, [Edit, Edit]>();
  for (const edit of step) {
    const key = edit.path.join('.');
    byPath.set(key, [byPath.get(key)?.[0] ?? edit, edit]);
  }
  const changes = [...byPath.values()].map(([first, last]) =>
    Object.freeze({
      path: Object.freeze(createPublicPath(target, first.path)),
      oldValue: getCopy(first.before[0]),
      newValue: getCopy(last.after[0]),
    }),
  );
  return Object.freeze({
    label: formatStep(host, step),
    paths: Object.freeze(changes.map((change) => change.path)),
    timestamp: getStepTime(step),
    kind,
    index,
    changes: Object.freeze(changes),
  });
}

/** Every step, the newest first; those to redo come before the others. */
export function getHistory(
  host: WarPropertyGrid,
): readonly WarPropertyHistoryEntry[] {
  if (!hasHistory(host)) return Object.freeze([]);
  const { past, future } = getState(host);
  const { labelFormatter } = getHistoryOptions(host);
  const all = past.length + future.length;
  // `future[0]` was undone first: it is the newest change.
  const entries = [
    ...future.map((step, i) => createEntry(host, step, 'redo', all - i)),
    ...past.map((step, i) => createEntry(host, step, 'undo', i + 1)).reverse(),
  ];
  if (!labelFormatter) return Object.freeze(entries);
  return Object.freeze(
    entries.map((entry) =>
      Object.freeze({ ...entry, label: labelFormatter(entry) }),
    ),
  );
}
