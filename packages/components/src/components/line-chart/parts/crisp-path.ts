/** Puts the straight stretches of a `crisp` line on whole device pixels. */
import type { ResolvedSeries } from '../line-chart-core-types.js';
import type { LineChartHost } from '../line-chart-host.js';
import { applyPixelRatioWatch } from './pixel-ratio.js';

/**
 * The path with every coordinate moved at most half a device pixel: to a pixel
 * centre for an odd device width, to a pixel edge for an even one. Smoothed
 * curves come back unchanged.
 */
export function getCrispPath(
  chart: LineChartHost,
  s: ResolvedSeries,
  d: string,
): string {
  const isStraight = s.curve === 'linear' || s.curve.startsWith('step');
  if (!s.stroke.crisp || !isStraight) return d;
  applyPixelRatioWatch(chart);
  const ratio = globalThis.devicePixelRatio || 1;
  const half = Math.round((s.stroke.width ?? 2) * ratio) % 2 ? 0.5 : 0;
  return d.replace(/-?\d+(\.\d+)?/g, (text) => {
    const pixel = Math.round(Number(text) * ratio - half) + half;
    return String(Math.round((pixel / ratio) * 1000) / 1000);
  });
}
