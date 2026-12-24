/** Adding, removing and moving the items of an array. */
import { html, nothing, type TemplateResult } from 'lit';
import { applyValue } from '../property-commit.js';
import { getPathDescriptor } from '../host-descriptors.js';
import { getRegion } from '../binding.js';
import { createPublicPath } from '../object-path.js';
import { formatName } from '../property-infer.js';
import { getPath, isEditableObject } from '../object-path.js';
import { createValue } from '../create-value.js';
import { getRowId, getState } from '../grid-state.js';
import { setListChange } from '../history-collections.js';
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

/** From `newItem`, the item descriptor, or the shape of the last item. */
function createItem(
  descriptor: WarPropertyDescriptor,
  list: readonly unknown[],
): unknown {
  if (descriptor.newItem) return descriptor.newItem();
  const item = descriptor.items;
  if (item && (item.type || item.properties || item.defaultValue !== undefined))
    return createValue(item);
  return createBlank(list.at(-1));
}

type Operation = Pick<
  WarPropertyArrayChange,
  'type' | 'index' | 'to' | 'value'
>;

/** `war-item-added`, `war-item-removed` or `war-item-moved`. */
function emitItem(
  context: GridContext,
  path: readonly string[],
  { type, index, to, value }: Operation,
): void {
  const key = path.join('.');
  if (type === 'move')
    context.emit('item-moved', { key, fromIndex: index, toIndex: to });
  else
    context.emit(`item-${type === 'insert' ? 'added' : 'removed'}`, {
      key,
      index,
      value,
    });
}

/** True when the array of a path may not get longer, or shorter. */
function isAtLimit(
  context: GridContext,
  path: readonly string[],
  limit: 'maxItems' | 'minItems',
  length: number,
): boolean {
  const bound = getPathDescriptor(context.host, path)[limit];
  if (bound === undefined) return false;
  return limit === 'maxItems' ? length >= bound : length <= bound;
}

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
    emitItem(context, path, operation);
    host.onArrayChange?.({
      ...operation,
      path: createPublicPath(target, path),
    });
  };
  const { type, index, to, value } = operation;
  setListChange(list, {
    kind: type === 'insert' ? 'add' : (type as 'remove' | 'move'),
    index: type === 'move' ? to! : index,
    ...(type === 'move' && { from: index }),
    item: value,
    length: list.length,
  });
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
  if (isAtLimit(context, row.path, 'maxItems', list.length)) return false;
  const descriptor = getPathDescriptor(context.host, row.path);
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
  if (isAtLimit(context, path, 'minItems', list.length)) return false;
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
  /** Why it is off, read with the button. */
  readonly reason?: string;
  readonly run: () => void;
}

/** Turns a button off at a limit of its array, with the reason. */
function getLimit(
  context: GridContext,
  path: readonly string[],
  limit: 'maxItems' | 'minItems',
  list: unknown,
): Pick<Action, 'off' | 'reason'> {
  const { length } = list as { readonly length: number };
  if (!isAtLimit(context, path, limit, length)) return {};
  const bound = getPathDescriptor(context.host, path)[limit]!;
  const message =
    limit === 'maxItems' ? 'propertyGridMaxItems' : 'propertyGridMinItems';
  return { off: true, reason: context.text(message, { count: bound }) };
}

/** The buttons a row has: add to a list, or move and remove an item. */
function getActions(context: GridContext, row: PropertyRow): Action[] {
  const actions: Action[] = [];
  const allowed = context.host.arrays ?? {};
  if (row.type === 'array' && row.expandable && allowed.allowAdd !== false)
    actions.push({
      message: 'propertyGridAdd',
      icon: '+',
      ...getLimit(context, row.path, 'maxItems', row.value),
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
        ...getLimit(context, row.path.slice(0, -1), 'minItems', { length }),
        run: () => applyRemoval(context, row),
      });
  }
  return actions;
}

/** `Series Revenue` with an `itemLabel`, else the array and the position. */
function getItemLabel(context: GridContext, row: PropertyRow): string {
  const name = formatName(row.path.at(-2)!);
  return row.label.startsWith('[')
    ? context.text('propertyGridItemName', {
        name,
        position: row.item!.index + 1,
      })
    : `${name} ${row.label}`;
}

/** The add, move and remove buttons of a row. */
export function renderActions(
  context: GridContext,
  row: PropertyRow,
  tab: number,
): TemplateResult[] {
  const actions = getActions(context, row);
  const label = row.item ? getItemLabel(context, row) : row.label;
  return actions.map(({ message, icon, off, reason, run }) => {
    const name = context.text(message, { name: label });
    return html`<button
      class="action"
      type="button"
      tabindex=${tab}
      aria-label=${name}
      title=${reason ?? name}
      aria-description=${reason ?? nothing}
      ?disabled=${off}
      @click=${run}
    >
      ${icon}
    </button>`;
  });
}
