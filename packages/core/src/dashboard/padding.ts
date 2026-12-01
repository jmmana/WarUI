/**
 * Container padding (DASH-A01-F04, issue #263).
 *
 * Padding shorthand grammar:
 * - `number`: the same value on all four sides;
 * - `[vertical, horizontal]`;
 * - `[top, right, bottom, left]`;
 * - `{ top?, right?, bottom?, left? }`: missing sides are 0.
 *
 * Negative, NaN or non-finite side values are treated as 0.
 *
 * RTL logical-side mapping: `left` and `right` are physical sides. The grid
 * starts at the inline-start edge, so an item at x=0 is offset by
 * `padding.left` in LTR and by `padding.right` in RTL.
 */
export interface Padding {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export type PaddingInput =
  | number
  | readonly [vertical: number, horizontal: number]
  | readonly [top: number, right: number, bottom: number, left: number]
  | Partial<Padding>;

export interface PaddedGeometryOptions {
  containerWidth: number;
  columns: number;
  rowHeight: number;
  gap?: number;
  padding?: PaddingInput;
  rtl?: boolean;
}

export interface PaddedGeometry {
  padding: Padding;
  containerWidth: number;
  /** containerWidth - padding.left - padding.right, never below 0. */
  availableWidth: number;
  columnWidth: number;
  columns: number;
  rowHeight: number;
  gap: number;
  rtl: boolean;
  /** Offset of the first column from the inline-start edge. */
  inlineStart: number;
}

export interface GridRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Physical box in pixels, measured from the top-left corner of the container. */
export interface PixelBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

function side(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
    ? value
    : 0;
}

/** Resolves any padding shorthand to four explicit sides. */
export function resolvePadding(input?: PaddingInput): Padding {
  if (input === undefined) return { top: 0, right: 0, bottom: 0, left: 0 };
  if (typeof input === 'number') {
    const all = side(input);
    return { top: all, right: all, bottom: all, left: all };
  }
  if (Array.isArray(input)) {
    const list = input as readonly number[];
    if (list.length === 2) {
      const vertical = side(list[0]);
      const horizontal = side(list[1]);
      return {
        top: vertical,
        right: horizontal,
        bottom: vertical,
        left: horizontal,
      };
    }
    if (list.length === 4) {
      return {
        top: side(list[0]),
        right: side(list[1]),
        bottom: side(list[2]),
        left: side(list[3]),
      };
    }
    throw new RangeError('Padding array must have 2 or 4 entries');
  }
  const sides = input as Partial<Padding>;
  return {
    top: side(sides.top),
    right: side(sides.right),
    bottom: side(sides.bottom),
    left: side(sides.left),
  };
}

/** Computes the space available to columns after padding is removed. */
export function resolveGeometry(options: PaddedGeometryOptions): PaddedGeometry {
  const { containerWidth, columns, rowHeight } = options;
  const gap = options.gap ?? 0;
  if (
    !Number.isFinite(containerWidth) ||
    containerWidth < 0 ||
    !Number.isInteger(columns) ||
    columns < 1 ||
    !Number.isFinite(rowHeight) ||
    rowHeight < 0 ||
    !Number.isFinite(gap) ||
    gap < 0
  ) {
    throw new RangeError('Invalid dashboard geometry options');
  }
  const padding = resolvePadding(options.padding);
  const rtl = options.rtl ?? false;
  const availableWidth = Math.max(
    0,
    containerWidth - padding.left - padding.right,
  );
  const columnWidth = Math.max(
    0,
    (availableWidth - gap * (columns - 1)) / columns,
  );
  return {
    padding,
    containerWidth,
    availableWidth,
    columnWidth,
    columns,
    rowHeight,
    gap,
    rtl,
    inlineStart: rtl ? padding.right : padding.left,
  };
}

/** Returns the pixel box of an item, mirrored horizontally in RTL. */
export function itemBox(geometry: PaddedGeometry, item: GridRect): PixelBox {
  const { columnWidth, gap, rowHeight, padding } = geometry;
  const width = item.w * columnWidth + (item.w - 1) * gap;
  const startOffset = geometry.inlineStart + item.x * (columnWidth + gap);
  return {
    left: geometry.rtl
      ? geometry.containerWidth - startOffset - width
      : startOffset,
    top: padding.top + item.y * (rowHeight + gap),
    width,
    height: item.h * rowHeight + (item.h - 1) * gap,
  };
}

/** Container height = padding.top + content height + padding.bottom. */
export function containerHeight(
  geometry: PaddedGeometry,
  layout: readonly GridRect[],
): number {
  const rows = layout.reduce((max, item) => Math.max(max, item.y + item.h), 0);
  const content =
    rows > 0 ? rows * geometry.rowHeight + (rows - 1) * geometry.gap : 0;
  return geometry.padding.top + content + geometry.padding.bottom;
}