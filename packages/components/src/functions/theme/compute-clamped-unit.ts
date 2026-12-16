/** Computes the clamped unit. */
export function computeClampedUnit(value: number): number {
  return Math.min(1, Math.max(0, value));
}
