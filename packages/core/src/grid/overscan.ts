import { GridConfigError } from './create-grid.js';

/** Symmetric or directional overscan mode. */
export type OverscanMode = 'symmetric' | 'directional';

/** Resolved (start, end) overscan counts for one axis. */
export interface ResolvedOverscan {
  readonly before: number;
  readonly after: number;
}

const MIN_OVERSCAN = 0;

/**
 * Clamps an overscan value to a non-negative integer.
 * Returns the clamped value and a warning message if clamping occurred.
 */
export function clampOverscan(
  value: number,
  path: string,
  development: boolean,
): number {
  if (!Number.isFinite(value)) {
    throw new GridConfigError(
      path,
      'expected a finite number',
    );
  }
  const rounded = Math.round(value);
  const clamped = Math.max(MIN_OVERSCAN, rounded);
  if (development && (clamped !== value)) {
    console.warn(
      `WarGrid: ${path} was ${value} and was clamped to ${clamped}. ` +
        'Provide a non-negative integer.',
    );
  }
  return clamped;
}

/**
 * Distributes the total overscan (2 * symmetric) between before and after
 * based on the current scroll direction.
 *
 * In symmetric mode: before = after = overscan.
 * In directional mode: the overscan budget (2 * overscan) is split 1/3 behind
 * and 2/3 ahead of the scroll direction, rebalancing when direction reverses.
 *
 * @param overscan    Base symmetric overscan count.
 * @param mode        'symmetric' or 'directional'.
 * @param direction   -1 = scrolling backward, 1 = forward, 0 = idle.
 */
export function resolveOverscan(
  overscan: number,
  mode: OverscanMode,
  direction: -1 | 0 | 1,
): ResolvedOverscan {
  if (mode === 'symmetric' || direction === 0) {
    return { before: overscan, after: overscan };
  }
  const total = overscan * 2;
  // 2/3 in the direction of travel, 1/3 behind.
  const ahead = Math.ceil((total * 2) / 3);
  const behind = total - ahead;
  return direction > 0
    ? { before: behind, after: ahead }
    : { before: ahead, after: behind };
}
