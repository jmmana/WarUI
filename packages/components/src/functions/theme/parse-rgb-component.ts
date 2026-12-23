import { computeClampedByte } from './compute-clamped-byte.js';

/** Parses the rgb component. */
export function parseRgbComponent(token: string): number | undefined {
  const trimmed = token.trim();
  if (!trimmed) return undefined;
  if (trimmed.endsWith('%')) {
    const pct = Number(trimmed.slice(0, -1));
    return Number.isFinite(pct) ? computeClampedByte((pct / 100) * 255) : undefined;
  }
  const num = Number(trimmed);
  return Number.isFinite(num) ? computeClampedByte(num) : undefined;
}
