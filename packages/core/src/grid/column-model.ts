import { GridConfigError, GridDisposedError } from './create-grid.js';

/** Where a column change originated. */
export type ColumnChangeSource = 'pointer' | 'api';

export interface ColumnModelColumn {
  readonly id: string;
  /** Initial width in CSS pixels. Defaults to `defaultColumnDef.width` or 120. */
  readonly width?: number;
  /** Allow resizing by drag. Defaults to `defaultColumnDef.resizable`, then false. */
  readonly resizable?: boolean;
}

export interface ColumnModelDefaults {
  readonly width?: number;
  readonly resizable?: boolean;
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
  onColumnResizeStart(
    listener: (event: ColumnResizeStartEvent) => void,
  ): () => void;
  onColumnResizing(listener: (event: ColumnResizeEvent) => void): () => void;
  onColumnResized(listener: (event: ColumnResizeEvent) => void): () => void;
  dispose(): void;
}

const isArray: (value: unknown) => boolean = Array.isArray;
const defaultWidth = 120;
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
  });

  const startListeners = new Set<(e: ColumnResizeStartEvent) => void>();
  const resizingListeners = new Set<(e: ColumnResizeEvent) => void>();
  const resizedListeners = new Set<(e: ColumnResizeEvent) => void>();
  if (options.onColumnResizeStart)
    startListeners.add(options.onColumnResizeStart);
  if (options.onColumnResizing) resizingListeners.add(options.onColumnResizing);
  if (options.onColumnResized) resizedListeners.add(options.onColumnResized);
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

  return {
    getColumnIds() {
      live();
      return [...widths.keys()];
    },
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
    },
  };
}
