/**
 * Bounded grid: `maxRows` and the overflow policy (DASH-A01-F21).
 *
 * Framework-free and DOM-free; every function is pure.
 *
 * Cap semantics:
 * - `maxRows` is a positive integer or Infinity (default: no cap).
 * - `rowOverflow: 'reject'` (default): after a change, no moved or added item
 *   may have y + h > maxRows. If one does, the whole change is rejected and the
 *   input is returned unchanged. The functions are pure, so a push cascade that
 *   would overflow is rolled back atomically: either every displacement applies
 *   or none does. The rejection payload (reason 'maxRows') is what a host emits
 *   as `changeRejected`.
 * - `rowOverflow: 'scroll'`: the layout is unconstrained. Only the container
 *   height is capped (`viewportSize`), and content scrolls.
 *
 * autoHeight: growth of an auto-height item is a resize request. Route it
 * through `resizeBounded`, so growth beyond the cap is rejected in reject mode
 * and keeps the previous height (the item content must scroll internally).
 *
 * Initial layouts that already exceed the cap are handled by
 * `normalizeMaxRows`, which moves items up and shrinks only items taller than
 * the cap. It does not resolve overlaps this may create; it warns, and the
 * caller can run `resolveOverlaps`.
 */
import {
  collides,
  moveLayoutItem,
  resizeLayoutItem,
  resolveOverlaps,
  type ChangeRejected,
  type CollisionConfig,
  type LayoutItem,
  type LayoutResult,
  type Rect,
} from './collision-modes.js';

export type RowOverflow = 'reject' | 'scroll';

export interface BoundsConfig extends CollisionConfig {
  /** Positive integer or Infinity. Default Infinity. */
  maxRows?: number;
  /** Default 'reject'. */
  rowOverflow?: RowOverflow;
}

/** Payload of `changeRejected` for the row cap. */
export interface MaxRowsRejected {
  id: string;
  requested: Rect;
  reason: 'maxRows';
  /** Ids that would end below the cap. */
  overflow: string[];
}

export interface BoundedResult {
  items: LayoutItem[];
  moved: string[];
  displaced: string[];
  rejected?: ChangeRejected | MaxRowsRejected;
}

export interface RowMetrics {
  rowHeight: number;
  gap: number;
}

export interface ViewportSize {
  height: number;
  contentHeight: number;
  scrollable: boolean;
}

const consoleWarn = (message: string): void => {
  (globalThis as { console?: { warn(m: string): void } }).console?.warn(message);
};

/** Validates and returns the effective cap (Infinity when unset). */
export function resolveMaxRows(maxRows: number | undefined): number {
  if (maxRows === undefined || maxRows === Infinity) return Infinity;
  if (!Number.isInteger(maxRows) || maxRows < 1)
    throw new RangeError('maxRows must be a positive integer or Infinity');
  return maxRows;
}

const enforcedCap = (cfg: BoundsConfig): number =>
  (cfg.rowOverflow ?? 'reject') === 'reject' ? resolveMaxRows(cfg.maxRows) : Infinity;

/** Rows occupied from the top: the lowest bottom edge (y + h). */
export function usedRows(items: readonly LayoutItem[]): number {
  return items.reduce((max, o) => Math.max(max, o.y + o.h), 0);
}

/** Filled-capacity indicator data. */
export function capacity(
  items: readonly LayoutItem[],
  cfg: Pick<BoundsConfig, 'maxRows'>,
): { usedRows: number; maxRows: number; full: boolean } {
  const maxRows = resolveMaxRows(cfg.maxRows);
  const used = usedRows(items);
  return { usedRows: used, maxRows, full: used >= maxRows };
}

/** Text for announcing a rejection (live region). */
export function describeRejection(rejected: MaxRowsRejected): string {
  return `Change rejected: item "${rejected.id}" would exceed the maximum number of rows.`;
}

function guard(
  before: readonly LayoutItem[],
  cfg: BoundsConfig,
  id: string,
  requested: Rect,
  result: LayoutResult,
  extra: readonly string[] = [],
): BoundedResult {
  if (result.rejected) return result;
  const cap = enforcedCap(cfg);
  const overflow = [...new Set([...result.moved, ...extra])].filter((itemId) => {
    const item = result.items.find((o) => o.id === itemId);
    return item !== undefined && item.y + item.h > cap;
  });
  if (overflow.length === 0) return result;
  return {
    items: [...before],
    moved: [],
    displaced: [],
    rejected: { id, requested, reason: 'maxRows', overflow },
  };
}

