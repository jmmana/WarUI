/**
 * Floating window bounds reconciliation on restore (DOCK-A01-F21, issue #288).
 *
 * Framework-free and DOM-free pure geometry. Coordinates are in container
 * pixels, with the origin at the container's top-left corner. The title bar
 * sits at the top edge of a window.
 *
 * Strategies:
 * - 'clamp' (default): windows larger than the container are resized to fit
 *   and placed at 0 on that axis. Other windows are moved the minimum
 *   distance so that at least `minVisiblePx` of the title bar is inside the
 *   container (horizontally partially, vertically with the top edge inside).
 *   Windows that already satisfy this are untouched.
 * - 'scale': position and size are scaled by container / savedViewport, then
 *   clamped. Without a valid savedViewport it falls back to 'clamp'.
 * - 'cascade': windows that are not reachable are stacked diagonally in
 *   CASCADE_OFFSET steps; reachable windows are untouched.
 * - 'none': bounds are applied exactly as saved.
 *
 * A container with no area (hidden at load time) defers reconciliation: the
 * windows are returned unchanged with `deferred: true`; call again once the
 * container is visible.
 *
 * With `preserveOriginalBounds`, the pre-adjustment bounds are kept in
 * `originalBounds` and are the starting point of every reconciliation, so
 * growing the container again restores them. Without it, the adjusted bounds
 * replace the original ones.
 */
import type { DockLayout } from './layout.js';

export const DEFAULT_MIN_VISIBLE_PX = 48;
export const CASCADE_OFFSET = 32;

export type BoundsStrategy = 'clamp' | 'scale' | 'cascade' | 'none';

export interface FloatingBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DockViewport {
  width: number;
  height: number;
}

export interface FloatingWindowBounds {
  id: string;
  bounds: FloatingBounds;
  /** Bounds before reconciliation, kept with preserveOriginalBounds. */
  originalBounds?: FloatingBounds | undefined;
  /** Unknown properties are preserved. */
  [property: string]: unknown;
}

export interface BoundsReconcileOptions {
  container: DockViewport;
  /** Default: 'clamp'. */
  strategy?: BoundsStrategy;
  /** Default: DEFAULT_MIN_VISIBLE_PX. */
  minVisiblePx?: number;
  /** Default: false. */
  preserveOriginalBounds?: boolean;
  /** Viewport at save time, needed by 'scale'. */
  savedViewport?: DockViewport | undefined;
}

export interface BoundsAdjustment {
  id: string;
  original: FloatingBounds;
  adjusted: FloatingBounds;
}

export interface BoundsReconcileResult {
  windows: FloatingWindowBounds[];
  /** Payload of the boundsAdjusted event: one entry per moved window. */
  adjustments: BoundsAdjustment[];
  /** True when the container has no area; nothing was changed. */
  deferred: boolean;
}

const hasArea = (v: DockViewport | undefined): v is DockViewport =>
  v !== undefined &&
  Number.isFinite(v.width) &&
  Number.isFinite(v.height) &&
  v.width > 0 &&
  v.height > 0;

const isValidBounds = (b: FloatingBounds): boolean =>
  [b.x, b.y, b.width, b.height].every((n) => Number.isFinite(n)) &&
  b.width >= 0 &&
  b.height >= 0;

const sameBounds = (a: FloatingBounds, b: FloatingBounds): boolean =>
  a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height;

function cloneWindow(w: FloatingWindowBounds): FloatingWindowBounds {
  const copy: FloatingWindowBounds = { ...w, bounds: { ...w.bounds } };
  if (w.originalBounds) copy.originalBounds = { ...w.originalBounds };
  return copy;
}

/** Records the viewport at save time on a layout snapshot (`savedViewport`). */
export function captureViewport(
  layout: DockLayout,
  viewport: DockViewport,
): DockLayout {
  return {
    ...layout,
    savedViewport: { width: viewport.width, height: viewport.height },
  };
}

/** Reads a valid `savedViewport` from a snapshot, or undefined. */
export function getSavedViewport(layout: DockLayout): DockViewport | undefined {
  const value = layout.savedViewport;
  if (typeof value !== 'object' || value === null) return undefined;
  const { width, height } = value as Record<string, unknown>;
  if (typeof width !== 'number' || typeof height !== 'number') return undefined;
  const viewport = { width, height };
  return hasArea(viewport) ? viewport : undefined;
}

