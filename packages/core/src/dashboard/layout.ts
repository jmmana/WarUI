import { isDevelopment } from '../listbox/dev.js';
import type { Unsubscribe } from '../grid/state.js';

/** Default number of equal-width columns. */
export const DEFAULT_COLUMNS = 12;
/** Default uniform row height in pixels. */
export const DEFAULT_ROW_HEIGHT = 100;

/** A dashboard item positioned in integer grid units. */
export interface DashboardItem {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

/** Inputs that determine a resolved layout. Lengths are in CSS pixels. */
export interface DashboardLayoutInput {
  readonly columns?: number | undefined;
  readonly rowHeight?: number | undefined;
  /** Uniform spacing. Overridden per axis by gapX and gapY. */
  readonly gap?: number | undefined;
  /** Column gutter. Takes precedence over gap. */
  readonly gapX?: number | undefined;
  /** Row gutter. Takes precedence over gap. */
  readonly gapY?: number | undefined;
  readonly items?: readonly DashboardItem[] | undefined;
  /** Width of the container. 0 (for example while hidden) yields zero widths. */
  readonly containerWidth?: number | undefined;
}

export interface DashboardLayoutHooks {
  /** Receives configuration warnings. Defaults to console.warn. */
  readonly warn?: ((message: string) => void) | undefined;
  /** Enables development-only warnings. Defaults to the development setting. */
  readonly development?: boolean | undefined;
}

export interface DashboardGridOptions extends DashboardLayoutInput {
  readonly onWarning?: ((message: string) => void) | undefined;
  readonly development?: boolean | undefined;
}

/** A normalized item with pixel geometry relative to the container origin. */
export interface DashboardItemLayout extends DashboardItem {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

export interface DashboardLayout {
  readonly columns: number;
  /** Unrounded column width in pixels. */
  readonly columnWidth: number;
  readonly rowHeight: number;
  readonly gapX: number;
  readonly gapY: number;
  readonly containerWidth: number;
  /** Container height in pixels, 0 when there are no items. */
  readonly height: number;
  /** Items in reading order: sorted by y, then x. */
  readonly items: readonly DashboardItemLayout[];
}

function integer(value: number, min: number, max = Infinity): number {
  return Number.isFinite(value)
    ? Math.min(max, Math.max(min, Math.floor(value)))
    : min;
}

/** Negative and non-finite gaps become 0. Fractions are rounded to whole pixels. */
function spacing(value: number | undefined): number {
  return value !== undefined && Number.isFinite(value) && value > 0
    ? Math.round(value)
    : 0;
}

/**
 * Resolves a layout deterministically. Item edges are rounded to whole pixels
 * so adjacent items never show subpixel seams.
 */
export function resolveDashboardLayout(
  input: DashboardLayoutInput,
  hooks: DashboardLayoutHooks = {},
): DashboardLayout {
  const warn = hooks.warn ?? ((message: string) => console.warn(message));
  const development = hooks.development ?? isDevelopment();

  const requestedColumns = input.columns ?? DEFAULT_COLUMNS;
  let columns = Number.isFinite(requestedColumns)
    ? Math.floor(requestedColumns)
    : DEFAULT_COLUMNS;
  if (columns < 1) {
    warn(`columns must be at least 1; received ${requestedColumns}.`);
    columns = 1;
  }

  const requestedRowHeight = input.rowHeight ?? DEFAULT_ROW_HEIGHT;
  let rowHeight = requestedRowHeight;
  if (!Number.isFinite(rowHeight) || rowHeight <= 0) {
    warn(
      `rowHeight must be a positive number; received ${requestedRowHeight}.`,
    );
    rowHeight = DEFAULT_ROW_HEIGHT;
  }

  const gapX = spacing(input.gapX ?? input.gap);
  const gapY = spacing(input.gapY ?? input.gap);

  const containerWidth =
    input.containerWidth !== undefined &&
    Number.isFinite(input.containerWidth) &&
    input.containerWidth > 0
      ? input.containerWidth
      : 0;
  let columnWidth = 0;
  if (containerWidth > 0) {
    const raw = (containerWidth - gapX * (columns - 1)) / columns;
    if (raw < 1) {
      warn(
        `gapX ${gapX} leaves less than 1px per column; column width clamped to 1px.`,
      );
      columnWidth = 1;
    } else {
      columnWidth = raw;
    }
  }

  const strideX = columnWidth + gapX;
  const strideY = rowHeight + gapY;
  const seen = new Set<string>();
  let rows = 0;
  const items = (input.items ?? []).map((item): DashboardItemLayout => {
    if (seen.has(item.id) && development) {
      warn(`Duplicate dashboard item id "${item.id}".`);
    }
    seen.add(item.id);
    const w = integer(item.w, 1, columns);
    const h = integer(item.h, 1);
    const x = integer(item.x, 0, columns - w);
    const y = integer(item.y, 0);
    rows = Math.max(rows, y + h);
    const left = containerWidth > 0 ? Math.round(x * strideX) : 0;
    const right =
      containerWidth > 0
        ? Math.round(x * strideX + w * columnWidth + (w - 1) * gapX)
        : 0;
    const top = Math.round(y * strideY);
    const bottom = Math.round(y * strideY + h * rowHeight + (h - 1) * gapY);
    return {
      id: item.id,
      x,
      y,
      w,
      h,
      left,
      top,
      width: right - left,
      height: bottom - top,
    };
  });
  items.sort((a, b) => a.y - b.y || a.x - b.x);

  return {
    columns,
    columnWidth,
    rowHeight,
    gapX,
    gapY,
    containerWidth,
    height: rows ? Math.round(rows * rowHeight + (rows - 1) * gapY) : 0,
    items,
  };
}

export interface DashboardGridApi {
  getLayout(): DashboardLayout;
  /** Applies changed inputs and emits exactly one layoutChange. No-op when nothing changed. */
  set(patch: DashboardLayoutInput): void;
  /** Subscribes to layoutChange. */
  onLayoutChange(listener: (layout: DashboardLayout) => void): Unsubscribe;
}

/** Creates a stateful dashboard grid that emits layoutChange when inputs change. */
export function createDashboardGrid(
  options: DashboardGridOptions = {},
): DashboardGridApi {
  const { onWarning, development, ...initial } = options;
  const hooks = { warn: onWarning, development };
  let input: DashboardLayoutInput = initial;
  let layout = resolveDashboardLayout(input, hooks);
  const listeners = new Set<(layout: DashboardLayout) => void>();

  return {
    getLayout: () => layout,
    set(patch) {
      const keys = Object.keys(patch) as (keyof DashboardLayoutInput)[];
      if (keys.every((key) => Object.is(input[key], patch[key]))) return;
      input = { ...input, ...patch };
      layout = resolveDashboardLayout(input, hooks);
      for (const listener of [...listeners]) listener(layout);
    },
    onLayoutChange(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}