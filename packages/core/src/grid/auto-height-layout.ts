import { isDevelopment } from '../listbox/dev.js';
import { GridConfigError } from './create-grid.js';

export type GridLayout = 'fixed' | 'auto-height';

/** Payload of the `heightchange` event. */
export interface HeightChangeEvent {
  readonly height: number;
  readonly previous: number;
  readonly layout: GridLayout;
  readonly rowCount: number;
}

export interface AutoHeightOptions {
  /** Defaults to 'fixed'. */
  readonly layout?: GridLayout;
  /** Rows that render (the current page when paginated). */
  readonly rowCount: number;
  /** Row height in px. Defaults to 32. */
  readonly rowHeight?: number;
  /** Header height in px. Defaults to 32. */
  readonly headerHeight?: number;
  /** Body height used when there are no rows (empty state). Defaults to 96. */
  readonly emptyHeight?: number;
  /** Height of the fixed layout. Defaults to 400. */
  readonly fixedHeight?: number;
  /** Row count above which auto-height warns. Defaults to 100. */
  readonly rowThreshold?: number;
  /** Auto-height keeps room for at least this many rows. */
  readonly minVisibleRows?: number;
  /** Auto-height stops growing after this many rows and scrolls. */
  readonly maxVisibleRows?: number;
  /** Cap of the whole grid in px; the smaller of both caps wins. */
  readonly maxHeight?: number;
  readonly development?: boolean;
  readonly onWarning?: (message: string) => void;
  readonly onHeightChange?: (event: HeightChangeEvent) => void;
}

export interface AutoHeightLayout {
  getLayout(): GridLayout;
  /** Height of the whole grid in px. */
  getHeight(): number;
  /** False in auto-height while every row renders; true once a cap scrolls. */
  isVirtualized(): boolean;
  /** Value for aria-rowcount: all rows plus the header row. */
  getAriaRowCount(): number;
  /** Suggestion shown above the threshold in auto-height, otherwise undefined. */
  getBanner(): string | undefined;
  setLayout(layout: GridLayout): void;
  setRowCount(count: number): void;
  setRowHeight(px: number): void;
  /** Measured body height for variable or wrapped rows. Pass undefined to use rowCount * rowHeight. */
  setBodyHeight(px: number | undefined): void;
  onHeightChange(listener: (event: HeightChangeEvent) => void): () => void;
  /**
   * Writes height and overflow to an element and dispatches a `heightchange`
   * DOM event on it after each change. Horizontal scrolling stays available.
   */
  applyTo(element: HTMLElement): () => void;
  dispose(): void;
}

const positive = (path: string, v: number) => {
  if (!Number.isFinite(v) || v <= 0)
    throw new GridConfigError(path, 'expected a positive number');
  return v;
};
const count = (v: number) => {
  if (!Number.isSafeInteger(v) || v < 0)
    throw new GridConfigError('rowCount', 'expected a non-negative integer');
  return v;
};

/** Computes the height of a grid that grows with its rows. */
export function createAutoHeightLayout(
  options: AutoHeightOptions,
): AutoHeightLayout {
  let layout: GridLayout = options.layout ?? 'fixed';
  if (layout !== 'fixed' && layout !== 'auto-height')
    throw new GridConfigError('layout', 'expected "fixed" or "auto-height"');
  let rows = count(options.rowCount);
  let rowHeight = positive('rowHeight', options.rowHeight ?? 32);
  const headerHeight = positive('headerHeight', options.headerHeight ?? 32);
  const emptyHeight = positive('emptyHeight', options.emptyHeight ?? 96);
  const fixedHeight = positive('fixedHeight', options.fixedHeight ?? 400);
  const threshold = options.rowThreshold ?? 100;
  const dev = options.development ?? isDevelopment();
  const warn =
    options.onWarning ?? ((message: string) => console.warn(message));
  const optional = (path: string, v: number | undefined) =>
    v === undefined ? undefined : positive(path, v);
  const minRows = optional('minVisibleRows', options.minVisibleRows);
  const maxRows = optional('maxVisibleRows', options.maxVisibleRows);
  const maxHeight = optional('maxHeight', options.maxHeight);
  let measured: number | undefined;
  const listeners = new Set<(e: HeightChangeEvent) => void>();
  if (options.onHeightChange) listeners.add(options.onHeightChange);
  const elements = new Set<HTMLElement>();
  let warned = false;
  let disposed = false;

  const height = (): number => {
    if (layout === 'fixed') return fixedHeight;
    return headerHeight + Math.min(Math.max(content(), floor()), cap());
  };
  const content = () =>
    rows === 0 ? emptyHeight : (measured ?? rows * rowHeight);
  const floor = () => (minRows ?? 0) * rowHeight;
  // A cap wins over the minimum.
  const cap = () =>
    Math.min(
      maxRows === undefined ? Infinity : maxRows * rowHeight,
      maxHeight === undefined
        ? Infinity
        : Math.max(0, maxHeight - headerHeight),
    );
  const capped = () => layout === 'auto-height' && content() > cap();
  const over = () => layout === 'auto-height' && !capped() && rows > threshold;
  const checkWarning = () => {
    if (!over()) {
      warned = false;
      return;
    }
    if (dev && !warned) {
      warned = true;
      warn(
        `WarGrid: auto-height renders all ${rows} rows (threshold ${threshold}). Use a fixed height or cap the height.`,
      );
    }
  };
  const paint = (el: HTMLElement) => {
    // Only height and overflow change, so scroll position and focus stay.
    el.style.height = `${height()}px`;
    el.style.overflowY =
      layout === 'auto-height' && !capped() ? 'visible' : 'auto';
    el.style.overflowX = 'auto';
  };
  let last = height();
  let lastCapped = capped();
  checkWarning();
  const update = (force = false) => {
    if (disposed) return;
    checkWarning();
    const next = height();
    if (next === last && capped() === lastCapped && !force) return;
    lastCapped = capped();
    const event: HeightChangeEvent = {
      height: next,
      previous: last,
      layout,
      rowCount: rows,
    };
    last = next;
    for (const el of elements) {
      paint(el);
      if (typeof CustomEvent === 'function')
        el.dispatchEvent(new CustomEvent('heightchange', { detail: event }));
    }
    for (const l of [...listeners]) {
      try {
        l(event);
      } catch (error) {
        console.error(error);
      }
    }
  };

  return {
    getLayout: () => layout,
    getHeight: height,
    isVirtualized: () => layout === 'fixed' || capped(),
    getAriaRowCount: () => rows + 1,
    getBanner: () =>
      over()
        ? `This grid renders all ${rows} rows. Consider a fixed height or a maximum height above ${threshold} rows.`
        : undefined,
    setLayout(next) {
      if (next !== 'fixed' && next !== 'auto-height')
        throw new GridConfigError(
          'layout',
          'expected "fixed" or "auto-height"',
        );
      if (next === layout) return;
      layout = next;
      update(true);
    },
    setRowCount(n) {
      rows = count(n);
      measured = undefined;
      update();
    },
    setRowHeight(px) {
      rowHeight = positive('rowHeight', px);
      update();
    },
    setBodyHeight(px) {
      if (px !== undefined) positive('bodyHeight', px);
      measured = px;
      update();
    },
    onHeightChange(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    applyTo(el) {
      elements.add(el);
      paint(el);
      return () => {
        elements.delete(el);
      };
    },
    dispose() {
      disposed = true;
      listeners.clear();
      elements.clear();
    },
  };
}
