/** `war-change`: what is told before a write, and may stop it. */
import { getState, type Edit } from './grid-state.js';
import type { GridContext } from './features/grid.js';
import type { WarPropertyChangeSource } from './property-grid-types.js';
import {
  createNodeCopy,
  createSnapshot,
  isCopyable,
  isEqual,
} from './object-path.js';

/** An object or array as it was: a later write does not reach it. */
export const getCopy = (value: unknown): unknown =>
  createSnapshot(value, isCopyable, createNodeCopy);

const isMixed = (edit: Edit) =>
  edit.before.some((value) => !isEqual(value, edit.before[0]));

/** `war-change` for every edit; false when the host cancels one of them. */
export function isAccepted(
  context: GridContext,
  edits: readonly Edit[],
  source: WarPropertyChangeSource,
  targets: readonly object[] = getState(context.host).targets,
): boolean {
  return edits.every((edit) =>
    context.emit(
      'change',
      {
        path: edit.path,
        oldValue: isMixed(edit) ? undefined : getCopy(edit.before[0]),
        value: edit.after[0],
        source,
        targets: [...targets],
        oldValues: edit.before.map(getCopy),
      },
      { cancelable: true },
    ),
  );
}
