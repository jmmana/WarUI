/**
 * The grid itself (loaded when there is something to edit): the rows, their
 * basic editors, the keyboard, the history and the public methods.
 */
import { setGridMessages } from '../grid-messages.js';
import { featureModule, loadFeature } from '../../../base/features.js';
import type { MessageValues } from '@warlockcode/warui-core';
import {
  getPath,
  isObjectLike,
  parsePath,
  resolveKey,
} from '../object-path.js';
import { getRowId, getState } from '../grid-state.js';
import { createRows, type PropertyRow } from '../property-rows.js';
import { getSchemaDescriptors } from '../schema-descriptors.js';
import { getObjectReport } from '../multi-validation.js';
import { applyValue, type Outcome } from '../property-commit.js';
import { canStep } from '../history.js';
import { applyHistory } from '../history-step.js';
import { isReadOnlyPath } from '../read-only.js';
export { applyReset } from '../reset.js';
export { applyPropertyRemoval, createProperty } from '../dynamic-properties.js';
export { applySortMode, getSortModeName } from '../sort-mode.js';
export { applySortRefresh } from '../sort-hold.js';
export { applySortState, getSortState } from '../sort-state.js';
export { getViewState } from '../view-state.js';
export { getResolvedDescriptors } from '../resolved.js';
export * from '../descriptor-updates.js';
import type {
  WarPropertyChangeDetail,
  WarPropertyError,
  WarPropertyPath,
} from '../property-grid-types.js';
import type { WarPropertyGrid } from '../war-property-grid.js';

export { gridStyles as styles } from '../grid-styles.js';
export { createController } from '../grid-controller.js';
export { render } from '../grid-render.js';
export { createContext } from '../grid-context.js';
export { applyDiscard, applyPending, applyTransaction } from '../batch.js';
export * from '../grid-reports.js';
export { updateFromSource, resolveConflict } from '../refresh.js';
export { loadAgain } from '../lazy-values.js';
export * as api from '../forwarded-methods.js';

/** Sets a schema that can be read; else says why and keeps the old one. */
export function applySchema(host: WarPropertyGrid, schema: unknown): boolean {
  const read = getSchemaDescriptors(schema, { locale: host.locale });
  if (read.valid) host.schema = schema;
  else
    host.dispatchEvent(
      new CustomEvent('war-descriptor-diagnostics', {
        detail: { diagnostics: read.diagnostics },
        bubbles: true,
        composed: true,
      }),
    );
  return read.valid;
}

/** The failing properties of each selected object. */
export const getObjectErrorList = (context: GridContext) =>
  getObjectReport(
    context,
    getAllRows(context)
      .filter((row) => row.kind === 'property')
      .map((row) => row.path),
  );
export { loadFailedProviders } from '../async-sources.js';

/** What the lazy code needs from the element. */
export interface GridContext {
  readonly host: WarPropertyGrid;
  readonly locale: string;
  readonly text: (key: string, values?: MessageValues) => string;
  readonly isRtl: () => boolean;
  /** Disabled by itself or by a disabled fieldset. */
  readonly isDisabled: boolean;
  readonly emit: (
    name: string,
    detail: unknown,
    options?: { cancelable?: boolean },
  ) => boolean;
  /** Sets or clears the form validity message. */
  readonly setInvalid: (message: string) => void;
}

export type { WarPropertyChangeDetail };

setGridMessages();

/** Every property row, also the closed ones. */
export const getAllRows = (context: GridContext): PropertyRow[] =>
  createRows({
    ...context,
    state: getState(context.host),
    all: true,
  }).filter((row): row is PropertyRow => row.kind === 'property');

/** The keys of a path, or nothing when it is not a safe one. */
export const resolvePath = (
  { host }: GridContext,
  path: string | WarPropertyPath,
): string[] | undefined => parsePath(path, host.pathSyntax);

/** Writes one value from code; a step only when asked or in a transaction. */
export function setValue(
  context: GridContext,
  path: string | WarPropertyPath,
  value: unknown,
  record?: boolean,
): Outcome {
  const keys = resolvePath(context, path);
  if (!keys || isReadOnlyPath(context, keys)) return false;
  const isKept = record ?? isInTransaction(context.host);
  return applyValue(context, keys, value, 'api', undefined, !isKept);
}

/** Throws when an object on the way to the last key is not there. */
function resolveParents(context: GridContext, keys: readonly string[]): void {
  const [target] = getState(context.host).targets;
  for (let end = 1; end < keys.length; end++) {
    if (isObjectLike(getPath(target, keys.slice(0, end)))) continue;
    const missing = keys.slice(0, end).map((key) => String(resolveKey(key)));
    throw new Error(
      `war-property-grid: "${missing.join('.')}" does not exist; pass { createMissing: true } to create it.`,
    );
  }
}

