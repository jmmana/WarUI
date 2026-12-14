export interface RowResizeOptions {
  readonly rowResize?: 'off' | 'single' | 'all';
  readonly minRowHeight?: number;
  readonly maxRowHeight?: number;
  readonly defaultRowHeight?: number;
  readonly onRowResizeStart?: (event: {
    rowId: string;
    oldHeight: number;
  }) => void;
  readonly onRowResizeEnd?: (event: {
    rowId: string;
    oldHeight: number;
    newHeight: number;
  }) => void;
  /** Measures the content height of a row for double-click auto-fit. */
  readonly measure?: (rowId: string) => number;
}

export interface RowResizer {
  heightOf(rowId: string): number;
  begin(rowId: string): boolean;
  /** Pointer delta from the start. Returns the clamped height. */
  drag(delta: number): number;
  end(): { rowId: string; oldHeight: number; newHeight: number } | null;
  autoFit(rowId: string): number;
  resetRowHeights(): void;
  readonly heights: () => Readonly<Record<string, number>>;
}

export function createRowResizer(options: RowResizeOptions = {}): RowResizer {
  const mode = options.rowResize ?? 'single';
  const min = options.minRowHeight ?? 20;
  const max = options.maxRowHeight ?? 400;
  const base = options.defaultRowHeight ?? 32;
  let heights: Record<string, number> = {};
  let all: number | null = null;
  let active: { rowId: string; old: number; height: number } | null = null;
  const clamp = (v: number) => Math.min(max, Math.max(min, Math.round(v)));
  const heightOf = (id: string) =>
    mode === 'all' && all !== null ? all : (heights[id] ?? base);
  const apply = (id: string, h: number) => {
    if (mode === 'all') all = h;
    else heights = { ...heights, [id]: h };
  };
  return {
    heightOf,
    heights: () => heights,
    begin(rowId) {
      if (mode === 'off') return false;
      active = { rowId, old: heightOf(rowId), height: heightOf(rowId) };
      options.onRowResizeStart?.({ rowId, oldHeight: active.old });
      return true;
    },
    drag(delta) {
      if (!active) return 0;
      active.height = clamp(active.old + delta);
      return active.height;
    },
    end() {
      if (!active) return null;
      const done = active;
      active = null;
      apply(done.rowId, done.height);
      const event = {
        rowId: done.rowId,
        oldHeight: done.old,
        newHeight: done.height,
      };
      options.onRowResizeEnd?.(event);
      return event;
    },
    autoFit(rowId) {
      if (mode === 'off' || !options.measure) return heightOf(rowId);
      const h = clamp(options.measure(rowId));
      const old = heightOf(rowId);
      options.onRowResizeStart?.({ rowId, oldHeight: old });
      apply(rowId, h);
      options.onRowResizeEnd?.({ rowId, oldHeight: old, newHeight: h });
      return h;
    },
    resetRowHeights() {
      heights = {};
      all = null;
    },
  };
}
