/**
 * The settings of the rubber-band drag. They are read when a drag needs them, so
 * they cost nothing until then: the property wins, the attribute is the fallback.
 */
import type { DataViewHost } from './data-view-host.js';

/** Returns the settings in effect for one list. */
export function getLassoOptions(host: DataViewHost) {
  const read = (
    value: string | number | undefined,
    attribute: string,
  ): string | undefined =>
    value === undefined
      ? (host.getAttribute(attribute) ?? undefined)
      : String(value);
  const count = (
    value: number | undefined,
    attribute: string,
    fallback: number,
  ) => {
    const number = Number(read(value, attribute) ?? fallback);
    return Number.isFinite(number) && number >= 0 ? number : fallback;
  };
  return {
    mode: (read(host.lassoIntersectMode, 'lasso-intersect-mode') ?? 'touch') as
      'touch' | 'contain',
    behavior: (read(host.lassoModifierBehavior, 'lasso-modifier-behavior') ??
      'add') as 'add' | 'toggle',
    threshold: count(host.lassoThreshold, 'lasso-threshold', 4),
    edge: count(host.autoScrollEdge, 'auto-scroll-edge', 40),
    speed: (read(host.autoScrollSpeed, 'auto-scroll-speed') ?? 'normal') as
      'slow' | 'normal' | 'fast',
  };
}
