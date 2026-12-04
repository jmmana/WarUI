export type ProgressRange = { min: number; max: number };

export function progressRange(min: number, max: number): ProgressRange {
  const low = Number.isFinite(min) ? min : 0;
  const high = Number.isFinite(max) ? max : 100;
  if (low !== high)
    return { min: Math.min(low, high), max: Math.max(low, high) };
  const delta = Math.max(1, Math.abs(low) * Number.EPSILON);
  return Number.isFinite(low + delta)
    ? { min: low, max: low + delta }
    : { min: low - delta, max: low };
}

export function progressRatio(
  value: number,
  { min, max }: ProgressRange,
): number {
  if (value <= min) return 0;
  if (value >= max) return 1;
  const span = max - min;
  return Number.isFinite(span)
    ? (value - min) / span
    : (value / 2 - min / 2) / (max / 2 - min / 2);
}

export function progressPercent(
  ratio: number,
  precision: number,
  mode: 'nearest' | 'floor' | 'ceil',
  intermediate = ratio > 0 && ratio < 1,
): number {
  if (!intermediate) return ratio * 100;
  const places = Number.isFinite(precision)
    ? Math.max(0, Math.min(6, Math.trunc(precision)))
    : 0;
  const unit = 10 ** places;
  const round =
    mode === 'floor' ? Math.floor : mode === 'ceil' ? Math.ceil : Math.round;
  return (
    Math.min(100 * unit - 1, Math.max(1, round(ratio * 100 * unit))) / unit
  );
}