/**
 * True when the window fits the container and at least `minVisiblePx` of its
 * title bar is visible, so it can be reached and focused.
 */
export function isTitleBarVisible(
  bounds: FloatingBounds,
  container: DockViewport,
  minVisiblePx: number = DEFAULT_MIN_VISIBLE_PX,
): boolean {
  const min = Math.max(0, minVisiblePx);
  const mx = Math.min(min, bounds.width);
  const my = Math.min(min, bounds.height);
  const visibleWidth =
    Math.min(bounds.x + bounds.width, container.width) - Math.max(bounds.x, 0);
  return (
    bounds.width <= container.width &&
    bounds.height <= container.height &&
    visibleWidth >= mx &&
    bounds.y >= 0 &&
    bounds.y + my <= container.height
  );
}

function clampBounds(
  b: FloatingBounds,
  c: DockViewport,
  min: number,
): FloatingBounds {
  let { x, y, width, height } = b;
  if (width > c.width) {
    width = c.width;
    x = 0;
  } else {
    const m = Math.min(min, width);
    x = Math.min(Math.max(x, m - width), c.width - m);
  }
  if (height > c.height) {
    height = c.height;
    y = 0;
  } else {
    const m = Math.min(min, height);
    y = Math.min(Math.max(y, 0), c.height - m);
  }
  return { x, y, width, height };
}

function scaleBounds(
  b: FloatingBounds,
  from: DockViewport,
  to: DockViewport,
): FloatingBounds {
  const sx = to.width / from.width;
  const sy = to.height / from.height;
  return {
    x: b.x * sx,
    y: b.y * sy,
    width: b.width * sx,
    height: b.height * sy,
  };
}

function cascadeBounds(
  b: FloatingBounds,
  c: DockViewport,
  index: number,
): FloatingBounds {
  const width = Math.min(b.width, c.width);
  const height = Math.min(b.height, c.height);
  const steps =
    Math.floor(Math.min(c.width - width, c.height - height) / CASCADE_OFFSET) + 1;
  const offset = CASCADE_OFFSET * (index % steps);
  return { x: offset, y: offset, width, height };
}

export function reconcileFloatingBounds(
  windows: readonly FloatingWindowBounds[],
  options: BoundsReconcileOptions,
): BoundsReconcileResult {
  const strategy = options.strategy ?? 'clamp';
  const min = Math.max(0, options.minVisiblePx ?? DEFAULT_MIN_VISIBLE_PX);
  const preserve = options.preserveOriginalBounds ?? false;
  const container = options.container;

  if (strategy === 'none') {
    return { windows: windows.map(cloneWindow), adjustments: [], deferred: false };
  }
  if (!hasArea(container)) {
    return { windows: windows.map(cloneWindow), adjustments: [], deferred: true };
  }

  const saved = options.savedViewport;
  const effective = strategy === 'scale' && !hasArea(saved) ? 'clamp' : strategy;
  const out: FloatingWindowBounds[] = [];
  const adjustments: BoundsAdjustment[] = [];
  let cascaded = 0;

  for (const w of windows) {
    const base = preserve ? (w.originalBounds ?? w.bounds) : w.bounds;
    if (!isValidBounds(base)) {
      out.push(cloneWindow(w));
      continue;
    }
    let adjusted: FloatingBounds;
    if (effective === 'scale' && hasArea(saved)) {
      adjusted = clampBounds(scaleBounds(base, saved, container), container, min);
    } else if (effective === 'cascade') {
      if (isTitleBarVisible(base, container, min)) {
        adjusted = { ...base };
      } else {
        adjusted = cascadeBounds(base, container, cascaded);
        cascaded += 1;
      }
    } else {
      adjusted = clampBounds(base, container, min);
    }

    const changed = !sameBounds(base, adjusted);
    if (changed) {
      adjustments.push({ id: w.id, original: { ...base }, adjusted: { ...adjusted } });
    }
    const next: FloatingWindowBounds = { ...w, bounds: adjusted };
    delete next.originalBounds;
    if (preserve && changed) next.originalBounds = { ...base };
    out.push(next);
  }
  return { windows: out, adjustments, deferred: false };
}