function requireItem(items: readonly LayoutItem[], id: string): LayoutItem {
  const item = items.find((o) => o.id === id);
  if (!item) throw new RangeError(`Unknown item: ${id}`);
  return item;
}

/** `moveLayoutItem` with the row cap enforced atomically. */
export function moveBounded(
  items: readonly LayoutItem[],
  cfg: BoundsConfig,
  id: string,
  x: number,
  y: number,
): BoundedResult {
  const target = requireItem(items, id);
  const result = moveLayoutItem(items, cfg, id, x, y);
  return guard(items, cfg, id, { x, y, w: target.w, h: target.h }, result);
}

/** `resizeLayoutItem` with the row cap enforced atomically. */
export function resizeBounded(
  items: readonly LayoutItem[],
  cfg: BoundsConfig,
  id: string,
  w: number,
  h: number,
): BoundedResult {
  const target = requireItem(items, id);
  const result = resizeLayoutItem(items, cfg, id, w, h);
  return guard(items, cfg, id, { x: target.x, y: target.y, w, h }, result);
}

/**
 * Adds an item at its requested position and resolves overlaps with the active
 * collision mode. In reject mode, the item or any displaced item ending below
 * the cap rejects the add and the input list is returned unchanged.
 */
export function addBounded(
  items: readonly LayoutItem[],
  cfg: BoundsConfig,
  item: LayoutItem,
): BoundedResult {
  if (items.some((o) => o.id === item.id))
    throw new RangeError(`Duplicate item: ${item.id}`);
  const result = resolveOverlaps([...items, { ...item }], cfg, item.id);
  return guard(
    items,
    cfg,
    item.id,
    { x: item.x, y: item.y, w: item.w, h: item.h },
    result,
    [item.id],
  );
}

/**
 * Normalizes an initial layout against the cap (reject mode only). An item
 * below the cap is moved up; if it is taller than the cap it is shrunk to it.
 * Every change produces a warning, as does any overlap it creates.
 */
export function normalizeMaxRows(
  items: readonly LayoutItem[],
  cfg: BoundsConfig,
  warn: (message: string) => void = consoleWarn,
): { items: LayoutItem[]; warnings: string[] } {
  const cap = enforcedCap(cfg);
  const warnings: string[] = [];
  const changed: LayoutItem[] = [];
  const out = items.map((item): LayoutItem => {
    if (item.y + item.h <= cap) return { ...item };
    const h = Math.min(item.h, cap);
    const next = { ...item, h, y: Math.min(item.y, cap - h) };
    warnings.push(
      `Item "${item.id}" exceeded maxRows and was normalized from ` +
        `(y=${item.y}, h=${item.h}) to (y=${next.y}, h=${next.h}).`,
    );
    changed.push(next);
    return next;
  });
  for (const a of changed) {
    for (const b of out) {
      if (collides(a, b, cfg))
        warnings.push(
          `Normalizing "${a.id}" created an overlap with "${b.id}"; resolve overlaps.`,
        );
    }
  }
  for (const message of warnings) warn(message);
  return { items: out, warnings };
}

/** Pixel height of `rows` rows with gaps between them (no outer padding). */
export function rowsHeight(rows: number, metrics: RowMetrics): number {
  if (!(metrics.rowHeight > 0) || !Number.isFinite(metrics.rowHeight))
    throw new RangeError('rowHeight must be positive and finite');
  if (!(metrics.gap >= 0) || !Number.isFinite(metrics.gap))
    throw new RangeError('gap must be non-negative and finite');
  return rows <= 0 ? 0 : rows * metrics.rowHeight + (rows - 1) * metrics.gap;
}

/**
 * Container size. In scroll mode with a finite cap the height is exactly
 * `maxRows` rows plus gaps and the layout is not constrained. Otherwise the
 * height follows the content.
 */
export function viewportSize(
  items: readonly LayoutItem[],
  cfg: Pick<BoundsConfig, 'maxRows' | 'rowOverflow'>,
  metrics: RowMetrics,
): ViewportSize {
  const contentHeight = rowsHeight(usedRows(items), metrics);
  const cap = resolveMaxRows(cfg.maxRows);
  if (cfg.rowOverflow === 'scroll' && cap !== Infinity) {
    const height = rowsHeight(cap, metrics);
    return { height, contentHeight, scrollable: contentHeight > height };
  }
  return { height: contentHeight, contentHeight, scrollable: false };
}