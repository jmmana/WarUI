import type { WarButton } from '../../components/button/war-button.js';
import { isBreakpointMap, resolveBreakpointSeries } from '../../components/button/button-layout.js';
import { loadFeature } from '../../base/features.js';

/**
 * The value outside any breakpoint: the `base` entry of a breakpoint map (and
 * the responsive feature loads), else the normalised value, else `fallback`.
 */
export function getBaseLayoutValue<T>(
  host: WarButton,
  value: unknown,
  fallback: T,
  normalize: (value: unknown) => T | undefined,
): T {
  if (!isBreakpointMap(value)) return normalize(value) ?? fallback;
  void loadFeature(host, 'responsive');
  return resolveBreakpointSeries<T>(value as never, fallback, normalize).base;
}
