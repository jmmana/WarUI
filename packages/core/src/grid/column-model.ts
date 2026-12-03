import { GridConfigError, GridDisposedError } from './create-grid.js';

/** Where a column change originated. */
export type ColumnChangeSource = 'pointer' | 'api';

/** Which edge a column is pinned to. `null` keeps it in the scrolling centre. */
export type ColumnPinSide = 'left' | 'right' | null;

export interface ColumnPinnedEvent {
  readonly columnId: string;
  readonly side: ColumnPinSide;
  readonly previousSide: ColumnPinSide;
  readonly source: ColumnChangeSource;
}

export interface ColumnVisibilityChangedEvent {
  /** Ids whose visibility actually changed, in column order. */
  readonly columnIds: readonly string[];
  readonly visible: boolean;
  readonly source: ColumnChangeSource;
}

export interface ColumnRegions {
  readonly left: readonly string[];
  readonly center: readonly string[];
  readonly right: readonly string[];
}

export interface ColumnModelColumn {
  readonly id: string;
  /** Initial width in CSS pixels. Defaults to `defaultColumnDef.width` or 120. */
  readonly width?: number;
  /** Allow resizing by drag. Defaults to `defaultColumnDef.resizable`, then false. */
  readonly resizable?: boolean;
  /** Allow moving by drag or API. Defaults to `defaultColumnDef.movable`, then true. */
  readonly movable?: boolean;
  /** Pin to the left or right edge. Defaults to not pinned. */
  readonly pinned?: ColumnPinSide;
  /** Start hidden. Hidden columns keep width, index and pin side. */
  readonly hidden?: boolean;
}

export interface ColumnModelDefaults {
  readonly width?: number;
  readonly resizable?: boolean;
  readonly movable?: boolean;
}

export interface ColumnMovedEvent {
  readonly columnId: string;
  readonly fromIndex: number;
  readonly toIndex: number;
  readonly source: ColumnChangeSource;
}

/** One pointer drag of a header cell. */
export interface ColumnMoveSession {
  readonly columnId: string;
  readonly fromIndex: number;
  /**
   * Sets the drop slot: 0 is before the first column and `n` after the last.
   * Out of range slots are clamped. Returns the slot in effect.
   */
  setDropSlot(slot: number): number;
  /** Moves the column to the current slot. Fires `columnMoved` if the order changed. */
  end(): void;
  /** Leaves the order untouched and fires no event. */
  cancel(): void;
}

export interface ColumnResizeStartEvent {
  readonly columnId: string;
  readonly width: number;
  readonly source: ColumnChangeSource;
}

export interface ColumnResizeEvent {
  readonly columnId: string;
  readonly oldWidth: number;
  readonly newWidth: number;
  readonly source: ColumnChangeSource;
  /** False while the drag is in progress, true for the final event. */
  readonly finished: boolean;
}

export interface ColumnModelOptions {
  readonly columns: readonly ColumnModelColumn[];
  readonly defaultColumnDef?: ColumnModelDefaults;
  /** Smallest width a drag can produce. Defaults to 20. */
  readonly minWidth?: number;
  readonly onColumnResizeStart?: (event: ColumnResizeStartEvent) => void;
  readonly onColumnResizing?: (event: ColumnResizeEvent) => void;
  readonly onColumnResized?: (event: ColumnResizeEvent) => void;
  /** Disable all column moves (drag and API). Defaults to false. */
  readonly suppressColumnMove?: boolean;
  /** Hint for renderers: animate cells into place after a move. Defaults to true. */
  readonly animateColumnMove?: boolean;
  readonly onColumnMoved?: (event: ColumnMovedEvent) => void;
  readonly onColumnPinned?: (event: ColumnPinnedEvent) => void;
  readonly onColumnVisibilityChanged?: (
    event: ColumnVisibilityChangedEvent,
  ) => void;
}

/** One pointer drag on a resize handle. */
export interface ColumnResizeSession {
  readonly columnId: string;
  /** Applies a pointer movement (positive widens) measured from the drag start. */
  update(deltaX: number): number;
  /** Commits the drag and fires `columnResized` with `finished: true`. */
  end(): void;
  /** Restores the width from before the drag and fires no `columnResized`. */
  cancel(): void;
}

