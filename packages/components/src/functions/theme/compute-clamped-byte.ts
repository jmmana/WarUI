/** Computes the clamped byte. */
export function computeClampedByte(value: number): number {
  return Math.round(Math.min(255, Math.max(0, value)));
}
