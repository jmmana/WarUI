import { html, nothing, type TemplateResult } from 'lit';
import { dataViewFeatures, registerDataViewFeatures } from './features.js';

type Key = string | number;
type Item = Record<string, unknown>;
type Position = 'before' | 'after';

export interface WarDataViewReorderOptions {
  /** 'item' drags by the whole row; 'handle' (default) or a CSS selector. */
  dragHandle?: 'item' | 'handle' | string;
  /** Pointer travel in px before a drag starts. Default 4. */
  dragStartThreshold?: number;
  /** Touch long-press delay in ms. Default 300. */
  touchLongPress?: number;
  /** Return false to cancel a drop. */
  beforeItemDrop?: (drop: WarDataViewDrop) => boolean | void;
}

export interface WarDataViewDrop {
  key: Key;
  item: Item;
  targetKey: Key;
  position: Position;
  fromIndex: number;
  toIndex: number;
}

export interface ReorderHost extends HTMLElement {
  reorderable?: boolean;
  reorderOptions?: WarDataViewReorderOptions;
  data: unknown;
  keyField: string;
  layout: string;
  announcement: string;
  getSort(): unknown[];
  getItemByKey?(key: Key): unknown;
  requestUpdate(): void;
  readonly shadowRoot: ShadowRoot | null;
}

interface Gesture {
  key: Key;
  pointerId: number;
  x: number;
  y: number;
  dragging: boolean;
  timer?: ReturnType<typeof setTimeout>;
  target?: { key: Key; position: Position };
}
const gestures = new WeakMap<object, Gesture>();
const installed = new WeakSet<object>();

const fire = (
  host: ReorderHost,
  name: string,
  detail: unknown,
  cancelable = false,
): boolean =>
  host.dispatchEvent(
    new CustomEvent(`war-${name}`, {
      detail,
      cancelable,
      bubbles: true,
      composed: true,
    }),
  );

export const isSorted = (host: ReorderHost): boolean =>
  host.getSort().length > 0;

const rowsOf = (host: ReorderHost): Item[] =>
  Array.isArray(host.data) ? (host.data as Item[]) : [];
const indexOf = (host: ReorderHost, key: Key): number =>
  rowsOf(host).findIndex((row) => row[host.keyField] === key);

const rowEl = (host: ReorderHost, key: Key): HTMLElement | null =>
  host.shadowRoot?.querySelector<HTMLElement>(
    `[role="row"][data-key="${String(key)}"]`,
  ) ?? null;

const keyOfRow = (host: ReorderHost, row: Element): Key | undefined => {
  const raw = row.getAttribute('data-key');
  if (raw === null) return undefined;
  const hit = rowsOf(host).find((item) => String(item[host.keyField]) === raw);
  return hit ? (hit[host.keyField] as Key) : undefined;
};

/** Moves an item to a source index; fires war-item-reorder. */
export function moveItem(
  host: ReorderHost,
  key: Key,
  toIndex: number,
  silent = false,
): boolean {
  const rows = [...rowsOf(host)];
  const from = indexOf(host, key);
  if (from < 0 || toIndex < 0 || toIndex >= rows.length || from === toIndex)
    return false;
  const [item] = rows.splice(from, 1);
  rows.splice(toIndex, 0, item!);
  host.data = rows;
  if (!silent) {
    fire(host, 'item-reorder', { item, key, fromIndex: from, toIndex });
    dataViewFeatures.recordHistory?.(host as never, {
      label: 'move item',
      undo: () => moveItem(host, key, from, true),
      redo: () => moveItem(host, key, toIndex, true),
    });
  }
  return true;
}

function resolveDrop(
  host: ReorderHost,
  key: Key,
  targetKey: Key,
  position: Position,
): WarDataViewDrop | null {
  const from = indexOf(host, key);
  const at = indexOf(host, targetKey);
  if (from < 0 || at < 0 || key === targetKey) return null;
  let to = position === 'before' ? at : at + 1;
  if (from < to) to -= 1;
  return {
    key,
    item: rowsOf(host)[from]!,
    targetKey,
    position,
    fromIndex: from,
    toIndex: to,
  };
}

function hitTest(
  host: ReorderHost,
  x: number,
  y: number,
): { key: Key; position: Position } | undefined {
  const rows = host.shadowRoot?.elementsFromPoint?.(x, y) ?? [];
  const row = rows.find((el) => el.matches('[role="row"][data-key]'));
  if (!row) return undefined;
  const key = keyOfRow(host, row);
  if (key === undefined) return undefined;
  const box = row.getBoundingClientRect();
  const grid = host.layout === 'grid';
  const before = grid
    ? x < box.left + box.width / 2
    : y < box.top + box.height / 2;
  return { key, position: before ? 'before' : 'after' };
}

