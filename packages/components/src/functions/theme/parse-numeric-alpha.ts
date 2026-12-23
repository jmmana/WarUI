import { computeClampedUnit } from './compute-clamped-unit.js';

/** Parses the numeric alpha. */
export function parseNumericAlpha(token: string | undefined): number | undefined {
  if (token === undefined) return 1;
  const trimmed = token.trim();
  if (!trimmed) return undefined;
  if (trimmed.endsWith('%')) {
    const pct = Number(trimmed.slice(0, -1));
    return Number.isFinite(pct) ? computeClampedUnit(pct / 100) : undefined;
  }
  const num = Number(trimmed);
  return Number.isFinite(num) ? computeClampedUnit(num) : undefined;
}
