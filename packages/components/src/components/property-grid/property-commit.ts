/** Committing edits: validation, the change hook, waiting modes and reset. */
import { isNewKey } from './key-removal.js';
import {
  formatFailures,
  getObjectErrors,
  type WarPropertyObjectError,
} from './multi-validation.js';
import {
  getPath,
  createNodeCopy,
  createSnapshot,
  isCopyable,
  isEqual,
} from './object-path.js';
import { formatName, formatScalar } from './property-infer.js';
import { getDefault } from './constraints.js';
import { hasDeclaredDefault } from './defaults.js';
import { applyValidity } from './validity.js';
import { getRegion } from './binding.js';
import type { WarPropertyChangeSource } from './property-grid-types.js';
import { getRowId, getState, type Edit } from './grid-state.js';
import { getValueMessage } from './property-validation.js';
import { applyChanges, createWritten } from './property-write.js';
import { updateHistory } from './history.js';
import { createTurn, hasQueuedStep } from './async-queue.js';
import { applySaved, hasSetter } from './async-write.js';
import { devWarn } from '../../base/dev-warn.js';
import { handleListChange } from './history-collections.js';
import { applyHook } from './change-hook.js';
import { applyLoaded } from './lazy-values.js';
import { getPathDescriptor } from './host-descriptors.js';
import type { GridContext } from './features/grid.js';

export { applyHistory } from './history-step.js';

/** True when written, false when refused, a promise while the hook decides. */
export type Outcome = boolean | Promise<boolean>;

const isSame = (a: readonly unknown[], b: readonly unknown[]) =>
  a.every((value, i) => Object.is(value, b[i]));

/** Writes into the copy a transaction works on; nobody is told yet. */
function applyStaged(context: GridContext, edit: Edit): boolean {
  const state = getState(context.host);
  if (hasSetter(context.host, [edit])) {
    devWarn(context.host.localName, 'setValueAsync cannot be in a batch.');
    return false;
  }
  try {
    state.targets = state.targets.map((target, i) =>
      createWritten(target, [edit], i, false, false),
    );
  } catch {
    return false;
  }
  state.batch!.edits.push(edit);
  return true;
}

/** Writes the edit now, or keeps it for `apply()` or the open transaction. */
export function applyEdit(
  context: GridContext,
  edit: Edit,
  source: WarPropertyChangeSource,
): Outcome {
  const { host } = context;
  const state = getState(host);
  const id = getRowId(edit.path);
  state.drafts.delete(id);
  const manual = host.commitMode === 'manual' && source === 'user';
  if (!edit.removed && isSame(edit.before, edit.after)) {
    if (manual) state.pending.delete(id);
    host.requestUpdate();
    return true;
  }
  if (state.batch) return applyStaged(context, edit);
  if (manual) {
    state.pending.set(id, { path: edit.path, value: edit.after[0] });
    host.requestUpdate();
    return true;
  }
  if (hasSetter(host, [edit]))
    return applySaved(context, edit, (current) =>
      applyNow(context, current, source),
    );
  // Behind a queued undo, or that undo would take this back.
  if (!hasQueuedStep(host)) return applyNow(context, edit, source);
  return createTurn(host, () => applyNow(context, edit, source));
}

function applyNow(
  context: GridContext,
  edit: Edit,
  source: WarPropertyChangeSource,
): boolean {
  if (!applyChanges(context, [edit], source)) return false;
  updateHistory(context.host, [edit]);
  emitPartial(context, edit);
  return true;
}

/** The message of the first object the value does not suit. */
export function getMessage(
  context: GridContext,
  path: readonly string[],
  value: unknown,
): string {
  const descriptor = getPathDescriptor(context.host, path);
  const { targets } = getState(context.host);
  const [first] = targets;
  const parent = getPath(first, path.slice(0, -1));
  if (parent instanceof Set && parent.has(value))
    return context.text('propertyGridDuplicate');
  if (targets.length > 1) {
    const errors = getObjectErrors(
      context,
      path,
      targets.map(() => value),
    );
    const partial =
      context.host.multiObjectCommitPolicy === 'valid-only' &&
      errors.length < targets.length;
    if (partial) return '';
    return formatFailures(context, path, errors, true);
  }
  for (const target of targets) {
    const message = getValueMessage(
      value,
      descriptor,
      target,
      context.text,
      descriptor.label ?? formatName(path.at(-1)!),
    );
    if (message) return message;
  }
  return '';
}

/** Leaves out the objects whose rules refuse the value, and returns them. */
function applySkips(
  context: GridContext,
  path: readonly string[],
  values: readonly unknown[],
  skip: boolean[],
): readonly WarPropertyObjectError[] {
  const skipped = getObjectErrors(context, path, values);
  if (skipped.length === values.length) return [];
  for (const { index } of skipped) skip[index] = true;
  return skipped;
}

