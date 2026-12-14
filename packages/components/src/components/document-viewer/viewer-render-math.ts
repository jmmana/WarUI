/** Pure helpers of the rendering engine. */

/** Approximate canvas limits of the major engines; the viewer default stays below all of them. */
export const warDocumentViewerCanvasLimits = {
  chromium: { maxPixels: 268_435_456, maxDimension: 32_767 },
  gecko: { maxPixels: 472_907_776, maxDimension: 32_767 },
  webkit: { maxPixels: 16_777_216, maxDimension: 16_384 },
} as const;

export const DEFAULT_MAX_CANVAS_PIXELS = 16_777_216;
export const DEFAULT_MAX_CANVAS_DIMENSION = 16_384;

export interface ClampResult {
  /** Scale (css size to backing store) that fits the limits. */
  scale: number;
  clamped: boolean;
  width: number;
  height: number;
}

/**
 * Reduces a render scale until the backing store fits both the area and the
 * dimension limit. A page that fits is returned unchanged.
 */
export function clampRenderScale(
  pageWidth: number,
  pageHeight: number,
  requested: number,
  limits: { maxPixels: number; maxDimension: number },
): ClampResult {
  let scale = requested;
  const wide = Math.max(pageWidth, pageHeight) * scale;
  if (limits.maxDimension > 0 && wide > limits.maxDimension)
    scale = (limits.maxDimension / Math.max(pageWidth, pageHeight)) * 0.99999;
  const area = pageWidth * scale * (pageHeight * scale);
  if (limits.maxPixels > 0 && area > limits.maxPixels)
    scale *= Math.sqrt(limits.maxPixels / area) * 0.99999;
  const clamped = scale < requested;
  return {
    scale,
    clamped,
    width: Math.max(1, Math.floor(pageWidth * scale)),
    height: Math.max(1, Math.floor(pageHeight * scale)),
  };
}

export interface TileSpec {
  col: number;
  row: number;
  /** Position and size in backing-store pixels. */
  bx: number;
  by: number;
  bw: number;
  bh: number;
}

export interface TilePlan {
  cols: number;
  rows: number;
  /** Full page size in backing-store pixels. */
  width: number;
  height: number;
  tileBack: number;
}

/** The tile grid of a page; tiles share integer pixel edges, so they leave no seams. */
export function planTiles(
  pageWidth: number,
  pageHeight: number,
  scale: number,
  tileBack: number,
): TilePlan {
  const width = Math.max(1, Math.ceil(pageWidth * scale));
  const height = Math.max(1, Math.ceil(pageHeight * scale));
  const size = Math.max(1, Math.round(tileBack));
  return {
    cols: Math.ceil(width / size),
    rows: Math.ceil(height / size),
    width,
    height,
    tileBack: size,
  };
}

/** The tile at one grid position. */
export function tileAt(plan: TilePlan, col: number, row: number): TileSpec {
  const bx = col * plan.tileBack;
  const by = row * plan.tileBack;
  return {
    col,
    row,
    bx,
    by,
    bw: Math.min(plan.tileBack, plan.width - bx),
    bh: Math.min(plan.tileBack, plan.height - by),
  };
}

/**
 * Tiles that touch the viewport (backing-store pixels) plus a margin of whole
 * tiles, nearest to the viewport centre first.
 */
export function selectTiles(
  plan: TilePlan,
  viewport: { x: number; y: number; width: number; height: number },
  margin: number,
): TileSpec[] {
  if (viewport.width <= 0 || viewport.height <= 0) return [];
  const size = plan.tileBack;
  const first = (v: number): number => Math.floor(v / size);
  const c0 = Math.max(0, first(viewport.x) - margin);
  const c1 = Math.min(
    plan.cols - 1,
    first(viewport.x + viewport.width - 1) + margin,
  );
  const r0 = Math.max(0, first(viewport.y) - margin);
  const r1 = Math.min(
    plan.rows - 1,
    first(viewport.y + viewport.height - 1) + margin,
  );
  const cx = viewport.x + viewport.width / 2;
  const cy = viewport.y + viewport.height / 2;
  const out: TileSpec[] = [];
  for (let row = r0; row <= r1; row += 1)
    for (let col = c0; col <= c1; col += 1) out.push(tileAt(plan, col, row));
  return out.sort(
    (a, b) =>
      Math.hypot(a.bx + a.bw / 2 - cx, a.by + a.bh / 2 - cy) -
      Math.hypot(b.bx + b.bw / 2 - cx, b.by + b.bh / 2 - cy),
  );
}
