/** `history.onExternalConflict`: steps on what was changed outside. */
import { createPublicPath, getPath } from './object-path.js';
import { getState, type Edit } from './grid-state.js';
import { emitHistory } from './history-events.js';
import { getHistoryOptions, hasHistory } from './history-options.js';
import { getAwayOwner } from './history-owners.js';
import type { GridContext } from './features/grid.js';
import type { WarPropertyGrid } from './war-property-grid.js';

type Paths = readonly (readonly string[])[];

/** True when one path is the other, or inside it. */
const isRelated = (a: readonly string[], b: readonly string[]) =>
  a.every((key, i) => i >= b.length || b[i] === key);

const isTouched = (step: readonly Edit[], paths: Paths) =>
  step.some((edit) => paths.some((path) => isRelated(edit.path, path)));

/**
 * Makes the steps nearest to now expect what is there, so that they still
 * apply. A list operation is left as it was: it checks its own items.
 */
function updateExpected(
  host: WarPropertyGrid,
  paths: Paths,
  side: 'after' | 'before',
): void {
  const state = getState(host);
  const { targets } = state;
  const isWarned = getHistoryOptions(host).onExternalConflict === 'warn';
  const steps = side === 'after' ? state.past : state.future;
  const own = steps.filter((step) => !getAwayOwner(host, step));
  const done = new Set<string>();
  for (const step of own.reverse())
    for (let i = step.length - 1; i >= 0; i--) {
      const edit = step[i]!;
      const id = JSON.stringify(edit.path);
      if (done.has(id) || edit.list || !isTouched([edit], paths)) continue;
      done.add(id);
      const found = targets.map((target) => getPath(target, edit.path));
      const expected = edit.conflict?.expected ?? edit[side][0];
      step[i] = {
        ...edit,
        [side]: found,
        ...(isWarned && { conflict: { expected, found: found[0] } }),
      };
    }
}

/** What the outside change does to the steps of the objects shown. */
export function applyConflictPolicy(host: WarPropertyGrid, paths: Paths): void {
  if (!hasHistory(host)) return;
  const state = getState(host);
  if (getHistoryOptions(host).onExternalConflict !== 'invalidate') {
    updateExpected(host, paths, 'after');
    updateExpected(host, paths, 'before');
    return;
  }
  const isKept = (step: readonly Edit[]) =>
    Boolean(getAwayOwner(host, step)) || !isTouched(step, paths);
  const past = state.past.filter(isKept);
  const future = state.future.filter(isKept);
  if (past.length + future.length === state.past.length + state.future.length)
    return;
  state.past = past;
  state.future = future;
  emitHistory(host, 'clear');
}

/**
 * Asks, with a cancelable `war-history-conflict`, before steps overwrite what
 * was changed outside. False when the app says no.
 */
export function isAllowed(
  context: GridContext,
  steps: readonly Edit[][],
  direction: 'undo' | 'redo',
): boolean {
  const { host } = context;
  const [first] = getState(host).targets;
  const found = steps.flat().filter((edit) => edit.conflict);
  const accepted = found.every((edit) =>
    context.emit(
      'history-conflict',
      {
        path: createPublicPath(first!, edit.path),
        ...edit.conflict,
        direction,
      },
      { cancelable: true },
    ),
  );
  // Asked once: from now on the step is as any other.
  if (accepted)
    for (const step of steps)
      step.forEach((edit, i) => {
        if (edit.conflict) step[i] = { ...edit, conflict: undefined };
      });
  return accepted;
}
