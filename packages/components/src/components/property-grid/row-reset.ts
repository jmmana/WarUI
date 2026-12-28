/** `resetToDefault`, `revertToOriginal`, and the buttons, menu and key for them. */
import { html, type TemplateResult } from 'lit';
import { getRegion } from './binding.js';
import { getDefault } from './constraints.js';
import { hasDeclaredDefault } from './defaults.js';
import { getRowId, getState } from './grid-state.js';
import { formatName } from './property-infer.js';
import { isShortcut } from './history-keys.js';
import { getPathDescriptor } from './host-descriptors.js';
import { formatPath, getPath, isEqual } from './object-path.js';
import { isUnset } from './unset.js';
import { isNewKey } from './key-removal.js';
import { isPathDirty } from './baseline.js';
import { applyHook } from './change-hook.js';
import { isReadOnlyPath } from './read-only.js';
import { applyAllowedRows, applyPathReset, applyWritten } from './reset.js';
import { applyGuardedReset } from './reset-guard.js';
import { getResetValues, isKept } from './kept.js';
import { applyDefault, createRemoval } from './apply-default.js';
import { type Outcome } from './property-commit.js';
import type { PropertyRow } from './property-rows.js';
import type {
  WarPropertyResetOne,
  WarPropertyResetScope,
} from './reset-types.js';
import type { WarPropertyPath } from './property-grid-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';
import { getAllRows, resolvePath, type GridContext } from './features/grid.js';

/**
 * `reset` is to the declared default, `revert` to the original, and `changed`
 * the button a changed row has without `showResetButton`.
 */
export type RestoreAction = 'changed' | 'reset' | 'revert';

/** The rows below a path that a deep reset writes, the outermost ones. */
function getDeepRows(context: GridContext, id: string): PropertyRow[] {
  const below = `${id.slice(0, -1)},`;
  const picked: string[] = [];
  return getAllRows(context).filter((row): row is PropertyRow => {
    if (row.kind !== 'property' || !row.id.startsWith(below)) return false;
    if (row.readOnly || picked.some((one) => row.id.startsWith(one)))
      return false;
    // An object without a default goes back through its properties.
    const isWhole = hasDeclaredDefault(row.descriptor);
    if (row.type === 'object' && !isWhole) return false;
    if (!row.nonDefault && (isWhole || !row.dirty)) return false;
    picked.push(`${row.id.slice(0, -1)},`);
    return true;
  });
}

/**
 * Puts the value back to the declared default; false without one. `deep`
 * then resets what is below, as one history step.
 */
export function applyDefaultReset(
  context: GridContext,
  path: string | WarPropertyPath,
  { deep, undoable }: WarPropertyResetOne = {},
): Outcome {
  const keys = resolvePath(context, path);
  if (!keys) return false;
  const descriptor = getPathDescriptor(context.host, keys);
  if (hasDeclaredDefault(descriptor))
    return applyPathReset(context, keys, undoable);
  const id = getRowId(keys);
  const isKnown = getAllRows(context).some((row) => row.id === id);
  if (!deep || !isKnown || isReadOnlyPath(context, keys)) return false;
  const rows = getDeepRows(context, id);
  const below = `${id.slice(0, -1)},`;
  const scope = getAllRows(context).filter((row) => row.id.startsWith(below));
  const asked = rows.map((row) => row.path);
  const write = (allowed: string[][]) => {
    const written = applyAllowedRows(context, rows, allowed, applyDefault, {
      scope,
    });
    return applyWritten(written, ({ paths }) => {
      if (paths.length) context.emit('property-reset', { keys: paths });
    });
  };
  return applyGuardedReset(context, 'property', asked, write, { undoable });
}

/** Says what went back, to the page and to a screen reader. */
function emitRevert(
  context: GridContext,
  keys: readonly string[],
  [previousValue, value]: readonly unknown[],
): void {
  const path = formatPath(keys, 'dot');
  context.emit('property-revert', { path, previousValue, value });
  const { label } = getPathDescriptor(context.host, keys);
  const name = label ?? formatName(keys.at(-1)!);
  getRegion(context.host).announce(
    context.text('propertyGridRestored', { name }),
  );
}

/** Drops the marks and the waiting edit of a property and what is below. */
function updateReverted(host: WarPropertyGrid, id: string): void {
  const state = getState(host);
  const below = `${id.slice(0, -1)},`;
  state.pending.delete(id);
  state.marked.setHeld(id, false);
  for (const mark of state.marked)
    if (mark === id || mark.startsWith(below)) state.marked.delete(mark);
}

/** Puts back what the property held when the data was bound. */
export function applyRevert(
  context: GridContext,
  path: string | WarPropertyPath,
  scope: WarPropertyResetScope = 'property',
): Outcome {
  const keys = resolvePath(context, path);
  const { host } = context;
  if (!keys || isReadOnlyPath(context, keys) || !isPathDirty(host, keys))
    return false;
  const state = getState(host);
  const id = getRowId(keys);
  const before = state.targets.map((target) => getPath(target, keys));
  const { values: after } = getResetValues(context, keys, scope, true);
  // A key the original did not have goes away again.
  const isNew =
    !!host.resetMode && state.baselines.every((copy) => isUnset(copy, keys));
  const removal = isNew ? createRemoval(context, keys) : undefined;
  const report = (isWritten: boolean) => {
    // A refused revert keeps the mark and the edit waiting for `apply()`.
    if (isWritten) {
      updateReverted(host, id);
      host.requestUpdate();
      emitRevert(context, keys, [before[0], after[0]]);
    }
    return isWritten;
  };
  if (!removal && before.every((value, i) => isEqual(value, after[i]))) {
    state.drafts.delete(id);
    host.requestUpdate();
    return report(true);
  }
  // A key taken away is added again, so that undo takes it away.
  const added = state.targets.map((target) => isNewKey(target, keys));
  const edit = removal ?? {
    path: keys,
    before,
    after,
    ...(added.includes(true) && { added }),
  };
  const done = applyHook(context, edit, 'reset');
  return typeof done === 'boolean' ? report(done) : done.then(report);
}

