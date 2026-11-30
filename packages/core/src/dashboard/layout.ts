import { isDevelopment } from '../listbox/dev.js';

/** Default number of equal-width columns. */
export const DEFAULT_COLUMNS = 12;
/** Default row height in CSS pixels. */
export const DEFAULT_ROW_HEIGHT = 100;

/** A dashboard item positioned in integer grid units. */
export interface DashboardItem {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

/** Layout options. Every field is optional and may be cleared with `undefined`. */
export interface DashboardOptions {
  /** Number of equal-width columns. Floored, minimum 1. Defaults to 12. */
  readonly columns?: number | undefined;
  /** Uniform row height in pixels. Defaults to 100. */
  readonly rowHeight?: number | undefined;
  /** Uniform gap in pixels, used for any axis without its own gutter. */
  readonly gap?: number | undefined;
  /** Horizontal (column) gutter. Takes precedence over `gap`. */
  readonly gapX?: number | undefined;
  /** Vertical (row) gutter. Takes precedence over `gap`. */
  readonly gapY?: number | undefined;
  readonly items?: readonly DashboardItem[] | undefined;
}

export interface DashboardLayoutOptions extends DashboardOptions {
  /** Receives configuration warnings. Defaults to `console.warn`. */
  readonly onWarning?: (message: string) => void;
  /** Enables development-only warnings. Defaults to the development setting. */
  readonly development?: boolean;
}

/** Options after validation and defaulting. */
export interface NormalizedDashboardOptions {
  readonly columns: number;
  readonly rowHeight: number;
  readonly gapX: number;
  readonly gapY: number;
  readonly items: readonly DashboardItem[];
}

/** An item with its grid units and its snapped pixel rectangle. */
export interface ResolvedDashboardItem extends DashboardItem {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

export interface ResolvedDashboardLayout {
  readonly columns: number;
  readonly rowHeight: number;
  readonly gapX: number;
  readonly gapY: number;
  readonly containerWidth: number;
  /** Unsnapped column width in pixels. Zero while the container is hidden. */
  readonly columnWidth: number;
  /** Number of grid rows covered, which is max(y + h) or 0. */
  readonly rows: number;
  /** Content height in pixels. */
  readonly height: number;
  /** Items in reading order: by y, then x, then input position. */
  readonly items: readonly ResolvedDashboardItem[];
}

export type DashboardOptionKey =
  | 'columns'
  | 'rowHeight'
  | 'gapX'
  | 'gapY'
  | 'items';

export interface DashboardLayoutChange {
  readonly changed: readonly DashboardOptionKey[];
  readonly options: NormalizedDashboardOptions;
}

export interface DashboardLayoutModel {
  getOptions(): NormalizedDashboardOptions;
  /** Applies a patch. Emits one `layoutChange` when the result differs. */
  update(patch: DashboardOptions): void;
  resolve(containerWidth: number): ResolvedDashboardLayout;
  on(
    event: 'layoutChange',
    listener: (change: DashboardLayoutChange) => void,
  ): () => void;
}

function toInteger(value: number, fallback: number): number {
  return Number.isFinite(value) ? Math.floor(value) : fallback;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function normalizeGap(value: number | undefined): number {
  if (value === undefined || !Number.isFinite(value) || value < 0) return 0;
  return Math.round(value);
}

/** Validates options, applies defaults and normalizes items. */
export function normalizeDashboardOptions(
  options: DashboardOptions,
  warn: (message: string) => void,
  development: boolean,
): NormalizedDashboardOptions {
  let columns = DEFAULT_COLUMNS;
  if (options.columns !== undefined) {
    if (!Number.isFinite(options.columns)) {
      warn(
        `columns: expected a finite number, using ${DEFAULT_COLUMNS}.`,
      );
    } else {
      columns = Math.floor(options.columns);
      if (columns < 1) {
        warn(`columns: ${options.columns} clamped to 1.`);
        columns = 1;
      }
    }
  }

  let rowHeight = DEFAULT_ROW_HEIGHT;
  if (options.rowHeight !== undefined) {
    if (Number.isFinite(options.rowHeight) && options.rowHeight > 0) {
      rowHeight = options.rowHeight;
    } else {
      warn(
        `rowHeight: expected a positive number, using ${DEFAULT_ROW_HEIGHT}.`,
      );
    }
  }

  const seen = new Set<string>();
  const duplicates = new Set<string>();
  const items = (options.items ?? []).map((item) => {
    if (seen.has(item.id)) duplicates.add(item.id);
    seen.add(item.id);
    const w = clamp(toInteger(item.w, 1), 1, columns);
    return {
      id: item.id,
      x: clamp(toInteger(item.x, 0), 0, columns - w),
      y: Math.max(0, toInteger(item.y, 0)),
      w,
      h: Math.max(1, toInteger(item.h, 1)),
    };
  });
  if (development) {
    for (const id of duplicates) warn(`items: duplicate id "${id}".`);
  }

  return {
    columns,
    rowHeight,
    gapX: normalizeGap(options.gapX ?? options.gap),
    gapY: normalizeGap(options.gapY ?? options.gap),
    items,
  };
}

/** Resolves pixel geometry deterministically for a container width. */
export function resolveDashboardLayout(
  options: NormalizedDashboardOptions,
  containerWidth: number,
  warn: (message: string) => void = (message) => console.warn(message),
): ResolvedDashboardLayout {
  const { columns, rowHeight, gapX, gapY } = options;
  const width =
    Number.isFinite(containerWidth) && containerWidth > 0 ? containerWidth : 0;

  let columnWidth = 0;
  if (width > 0) {
    columnWidth = (width - gapX * (columns - 1)) / columns;
    if (columnWidth < 1) {
      warn(
        `gap: ${gapX}px leaves less than 1px per column at ${width}px; column width clamped to 1px.`,
      );
      columnWidth = 1;
    }
  }

  const stepX = columnWidth + gapX;
  const stepY = rowHeight + gapY;
  let rows = 0;
  const resolved = options.items.map((item, index) => {
    rows = Math.max(rows, item.y + item.h);
    const left = item.x * stepX;
    const right = left + item.w * columnWidth + (item.w - 1) * gapX;
    const top = item.y * stepY;
    const bottom = top + item.h * rowHeight + (item.h - 1) * gapY;
    // Snap edges rather than sizes so neighbours share edges without seams.
    const snappedLeft = width > 0 ? Math.round(left) : 0;
    const snappedTop = Math.round(top);
    return {
      index,
      item: {
        ...item,
        left: snappedLeft,
        top: snappedTop,
        width: width > 0 ? Math.round(right) - snappedLeft : 0,
        height: Math.round(bottom) - snappedTop,
      },
    };
  });
  resolved.sort(
    (a, b) =>
      a.item.y - b.item.y || a.item.x - b.item.x || a.index - b.index,
  );

  return {
    columns,
    rowHeight,
    gapX,
    gapY,
    containerWidth: width,
    columnWidth,
    rows,
    height: rows ? Math.round(rows * rowHeight + (rows - 1) * gapY) : 0,
    items: resolved.map(({ item }) => item),
  };
}

function sameItems(
  a: readonly DashboardItem[],
  b: readonly DashboardItem[],
): boolean {
  return (
    a.length === b.length &&
    a.every((item, index) => {
      const other = b[index];
      return (
        other !== undefined &&
        item.id === other.id &&
        item.x === other.x &&
        item.y === other.y &&
        item.w === other.w &&
        item.h === other.h
      );
    })
  );
}

/** Creates a dashboard layout model with change events. No DOM access. */
export function createDashboardLayout(
  options: DashboardLayoutOptions = {},
): DashboardLayoutModel {
  const development = options.development ?? isDevelopment();
  const warn =
    options.onWarning ?? ((message: string) => console.warn(message));
  const listeners = new Set<(change: DashboardLayoutChange) => void>();
  let raw: DashboardOptions = {
    columns: options.columns,
    rowHeight: options.rowHeight,
    gap: options.gap,
    gapX: options.gapX,
    gapY: options.gapY,
    items: options.items,
  };
  let current = normalizeDashboardOptions(raw, warn, development);

  return {
    getOptions: () => current,
    update(patch) {
      raw = { ...raw, ...patch };
      const next = normalizeDashboardOptions(
        raw,
        warn,
        development && patch.items !== undefined,
      );
      const changed: DashboardOptionKey[] = [];
      if (next.columns !== current.columns) changed.push('columns');
      if (next.rowHeight !== current.rowHeight) changed.push('rowHeight');
      if (next.gapX !== current.gapX) changed.push('gapX');
      if (next.gapY !== current.gapY) changed.push('gapY');
      if (!sameItems(next.items, current.items)) changed.push('items');
      if (!changed.length) return;
      current = next;
      const change: DashboardLayoutChange = { changed, options: next };
      for (const listener of [...listeners]) {
        try {
          listener(change);
        } catch (error) {
          console.error(error);
        }
      }
    },
    resolve: (containerWidth) =>
      resolveDashboardLayout(current, containerWidth, warn),
    on(_event, listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}