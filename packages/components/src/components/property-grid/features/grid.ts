/**
 * The grid itself (loaded when there is something to edit): the rows, their
 * basic editors, the keyboard, the history and the public methods.
 */
import { featureModule, loadFeature } from '../../../base/features.js';
import type { MessageValues } from '@warlockcode/warui-core';
import { parsePath } from '../object-path.js';
import { getRowId, getState } from '../grid-state.js';
import { createRows, type PropertyRow } from '../property-rows.js';
import { applyValue, applyDefault, applyHistory } from '../property-commit.js';
import type {
  WarPropertyChangeDetail,
  WarPropertyError,
  WarPropertyPath,
} from '../property-grid-types.js';
import type { WarPropertyGrid } from '../war-property-grid.js';

export { gridStyles as styles } from '../grid-styles.js';
export { render } from '../grid-render.js';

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

const getAllRows = (context: GridContext): PropertyRow[] =>
  createRows({
    ...context,
    state: getState(context.host),
    all: true,
  }).filter((row): row is PropertyRow => row.kind === 'property');

/** Writes one value from code. */
export function setValue(
  context: GridContext,
  path: string | WarPropertyPath,
  value: unknown,
): boolean {
  const keys = parsePath(path);
  return keys ? applyValue(context, keys, value, 'api') : false;
}

/** Resets one property, or every changed one as a single history step. */
export function applyReset(
  context: GridContext,
  path?: string | WarPropertyPath,
): boolean {
  if (path !== undefined) {
    const keys = parsePath(path);
    return keys ? applyDefault(context, keys) : false;
  }
  const state = getState(context.host);
  state.drafts.clear();
  state.nodes.clear();
  const picked: string[] = [];
  const last = state.past.at(-1);
  let isDone = true;
  for (const row of getAllRows(context)) {
    const covered = picked.some((id) => row.id.startsWith(id));
    if (!row.changed || covered || row.type === 'object') continue;
    picked.push(`${row.id.slice(0, -1)},`);
    isDone = applyDefault(context, row.path) && isDone;
  }
  // Joins the writes into one history step.
  const joined: (typeof state.past)[number] = [];
  while (state.past.length && state.past.at(-1) !== last)
    joined.unshift(...state.past.pop()!);
  if (joined.length) state.past.push(joined);
  context.host.requestUpdate();
  return isDone;
}

/** Undoes or redoes one step. */
export function applyStep(
  context: GridContext,
  direction: 'undo' | 'redo',
): boolean {
  return applyHistory(context, direction);
}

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
  const rows = createRows({ ...context, state, all: true });
  for (const row of rows) {
    if (row.kind === 'category') {
      if (!open) state.closed.add(row.id);
    } else if (open && row.expandable) state.open.add(row.id);
  }
  context.host.requestUpdate();
}

/** Reveals a property and focuses its row. */
export async function focusProperty(
  context: GridContext,
  path: string | WarPropertyPath,
): Promise<boolean> {
  const keys = parsePath(path);
  const row = keys && getAllRows(context).find((r) => r.id === getRowId(keys));
  if (!row) return false;
  const state = getState(context.host);
  keys.slice(0, -1).forEach((_, i) => {
    state.open.add(getRowId(keys.slice(0, i + 1)));
  });
  state.closed.clear();
  state.active = state.pendingFocus = row.id;
  context.host.search = '';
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
