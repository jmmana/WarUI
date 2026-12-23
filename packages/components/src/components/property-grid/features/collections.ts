/** Adding, removing and moving the items of an array. */
import { html, type TemplateResult } from 'lit';
import { applyValue, resolveDescriptor } from '../property-commit.js';
import { getRegion } from '../binding.js';
import { createPublicPath } from '../object-path.js';
import { formatName } from '../property-infer.js';
import { getPath, createSnapshot, isEditableObject } from '../object-path.js';
import { getRowId, getState } from '../grid-state.js';
import type { PropertyRow } from '../property-rows.js';
import type {
  WarPropertyArrayChange,
  WarPropertyDescriptor,
} from '../property-grid-types.js';
import type { GridContext } from './grid.js';

export { collectionStyles as styles } from '../collection-styles.js';

/** An empty value shaped like another one. */
function createBlank(sample: unknown): unknown {
  if (typeof sample === 'number') return 0;
  if (typeof sample === 'boolean') return false;
  if (Array.isArray(sample)) return [];
  if (!isEditableObject(sample)) return '';
  return Object.fromEntries(
    Object.entries(sample).map(([key, value]) => [key, createBlank(value)]),
  );
}

function createItem(
  descriptor: WarPropertyDescriptor,
  list: readonly unknown[],
): unknown {
  if (descriptor.newItem) return descriptor.newItem();
  if (descriptor.items?.defaultValue !== undefined)
    return createSnapshot(descriptor.items.defaultValue);
  if (descriptor.items?.type === 'number') return 0;
  if (descriptor.items?.type === 'boolean') return false;
  return createBlank(list.at(-1));
}

type Operation = Pick<
  WarPropertyArrayChange,
  'type' | 'index' | 'to' | 'value'
>;

/**
 * Writes a new array, moves the focus to `focus` (an index, or the array) and
 * reports the operation.
 */
function applyList(
  context: GridContext,
  path: readonly string[],
  list: unknown[],
  focus: number,
  operation: Operation,
): boolean {
  const { host } = context;
  const state = getState(host);
  // Rows of items are known by position: their drafts and editors move.
  state.drafts.clear();
  state.nodes.clear();
  const report = () => {
    const [target] = getState(host).targets;
    host.onArrayChange?.({
      ...operation,
      path: createPublicPath(target, path),
    });
  };
  const done = applyValue(context, path, list, 'user');
  if (done === false) return false;
  if (done === true) report();
  else void done.then((written) => written && report());
  state.open.add(getRowId(path));
  state.active = state.pendingFocus = getRowId(
    focus < 0 ? path : [...path, String(focus)],
  );
  return true;
}

const getList = (context: GridContext, path: readonly string[]): unknown[] => {
  const value = getPath(getState(context.host).targets[0], path);
  return Array.isArray(value) ? (value.slice() as unknown[]) : [];
};

/** Appends a new item to an array. */
export function createListItem(
  context: GridContext,
  row: PropertyRow,
): boolean {
  const options = context.host.arrays;
  if (row.type !== 'array' || !row.expandable || row.readOnly) return false;
  if (options?.allowAdd === false) return false;
  const list = getList(context, row.path);
  const descriptor = resolveDescriptor(context.host.descriptors, row.path);
  const value = options?.itemFactory
    ? options.itemFactory(row.path, list)
    : createItem(descriptor, list);
  const index = list.push(value) - 1;
  return applyList(context, row.path, list, index, {
    type: 'insert',
    index,
    value,
  });
}

/** Removes an item from its array. */
export function applyRemoval(context: GridContext, row: PropertyRow): boolean {
  if (!row.item || row.readOnly) return false;
  if (context.host.arrays?.allowRemove === false) return false;
  const path = row.path.slice(0, -1);
  const list = getList(context, path);
  const { index } = row.item;
  const [value] = list.splice(index, 1);
  return applyList(context, path, list, Math.min(index, list.length - 1), {
    type: 'remove',
    index,
    value,
  });
}

/** Moves an item one place up or down. */
export function applyMove(
  context: GridContext,
  row: PropertyRow,
  by: -1 | 1,
): boolean {
  if (!row.item || row.readOnly) return false;
  if (context.host.arrays?.allowReorder === false) return false;
  const { index, length } = row.item;
  const to = index + by;
  if (to < 0 || to >= length) return false;
  const path = row.path.slice(0, -1);
  const list = getList(context, path);
  list.splice(to, 0, ...list.splice(index, 1));
  const operation = { type: 'move' as const, index, to, value: list[to] };
  if (!applyList(context, path, list, to, operation)) return false;
  getRegion(context.host).announce(
    context.text('propertyGridMoved', { position: to + 1, count: length }),
  );
  return true;
}

interface Action {
  readonly message: string;
  readonly icon: string;
  readonly off?: boolean;
  readonly run: () => void;
}

/** The buttons a row has: add to a list, or move and remove an item. */
function getActions(context: GridContext, row: PropertyRow): Action[] {
  const actions: Action[] = [];
  const allowed = context.host.arrays ?? {};
  if (row.type === 'array' && row.expandable && allowed.allowAdd !== false)
    actions.push({
      message: 'propertyGridAdd',
      icon: '+',
      run: () => createListItem(context, row),
    });
  if (row.item) {
    const { index, length } = row.item;
    if (allowed.allowReorder !== false)
      actions.push(
        {
          message: 'propertyGridMoveUp',
          icon: '↑',
          off: index === 0,
          run: () => applyMove(context, row, -1),
        },
        {
          message: 'propertyGridMoveDown',
          icon: '↓',
          off: index === length - 1,
          run: () => applyMove(context, row, 1),
        },
      );
    if (allowed.allowRemove !== false)
      actions.push({
        message: 'propertyGridRemove',
        icon: '×',
        run: () => applyRemoval(context, row),
      });
  }
  return actions;
}

/** The add, move and remove buttons of a row. */
export function renderActions(
  context: GridContext,
  row: PropertyRow,
  tab: number,
): TemplateResult[] {
  const actions = getActions(context, row);
  const label = row.item
    ? context.text('propertyGridItemName', {
        name: formatName(row.path.at(-2)!),
        position: row.item.index + 1,
      })
    : row.label;
  return actions.map(({ message, icon, off, run }) => {
    const name = context.text(message, { name: label });
    return html`<button
      class="action"
      type="button"
      tabindex=${tab}
      aria-label=${name}
      title=${name}
      ?disabled=${off}
      @click=${run}
    >
      ${icon}
    </button>`;
  });
}
