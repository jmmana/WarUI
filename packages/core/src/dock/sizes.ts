import { DOCK_MIN_SIZE } from './types.js';

/**
 * Turns raw weights into fractions that sum to 1. Non-positive or invalid
 * weights are clamped to the minimum share. A length mismatch or an all-invalid
 * input falls back to equal distribution.
 */
export function normalizeSizes(raw: readonly unknown[], count: number): number[] {
  if (count <= 0) return [];
  const equal = (): number[] =>
    Array.from({ length: count }, () => 1 / count);
  const weights = raw.map((value) =>
    typeof value === 'number' && Number.isFinite(value) && value > 0
      ? value
      : 0,
  );
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  if (weights.length !== count || total === 0) return equal();

  const min = Math.min(DOCK_MIN_SIZE, 1 / count);
  if (Math.abs(total - 1) <= 1e-12 && weights.every((w) => w >= min)) {
    return weights;
  }

  const share = weights.map((weight) => weight / total);
  const fixed = new Set<number>();
  for (;;) {
    const room = 1 - min * fixed.size;
    let freeTotal = 0;
    share.forEach((value, index) => {
      if (!fixed.has(index)) freeTotal += value;
    });
    if (freeTotal <= 0) return equal();
    const scaled = share.map((value, index) =>
      fixed.has(index) ? min : (value * room) / freeTotal,
    );
    const low: number[] = [];
    scaled.forEach((value, index) => {
      if (!fixed.has(index) && value < min) low.push(index);
    });
    if (low.length === 0) return scaled;
    for (const index of low) fixed.add(index);
    if (fixed.size === count) return equal();
  }
}

/** Range the leading child of divider `index` may take. */
export function dividerBounds(
  sizes: readonly number[],
  index: number,
): { min: number; max: number } {
  const pair = (sizes[index] ?? 0) + (sizes[index + 1] ?? 0);
  const min = Math.min(DOCK_MIN_SIZE, pair / 2);
  return { min, max: pair - min };
}

/**
 * Sets the leading child of divider `index` to `leading` and gives the rest of
 * the pair to its neighbor. The value is clamped to the divider bounds.
 */
export function resizePair(
  sizes: readonly number[],
  index: number,
  leading: number,
): number[] {
  const next = [...sizes];
  if (index < 0 || index + 1 >= sizes.length || Number.isNaN(leading)) {
    return next;
  }
  const { min, max } = dividerBounds(sizes, index);
  const pair = (sizes[index] ?? 0) + (sizes[index + 1] ?? 0);
  const clamped = Math.min(max, Math.max(min, leading));
  next[index] = clamped;
  next[index + 1] = pair - clamped;
  return next;
}