/** Says which objects a written edit left out. Call it only after the write. */
export function emitPartial(context: GridContext, edit: Edit): void {
  const { path, after, skip, skipped } = edit;
  if (!skip || !skipped?.length) return;
  const applied = [...skip.keys()].filter((index) => !skip[index]);
  context.host.dispatchEvent(
    new CustomEvent('war-partial-apply', {
      detail: { path, value: after[0], applied, skipped },
      bubbles: true,
      composed: true,
    }),
  );
  getRegion(context.host).announce(
    context.text('propertyGridPartial', {
      count: applied.length,
      total: after.length,
    }),
  );
}

/** The edit that puts `value` in every object that may take it. */
export function createEdit(
  context: GridContext,
  path: readonly string[],
  value: unknown,
): Edit {
  const { host } = context;
  const { targets } = getState(host);
  const before = targets.map((target) => getPath(target, path));
  const after = targets.map(() => value);
  // With `union`, a missing property is only created when allowed.
  const skip =
    targets.length > 1 && !host.createMissing
      ? targets.map((target) => !hasPath(target, path))
      : targets.map(() => false);
  const skipped =
    targets.length > 1 && host.multiObjectCommitPolicy === 'valid-only'
      ? applySkips(context, path, after, skip)
      : [];
  const list = handleListChange(value);
  const added = targets.map((target, i) => !skip[i] && isNewKey(target, path));
  return {
    path,
    before,
    after,
    ...(added.includes(true) && { added }),
    ...(list && { list }),
    ...(skip.some(Boolean) && { skip }),
    ...(skipped.length && { skipped }),
  };
}

const hasPath = (root: object, path: readonly string[]): boolean => {
  const parent = getPath(root, path.slice(0, -1));
  return (
    typeof parent === 'object' && parent !== null && path.at(-1)! in parent
  );
};

/**
 * Writes the same value into every object. An invalid value is not written:
 * the typed text stays in the editor with its message.
 */
export function applyValue(
  context: GridContext,
  path: readonly string[],
  value: unknown,
  source: WarPropertyChangeSource,
  typed?: string,
  unrecorded = false,
): Outcome {
  const state = getState(context.host);
  if (!applyLoaded(context.host, path)) return false;
  const made = createEdit(context, path, value);
  const edit = unrecorded ? { ...made, unrecorded } : made;
  // The same value (also NaN again) is no change, so nothing to check.
  if (isSame(edit.before, edit.after)) return applyEdit(context, edit, source);
  const message = getMessage(context, path, value);
  applyValidity(context, path, message);
  // Said also when the value is written and only flagged.
  if (message) getRegion(context.host).announce(message);
  if (!message || context.host.invalidCommitPolicy === 'allowAndFlag')
    return applyHook(context, edit, source);
  const { targets } = state;
  state.drafts.set(getRowId(path), {
    text: typed ?? formatScalar(value),
    message,
    ...(targets.length > 1 && {
      failures: getObjectErrors(
        context,
        path,
        targets.map(() => value),
      ),
    }),
  });
  if (state.batch) state.batch.failed = true;
  // In an async run only a refused write of the app fails it.
  if (state.transaction && source === 'api') state.transaction.isFailed = true;
  context.host.requestUpdate();
  return false;
}

/** The default of a property, or the value each object was given. */
function getOriginals(
  context: GridContext,
  path: readonly string[],
): readonly unknown[] {
  const state = getState(context.host);
  const descriptor = getPathDescriptor(context.host, path);
  return state.baselines.map((baseline) =>
    createSnapshot(
      hasDeclaredDefault(descriptor)
        ? getDefault(descriptor)
        : getPath(baseline, path),
      isCopyable,
      createNodeCopy,
    ),
  );
}

/** Restores one property (and what is below it) in every object. */
export function applyDefault(
  context: GridContext,
  path: readonly string[],
): Outcome {
  const state = getState(context.host);
  const id = getRowId(path);
  // A refused reset keeps the mark and the edit waiting for `apply()`.
  const report = (isWritten: boolean) => {
    if (isWritten) {
      state.pending.delete(id);
      state.marked.delete(id);
      context.host.requestUpdate();
    }
    return isWritten;
  };
  const before = state.targets.map((target) => getPath(target, path));
  const after = getOriginals(context, path);
  if (before.every((value, i) => isEqual(value, after[i]))) {
    state.drafts.delete(id);
    return report(true);
  }
  const done = applyHook(context, { path, before, after }, 'reset');
  return typeof done === 'boolean' ? report(done) : done.then(report);
}
