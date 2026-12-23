import { computeClampedUnit } from './compute-clamped-unit.js';

/** Parses the percent. */
export function parsePercent(token: string): number | undefined {
  const trimmed = token.trim();
  if (!trimmed.endsWith('%')) return undefined;
  const num = Number(trimmed.slice(0, -1));
  return Number.isFinite(num) ? computeClampedUnit(num / 100) : undefined;
}
