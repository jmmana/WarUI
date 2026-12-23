import type { NormalizedCssLength } from '../../components/button/button-layout.js';
import { CSS_LENGTH_PATTERN } from '../../components/button/button-layout.js';

/** Parses the css length. */
export function parseCssLength(input: unknown): NormalizedCssLength {
  if (typeof input === 'number') {
    if (!Number.isFinite(input)) return { isNegative: false };
    if (input < 0) return { isNegative: true };
    return { value: `${input}px`, isNegative: false };
  }
  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (!trimmed) return { isNegative: false };
    if (/^-\s*\d/.test(trimmed)) return { isNegative: true };
    if (/^\d+(?:\.\d+)?$/.test(trimmed)) {
      return { value: `${trimmed}px`, isNegative: false };
    }
    if (CSS_LENGTH_PATTERN.test(trimmed)) {
      return { value: trimmed, isNegative: false };
    }
  }
  return { isNegative: false };
}
