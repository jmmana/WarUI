export type ScrollAlign = 'start' | 'center' | 'end' | 'nearest';

/** Logical viewport: a row anchor plus offset, never raw pixels. */
export interface ViewportState {
  /** Id of the first visible row. */
  readonly anchorRowId: string | undefined;
  /** Pixels the anchor row is scrolled past the top edge. */
  readonly offset: number;
  readonly columnAnchorId: string | undefined;
}

/** The container the renderer owns. The model reads and writes only this. */
export interface ScrollTarget {
  getScrollTop(): number;
  setScrollTop(top: number, behavior: 'auto' | 'smooth'): void;
  getHeight(): number;
}

export interface ViewportModelOptions {
  readonly getRowIds: () => readonly string[];
  /** Row height in pixels; may vary per row. */
  readonly rowHeight: number | ((rowId: string) => number);
  /** Schedules a callback for the next frame. Defaults to requestAnimationFrame or a timeout. */
  readonly schedule?: (run: () => void) => void;
  readonly prefersReducedMotion?: () => boolean;
}

export interface ViewportModel {
  /** Attaches the renderer's scroll container and applies any scrollToRow made before ready. */
  attach(target: ScrollTarget): void;
  getViewport(): ViewportState;
  /** Returns false when the row id is unknown. Queued until attach() when not ready. */
  scrollToRow(rowId: string, align?: ScrollAlign): boolean;
  scrollToColumn(columnId: string): void;
  /** Call from the container's scroll event. viewport:changed is coalesced per frame. */
  notifyScroll(): void;
  save(): ViewportState;
  /** Restores by row id. A removed anchor falls back to the nearest surviving row. */
  restore(state: ViewportState): void;
  on(listener: (state: ViewportState) => void): () => void;
}

const defaultSchedule = (run: () => void) => {
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(run);
  else setTimeout(run, 16);
};

/**
 * Converts a horizontal scrollLeft into a logical distance from the start edge.
 * RTL containers report zero or negative values depending on the browser.
 */
export function logicalScrollStart(
  scrollLeft: number,
  scrollWidth: number,
  clientWidth: number,
  direction: 'ltr' | 'rtl',
): number {
  if (direction === 'ltr') return scrollLeft;
  return scrollLeft <= 0 ? -scrollLeft : scrollWidth - clientWidth - scrollLeft;
}

export function createViewportModel(
  options: ViewportModelOptions,
): ViewportModel {
  const schedule = options.schedule ?? defaultSchedule;
  const heightOf = (id: string) =>
    typeof options.rowHeight === 'number'
      ? options.rowHeight
      : options.rowHeight(id);
  let target: ScrollTarget | undefined;
  let pending: { rowId: string; align: ScrollAlign } | undefined;
  let columnAnchorId: string | undefined;
  let lastIndex = 0;
  let frame = false;
  let state: ViewportState = {
    anchorRowId: undefined,
    offset: 0,
    columnAnchorId: undefined,
  };
  const listeners = new Set<(state: ViewportState) => void>();

  const offsetOf = (rowId: string): number | undefined => {
    let top = 0;
    for (const id of options.getRowIds()) {
      if (id === rowId) return top;
      top += heightOf(id);
    }
    return undefined;
  };
  const read = (): ViewportState => {
    if (!target) return state;
    const scrollTop = target.getScrollTop();
    let top = 0;
    const ids = options.getRowIds();
    for (let i = 0; i < ids.length; i++) {
      const id = ids[i] as string;
      const h = heightOf(id);
      if (top + h > scrollTop) {
        lastIndex = i;
        return { anchorRowId: id, offset: scrollTop - top, columnAnchorId };
      }
      top += h;
    }
    return { anchorRowId: undefined, offset: 0, columnAnchorId };
  };
  const behavior = () => (options.prefersReducedMotion?.() ? 'auto' : 'smooth');
  const apply = (rowId: string, align: ScrollAlign, extra = 0): boolean => {
    const rowTop = offsetOf(rowId);
    if (rowTop === undefined) return false;
    if (!target) {
      pending = { rowId, align };
      return true;
    }
    const height = heightOf(rowId);
    const view = target.getHeight();
    const current = target.getScrollTop();
    let next = rowTop;
    if (align === 'center') next = rowTop - (view - height) / 2;
    else if (align === 'end') next = rowTop - (view - height);
    else if (align === 'nearest') {
      if (rowTop < current) next = rowTop;
      else if (rowTop + height > current + view) next = rowTop + height - view;
      else next = current;
    }
    target.setScrollTop(Math.max(0, next + extra), behavior());
    state = read();
    return true;
  };

  return {
    attach(next) {
      target = next;
      if (pending) {
        const { rowId, align } = pending;
        pending = undefined;
        apply(rowId, align);
      }
    },
    getViewport: () => (target ? read() : state),
    scrollToRow: (rowId, align = 'start') => apply(rowId, align),
    scrollToColumn(columnId) {
      columnAnchorId = columnId;
      state = { ...state, columnAnchorId: columnId };
    },
    notifyScroll() {
      if (frame) return;
      frame = true;
      schedule(() => {
        frame = false;
        state = read();
        for (const listener of [...listeners]) listener(state);
      });
    },
    save: () => (target ? read() : state),
    restore(saved) {
      columnAnchorId = saved.columnAnchorId;
      const ids = options.getRowIds();
      let anchor = saved.anchorRowId;
      let offset = saved.offset;
      if (anchor === undefined || !ids.includes(anchor)) {
        // Anchor removed: use the row now at the same position, or the last row.
        anchor = ids[Math.min(lastIndex, ids.length - 1)];
        offset = 0;
      }
      if (anchor === undefined) return;
      apply(anchor, 'start', offset);
    },
    on(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
