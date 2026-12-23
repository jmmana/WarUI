import { parseCssLength } from './parse-css-length.js';

/** Resolves the hit area length. */
export function resolveHitAreaLength(hitArea: unknown): string | undefined {
  if (hitArea === undefined || hitArea === null || hitArea === 'none' || hitArea === '') {
    return undefined;
  }
  if (hitArea === 'aa') return '24px';
  if (hitArea === 'aaa') return '44px';
  const normalized = parseCssLength(hitArea);
  if (normalized.isNegative || !normalized.value || normalized.value === '0px') {
    return undefined;
  }
  return normalized.value;
}
