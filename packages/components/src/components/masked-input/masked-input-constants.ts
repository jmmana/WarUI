import { luhn } from './mask-presets.js';

export const separatorsOnly = /[^\p{L}\p{Nd}]/gu;

/** Swaps neighbouring digits until the check digit passes. */
export function swappedFix(display: string, raw: string): string {
  if (luhn(raw)) return '';
  for (let i = 0; i + 1 < raw.length; i++) {
    const next = raw.slice(0, i) + raw[i + 1] + raw[i] + raw.slice(i + 2);
    if (next !== raw && luhn(next)) return next;
  }
  return '';
}
