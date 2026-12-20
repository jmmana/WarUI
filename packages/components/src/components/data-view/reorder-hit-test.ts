import type { TemplateResult } from 'lit';
import { dataViewFeatures } from './features.js';

export type Key = string | number;

export type Item = Record<string, unknown>;

type Position = 'before' | 'after' | 'inside';

export interface Target {
  key: Key;
  position: Position;
  allowed: boolean;
  reason?: string;
}


export interface WarDataViewDropContext {
  targetItem: Item;
  position: Position;
  allowed: boolean;
}


export interface WarDataViewReorderOptions {
  /** 'item' drags by the whole row; 'handle' (default) or a CSS selector. */
  dragHandle?: string;
  /** Pointer travel in px before a drag starts. Default 4. */
  dragStartThreshold?: number;
  /** Touch long-press delay in ms. Default 300. */
  touchLongPress?: number;
  /** Return false to cancel a drop. */
  beforeItemDrop?: (drop: WarDataViewDrop) => boolean | void;
  /** Visual feedback for the drop effect. Default move. */
  dropEffect?: 'move' | 'copy';
  /** Positions a target accepts. Default before and after. */
  dropPositions?: Position[] | ((item: Item) => Position[]);
  /** Edge band size in percent for before/after. Default 25. */
  dropZoneThreshold?: number;
  /** Indicator style. Default line. */
  dropIndicator?: 'line' | 'placeholder' | 'ghost-gap';
  /** Custom indicator content. */
  dropIndicatorTemplate?: (
    context: WarDataViewDropContext,
  ) => TemplateResult | string;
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


export interface Gesture {
  key: Key;
  pointerId: number;
  x: number;
  y: number;
  dragging: boolean;
  timer?: ReturnType<typeof setTimeout>;
  target?: Target;
  targetHost?: ReorderHost;
  copy?: boolean;
  lastX: number;
  lastY: number;
  keys: Key[];
}

export const gestures = new WeakMap<object, Gesture>();

export const installed = new WeakSet<object>();


export const fire = (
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


export const itemLabel = (item: Item | undefined, key: Key): string => {
  const v = item?.name ?? item?.title ?? item?.label;
  return typeof v === 'string' || typeof v === 'number'
    ? String(v)
    : String(key);
};


export const isSorted = (host: ReorderHost): boolean =>
  host.getSort().length > 0;


export const rowsOf = (host: ReorderHost): Item[] =>
  Array.isArray(host.data) ? (host.data as Item[]) : [];

export const indexOf = (host: ReorderHost, key: Key): number =>
  rowsOf(host).findIndex((row) => row[host.keyField] === key);


export const rowEl = (host: ReorderHost, key: Key): HTMLElement | null =>
  host.shadowRoot?.querySelector<HTMLElement>(
    `[data-war-row][data-key="${String(key)}"]`,
  ) ?? null;


export const keyOfRow = (host: ReorderHost, row: Element): Key | undefined => {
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


export function resolveDrop(
  host: ReorderHost,
  key: Key,
  targetKey: Key,
  position: Position,
): WarDataViewDrop | null {
  const from = indexOf(host, key);
  const at = indexOf(host, targetKey);
  if (from < 0 || at < 0 || key === targetKey) return null;
  let to = position === 'after' ? at + 1 : at;
  if (position === 'inside') to = from;
  else if (from < to) to -= 1;
  return {
    key,
    item: rowsOf(host)[from]!,
    targetKey,
    position,
    fromIndex: from,
    toIndex: to,
  };
}


export function hitTest(
  host: ReorderHost,
  x: number,
  y: number,
  source: ReorderHost = host,
): Target | undefined {
  const rows = host.shadowRoot?.elementsFromPoint?.(x, y) ?? [];
  const row = rows.find((el) => el.matches('[data-war-row][data-key]'));
  if (!row) return undefined;
  const key = keyOfRow(host, row);
  if (key === undefined) return undefined;
  const box = row.getBoundingClientRect();
  const grid = host.layout === 'grid';
  const start = grid ? box.left : box.top;
  const size = grid ? box.width : box.height;
  const raw = size > 0 ? ((grid ? x : y) - start) / size : 0;
  const t = grid && getComputedStyle(host).direction === 'rtl' ? 1 - raw : raw;
  const item = rowsOf(host)[indexOf(host, key)]!;
  const configured = host.reorderOptions?.dropPositions;
  const allowedList =
    typeof configured === 'function'
      ? configured(item)
      : (configured ?? ['before', 'after']);
  const band = (host.reorderOptions?.dropZoneThreshold ?? 25) / 100;
  const position: Position =
    allowedList.includes('inside') && t >= band && t <= 1 - band
      ? 'inside'
      : t < 0.5
        ? 'before'
        : 'after';
  const dragged = gestures.get(source)?.key;
  const carried = gestures.get(source)?.keys ?? [dragged];
  const foreign = source !== host;
  let allowed =
    (foreign || !carried.includes(key)) && allowedList.includes(position);
  let reason: string | undefined;
  if (allowed && !foreign) {
    const verdict = dataViewFeatures.evalDrop?.(
      host,
      carried as Key[],
      key,
      position,
    );
    if (verdict && !verdict.allowed) {
      allowed = false;
      reason = verdict.reason;
    }
  }
  return { key, position, allowed, reason };
}