/** `setValue` that refuses a missing or unsafe path by throwing. */
export function setProperty(
  context: GridContext,
  path: string | WarPropertyPath,
  value: unknown,
  createMissing = false,
  record = true,
): Outcome {
  const keys = resolvePath(context, path);
  if (!keys)
    throw new Error(
      `war-property-grid: "${String(path)}" is not a valid path.`,
    );
  if (!createMissing) resolveParents(context, keys);
  if (isReadOnlyPath(context, keys)) return false;
  return applyValue(context, keys, value, 'api', undefined, !record);
}

/** The value at a path of the (first) edited object. */
export function getProperty(
  host: WarPropertyGrid,
  path: string | WarPropertyPath,
): unknown {
  const keys = parsePath(path, host.pathSyntax);
  return keys ? getPath(getState(host).targets[0], keys) : undefined;
}

export { getHistoryLength } from '../history-limit.js';
export { getHistory } from '../history-entries.js';
export { getHistoryExport, handleImport } from '../history-export.js';
export { applyJump } from '../history-jump.js';

/** Undoes or redoes one step. */
export function applyStep(
  context: GridContext,
  direction: 'undo' | 'redo',
): boolean | Promise<boolean> {
  return applyHistory(context, direction);
}

export { canStep as hasStep };
export { applyClear } from '../history.js';
import { isInTransaction } from '../history-transaction.js';
export {
  applyRollback,
  closeTransaction,
  isInTransaction,
  openTransaction,
} from '../history-transaction.js';

/** True when a frozen or sealed object was bound. */
export const isFrozenBound = (host: WarPropertyGrid): boolean =>
  getState(host).frozen;

/** Every invalid property. */
export function getErrors(context: GridContext): WarPropertyError[] {
  return getAllRows(context)
    .filter((row) => row.message)
    .map(({ path, message }) => ({ path, message }));
}

/** Opens or closes everything. */
export function setAllExpanded(context: GridContext, open: boolean): void {
  const state = getState(context.host);
  state.open.clear();
  state.closed.clear();
  const cycleDepth = Math.min(context.host.maxDepth, 10);
  const rows = createRows({ ...context, state, all: true, cycleDepth });
  for (const row of rows) {
    if (row.kind === 'category') {
      if (!open) state.closed.add(row.id);
    } else if (open && row.expandable) state.open.add(row.id);
  }
  context.host.requestUpdate();
}

/** Opens or closes one category and says so. */
export function setCategory(
  context: GridContext,
  category: string,
  open: boolean,
): void {
  const { closed } = getState(context.host);
  const id = `category:${category}`;
  if (open === !closed.has(id)) return;
  if (open) closed.delete(id);
  else closed.add(id);
  context.emit(`category-${open ? 'expanded' : 'collapsed'}`, { category });
  context.host.requestUpdate();
}

/** Opens every object and category on the way to a property. */
export async function openToPath(
  context: GridContext,
  path: string | WarPropertyPath,
): Promise<string | undefined> {
  const keys = resolvePath(context, path);
  const row = keys && getAllRows(context).find((r) => r.id === getRowId(keys));
  if (!row) return undefined;
  const state = getState(context.host);
  keys.slice(0, -1).forEach((_, i) => {
    state.open.add(getRowId(keys.slice(0, i + 1)));
  });
  state.closed.clear();
  context.host.search = '';
  context.host.requestUpdate();
  await context.host.updateComplete;
  return row.id;
}

/** Reveals a property and focuses its row. */
export async function focusProperty(
  context: GridContext,
  path: string | WarPropertyPath,
): Promise<boolean> {
  const root = Array.isArray(path) && !path.length;
  const id = root
    ? createRows({ ...context, state: getState(context.host) })[0]?.id
    : await openToPath(context, path);
  if (!id) return false;
  const state = getState(context.host);
  state.active = state.pendingFocus = id;
  context.host.requestUpdate();
  await context.host.updateComplete;
  return true;
}

/** Focuses the row asked for during the last change, once it is rendered. */
export function focusPendingRow(host: WarPropertyGrid): void {
  const state = getState(host);
  if (!state.pendingFocus) return;
  const rows = host.renderRoot.querySelectorAll<HTMLElement>('[data-row]');
  const row = [...rows].find((r) => r.dataset.row === state.pendingFocus);
  state.pendingFocus = '';
  row?.focus();
}

/** The lazy module of a feature; asks for it when it is not here yet. */
export function loadOptional<T>(
  host: WarPropertyGrid,
  name: string,
): T | undefined {
  const module = featureModule<T>(host, name);
  if (!module) void loadFeature(host, name);
  return module;
}
