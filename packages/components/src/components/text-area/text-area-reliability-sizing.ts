// ---------------------------------------------------------------------------
// F09 — Resize & Container Responsiveness
// ---------------------------------------------------------------------------

export type WarTextAreaResizeMode = 'auto' | 'observer' | 'compact' | 'none';

export type WarTextAreaContainerTier = 'compact' | 'medium' | 'full';

export interface WarTextAreaContainerSize {
  readonly width: number;
  readonly height: number;
  readonly tier: WarTextAreaContainerTier;
  readonly hidden: boolean;
}

export const DEFAULT_COMPACT_WIDTH_PX = 280;

export const DEFAULT_MEDIUM_WIDTH_PX = 480;

/** Normalizes `resizeMode` attribute/property values. @exception default-path */
export function resolveResizeMode(value: unknown): WarTextAreaResizeMode {
  if (
    value === 'auto' ||
    value === 'observer' ||
    value === 'compact' ||
    value === 'none'
  ) {
    return value;
  }
  return 'auto';
}

/** Parses `minSize` strings such as `'280'`, `'280px'`, or `'280px 120px'`. */
export function parseMinSizeConstraint(minSize: string | undefined): {
  minWidthPx: number;
  minHeightPx: number;
} {
  const raw = (minSize ?? '').trim();
  if (!raw) {
    return { minWidthPx: DEFAULT_COMPACT_WIDTH_PX, minHeightPx: 0 };
  }
  const parts = raw.split(/[\sx,]+/i).filter(Boolean);
  const parsePx = (token: string | undefined, fallback: number): number => {
    if (!token) return fallback;
    const n = Number.parseFloat(token);
    if (!Number.isFinite(n) || n < 0) return fallback;
    if (token.toLowerCase().endsWith('rem')) return n * 16;
    return n;
  };
  return {
    minWidthPx: parsePx(parts[0], DEFAULT_COMPACT_WIDTH_PX),
    minHeightPx: parsePx(parts[1], 0),
  };
}

/** Maps a container width to a responsive layout tier. */
export function resolveContainerTier(
  width: number,
  minWidthPx = DEFAULT_COMPACT_WIDTH_PX,
): WarTextAreaContainerTier {
  if (width <= 0) return 'compact';
  const compactThreshold = Math.max(120, minWidthPx);
  if (width < compactThreshold) return 'compact';
  if (width < Math.max(compactThreshold + 120, DEFAULT_MEDIUM_WIDTH_PX)) {
    return 'medium';
  }
  return 'full';
}
