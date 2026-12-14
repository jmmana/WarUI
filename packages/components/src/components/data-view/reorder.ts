import { html, nothing, render, type TemplateResult } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { dataViewFeatures, registerDataViewFeatures } from './features.js';

type Key = string | number;
type Item = Record<string, unknown>;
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

interface Gesture {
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

export const itemLabel = (item: Item | undefined, key: Key): string => {
  const v = item?.name ?? item?.title ?? item?.label;
  return typeof v === 'string' || typeof v === 'number'
    ? String(v)
    : String(key);
};

export const isSorted = (host: ReorderHost): boolean =>
  host.getSort().length > 0;

const rowsOf = (host: ReorderHost): Item[] =>
  Array.isArray(host.data) ? (host.data as Item[]) : [];
const indexOf = (host: ReorderHost, key: Key): number =>
  rowsOf(host).findIndex((row) => row[host.keyField] === key);

const rowEl = (host: ReorderHost, key: Key): HTMLElement | null =>
  host.shadowRoot?.querySelector<HTMLElement>(
    `[data-war-row][data-key="${String(key)}"]`,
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

function indicatorOf(host: ReorderHost): HTMLElement | null {
  const root = host.shadowRoot;
  if (!root) return null;
  let el = root.querySelector<HTMLElement>('[part="drop-indicator"]');
  if (!el) {
    el = document.createElement('div');
    el.setAttribute('part', 'drop-indicator');
    el.setAttribute('aria-hidden', 'true');
    el.style.setProperty('position', 'fixed');
    el.style.setProperty('pointer-events', 'none');
    root.append(el);
  }
  return el;
}

export function mark(
  host: ReorderHost,
  target?: Target,
  previous?: Target,
): void {
  host.removeAttribute('data-drop');
  for (const el of host.shadowRoot?.querySelectorAll('[data-drop]') ?? [])
    el.removeAttribute('data-drop');
  const el = host.shadowRoot?.querySelector<HTMLElement>(
    '[part="drop-indicator"]',
  );
  if (!target) {
    el?.remove();
    return;
  }
  const row = rowEl(host, target.key);
  if (!row && target.allowed) host.setAttribute('data-drop', 'end');
  row?.setAttribute('data-drop', target.allowed ? target.position : 'invalid');
  const indicator = indicatorOf(host);
  if (indicator && row) {
    const box = row.getBoundingClientRect();
    const grid = host.layout === 'grid';
    const style = host.reorderOptions?.dropIndicator ?? 'line';
    indicator.setAttribute('data-style', style);
    if (target.reason) indicator.setAttribute('title', target.reason);
    else indicator.removeAttribute('title');
    indicator.setAttribute(
      'data-state',
      target.allowed ? 'allowed' : 'not-allowed',
    );
    indicator.setAttribute(
      'data-orientation',
      grid ? 'vertical' : 'horizontal',
    );
    const set = (name: string, value: string): void =>
      indicator.style.setProperty(name, value);
    for (const name of ['border', 'width', 'height']) set(name, '');
    const px = (n: number): string => `${n}px`;
    if (target.position === 'inside') {
      set('left', px(box.left));
      set('top', px(box.top));
      set('width', px(box.width));
      set('height', px(box.height));
      set('border', '2px solid');
    } else if (style === 'line' || style === 'ghost-gap') {
      const after = target.position === 'after';
      if (grid) {
        set('left', px(after ? box.left + box.width : box.left));
        set('top', px(box.top));
        set('height', px(box.height));
        set('border-inline-start', '2px solid');
      } else {
        set('left', px(box.left));
        set('top', px(after ? box.top + box.height : box.top));
        set('width', px(box.width));
        set('border-block-start', '2px solid');
      }
    } else {
      set('left', px(box.left));
      set('top', px(box.top));
      set('width', px(box.width));
      set('height', px(box.height));
      set('border', '2px dashed');
    }
    const item = rowsOf(host)[indexOf(host, target.key)]!;
    const custom = host.reorderOptions?.dropIndicatorTemplate;
    render(
      custom
        ? custom({
            targetItem: item,
            position: target.position,
            allowed: target.allowed,
          })
        : nothing,
      indicator,
    );
  }
  if (
    !previous ||
    previous.key !== target.key ||
    previous.position !== target.position
  ) {
    const item = rowsOf(host)[indexOf(host, target.key)];
    fire(host, 'drag-over', {
      targetItem: item,
      position: target.position,
      allowed: target.allowed,
      reason: target.reason,
      dropEffect: host.reorderOptions?.dropEffect ?? 'move',
    });
    host.announcement = target.allowed
      ? `drop ${target.position} ${itemLabel(item, target.key)}`
      : `drop not allowed here${target.reason ? `: ${target.reason}` : ''}`;
  }
}

function freshVerdict(
  host: ReorderHost,
  gesture: Gesture,
  target: Target,
): boolean {
  const verdict = dataViewFeatures.evalDrop?.(
    host,
    gesture.keys,
    target.key,
    target.position,
    true,
  );
  return !verdict || verdict.allowed;
}

function finish(host: ReorderHost, drop: boolean): void {
  const gesture = gestures.get(host);
  if (!gesture) return;
  gestures.delete(host);
  clearTimeout(gesture.timer);
  host.style.removeProperty('user-select');
  dataViewFeatures.autoScrollStop?.(host);
  dataViewFeatures.hideDragPreview?.(host);
  rowEl(host, gesture.key)?.removeAttribute('data-dragging');
  mark(host);
  const over = gesture.targetHost;
  if (over && over !== host) {
    mark(over);
    over.removeAttribute('data-drop-effect');
  }
  if (!gesture.dragging) {
    dataViewFeatures.zonesClear?.(host);
    return;
  }
  const zoneId = drop
    ? dataViewFeatures.zoneDrop?.(host, gesture.keys)
    : undefined;
  dataViewFeatures.zonesClear?.(host);
  if (!drop) fire(host, 'drag-cancel', { key: gesture.key });
  let dropped = false;
  const target = gesture.target;
  if (zoneId !== undefined) dropped = true;
  else if (drop && over && over !== host && target?.allowed) {
    dropped =
      dataViewFeatures.transferDrop?.(
        host,
        over,
        gesture.keys,
        target,
        !!gesture.copy,
      ) ?? false;
  } else if (drop && target?.allowed && freshVerdict(host, gesture, target)) {
    const detail = resolveDrop(host, gesture.key, target.key, target.position);
    if (
      detail &&
      host.reorderOptions?.beforeItemDrop?.(detail) !== false &&
      fire(host, 'before-item-drop', detail, true)
    ) {
      if (target.position === 'inside') {
        fire(host, 'item-drop-inside', detail);
        dropped = true;
      } else if (gesture.keys.length > 1)
        dropped =
          dataViewFeatures.moveItems?.(
            host as never,
            gesture.keys,
            target.key,
            target.position,
          ) ?? false;
      else dropped = moveItem(host, gesture.key, detail.toIndex);
    }
  }
  const swallow = (event: Event): void => event.stopPropagation();
  host.addEventListener('click', swallow, { capture: true, once: true });
  setTimeout(() => host.removeEventListener('click', swallow, true), 0);
  fire(host, 'drag-end', {
    key: gesture.key,
    dropped,
    dropEffect: dropped ? (gesture.copy ? 'copy' : 'move') : 'none',
    target: zoneId ?? (over && over !== host ? over : undefined),
  });
  host.announcement = dropped ? 'Item moved' : 'Drag cancelled';
}

function beginDrag(host: ReorderHost, gesture: Gesture): void {
  const item = host.getItemByKey?.(gesture.key);
  if (!fire(host, 'drag-start', { key: gesture.key, item }, true)) {
    gestures.delete(host);
    return;
  }
  gesture.keys = dataViewFeatures.dragKeys?.(host as never, gesture.key) ?? [
    gesture.key,
  ];
  gesture.dragging = true;
  dataViewFeatures.zonesActivate?.(host);
  dataViewFeatures.showDragPreview?.(
    host as never,
    gesture.keys,
    gesture.lastX,
    gesture.lastY,
  );
  host.style.setProperty('user-select', 'none');
  rowEl(host, gesture.key)?.setAttribute('data-dragging', '');
}

/** Re-runs hit-testing at the last pointer position (after a scroll). */
export function retarget(host: ReorderHost): void {
  const gesture = gestures.get(host);
  if (!gesture?.dragging) return;
  const previous = gesture.target;
  gesture.target = hitTest(host, gesture.lastX, gesture.lastY);
  mark(host, gesture.target, previous);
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
    gesture.lastX = event.clientX;
    gesture.lastY = event.clientY;
    dataViewFeatures.moveDragPreview?.(host, event.clientX, event.clientY);
    dataViewFeatures.autoScroll?.(host, event.clientX, event.clientY);
    const previous = gesture.target;
    const over =
      dataViewFeatures.hostAt?.(host, event.clientX, event.clientY) ?? host;
    if (gesture.targetHost && gesture.targetHost !== over) {
      mark(gesture.targetHost);
      gesture.targetHost.removeAttribute('data-drop-effect');
    }
    gesture.targetHost = over;
    dataViewFeatures.zoneOver?.(host, event.clientX, event.clientY);
    gesture.copy = event.ctrlKey || event.altKey;
    gesture.target =
      hitTest(over, event.clientX, event.clientY, host) ??
      (over === host ? undefined : dataViewFeatures.emptyTarget?.(host, over));
    if (over !== host) {
      const effect = dataViewFeatures.effectFor?.(host, gesture.copy) ?? 'move';
      over.setAttribute('data-drop-effect', effect);
    }
    mark(over, gesture.target, previous);
  };
  const up = (event: PointerEvent): void => {
    const g = gestures.get(host);
    if (g) g.copy = event.ctrlKey || event.altKey;
    if (gestures.get(host)?.pointerId === event.pointerId) finish(host, true);
  };
  const cancel = (event: PointerEvent): void => {
    if (gestures.get(host)?.pointerId === event.pointerId) finish(host, false);
  };
  host.addEventListener('pointerdown', (event) => {
    if (!host.reorderable || isSorted(host) || event.button > 0) return;
    const path = event.composedPath() as HTMLElement[];
    const row = path.find(
      (el) =>
        el instanceof HTMLElement && el.matches('[data-war-row][data-key]'),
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
    if (dataViewFeatures.isLocked?.(host, key)) return;
    const gesture: Gesture = {
      key,
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      dragging: false,
      lastX: event.clientX,
      lastY: event.clientY,
      keys: [key],
    };
    gestures.set(host, gesture);
    if (event.pointerType === 'touch')
      gesture.timer = setTimeout(() => {
        gesture.timer = undefined;
        beginDrag(host, gesture);
      }, host.reorderOptions?.touchLongPress ?? 300);
  });
  const live =
    <T extends Event>(fn: (event: T) => void) =>
    (event: T): void => {
      if (host.isConnected) fn(event);
      else {
        window.removeEventListener('pointermove', moveW);
        window.removeEventListener('pointerup', upW);
        window.removeEventListener('pointercancel', cancelW);
      }
    };
  const moveW = live(move) as EventListener;
  const upW = live(up) as EventListener;
  const cancelW = live(cancel) as EventListener;
  window.addEventListener('pointermove', moveW);
  window.addEventListener('pointerup', upW);
  window.addEventListener('pointercancel', cancelW);
  host.addEventListener(
    'keydown',
    (event) => {
      if (dataViewFeatures.transferKeydown?.(host, event)) return;
      dataViewFeatures.reorderKeydown?.(host, event);
    },
    { capture: true },
  );
  host.addEventListener('focusout', (event) =>
    dataViewFeatures.reorderFocusOut?.(host, event),
  );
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
  dataViewFeatures.registerGroup?.(host);
  dataViewFeatures.renderZoneMenu?.(host);
  if ((host.reorderOptions?.dragHandle ?? 'handle') !== 'handle')
    return nothing;
  const sorted = isSorted(host);
  const label = itemLabel(item, key);
  return html`<button
    type="button"
    part="drag-handle"
    aria-label=${`Reorder ${label}`}
    ?disabled=${sorted}
    aria-disabled=${ifDefined(dataViewFeatures.isLocked?.(host as never, key) ? 'true' : undefined)}
    title=${sorted ? 'Reordering is disabled while the view is sorted' : ''}
  >
    ⋮⋮
  </button>`;
}

registerDataViewFeatures({
  moveItem: moveItem,
  retarget: retarget,
  renderReorderHandle: renderReorderHandle,
});