function mark(host: ReorderHost, target?: { key: Key; position: Position }) {
  for (const el of host.shadowRoot?.querySelectorAll('[data-drop]') ?? [])
    el.removeAttribute('data-drop');
  if (target)
    rowEl(host, target.key)?.setAttribute('data-drop', target.position);
}

function finish(host: ReorderHost, drop: boolean): void {
  const gesture = gestures.get(host);
  if (!gesture) return;
  gestures.delete(host);
  clearTimeout(gesture.timer);
  host.style.removeProperty('user-select');
  rowEl(host, gesture.key)?.removeAttribute('data-dragging');
  mark(host);
  if (!gesture.dragging) return;
  let dropped = false;
  const target = gesture.target;
  if (drop && target) {
    const detail = resolveDrop(host, gesture.key, target.key, target.position);
    if (
      detail &&
      host.reorderOptions?.beforeItemDrop?.(detail) !== false &&
      fire(host, 'before-item-drop', detail, true)
    )
      dropped = moveItem(host, gesture.key, detail.toIndex);
  }
  const swallow = (event: Event): void => event.stopPropagation();
  host.addEventListener('click', swallow, { capture: true, once: true });
  setTimeout(() => host.removeEventListener('click', swallow, true), 0);
  fire(host, 'drag-end', { key: gesture.key, dropped });
  host.announcement = dropped ? 'Item moved' : 'Drag cancelled';
}

function beginDrag(host: ReorderHost, gesture: Gesture): void {
  const item = host.getItemByKey?.(gesture.key);
  if (!fire(host, 'drag-start', { key: gesture.key, item }, true)) {
    gestures.delete(host);
    return;
  }
  gesture.dragging = true;
  host.style.setProperty('user-select', 'none');
  rowEl(host, gesture.key)?.setAttribute('data-dragging', '');
}

function install(host: ReorderHost): void {
  if (installed.has(host)) return;
  installed.add(host);
  const move = (event: PointerEvent): void => {
    const gesture = gestures.get(host);
    if (!gesture || event.pointerId !== gesture.pointerId) return;
    const threshold = host.reorderOptions?.dragStartThreshold ?? 4;
    const far =
      Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) >
      threshold;
    if (!gesture.dragging) {
      if (!far) return;
      if (gesture.timer !== undefined) {
        // Touch moved before the long press: it is a scroll, not a drag.
        finish(host, false);
        return;
      }
      beginDrag(host, gesture);
      if (!gesture.dragging) return;
    }
    event.preventDefault();
    gesture.target = hitTest(host, event.clientX, event.clientY);
    mark(host, gesture.target);
  };
  const up = (event: PointerEvent): void => {
    if (gestures.get(host)?.pointerId === event.pointerId) finish(host, true);
  };
  const cancel = (event: PointerEvent): void => {
    if (gestures.get(host)?.pointerId === event.pointerId) finish(host, false);
  };
  host.addEventListener('pointerdown', (event) => {
    if (!host.reorderable || isSorted(host) || event.button > 0) return;
    const path = event.composedPath() as HTMLElement[];
    const row = path.find(
      (el) => el instanceof HTMLElement && el.matches('[role="row"][data-key]'),
    );
    if (!row) return;
    const mode = host.reorderOptions?.dragHandle ?? 'handle';
    const grip =
      mode === 'item'
        ? true
        : path.some(
            (el) =>
              el instanceof HTMLElement &&
              el.matches(mode === 'handle' ? '[part="drag-handle"]' : mode),
          );
    if (!grip) return;
    const key = keyOfRow(host, row);
    if (key === undefined) return;
    const gesture: Gesture = {
      key,
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      dragging: false,
    };
    gestures.set(host, gesture);
    if (event.pointerType === 'touch')
      gesture.timer = setTimeout(() => {
        gesture.timer = undefined;
        beginDrag(host, gesture);
      }, host.reorderOptions?.touchLongPress ?? 300);
  });
  host.addEventListener('pointermove', move);
  host.addEventListener('pointerup', up);
  host.addEventListener('pointercancel', cancel);
  host.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && gestures.get(host)?.dragging)
      finish(host, false);
  });
}

export function renderReorderHandle(
  host: ReorderHost,
  key: Key,
  item: Item,
): TemplateResult | typeof nothing {
  if (!host.reorderable) return nothing;
  install(host);
  if ((host.reorderOptions?.dragHandle ?? 'handle') !== 'handle')
    return nothing;
  const sorted = isSorted(host);
  const label = String(item.name ?? item.title ?? item.label ?? key);
  return html`<button
    type="button"
    part="drag-handle"
    aria-label=${`Reorder ${label}`}
    ?disabled=${sorted}
    title=${sorted ? 'Reordering is disabled while the view is sorted' : ''}
  >
    ⋮⋮
  </button>`;
}

registerDataViewFeatures({
  moveItem: moveItem,
  renderReorderHandle: renderReorderHandle,
});