/** `applyRevert` for one property a page or a control asks for. */
export function applyRevertRequest(
  context: GridContext,
  path: string | WarPropertyPath,
): Outcome {
  const keys = resolvePath(context, path);
  if (!keys) return false;
  const write = ([allowed]: string[][]) => {
    const name = keys.join('.');
    const report = (isDone: boolean) => ({
      paths: isDone ? [name] : [],
      isDone,
    });
    if (!allowed) return report(false);
    const done = applyRevert(context, keys);
    return typeof done === 'boolean' ? report(done) : done.then(report);
  };
  const guard = { isToOriginal: true };
  return applyGuardedReset(context, 'property', [keys], write, guard);
}

/** True when the declared default is what every object was given. */
function isDefaultOriginal(context: GridContext, row: PropertyRow): boolean {
  const given = getDefault(row.descriptor);
  return getState(context.host).baselines.every((copy) =>
    isEqual(getPath(copy, row.path), given),
  );
}

/** What puts this row back; one action when two would do the same. */
export function getRestoreActions(
  context: GridContext,
  row: PropertyRow,
): RestoreAction[] {
  const { showResetButton: mode, showRevertButton } = context.host;
  if (row.readOnly || context.isDisabled || row.item) return [];
  if (row.descriptor.resettable === false) return [];
  if (row.type === 'object' && isKept(context, row.path, 'property')) return [];
  let reset: RestoreAction | undefined;
  const canGoBack = row.removable === true;
  if (mode === undefined && (row.changed || canGoBack)) reset = 'changed';
  else if (mode !== undefined && (row.nonDefault || canGoBack)) reset = 'reset';
  if (showRevertButton !== true || !row.dirty) return reset ? [reset] : [];
  if (!reset) return ['revert'];
  // Without a default, the changed-row button goes to the original too.
  if (!hasDeclaredDefault(row.descriptor))
    return reset === 'changed' ? ['revert'] : [reset, 'revert'];
  return isDefaultOriginal(context, row) ? [reset] : [reset, 'revert'];
}

/** Runs one action; the focus stays on the row, whose button may go. */
function handleRestore(
  context: GridContext,
  row: PropertyRow,
  action: RestoreAction,
): void {
  const state = getState(context.host);
  state.pendingFocus = state.active = row.id;
  context.host.requestUpdate();
  if (action === 'revert') void applyRevertRequest(context, row.path);
  else void applyPathReset(context, row.path);
}

/** The accessible name of each action. */
const MESSAGES = {
  changed: 'propertyGridReset',
  reset: 'propertyGridReset',
  revert: 'propertyGridRevert',
} as const;

/** The buttons of a row that can be put back. */
export function renderRestoreButtons(
  context: GridContext,
  row: PropertyRow,
  tab: number,
): TemplateResult[] {
  const mode = context.host.showResetButton;
  const shown = getRestoreActions(context, row).filter(
    (action) => action !== 'reset' || mode !== 'never',
  );
  return shown.map((action) => {
    const name = context.text(MESSAGES[action], { name: row.label });
    const isQuiet = action === 'reset' && mode === 'hover';
    return html`<button
      part=${action === 'revert' ? 'revert' : 'reset'}
      class=${isQuiet ? 'on-hover' : ''}
      type="button"
      tabindex=${tab}
      aria-label=${name}
      title=${name}
      @click=${() => handleRestore(context, row, action)}
    >
      ${action === 'revert' ? '⤺' : '↺'}
    </button>`;
  });
}

/** The menu items of a row; none unless one of the two options is set. */
export function getMenuActions(
  context: GridContext,
  row: PropertyRow,
): RestoreAction[] {
  const { showResetButton, showRevertButton } = context.host;
  if (showResetButton === undefined && !showRevertButton) return [];
  return getRestoreActions(context, row);
}

/** One menu item per action. */
export const renderRestoreItems = (
  context: GridContext,
  row: PropertyRow,
  close: () => void,
): TemplateResult[] =>
  getMenuActions(context, row).map(
    (action) =>
      html`<button
        type="button"
        role="menuitem"
        part=${action === 'revert' ? 'revert-item' : 'reset-item'}
        @click=${() => {
          close();
          handleRestore(context, row, action);
        }}
      >
        ${context.text(MESSAGES[action], { name: row.label })}
      </button>`,
  );

/** `resetShortcut` on a row with a default; false leaves the key alone. */
export function handleResetKey(
  context: GridContext,
  row: PropertyRow,
  event: KeyboardEvent,
): boolean {
  const keys = context.host.resetShortcut ?? 'Control+Shift+Backspace';
  if (!keys || !isShortcut(event, keys) || context.isDisabled) return false;
  const { resettable } = row.descriptor;
  if (resettable === false || !hasDeclaredDefault(row.descriptor)) return false;
  handleRestore(context, row, 'reset');
  return true;
}
