import { enumOr } from '../../base/variants.js';

export const THEMES = ['auto', 'light', 'dark', 'high-contrast'] as const;

export function getEdgeOf(
  value: unknown,
): 'start' | 'end' | 'top' | 'bottom' | undefined {
  return enumOr(value, ['start', 'end', 'top', 'bottom'] as const, undefined);
}