export interface ColumnModel {
  getColumnIds(): readonly string[];
  getColumnWidth(columnId: string): number;
  isColumnResizable(columnId: string): boolean;
  setColumnResizable(columnId: string, resizable: boolean): void;
  /**
   * Starts a drag resize. Returns null when the column is not resizable, so
   * a pointer drag on its edge has no effect.
   */
  startResize(columnId: string): ColumnResizeSession | null;
  /** Column ids in display order. */
  getColumnOrder(): readonly string[];
  isColumnMovable(columnId: string): boolean;
  setColumnMovable(columnId: string, movable: boolean): void;
  isColumnMoveSuppressed(): boolean;
  setSuppressColumnMove(suppressed: boolean): void;
  isColumnMoveAnimated(): boolean;
  setAnimateColumnMove(animate: boolean): void;
  /**
   * Moves a column to `toIndex` (its final index). Fires `columnMoved` with
   * source 'api' unless the index is unchanged. Throws when the column is not
   * movable or moves are suppressed.
   */
  moveColumn(columnId: string, toIndex: number): void;
  /** Starts a drag move, or returns null when the column cannot move. */
  startMove(columnId: string): ColumnMoveSession | null;
  getColumnPinned(columnId: string): ColumnPinSide;
  /**
   * Pins a column to 'left' or 'right', or unpins it with null. Fires
   * `columnPinned` with source 'api' unless the side is unchanged.
   */
  setColumnPinned(columnId: string, side: ColumnPinSide): void;
  isColumnVisible(columnId: string): boolean;
  /**
   * Shows or hides several columns at once. Fires one `columnVisibilityChanged`
   * event per call, listing only the ids that changed, and none when nothing
   * changed. Hiding every column is allowed.
   */
  setColumnsVisible(columnIds: readonly string[], visible: boolean): void;
  /** Number of visible columns, for aria-colcount and the empty state. */
  getVisibleColumnCount(): number;
  /**
   * Where focus should go when `columnId` is hidden: the nearest visible
   * column in display order (the next one first), or null when none remain.
   */
  getFocusFallback(columnId: string): string | null;
  onColumnVisibilityChanged(
    listener: (event: ColumnVisibilityChangedEvent) => void,
  ): () => void;
  /** Visible column ids per region, each in display order. */
  getColumnRegions(): ColumnRegions;
  /** Visible columns in visual order: left region, centre, then right. */
  getDisplayOrder(): readonly string[];
  /** 1-based aria-colindex among visible columns, or 0 when hidden. */
  getAriaColIndex(columnId: string): number;
  onColumnPinned(listener: (event: ColumnPinnedEvent) => void): () => void;
  onColumnMoved(listener: (event: ColumnMovedEvent) => void): () => void;
  onColumnResizeStart(
    listener: (event: ColumnResizeStartEvent) => void,
  ): () => void;
  onColumnResizing(listener: (event: ColumnResizeEvent) => void): () => void;
  onColumnResized(listener: (event: ColumnResizeEvent) => void): () => void;
  dispose(): void;
}

const isArray: (value: unknown) => boolean = Array.isArray;
const defaultWidth = 120;
const autoScrollEdge = 40;
const autoScrollMaxSpeed = 20;

/**
 * Horizontal scroll step for a drag near the viewport edges: negative near
 * the left edge, positive near the right edge, 0 elsewhere. The zone is 40px
 * wide and the speed grows towards the edge, up to 20px per tick.
 */
export function columnAutoScrollDelta(
  pointerX: number,
  viewportLeft: number,
  viewportRight: number,
  edge = autoScrollEdge,
): number {
  const speed = (depth: number) =>
    Math.max(
      1,
      Math.round((Math.min(depth, edge) / edge) * autoScrollMaxSpeed),
    );
  if (pointerX < viewportLeft + edge)
    return -speed(viewportLeft + edge - pointerX);
  if (pointerX > viewportRight - edge)
    return speed(pointerX - (viewportRight - edge));
  return 0;
}

const defaultMinWidth = 20;

const positive = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value > 0;

