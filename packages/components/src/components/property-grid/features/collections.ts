/** Adding, removing and moving the items of an array. */
import { html, type TemplateResult } from 'lit';
import { applyValue, resolveDescriptor } from '../property-commit.js';
import { getPath, createSnapshot, isEditableObject } from '../object-path.js';
import { getRowId, getState } from '../grid-state.js';
import type { PropertyRow } from '../property-rows.js';
import type { WarPropertyDescriptor } from '../property-grid-types.js';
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

/** Writes a new array and moves the focus to `focus` (an index, or the array). */
function applyList(
  context: GridContext,
  path: readonly string[],
  list: unknown[],
  focus: number,
): boolean {
  const state = getState(context.host);
  // Rows of items are known by position: their drafts and editors move.
  state.drafts.clear();
  state.nodes.clear();
  if (!applyValue(context, path, list, 'user')) return false;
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
  if (row.type !== 'array' || !row.expandable || row.readOnly) return false;
  const list = getList(context, row.path);
  const descriptor = resolveDescriptor(context.host.descriptors, row.path);
  list.push(createItem(descriptor, list));
  return applyList(context, row.path, list, list.length - 1);
}

/** Removes an item from its array. */
export function applyRemoval(context: GridContext, row: PropertyRow): boolean {
  if (!row.item || row.readOnly) return false;
  const path = row.path.slice(0, -1);
  const list = getList(context, path);
  list.splice(row.item.index, 1);
  return applyList(
    context,
    path,
    list,
    Math.min(row.item.index, list.length - 1),
  );
}

/** Moves an item one place up or down. */
export function applyMove(
  context: GridContext,
  row: PropertyRow,
  by: -1 | 1,
): boolean {
  if (!row.item || row.readOnly) return false;
  const to = row.item.index + by;
  if (to < 0 || to >= row.item.length) return false;
  const path = row.path.slice(0, -1);
  const list = getList(context, path);
  list.splice(to, 0, ...list.splice(row.item.index, 1));
  return applyList(context, path, list, to);
}

interface Action {
  readonly message: string;
  readonly icon: string;
  readonly off?: boolean;
  readonly run: () => void;
}

/** The add, move and remove buttons of a row. */
export function renderActions(
  context: GridContext,
  row: PropertyRow,
  tab: number,
): TemplateResult[] {
  const actions: Action[] = [];
  if (row.type === 'array' && row.expandable)
    actions.push({
      message: 'propertyGridAdd',
      icon: '+',
      run: () => createListItem(context, row),
    });
  if (row.item) {
    const { index, length } = row.item;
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
      {
        message: 'propertyGridRemove',
        icon: '×',
        run: () => applyRemoval(context, row),
      },
    );
  }
  return actions.map(({ message, icon, off, run }) => {
    const name = context.text(message, { name: row.label });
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
