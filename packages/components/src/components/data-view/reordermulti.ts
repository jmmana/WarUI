import { html, render, type TemplateResult } from 'lit';
import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import { itemLabel, type ReorderHost } from './reorder.js';

type Key = string | number;
type Item = Record<string, unknown>;
type Position = 'before' | 'after';

export interface WarDataViewDragPreviewContext {
  items: Item[];
  keys: Key[];
  count: number;
}

declare module './reorder.js' {
  interface WarDataViewReorderOptions {
    /** Dragging a selected item carries the whole selection. Default true. */
    dragSelection?: boolean;
    /** 'stack' (default), 'count-only' or a custom template. */
    dragPreview?: 'stack' | 'count-only';
    dragPreviewTemplate?: (
      context: WarDataViewDragPreviewContext,
    ) => TemplateResult | string;
    /** Show the count badge. Default true. */
    dragCountBadge?: boolean;
    /** Keep the items' original relative order. Default true. */
    preserveOrder?: boolean;
    /** Items that cannot be dragged along with a selection. */
    canDrag?: (item: Item) => boolean;
  }
}

interface MultiHost extends ReorderHost {
  selectedKeys: Key[];
}

const rowsOf = (host: ReorderHost): Item[] =>
  Array.isArray(host.data) ? (host.data as Item[]) : [];

/** Keys a drag of `key` carries: the selection when it contains the key. */
export function dragKeys(host: MultiHost, key: Key): Key[] {
  const options = host.reorderOptions;
  if (
    options?.dragSelection === false ||
    host.selectedKeys.length < 2 ||
    !host.selectedKeys.includes(key)
  )
    return [key];
  const rows = rowsOf(host);
  const wanted = new Set(host.selectedKeys);
  const ordered =
    options?.preserveOrder === false
      ? host.selectedKeys
      : rows
          .map((row) => row[host.keyField] as Key)
          .filter((k) => wanted.has(k));
  return ordered.filter((k) => {
    const item = rows.find((row) => row[host.keyField] === k);
    return !!item && options?.canDrag?.(item) !== false;
  });
}

/** Moves several items next to a target, contiguously. */
export function moveItems(
  host: MultiHost,
  keys: Key[],
  targetKey: Key,
  position: Position,
  silent = false,
): boolean {
  const rows = rowsOf(host);
  if (keys.includes(targetKey)) return false;
  const moving = keys
    .map((k) => rows.find((row) => row[host.keyField] === k))
    .filter((item): item is Item => !!item);
  if (!moving.length) return false;
  const rest = rows.filter((row) => !keys.includes(row[host.keyField] as Key));
  const at = rest.findIndex((row) => row[host.keyField] === targetKey);
  if (at < 0) return false;
  const index = position === 'before' ? at : at + 1;
  const next = [...rest.slice(0, index), ...moving, ...rest.slice(index)];
  if (next.every((row, i) => row === rows[i])) return false;
  const before = [...rows];
  const fromIndex = rows.indexOf(moving[0]!);
  host.data = next;
  if (!silent) {
    host.dispatchEvent(
      new CustomEvent('war-item-reorder', {
        detail: {
          item: moving[0],
          key: keys[0],
          items: moving,
          keys,
          fromIndex,
          toIndex: index,
        },
        bubbles: true,
        composed: true,
      }),
    );
    dataViewFeatures.recordHistory?.(host as never, {
      label: `move ${moving.length} items`,
      undo: () => {
        host.data = before;
      },
      redo: () => {
        host.data = next;
      },
    });
  }
  return true;
}

/** Shifts a block of items by `delta` steps (keyboard reorder). */
export function moveBlock(
  host: MultiHost,
  keys: Key[],
  delta: number,
): boolean {
  let moved = false;
  for (let step = 0; step < Math.abs(delta); step++) {
    const rows = rowsOf(host);
    const indexes = keys
      .map((k) => rows.findIndex((row) => row[host.keyField] === k))
      .filter((i) => i >= 0);
    const neighbour =
      delta > 0
        ? rows[Math.max(...indexes) + 1]
        : rows[Math.min(...indexes) - 1];
    if (!neighbour) break;
    moved =
      moveItems(
        host,
        keys,
        neighbour[host.keyField] as Key,
        delta > 0 ? 'after' : 'before',
        true,
      ) || moved;
  }
  return moved;
}

function previewEl(host: ReorderHost): HTMLElement | null {
  const root = host.shadowRoot;
  if (!root) return null;
  let el = root.querySelector<HTMLElement>('[part="drag-preview"]');
  if (!el) {
    el = document.createElement('div');
    el.setAttribute('part', 'drag-preview');
    el.setAttribute('aria-hidden', 'true');
    el.style.setProperty('position', 'fixed');
    el.style.setProperty('pointer-events', 'none');
    root.append(el);
  }
  return el;
}

export function showDragPreview(
  host: MultiHost,
  keys: Key[],
  x: number,
  y: number,
): void {
  const el = previewEl(host);
  if (!el) return;
  const rows = rowsOf(host);
  const items = keys
    .map((k) => rows.find((row) => row[host.keyField] === k))
    .filter((item): item is Item => !!item);
  const options = host.reorderOptions;
  const context: WarDataViewDragPreviewContext = {
    items,
    keys,
    count: keys.length,
  };
  const badge =
    options?.dragCountBadge !== false && keys.length > 1
      ? html`<span part="drag-badge">${keys.length}</span>`
      : html``;
  render(
    options?.dragPreviewTemplate
      ? options.dragPreviewTemplate(context)
      : options?.dragPreview === 'count-only'
        ? html`${keys.length} ${keys.length === 1 ? 'item' : 'items'}`
        : html`${itemLabel(items[0], keys[0]!)}${badge}`,
    el,
  );
  el.setAttribute('data-count', String(keys.length));
  moveDragPreview(host, x, y);
}

export function moveDragPreview(host: ReorderHost, x: number, y: number): void {
  const el = host.shadowRoot?.querySelector<HTMLElement>(
    '[part="drag-preview"]',
  );
  if (!el) return;
  el.style.setProperty('left', `${x + 12}px`);
  el.style.setProperty('top', `${y + 12}px`);
}

export function hideDragPreview(host: ReorderHost): void {
  host.shadowRoot?.querySelector('[part="drag-preview"]')?.remove();
}

registerDataViewFeatures({
  dragKeys: dragKeys,
  moveItems: moveItems,
  moveBlock: moveBlock,
  showDragPreview: showDragPreview,
  moveDragPreview: moveDragPreview,
  hideDragPreview: hideDragPreview,
});