/** Headless column model: widths and drag-resize lifecycle. */
export function createColumnModel(options: ColumnModelOptions): ColumnModel {
  if (!isArray(options.columns))
    throw new GridConfigError('columns', 'expected an array');
  const defaults = options.defaultColumnDef ?? {};
  const minWidth = options.minWidth ?? defaultMinWidth;
  if (!positive(minWidth))
    throw new GridConfigError('minWidth', 'expected a positive number');
  const widths = new Map<string, number>();
  const resizable = new Map<string, boolean>();
  const movable = new Map<string, boolean>();
  const pinned = new Map<string, ColumnPinSide>();
  const hidden = new Set<string>();
  let order: string[] = [];
  let suppressMove = options.suppressColumnMove ?? false;
  let animateMove = options.animateColumnMove ?? true;
  options.columns.forEach((column, index) => {
    const path = `columns[${index}]`;
    if (typeof column?.id !== 'string' || !column.id.trim())
      throw new GridConfigError(`${path}.id`, 'expected a non-empty string');
    if (widths.has(column.id))
      throw new GridConfigError(
        `${path}.id`,
        `duplicate column id "${column.id}"`,
      );
    const width = column.width ?? defaults.width ?? defaultWidth;
    if (!positive(width))
      throw new GridConfigError(`${path}.width`, 'expected a positive number');
    widths.set(column.id, width);
    resizable.set(column.id, column.resizable ?? defaults.resizable ?? false);
    movable.set(column.id, column.movable ?? defaults.movable ?? true);
    const pin = column.pinned ?? null;
    if (pin !== null && pin !== 'left' && pin !== 'right')
      throw new GridConfigError(
        `${path}.pinned`,
        "expected 'left', 'right' or null",
      );
    pinned.set(column.id, pin);
    if (column.hidden ?? false) hidden.add(column.id);
    order.push(column.id);
  });

  const startListeners = new Set<(e: ColumnResizeStartEvent) => void>();
  const resizingListeners = new Set<(e: ColumnResizeEvent) => void>();
  const resizedListeners = new Set<(e: ColumnResizeEvent) => void>();
  if (options.onColumnResizeStart)
    startListeners.add(options.onColumnResizeStart);
  if (options.onColumnResizing) resizingListeners.add(options.onColumnResizing);
  if (options.onColumnResized) resizedListeners.add(options.onColumnResized);
  const pinnedListeners = new Set<(e: ColumnPinnedEvent) => void>();
  if (options.onColumnPinned) pinnedListeners.add(options.onColumnPinned);
  const visibilityListeners = new Set<
    (e: ColumnVisibilityChangedEvent) => void
  >();
  if (options.onColumnVisibilityChanged)
    visibilityListeners.add(options.onColumnVisibilityChanged);
  const movedListeners = new Set<(e: ColumnMovedEvent) => void>();
  if (options.onColumnMoved) movedListeners.add(options.onColumnMoved);
  let disposed = false;

  const live = () => {
    if (disposed) throw new GridDisposedError();
  };
  const known = (id: string) => {
    if (!widths.has(id))
      throw new GridConfigError('columnId', `unknown column "${id}"`);
  };
  const emit = <T>(listeners: Set<(e: T) => void>, event: T) => {
    for (const listener of [...listeners]) {
      try {
        listener(event);
      } catch (error) {
        console.error(error);
      }
    }
  };
  const subscribe = <T>(set: Set<(e: T) => void>, listener: (e: T) => void) => {
    live();
    set.add(listener);
    return () => {
      set.delete(listener);
    };
  };

  const regions = (): ColumnRegions => ({
    left: order.filter((id) => !hidden.has(id) && pinned.get(id) === 'left'),
    center: order.filter((id) => !hidden.has(id) && pinned.get(id) === null),
    right: order.filter((id) => !hidden.has(id) && pinned.get(id) === 'right'),
  });
  const displayOrder = () => {
    const r = regions();
    return [...r.left, ...r.center, ...r.right];
  };
  const canMove = (id: string) => !suppressMove && movable.get(id) === true;
  const relocate = (
    id: string,
    toIndex: number,
    source: ColumnChangeSource,
  ) => {
    const fromIndex = order.indexOf(id);
    const target = Math.min(Math.max(toIndex, 0), order.length - 1);
    if (target === fromIndex) return;
    const next = order.filter((existing) => existing !== id);
    next.splice(target, 0, id);
    order = next;
    emit(movedListeners, { columnId: id, fromIndex, toIndex: target, source });
  };

  return {
    getColumnIds() {
      live();
      return [...widths.keys()];
    },
    getColumnOrder() {
      live();
      return [...order];
    },
    isColumnMovable(id) {
      live();
      known(id);
      return movable.get(id)!;
    },
    setColumnMovable(id, value) {
      live();
      known(id);
      movable.set(id, value);
    },
    isColumnMoveSuppressed() {
      live();
      return suppressMove;
    },
    setSuppressColumnMove(value) {
      live();
      suppressMove = value;
    },
    isColumnMoveAnimated() {
      live();
      return animateMove;
    },
    setAnimateColumnMove(value) {
      live();
      animateMove = value;
    },
    moveColumn(id, toIndex) {
      live();
      known(id);
      if (!Number.isInteger(toIndex))
        throw new GridConfigError('toIndex', 'expected an integer');
      if (!canMove(id))
        throw new GridConfigError('columnId', `column "${id}" cannot be moved`);
      relocate(id, toIndex, 'api');
    },
    startMove(id) {
      live();
      known(id);
      if (!canMove(id)) return null;
      const fromIndex = order.indexOf(id);
      let slot = fromIndex;
      let open = true;
      return {
        columnId: id,
        fromIndex,
        setDropSlot(value) {
          live();
          if (open && Number.isFinite(value))
            slot = Math.min(Math.max(Math.round(value), 0), order.length);
          return slot;
        },
        end() {
          if (!open || disposed) return;
          open = false;
          relocate(id, slot > fromIndex ? slot - 1 : slot, 'pointer');
        },
        cancel() {
          open = false;
        },
      };
    },
    getColumnPinned(id) {
      live();
      known(id);
      return pinned.get(id)!;
    },
    setColumnPinned(id, side) {
      live();
      known(id);
      if (side !== null && side !== 'left' && side !== 'right')
        throw new GridConfigError('side', "expected 'left', 'right' or null");
      const previousSide = pinned.get(id)!;
      if (previousSide === side) return;
      pinned.set(id, side);
      emit(pinnedListeners, {
        columnId: id,
        side,
        previousSide,
        source: 'api',
      });
    },
    getColumnRegions() {
      live();
      return regions();
    },
    getDisplayOrder() {
      live();
      return displayOrder();
    },
    getAriaColIndex(id) {
      live();
      known(id);
      return displayOrder().indexOf(id) + 1;
    },
    isColumnVisible(id) {
      live();
      known(id);
      return !hidden.has(id);
    },
    setColumnsVisible(ids, visible) {
      live();
      for (const id of ids) known(id);
      const changed = order.filter(
        (id) => ids.includes(id) && hidden.has(id) === visible,
      );
      if (changed.length === 0) return;
      for (const id of changed) {
        if (visible) hidden.delete(id);
        else hidden.add(id);
      }
      emit(visibilityListeners, {
        columnIds: changed,
        visible,
        source: 'api',
      });
    },
    getVisibleColumnCount() {
      live();
      return order.length - hidden.size;
    },
    getFocusFallback(id) {
      live();
      known(id);
      if (hidden.size === order.length) return null;
      if (!hidden.has(id)) return id;
      const full = [
        ...order.filter((c) => pinned.get(c) === 'left'),
        ...order.filter((c) => pinned.get(c) === null),
        ...order.filter((c) => pinned.get(c) === 'right'),
      ];
      const at = full.indexOf(id);
      const after = full.slice(at + 1).find((c) => !hidden.has(c));
      const before = full
        .slice(0, at)
        .reverse()
        .find((c) => !hidden.has(c));
      return after ?? before ?? null;
    },
    onColumnVisibilityChanged: (listener) =>
      subscribe(visibilityListeners, listener),
    onColumnPinned: (listener) => subscribe(pinnedListeners, listener),
    onColumnMoved: (listener) => subscribe(movedListeners, listener),
    getColumnWidth(id) {
      live();
      known(id);
      return widths.get(id)!;
    },
    isColumnResizable(id) {
      live();
      known(id);
      return resizable.get(id)!;
    },
    setColumnResizable(id, value) {
      live();
      known(id);
      resizable.set(id, value);
    },
    startResize(id) {
      live();
      known(id);
      if (!resizable.get(id)) return null;
      const origin = widths.get(id)!;
      let current = origin;
      let open = true;
      emit(startListeners, { columnId: id, width: origin, source: 'pointer' });
      const event = (finished: boolean): ColumnResizeEvent => ({
        columnId: id,
        oldWidth: origin,
        newWidth: current,
        source: 'pointer',
        finished,
      });
      return {
        columnId: id,
        update(deltaX) {
          live();
          if (!open || !Number.isFinite(deltaX)) return current;
          const next = Math.max(minWidth, origin + deltaX);
          if (next === current) return current;
          current = next;
          widths.set(id, next);
          emit(resizingListeners, event(false));
          return current;
        },
        end() {
          if (!open || disposed) return;
          open = false;
          if (current !== origin) emit(resizedListeners, event(true));
        },
        cancel() {
          if (!open || disposed) return;
          open = false;
          if (current !== origin) {
            widths.set(id, origin);
            current = origin;
            emit(resizingListeners, event(false));
          }
        },
      };
    },
    onColumnResizeStart: (listener) => subscribe(startListeners, listener),
    onColumnResizing: (listener) => subscribe(resizingListeners, listener),
    onColumnResized: (listener) => subscribe(resizedListeners, listener),
    dispose() {
      disposed = true;
      startListeners.clear();
      resizingListeners.clear();
      resizedListeners.clear();
      movedListeners.clear();
      pinnedListeners.clear();
      visibilityListeners.clear();
    },
  };
}
